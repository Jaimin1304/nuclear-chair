import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  disabledReason,
  finalEnding,
  replay,
  step,
} from '../src/game/engine';
import { DIMS, average, type Action, type GameState } from '../src/game/state';
import { dailySeed, random } from '../src/game/rng';
import { EVENTS } from '../src/game/content/events';
import { TECHS } from '../src/game/content/techs';
import { ENDINGS } from '../src/game/content/endings';
import { appeal, finances, updateMarket } from '../src/game/systems/market';
import { play } from './strategy';

function resolve(s: GameState) {
  return s.eventResolved ? s : step(s, { type: 'event', choice: 1 });
}
function trained() {
  let s = createGame('test');
  s = step(s, {
    type: 'start',
    name: 'FIRST-1',
    scale: 'small',
    focus: ['coding', 'efficiency'],
  });
  s = step(s, { type: 'act', action: 'boost' });
  s = step(s, { type: 'endMonth' });
  s = resolve(s);
  if (s.project!.work < s.project!.required)
    s = step(s, { type: 'act', action: 'boost' });
  return s;
}
void test('content has 40 distinct events, 24 acyclic technologies and 8 endings', () => {
  assert.equal(EVENTS.length, 40);
  assert.equal(new Set(EVENTS.map((e) => e.id)).size, 40);
  assert.equal(TECHS.length, 24);
  assert.equal(Object.keys(ENDINGS).length, 8);
  for (const e of EVENTS) {
    assert.equal(e.choices.length, 2);
    assert(e.choices.some((c) => (c.effects.cash ?? 0) >= 0));
  }
  const known = new Set<string>();
  for (const t of TECHS) {
    assert(t.requires.every((r) => known.has(r)));
    known.add(t.id);
  }
});
void test('step never mutates its input; resources and action points are real', () => {
  const initial = createGame('immutable');
  const copy = structuredClone(initial);
  const s = step(initial, { type: 'act', action: 'recruit' });
  assert.deepEqual(initial, copy);
  assert.equal(s.ap, 1);
  assert.equal(s.resources.cash, 165);
  assert.equal(s.resources.talent, 17);
  const n = step(s, { type: 'act', action: 'recruit' });
  assert.equal(n.ap, 0);
  assert.throws(() => step(n, { type: 'act', action: 'finance' }), /行动/);
  assert.deepEqual(initial, copy);
});
void test('invalid inputs reject without spending; arbitrary save actions are rejected', () => {
  const s = createGame('validation');
  assert.throws(
    () =>
      step(s, {
        type: 'start',
        name: 'x',
        scale: 'small',
        focus: ['coding', 'coding'],
      }),
    /两个/,
  );
  assert.throws(() => step(s, { type: 'tech', id: 'learning' }), /前置/);
  assert.throws(
    () =>
      step(s, {
        type: 'release',
        policy: { open: false, price: 'low', free: 0 },
      }),
    /65%/,
  );
  assert.throws(
    () => step(s, { type: 'act', action: 'toString' } as unknown as Action),
    /未知/,
  );
  assert.throws(
    () =>
      step(s, {
        type: 'start',
        name: '',
        scale: 'small',
        focus: ['coding', 'agent'],
      }),
    /模型名/,
  );
  assert.throws(() => step(s, { type: 'potato' } as unknown as Action), /识别/);
  assert.equal(s.history.length, 0);
});
void test('training completes, Eval costs money but no AP, release creates a real report', () => {
  let s = trained();
  assert(s.project!.work >= s.project!.required);
  const ap = s.ap;
  const cash = s.resources.cash;
  s = step(s, { type: 'act', action: 'eval' });
  assert.equal(s.ap, ap);
  assert.equal(s.resources.cash, cash - 5);
  assert.throws(() => step(s, { type: 'act', action: 'eval' }), /已经/);
  s = step(s, {
    type: 'release',
    policy: { open: true, price: 'low', free: 10 },
  });
  assert.equal(s.project, null);
  assert.equal(s.models.length, 1);
  assert.equal(s.reports.length, 1);
  assert(s.market.developers.player > 0);
  assert(s.reports[0].tons > 0);
  assert.equal(s.openReleases, 1);
  assert.equal(s.ap, ap - 1);
});
void test('early release trades capability for timing and cannot retrain the same generation', () => {
  const early = trained();
  early.project!.work = early.project!.required * 0.65;
  const full = step(trained(), {
    type: 'release',
    policy: { open: false, price: 'standard', free: 0 },
  });
  const n = step(early, {
    type: 'release',
    policy: { open: false, price: 'standard', free: 0 },
  });
  assert(average(n.models[0].scores) < average(full.models[0].scores));
  assert(n.models[0].safety < full.models[0].safety);
  assert.throws(() => step(n, { type: 'act', action: 'boost' }));
});
void test('market shares conserve 100% and three markets reward different models', () => {
  const s = trained();
  const n = step(s, {
    type: 'release',
    policy: { open: true, price: 'low', free: 10 },
  });
  for (let i = 0; i < 20; i++) updateMarket(n);
  for (const segment of Object.values(n.market))
    assert(
      Math.abs(Object.values(segment).reduce((a, b) => a + b, 0) - 100) < 1e-8,
    );
  const score = {
    reasoning: 70,
    coding: 85,
    multimodal: 45,
    agent: 50,
    efficiency: 60,
  };
  const policy = { open: false, price: 'standard' as const, free: 0 };
  assert(
    appeal(score, 80, 80, 40, 50, { ...policy, open: true }, 'developers') >
      appeal(score, 80, 80, 40, 50, policy, 'developers'),
  );
  assert(
    appeal(score, 90, 90, 40, 50, policy, 'enterprise') >
      appeal(score, 30, 30, 40, 50, policy, 'enterprise'),
  );
  assert(
    appeal(score, 80, 80, 40, 50, { ...policy, price: 'low' }, 'consumers') >
      appeal(
        score,
        80,
        80,
        40,
        50,
        { ...policy, price: 'premium' },
        'consumers',
      ),
  );
});
void test('overload caps earnings and optimization increases serving capacity', () => {
  const s = trained();
  const n = step(s, {
    type: 'release',
    policy: { open: false, price: 'standard', free: 25 },
  });
  for (const seg of Object.values(n.market)) {
    for (const key of Object.keys(seg)) seg[key] = key === 'player' ? 90 : 2.5;
  }
  n.resources.compute = 5;
  const low = finances(n);
  n.resources.compute = 200;
  const high = finances(n);
  assert(high.revenue > low.revenue);
  n.optimizations = 3;
  assert(finances(n).capacity > high.capacity);
});
void test('event and rival release schedules do not drift with player actions', () => {
  let a = createGame('daily-fair');
  let b = createGame('daily-fair');
  a.resources.cash = 1000;
  b.resources.cash = 1000;
  a.patience = 100;
  b.patience = 100;
  for (let month = 1; month <= 9; month++) {
    a.patience = 100;
    b.patience = 100;
    assert.equal(a.eventId, b.eventId);
    assert.deepEqual(a.environment, b.environment);
    a = resolve(a);
    b = resolve(b);
    if (a.ap > 0 && !disabledReason(a, { type: 'act', action: 'marketing' }))
      a = step(a, { type: 'act', action: 'marketing' });
    if (b.ap > 0 && !disabledReason(b, { type: 'act', action: 'finance' }))
      b = step(b, { type: 'act', action: 'finance' });
    a = step(a, { type: 'endMonth' });
    b = step(b, { type: 'endMonth' });
    assert.deepEqual(
      a.rivals.map((r) => [r.id, r.lastRelease, r.nextRelease]),
      b.rivals.map((r) => [r.id, r.lastRelease, r.nextRelease]),
    );
  }
});
void test('the daily seed uses a shared UTC calendar and RNG streams are stable', () => {
  assert.equal(
    dailySeed(new Date('2026-09-09T01:00:00+10:00')),
    'daily-2026-09-08',
  );
  assert.equal(random('seed', 'key'), random('seed', 'key'));
  assert.notEqual(random('seed', 'key'), random('seed', 'other'));
});
void test('pending events block month advance; duplicate choices and money overdrafts reject', () => {
  const s = step(createGame('event'), { type: 'endMonth' });
  assert.throws(() => step(s, { type: 'endMonth' }), /新闻/);
  const n = resolve(s);
  assert.throws(() => step(n, { type: 'event', choice: 1 }), /已经/);
  s.resources.cash = 1;
  assert.throws(() => step(s, { type: 'act', action: 'recruit' }), /现金/);
});
void test('fundraising cannot be repeated indefinitely; optimization and training are capped', () => {
  let s = createGame('cap');
  for (let i = 0; i < 6; i++) {
    s.ap = 2;
    s = step(s, { type: 'act', action: 'finance' });
  }
  s.ap = 2;
  assert.throws(() => step(s, { type: 'act', action: 'finance' }), /融资/);
  s.optimizations = 6;
  assert.throws(() => step(s, { type: 'act', action: 'optimize' }), /上限/);
  s = trained();
  s.project!.boosts = 4;
  assert.throws(() => step(s, { type: 'act', action: 'boost' }), /四次/);
});
void test('all ending conditions work, AGI requires multiple gates, and testing takes three months', () => {
  const s = step(trained(), {
    type: 'release',
    policy: { open: false, price: 'low', free: 0 },
  });
  s.month = 12;
  s.ap = 2;
  assert.equal(step(s, { type: 'agi', choice: 'announce' }).ending, 'ppt');
  s.technologies = ['learning', 'general'];
  for (const d of DIMS) s.models[0].scores[d] = 95;
  s.models[0].safety = 90;
  s.resources.trust = 80;
  assert.equal(step(s, { type: 'agi', choice: 'announce' }).ending, 'agi');
  let tested = step(s, { type: 'agi', choice: 'test' });
  for (let i = 0; i < 2; i++)
    tested = step(resolve(tested), { type: 'endMonth' });
  assert(tested.agiVerified);
  assert.equal(tested.agiTest, 0);
  const fail = structuredClone(s);
  fail.resources.cash = 1;
  fail.resources.compute = 200;
  fail.resources.talent = 100;
  assert.equal(step(fail, { type: 'endMonth' }).ending, 'bankrupt');
  const fired = structuredClone(s);
  fired.patience = 1;
  fired.models = [];
  assert.equal(step(fired, { type: 'endMonth' }).ending, 'fired');
  s.market.developers.player = 60;
  s.market.consumers.player = 60;
  s.market.enterprise.player = 60;
  assert.equal(finalEnding(s), 'monopoly');
  s.openReleases = 3;
  s.market.consumers.player = 20;
  s.market.enterprise.player = 20;
  assert.equal(finalEnding(s), 'opensource');
  s.openReleases = 0;
  for (const m of Object.values(s.market)) m.player = 20;
  s.totalProfit = 300;
  assert.equal(finalEnding(s), 'profit');
  s.totalProfit = 0;
  assert.equal(finalEnding(s), 'survivor');
});
void test('completed games reject further actions and decisions replay exactly', () => {
  const s = play('replay-proof');
  assert(s.ending);
  assert.deepEqual(replay(s.seed, s.company, s.series, s.mode, s.history), s);
  assert.throws(() => step(s, { type: 'endMonth' }), /结束/);
});
void test('64 complete campaigns preserve economy and market invariants across strategies', () => {
  const stats: Record<string, number> = {};
  let survived = 0;
  let best = 0;
  for (const strategy of ['balanced', 'open', 'agi', 'profit'] as const) {
    for (let seed = 0; seed < 16; seed++) {
      const s = play(`simulation-${seed}`, strategy, 'garage', 'standard');
      stats[s.ending!] = (stats[s.ending!] ?? 0) + 1;
      if (s.month === 40 || s.ending === 'agi') survived++;
      best = Math.max(best, s.maxTons);
      assert(s.month <= 40);
      assert(s.ap >= 0 && s.ap <= 2);
      assert(s.history.length <= 2000);
      assert(s.models.length > 0);
      for (const v of Object.values(s.resources)) assert(Number.isFinite(v));
      for (const m of Object.values(s.market)) {
        assert(
          Math.abs(Object.values(m).reduce((a, b) => a + b, 0) - 100) < 1e-6,
        );
        assert(Object.values(m).every((n) => n >= 0 && n <= 100));
      }
      for (const model of s.models)
        for (const d of DIMS)
          assert(model.scores[d] >= 0 && model.scores[d] <= 99);
    }
  }
  console.log(
    'Balance simulation (standard 40Q):',
    JSON.stringify({ campaigns: 64, survived, best, stats }),
  );
  assert(survived >= 48, 'The game should be survivable with sensible play');
  assert(
    best >= 1_000_000,
    'Strong play should produce a megaton-class release',
  );
  assert(
    Object.hasOwn(stats, 'agi'),
    'A real AGI must be reachable in a full, unmodified campaign',
  );
});
void test('epic 120-month campaigns and monopoly replay deterministically', () => {
  const mono = play('simulation-1', 'monopoly', 'garage', 'epic');
  assert.equal(mono.ending, 'monopoly');
  assert.equal(mono.month, 120);
  assert.deepEqual(
    replay(mono.seed, mono.company, mono.series, mono.mode, mono.history, mono.origin, mono.pace),
    mono,
  );
  const std = play('std-1', 'balanced', 'garage', 'standard');
  assert.equal(std.month, 40);
  assert.deepEqual(
    replay(std.seed, std.company, std.series, std.mode, std.history, std.origin, std.pace),
    std,
  );
});
