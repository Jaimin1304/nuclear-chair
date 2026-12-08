import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step } from '../src/game/engine';
import { SURPRISE_ENTRANTS } from '../src/game/content/entrants';
import { TALENT_TRAIT_LIST } from '../src/game/content/talents';
import { techById } from '../src/game/content/techs';
import { describeRival } from '../src/game/content/rival-profiles';
import {
  evaluateSatisfaction,
  executeFounderSpinoff,
  maybeLeakTech,
  playerStaff,
  poachChance,
  poolTalents,
  rivalStaff,
  talentOutput,
} from '../src/game/systems/talents';
import { spawnSurpriseEntrant } from '../src/game/systems/rivals';
import { updateMarket } from '../src/game/systems/market';

void test('unified talent pool supports hire, train, adjustComp and fire back to pool', () => {
  assert.equal(TALENT_TRAIT_LIST.length, 6);
  let s = createGame('talent-lifecycle', 'Kairo AI', 'K', 'free', 'corporate', 'standard');
  const startStaff = playerStaff(s).length;
  const startPool = poolTalents(s).length;
  assert(startStaff >= 4);
  assert(startPool >= 8);
  assert(s.rivals.every((r) => rivalStaff(s, r.id).length >= 3));

  // Hire a candidate from unified pool
  const cand = poolTalents(s)[0];
  assert.throws(
    () =>
      step(s, {
        type: 'hire',
        talentId: cand.id,
        salary: 0.5,
        equity: 0,
      }),
    /拒绝|报价/,
  );
  s = step(s, {
    type: 'hire',
    talentId: cand.id,
    salary: cand.expectedSalary,
    equity: cand.expectedEquity,
  });
  assert.equal(playerStaff(s).length, startStaff + 1);
  assert.equal(poolTalents(s).length, startPool - 1);

  // Train hired talent up one level
  const hired = s.talents.find((t) => t.id === cand.id)!;
  const lvBefore = hired.level;
  const pwrBefore = hired.power;
  s = step(s, { type: 'train', talentId: hired.id });
  const trained = s.talents.find((t) => t.id === hired.id)!;
  assert.equal(trained.level, lvBefore + 1);
  assert(trained.power > pwrBefore);

  // Adjust compensation (0 AP) raises satisfaction & output immediately
  const beforeAdjust = s.ap;
  s = step(s, {
    type: 'adjustComp',
    talentId: hired.id,
    salary: trained.expectedSalary * 1.5,
    equity: trained.expectedEquity + 1,
  });
  assert.equal(s.ap, beforeAdjust);
  const boosted = s.talents.find((t) => t.id === hired.id)!;
  assert(boosted.compScore >= 90);

  // Fire returns talent back to unified pool and enforces cooldown
  const eqBeforeFire = s.equity;
  s = step(s, { type: 'fire', talentId: hired.id });
  const fired = s.talents.find((t) => t.id === hired.id)!;
  assert.equal(fired.employer, 'pool');
  assert.equal(fired.formerEmployer, 'player');
  assert(s.equity >= eqBeforeFire);
  s.ap = 2;
  assert.throws(
    () =>
      step(s, {
        type: 'hire',
        talentId: fired.id,
        salary: fired.expectedSalary,
        equity: fired.expectedEquity,
      }),
    /回归/,
  );
});

void test('satisfaction tracks both compensation and unified 4-axis ideology alignment', () => {
  const s = createGame('ideals-test', 'Open Lab', 'O', 'free', 'garage', 'standard');
  const emp = playerStaff(s)[0];
  emp.ideals = [
    { axis: 'openness', target: -2 },
    { axis: 'governance', target: -2 },
  ];
  emp.expectedSalary = 2.0;
  emp.expectedEquity = 1.0;

  s.ideology = { openness: -2, pacing: 0, governance: -2, mission: 0 };
  const aligned = evaluateSatisfaction(s, emp, 'player', 2.4, 1.0);
  s.ideology = { openness: 2, pacing: 0, governance: 2, mission: 0 };
  const clashed = evaluateSatisfaction(s, emp, 'player', 2.4, 1.0);
  const underpaid = evaluateSatisfaction(s, emp, 'player', 1.0, 0);

  assert(aligned.idealScore > clashed.idealScore + 45);
  assert(aligned.target > clashed.target + 20);
  assert(clashed.compScore > underpaid.compScore + 30);
  assert(
    talentOutput({ power: 10, satisfaction: 95 }) >
      talentOutput({ power: 10, satisfaction: 25 }) * 1.6,
  );
});

