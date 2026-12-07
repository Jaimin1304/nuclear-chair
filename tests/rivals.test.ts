import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step } from '../src/game/engine';
import type { GameState, Price } from '../src/game/state';
import {
  RIVAL_PROFILES,
  rivalDisplayName,
  rivalNewsText,
  recentRivalNews,
} from '../src/game/content/rival-profiles';
import { reactToPlayerRelease, tickRivals } from '../src/game/systems/rivals';
import { updateMarket } from '../src/game/systems/market';

function setup(id: string) {
  const s = createGame('rival-abilities', 'Co', 'C', 'free', 'garage', 'epic');
  s.month = 6;
  for (const r of s.rivals) r.nextRelease = 999;
  const r = s.rivals.find((x) => x.id === id)!;
  r.nextRelease = s.month;
  return { s, r };
}

function playerModel(s: GameState, price: Price = 'premium') {
  s.models.push({
    id: 1,
    name: 'PLAYER',
    month: s.month,
    stability: 1,
    weird: false,
    scores: {
      reasoning: 75,
      coding: 75,
      multimodal: 75,
      agent: 75,
      efficiency: 75,
    },
    safety: 75,
    policy: { open: false, price, free: 0 },
  });
}

void test('six bilingual rivals expose distinctive profiles and preserve player names', () => {
  const s = createGame('dossiers', 'OpenEnd');
  assert.equal(RIVAL_PROFILES.length, 6);
  assert.equal(new Set(RIVAL_PROFILES.map((p) => p.nameZh)).size, 6);
  for (const r of s.rivals) {
    assert.equal(rivalDisplayName(r, 'en'), r.name);
    assert(rivalDisplayName(r, 'zh').length > 0);
  }
  assert.equal(rivalDisplayName({ id: 'player', name: s.company }, 'zh'), s.company);
  assert(s.rivals.find((r) => r.id === 'deep')!.policy.open);
  assert(s.rivals.find((r) => r.id === 'moonlake')!.policy.open);
  assert.equal(s.rivals.find((r) => r.id === 'common')!.cash, 1400);
});

void test('benchmark retaliation queues once and rival releases mark player as victim', () => {
  const { s, r } = setup('crown');
  playerModel(s);
  const control = structuredClone(s);
  reactToPlayerRelease(s);
  assert.equal(r.benchmarkPending, true);
  tickRivals(s);
  tickRivals(control);
  assert.equal(r.scores.reasoning, control.rivals[0].scores.reasoning + 2);
  assert.equal(r.benchmarkPending, false);
  const rep = s.reports.find((p) => p.rivalId === 'crown')!;
  assert.deepEqual(rep.victimIds, ['player']);
  assert(recentRivalNews(s, r).length > 0);
  assert.equal(
    rivalNewsText({ month: 6, kind: 'rival', text: 'DeepCut：hi' }, 'zh'),
    '大肥鱼智能：hi',
  );
});

void test('price war promotes developers more against premium player pricing and expires', () => {
  for (const price of ['low', 'premium'] as const) {
    const { s, r } = setup('deep');
    playerModel(s, price);
    tickRivals(s);
    assert.equal(r.marketPush!.multiplier, price === 'premium' ? 1.2 : 1.12);
    const control = structuredClone(s);
    delete control.rivals.find((x) => x.id === 'deep')!.marketPush;
    updateMarket(s, 1);
    updateMarket(control, 1);
    assert(s.market.developers.deep > control.market.developers.deep);
    s.month = r.marketPush!.untilMonth;
    tickRivals(s);
    assert.equal(r.marketPush, undefined);
  }
});

void test('player release triggers benchmark reaction through the engine', () => {
  let s = step(createGame('release-reaction'), {
    type: 'start',
    name: 'CROWN-TAKER',
    scale: 'small',
    focus: ['reasoning', 'coding'],
  });
  s.project!.work = s.project!.required;
  s.project!.potential = {
    reasoning: 95,
    coding: 95,
    multimodal: 95,
    agent: 95,
    efficiency: 95,
  };
  s = step(s, {
    type: 'release',
    policy: { open: false, price: 'premium', free: 0 },
  });
  assert.equal(s.rivals[0].benchmarkPending, true);
});
