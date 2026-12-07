import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, disabledReason, step } from '../src/game/engine';
import { TECHS, TECH_TIERS } from '../src/game/content/techs';
import { DIMS } from '../src/game/state';
import {
  potential,
  researchCost,
  researchSpeed,
} from '../src/game/systems/research';
import { finances } from '../src/game/systems/market';

function lab() {
  const s = createGame('technology-lab');
  s.resources.cash = 20_000;
  return s;
}

function researching() {
  return step(lab(), {
    type: 'start',
    name: 'TEST',
    scale: 'small',
    focus: ['coding', 'reasoning'],
  });
}

void test('24 unique technologies form four 2022–2032 tiers with acyclic prerequisites', () => {
  assert.equal(TECHS.length, 24);
  assert.equal(new Set(TECHS.map((t) => t.id)).size, 24);
  assert.equal(TECH_TIERS[0].era, '2022–2024');
  assert.equal(TECH_TIERS[3].era, '2030–2032');
  const known = new Set<string>();
  for (const tier of TECH_TIERS) {
    const items = TECHS.filter((t) => t.tier === tier.tier);
    assert.equal(items.length, 6);
    for (const t of items) {
      assert(t.requires.every((id) => known.has(id)), t.id);
      assert(t.cost > 0);
      known.add(t.id);
    }
  }
});

void test('frontier technologies enforce prerequisites, cash, AP and one-time purchases', () => {
  for (const tech of TECHS.filter((t) => t.tier === 4)) {
    const s = lab();
    assert.match(disabledReason(s, { type: 'tech', id: tech.id })!, /前置/);
    s.technologies = [...tech.requires];
    s.resources.cash = tech.cost - 1;
    assert.throws(() => step(s, { type: 'tech', id: tech.id }), /现金/);
    s.resources.cash = tech.cost + 100;
    s.ap = 0;
    assert.throws(() => step(s, { type: 'tech', id: tech.id }), /行动/);
    s.ap = 2;
    const learned = step(s, { type: 'tech', id: tech.id });
    assert.equal(learned.resources.cash, 100);
    assert.equal(learned.ap, 1);
    assert.throws(() => step(learned, { type: 'tech', id: tech.id }), /已解锁/);
  }
});

void test('worldmodel, recursive, neurocompiler and inmemory effects apply cleanly', () => {
  const s = researching();
  s.technologies = ['general', 'nativevideo'];
  DIMS.forEach((d) => (s.project!.potential[d] = 30));
  const futureBefore = potential(s, 'small', ['coding', 'reasoning']);
  const n = step(s, { type: 'tech', id: 'worldmodel' });
  assert.deepEqual(n.project!.potential, {
    reasoning: 38,
    coding: 30,
    multimodal: 50,
    agent: 42,
    efficiency: 30,
  });
  const futureAfter = potential(n, 'small', ['coding', 'reasoning']);
  assert.equal(futureAfter.multimodal, Math.min(99, futureBefore.multimodal + 20));

  const base = lab();
  base.technologies = ['selfplay', 'agentswarm', 'distill', 'programsearch', 'nativevideo'];
  const spdBefore = researchSpeed(base);
  const costBefore = researchCost(base, 'moon');
  const capBefore = finances(base).capacity;
  const r1 = step(base, { type: 'tech', id: 'recursive' });
  assert(researchSpeed(r1) > spdBefore * 1.3);
  assert(researchCost(r1, 'moon') < costBefore);
  const r2 = step(r1, { type: 'tech', id: 'inmemory' });
  assert(finances(r2).capacity > capBefore * 1.45);
});