void test('poachChance scales with pay, unified ideology & dissatisfaction and shifts company ideology', () => {
  const s = createGame('poach-test', 'Shark AI', 'S', 'free', 'corporate', 'standard');
  s.month = 5;
  const target = rivalStaff(s, 'crown')[0];
  target.ideals = [
    { axis: 'openness', target: -2 },
    { axis: 'mission', target: -2 },
  ];
  target.cooldownUntil = 1;
  target.satisfaction = 80;
  const lowChance = poachChance(s, target, 'player', target.salary, target.equity);

  s.ideology = { openness: -2, pacing: 1, governance: 1, mission: -2 };
  target.satisfaction = 30;
  const highChance = poachChance(
    s,
    target,
    'player',
    target.salary * 1.8,
    target.equity + 2,
  );
  assert(highChance > lowChance + 0.35);

  // Verify tech leak transfer helper moves a concrete unowned tech (never secret synthetic_mind)
  const crown = s.rivals.find((r) => r.id === 'crown')!;
  crown.technologies = ['data_clean', 'long_context', 'cot_reasoning'];
  s.technologies = ['data_clean'];
  let leaked: string | null = null;
  for (let i = 0; i < 40 && !leaked; i++) {
    leaked = maybeLeakTech(s, target, 'crown', 'player', `try-${i}`);
  }
  assert(leaked === 'long_context' || leaked === 'cot_reasoning');
  assert(s.technologies.includes(leaked!));

  // Poaching from a grassroots company (governance <= -1) incurs extra trust loss & shifts RIGHT toward elite (+1)
  s.ideology.governance = -2;
  const trustBefore = s.resources.trust;
  const next = step(s, {
    type: 'poachTalent',
    talentId: target.id,
    salary: target.salary * 1.4,
    equity: 1,
  });
  assert.equal(next.ap, s.ap - 1);
  assert.equal(next.resources.trust, trustBefore - 4);
  assert.equal(next.ideology.governance, -1);
});

void test('surprise cross-industry entrants join dynamically with conserved market share', () => {
  const s = createGame('entrant-test', 'Co', 'C', 'free', 'garage', 'standard');
  s.month = 10;
  const entrant = spawnSurpriseEntrant(s, SURPRISE_ENTRANTS[0]);
  assert(entrant);
  assert.equal(s.rivals.length, 7);
  assert(entrant.technologies.length >= 1);
  assert(rivalStaff(s, entrant.id).length >= 2);
  const desc = describeRival(entrant, 'zh', (x) => x);
  assert(desc.originTag?.includes('跨界'));

  updateMarket(s, 0.5);
  for (const seg of Object.values(s.market)) {
    const sum = Object.values(seg).reduce((a, b) => a + b, 0);
    assert(Math.abs(sum - 100) < 1e-6);
    assert(seg[entrant.id] > 0);
  }
});

void test('entrepreneurial founder spin-off creates a new rival, pulls unhappy colleagues and inherits tech', () => {
  const s = createGame('spinoff-test', 'Origin Co', 'O', 'free', 'university', 'standard');
  s.month = 12;
  s.technologies = [
    'data_clean',
    'long_context',
    'rlhf',
    'cot_reasoning',
    'moe',
  ];
  const staff = playerStaff(s);
  const founder = staff[0];
  founder.entrepreneurial = true;
  founder.level = 3;
  founder.satisfaction = 25;
  for (const col of staff.slice(1)) {
    col.satisfaction = 20;
    col.cooldownUntil = 1;
  }

  const spinoff = executeFounderSpinoff(s, founder, 'player');
  assert(spinoff);
  assert.equal(spinoff.originKind, 'spinoff');
  assert.deepEqual(spinoff.founderAvatar, founder.avatar);
  assert(spinoff.technologies.length >= 1);
  // Every inherited tech must have all its prerequisites present
  for (const tid of spinoff.technologies) {
    for (const req of techById(tid)!.requires) {
      assert(spinoff.technologies.includes(req), `Missing prereq ${req} for ${tid}`);
    }
  }
  assert.equal(s.talents.find((t) => t.id === founder.id)!.employer, spinoff.id);
  assert(rivalStaff(s, spinoff.id).length >= 1);
  assert(describeRival(spinoff, 'en', (x) => x).originTag?.includes('Spin-off'));

  updateMarket(s, 0.5);
  for (const seg of Object.values(s.market)) {
    assert(Math.abs(Object.values(seg).reduce((a, b) => a + b, 0) - 100) < 1e-6);
  }
});
