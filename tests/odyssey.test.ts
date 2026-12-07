import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, disabledReason } from '../src/game/engine';
import { DIMS, END_DATE, PACES, START_DATE, VERSION, share, type OriginId } from '../src/game/state';
import { ORIGINS } from '../src/game/content/origins';
import {
  ORIGIN_EVENTS,
  currentEvent,
  effectiveChoice,
} from '../src/game/content/origin-events';
import { endingFor } from '../src/game/content/endings';
import { researchSpeed } from '../src/game/systems/research';
import { finances } from '../src/game/systems/market';
import {
  MIN_TNT,
  MAX_TNT,
  dateAtTurn,
  dateLabel,
  duration,
  formatYield,
  gameDate,
  generateComments,
  tntYield,
  yieldAnalogy,
} from '../src/game/presentation';
import { recording, restore } from '../src/services/save';
import { play } from './strategy';

function project(origin: OriginId, seed = 'odyssey', pace: 'standard' | 'epic' = 'standard') {
  return step(createGame(seed, 'Odyssey', 'MODEL', 'free', origin, pace), {
    type: 'start',
    name: 'something.zip',
    scale: 'small',
    focus: ['reasoning', 'agent'],
  });
}

void test('campaigns span 2022–2032 (10 years) in both Standard (40Q) and Epic (120M) paces', () => {
  const std = createGame('calendar');
  assert.equal(std.version, VERSION);
  assert.equal(std.pace, 'standard');
  assert.equal(std.origin, 'garage');
  assert.equal(duration(std), 40);
  assert.equal(gameDate(std), START_DATE);
  assert.equal(dateLabel(1, 'standard'), '2022 Q1');
  assert.equal(dateLabel(40, 'standard'), '2031 Q4');
  assert.equal(dateAtTurn(41, 'standard'), END_DATE);

  const epic = createGame('calendar', 'Epic', 'E', 'free', 'garage', 'epic');
  assert.equal(duration(epic), 120);
  assert.equal(dateAtTurn(1, 'epic'), '2022-01-01');
  assert.equal(dateAtTurn(120, 'epic'), '2031-12-01');
  assert.equal(dateAtTurn(121, 'epic'), '2032-01-01');

  for (const o of ORIGINS) {
    const s = createGame('calendar', 'Test', 'T', 'free', o.id, 'standard');
    assert.deepEqual(s.resources, o.resources);
    assert.equal(s.rivals.length, 6);
    assert.deepEqual(restore(recording(s)), s);
  }
});

void test('TNT yield, analogy and fake community comments work across dud to 50 Mt', () => {
  assert.equal(tntYield(-1), MIN_TNT);
  assert.equal(tntYield(0), 10);
  assert.equal(tntYield(100), MAX_TNT);
  for (let n = 1; n <= 100; n++) assert(tntYield(n) > tntYield(n - 1));
  assert.equal(formatYield(50_000_000, 'zh'), '5,000 万吨 TNT');
  assert.equal(formatYield(50_000_000, 'en'), '50 Mt TNT');
  for (const idx of [5, 35, 65, 95, 100]) {
    assert(yieldAnalogy(idx, tntYield(idx), 'zh').length > 0);
    assert(yieldAnalogy(idx, tntYield(idx), 'en').length > 0);
  }
  const s = project('garage');
  s.project!.work = s.project!.required;
  const released = step(s, {
    type: 'release',
    policy: { open: true, price: 'low', free: 25 },
  });
  const rep = released.reports.at(-1)!;
  const zhComments = generateComments(rep, 'zh', 'OpenEnd');
  const enComments = generateComments(rep, 'en', 'OpenEnd');
  assert.equal(zhComments.length, 2);
  assert.equal(enComments.length, 2);
  assert(!/\p{Script=Han}/u.test(enComments.map((c) => c.text).join(' ')));
});

void test('origin traits, skills, cooldowns and hacker stealth behave correctly', () => {
  const corp = project('corporate', 'corp-test', 'standard');
  const speed = researchSpeed(corp);
  const exp = finances(corp).expense;
  const boosted = step(corp, { type: 'origin', skill: 'priority' });
  assert.equal(boosted.project!.work, Math.min(corp.project!.required, speed));
  assert(finances(boosted).expense < exp);
  assert.throws(() => step(boosted, { type: 'origin', skill: 'priority' }), /冷却/);
  boosted.month = 1 + PACES.standard.skillCooldown;
  assert.equal(disabledReason(boosted, { type: 'origin', skill: 'priority' }), null);

  // Bailout triggers once at <= 30M
  const poor = createGame('bailout', 'x', 'x', 'free', 'corporate');
  poor.resources.cash = 35;
  const rescued = step(poor, { type: 'act', action: 'recruit' });
  assert.equal(rescued.resources.cash, 220);
  assert(rescued.originState.bailoutUsed);

  // University insights & product manager
  let lab = createGame('lab', 'Lab', 'L', 'free', 'university');
  lab = step(lab, { type: 'tech', id: 'cot' });
  assert.equal(lab.originState.insights, 1);
  lab = step(lab, { type: 'origin', skill: 'productManager' });
  assert(lab.originState.productGapClosed);

  // Hacker regulatory penalty 1.5x before incorporation
  const hacker = createGame('hack', 'H', 'H', 'free', 'hacker');
  const leak = ORIGIN_EVENTS.hacker[1];
  const beforeInc = effectiveChoice(hacker, leak, 0);
  assert.equal(beforeInc.effects.cash, -12);
  const inc = step(hacker, { type: 'origin', skill: 'incorporate' });
  assert(inc.originState.formalized);
  assert.equal(effectiveChoice(inc, leak, 0).effects.cash, -8);

  // Origin events fire on schedule and stay isolated
  let ev = createGame('events-check', 'E', 'E', 'free', 'garage', 'standard');
  for (let i = 1; i < PACES.standard.originEventEvery; i++) {
    if (!ev.eventResolved) ev = step(ev, { type: 'event', choice: 1 });
    ev = step(ev, { type: 'endMonth' });
  }
  assert(ORIGIN_EVENTS.garage.some((e) => e.id === currentEvent(ev)?.id));

  // Open-source special ending variant
  const oss = createGame('oss', 'OSS', 'O', 'free', 'opensource');
  oss.openReleases = 3;
  oss.market.developers.player = 45;
  oss.ending = 'opensource';
  assert.equal(endingFor(oss)?.title, '许可证统治世界');

  // All 5 origins can finish a standard campaign cleanly
  for (const o of ORIGINS) {
    const done = play(`origin-${o.id}`, 'profit', o.id, 'standard');
    assert(done.ending);
    assert(share(done) >= 0);
    for (const m of done.models) {
      for (const d of DIMS) assert(m.scores[d] >= 0 && m.scores[d] <= 99);
    }
  }
});
