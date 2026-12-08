import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, disabledReason, step } from '../src/game/engine';
import {
  AGI_TECH_IDS,
  PUBLIC_TECHS,
  SECURITY_TECH_IDS,
  SYNTHETIC_MIND_ID,
  TECH_TAGS,
  TECHS,
  closeTechPrerequisites,
  countSecurityTechs,
  hackFailureChance,
  isSyntheticMindVisible,
  synthRevealCountdown,
  techById,
  techDepth,
} from '../src/game/content/techs';
import { DIMS, PACES } from '../src/game/state';
import {
  EXTINCTION_AGI_PROB,
  EXTINCTION_SYNTH_PROB,
  agiClaimChance,
  baseTechCeiling,
  potential,
  researchCost,
  researchSpeed,
  rollAiExtinction,
  syntheticMindEndingProbs,
  techCost,
} from '../src/game/systems/research';
import {
  SYNTH_PROPOSAL_EVENT_ID,
  resolveStoryEvent,
} from '../src/game/content/story-events';
import {
  mostAccelerationistTalent,
  playerStaff,
} from '../src/game/systems/talents';
import { finances } from '../src/game/systems/market';

function lab(seed = 'technology-lab') {
  const s = createGame(seed);
  s.resources.cash = 20_000;
  s.talents = s.talents.map((t) =>
    t.employer === 'player' ? { ...t, trait: 'shipper' } : t,
  );
  return s;
}

function researching(seed = 'technology-lab') {
  return step(lab(seed), {
    type: 'start',
    name: 'TEST',
    scale: 'small',
    focus: ['coding', 'reasoning'],
  });
}

void test('36 public (incl. 4 security) + 1 secret Artificial Consciousness technologies form an acyclic 4-tag tier-free DAG', () => {
  assert.equal(TECH_TAGS.length, 4);
  assert.deepEqual(
    TECH_TAGS.map((t) => t.id),
    ['data', 'algorithm', 'compute', 'energy'],
  );
  assert.equal(PUBLIC_TECHS.length, 36);
  assert.equal(TECHS.length, 37);
  assert.equal(new Set(TECHS.map((t) => t.id)).size, 37);
  assert.equal(AGI_TECH_IDS.length, 4);
  assert.equal(SECURITY_TECH_IDS.length, 4);

  // Confirm 1 anti-hack security technology per tag (+20% each, max 80%)
  const secTags = new Set<string>();
  for (const sid of SECURITY_TECH_IDS) {
    const st = techById(sid)!;
    assert(st, `Missing security tech ${sid}`);
    assert.equal(st.antiHackBonus, 0.2);
    secTags.add(st.tag);
  }
  assert.equal(secTags.size, 4, 'Each of the 4 tech tags must have 1 security tech');
  assert.equal(hackFailureChance([]), 0);
  assert.equal(hackFailureChance([SECURITY_TECH_IDS[0]]), 0.2);
  assert.equal(hackFailureChance(SECURITY_TECH_IDS.slice(0, 2)), 0.4);
  assert.equal(hackFailureChance(SECURITY_TECH_IDS.slice(0, 3)), 0.6);
  assert.equal(hackFailureChance(SECURITY_TECH_IDS), 0.8);
  assert.equal(countSecurityTechs(SECURITY_TECH_IDS), 4);

  // Confirm Artificial Consciousness rename & core nodes exist
  assert(techById('bci_data'), 'bci_data must exist');
  assert(techById('open_distill'), 'open_distill must exist');
  assert(techById('moe')!.name.includes('混合专家模型'));
  const ac = techById(SYNTHETIC_MIND_ID)!;
  assert(ac.secret);
  assert(ac.danger);
  assert(ac.name.includes('人工意识'));
  assert.equal(ac.nameEn, 'Artificial Consciousness');

  // Confirm zero tier property and strict left-to-right visual acyclicity + unique (col, row)
  const coords = new Set<string>();
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const checkCycle = (id: string) => {
    assert(!visiting.has(id), `Cycle detected at ${id}`);
    if (visited.has(id)) return;
    visiting.add(id);
    const t = techById(id)!;
    assert(!('tier' in t), `Tech ${id} must not carry a tier field`);
    for (const req of t.requires) {
      const parent = techById(req);
      assert(parent, `Missing prereq ${req} on ${id}`);
      assert(parent.col < t.col, `Edge ${req}(col ${parent.col}) -> ${id}(col ${t.col}) must go left->right`);
      checkCycle(req);
    }
    visiting.delete(id);
    visited.add(id);
  };
  for (const t of TECHS) {
    assert(t.cost > 0);
    const key = `${t.col}:${t.row}`;
    assert(!coords.has(key), `Duplicate node coordinate ${key} on ${t.id}`);
    coords.add(key);
    checkCycle(t.id);
    assert(techDepth(t.id) >= 0);
  }

  // Root nodes exist for every single tag
  for (const tag of TECH_TAGS) {
    assert(
      PUBLIC_TECHS.some((t) => t.tag === tag.id && t.requires.length === 0),
      `Missing root node for tag ${tag.id}`,
    );
  }

  // Closure includes transitive prereqs and never pulls in secret Synthetic Mind
  const closed = closeTechPrerequisites(['agi_recursive', SYNTHETIC_MIND_ID]);
  assert(closed.includes('data_clean'));
  assert(closed.includes('hv_power'));
  assert(closed.includes('photonic_cluster'));
  assert(!closed.includes(SYNTHETIC_MIND_ID));
});

void test('all 4 ★AGI techs enforce prerequisites, cash, AP and one-time purchases', () => {
  for (const id of AGI_TECH_IDS) {
    const tech = techById(id)!;
    // Pick a deterministic seed that avoids the 5% extinction roll during purchase check
    let safeSeed = 'agi-buy-0';
    for (let k = 0; k < 50; k++) {
      const cand = `agi-buy-${k}`;
      if (!rollAiExtinction(cand, `doom:player:${id}:1`, EXTINCTION_AGI_PROB)) {
        safeSeed = cand;
        break;
      }
    }
    const s = lab(safeSeed);
    assert.match(disabledReason(s, { type: 'tech', id })!, /前置/);
    s.technologies = [...tech.requires];
    const price = techCost(s, id);
    s.resources.cash = price - 1;
    assert.throws(() => step(s, { type: 'tech', id }), /现金/);
    s.resources.cash = price + 100;
    s.ap = 0;
    assert.throws(() => step(s, { type: 'tech', id }), /行动/);
    s.ap = 2;
    const learned = step(s, { type: 'tech', id });
    assert.equal(learned.resources.cash, 100);
    assert.equal(learned.ap, 1);
    assert.throws(() => step(learned, { type: 'tech', id }), /已解锁/);
  }
});

void test('smooth tier-free ceilings, open_distill, bci_data and doctrine discounts apply cleanly', () => {
  assert.equal(baseTechCeiling(createGame('cap-0')), 52);
  const s = researching('cap-safe');
  s.technologies = closeTechPrerequisites(['physics_dataset', 'pim_chip', 'bci_data']);
  const midCap = baseTechCeiling(s);
  assert(midCap >= 78 && midCap <= 90, `Unexpected mid ceiling: ${midCap}`);

  DIMS.forEach((d) => (s.project!.potential[d] = 30));
  const futureBefore = potential(s, 'small', ['coding', 'reasoning']);
  const n = step(s, { type: 'tech', id: 'agi_world_model' });
  if (!n.ending) {
    assert(baseTechCeiling(n) > midCap);
    assert.equal(n.project!.potential.multimodal, 42);
    assert.equal(n.project!.potential.agent, 38);
    assert(potential(n, 'small', ['coding', 'reasoning']).multimodal > futureBefore.multimodal);
  }

  // Research-oriented mission axis (LEFT = -2) discounts technology costs
  const w = lab();
  w.ideology.mission = -2;
  assert(techCost(w, 'agi_world_model') < techById('agi_world_model')!.cost);
  assert(techCost(w, 'bci_data') < techById('bci_data')!.cost);

  // Open-weight distillation lowers both research & inference cost
  const dist = lab();
  dist.technologies = ['moe', 'quantization'];
  const costBefore = researchCost(dist, 'moon');
  const dAfter = step(dist, { type: 'tech', id: 'open_distill' });
  assert(researchCost(dAfter, 'moon') < costBefore);

  // Photonic + Fusion pilot strongly raise speed & capacity
  const base = lab();
  base.technologies = closeTechPrerequisites(['pim_chip', 'smr_nuclear', 'mega_battery']);
  const spdBefore = researchSpeed(base);
  const capBefore = finances(base).capacity;
  const p1 = step(base, { type: 'tech', id: 'photonic_cluster' });
  assert(researchSpeed(p1) > spdBefore * 1.2);
  const p2 = step(p1, { type: 'tech', id: 'fusion_pilot' });
  assert(finances(p2).capacity > capBefore * 1.6);
});

void test('AGI Claim odds cap strictly at 95% for 4/4 ★AGI and scale with milestones', () => {
  const s = lab();
  s.models.push({
    id: 1,
    name: 'M1',
    month: 1,
    stability: 1,
    weird: false,
    scores: { reasoning: 70, coding: 70, multimodal: 70, agent: 70, efficiency: 70 },
    safety: 80,
    policy: { open: false, price: 'standard', free: 0 },
  });
  assert.equal(agiClaimChance(s).total, 0);

  s.resources.trust = 60;
  s.technologies = ['agi_scientist'];
  const c1 = agiClaimChance(s).total;
  s.technologies = ['agi_scientist', 'agi_world_model'];
  const c2 = agiClaimChance(s).total;
  s.technologies = ['agi_scientist', 'agi_world_model', 'agi_recursive'];
  const c3 = agiClaimChance(s).total;
  s.technologies = [...AGI_TECH_IDS, 'safety_guard'];
  s.resources.trust = 100;
  s.agiVerified = true;
  s.ideology.pacing = -2;
  const c4 = agiClaimChance(s).total;

  assert(c1 > 0 && c1 < c2 && c2 < c3 && c3 < c4);
  assert.equal(c1, 0.15);
  assert.equal(c2, 0.45);
  assert.equal(c3, 0.8);
  assert.equal(c4, 0.95, '4/4 ★AGI Claim probability must stay capped at 95%!');
});

void test('Artificial Consciousness event fires 6 months after 4/4 ★AGI from most accelerationist staff, supports accept/reject & caps utopia at 50%', () => {
  // Check exact 6-month wait constants
  assert.equal(PACES.standard.synthRevealWaitTurns * PACES.standard.monthsPerTurn, 6);
  assert.equal(PACES.epic.synthRevealWaitTurns * PACES.epic.monthsPerTurn, 6);

  // Check unified 4-axis discrete ideology probability invariants across extremes (OSGR = -2, CEAB = +2)
  const saint = lab();
  saint.resources.trust = 100;
  saint.ideology = { openness: -2, pacing: -2, governance: -2, mission: -2 };
  const saintP = syntheticMindEndingProbs(saint);
  assert(saintP.utopia <= 0.5, `Expected utopia <= 0.50, got ${saintP.utopia}`);
  assert(saintP.utopia >= 0.48, `Purest open/safe/grassroots lab should reach ~50%, got ${saintP.utopia}`);
  assert(Math.abs(saintP.utopia + saintP.mixed + saintP.dystopia - 1) < 1e-6);

  const neutral = lab();
  neutral.resources.trust = 60;
  neutral.ideology = { openness: 0, pacing: 0, governance: 0, mission: 0 };
  const neuP = syntheticMindEndingProbs(neutral);
  assert(neuP.mixed > neuP.utopia && neuP.mixed > neuP.dystopia);

  const feudal = lab();
  feudal.resources.trust = 20;
  feudal.ideology = { openness: 2, pacing: 2, governance: 2, mission: 2 };
  const feuP = syntheticMindEndingProbs(feudal);
  assert(feuP.dystopia >= 0.65);
  assert(feuP.utopia < 0.08);

  // Assign one clear most-accelerationist employee (+2 e/acc, right) & verify they propose Synthetic Mind after 6 months (2Q)
  let s = lab('synth-proposal-check');
  s.technologies = closeTechPrerequisites([...AGI_TECH_IDS]);
  s.allAgiUnlockedMonth = 10;
  s.month = 10;
  s.patience = 95;
  const staff = playerStaff(s);
  staff.forEach((emp, i) => {
    emp.ideals = [{ axis: 'pacing', target: i === 1 ? 2 : -2 }];
    emp.satisfaction = 90;
  });
  const topAccel = staff[1];
  assert.equal(mostAccelerationistTalent(s)?.id, topAccel.id);
  assert.equal(isSyntheticMindVisible(s), false);
  assert.equal(synthRevealCountdown(s), 2);
  assert.throws(() => step(s, { type: 'tech', id: SYNTHETIC_MIND_ID }), /尚未浮现/);

  // Advance 1Q (3 months): not yet triggered
  s = step(s, { type: 'endMonth' });
  assert.notEqual(s.eventId, SYNTH_PROPOSAL_EVENT_ID);
  if (!s.eventResolved) s = step(s, { type: 'event', choice: 0 });
  assert.equal(synthRevealCountdown(s), 1);

  // Advance 2nd Q (6 months total!): Paradox proposal event fires from the most accelerationist talent!
  s = step(s, { type: 'endMonth' });
  assert.equal(s.eventId, SYNTH_PROPOSAL_EVENT_ID);
  assert.equal(s.eventResolved, false);
  assert.equal(s.eventSpeakerId, topAccel.id);
  const story = resolveStoryEvent(s);
  assert(story);
  assert.equal(story.kind, 'synth');
  assert.equal(story.speaker?.id, topAccel.id);
  assert.equal(story.choices[0].tone, 'danger');
  assert(story.choices[0].text.includes('人工意识'));
  assert(story.choices[0].warning?.includes('不可控'));

  // Branch A: Accept reveals Synthetic Mind on Tech Tree!
  const accepted = step(s, { type: 'event', choice: 0 });
  assert.equal(accepted.synthDecision, 'accepted');
  assert.equal(isSyntheticMindVisible(accepted), true);

  // Branch B: Reject permanently suppresses Synthetic Mind (never appears!)
  let rejected = step(s, { type: 'event', choice: 1 });
  assert.equal(rejected.synthDecision, 'rejected');
  assert.equal(isSyntheticMindVisible(rejected), false);
  assert.equal(synthRevealCountdown(rejected), null);
  assert.throws(() => step(rejected, { type: 'tech', id: SYNTHETIC_MIND_ID }), /永久封存/);
  rejected = step(rejected, { type: 'endMonth' });
  assert.notEqual(rejected.eventId, SYNTH_PROPOSAL_EVENT_ID);
  assert.equal(isSyntheticMindVisible(rejected), false);

  // Empirical sanity check on fixed 5% & 20% extinction rates
  let hits5 = 0;
  let hits20 = 0;
  const modesSeen = new Set<string>();
  for (let i = 0; i < 2000; i++) {
    const r5 = rollAiExtinction(`s-${i}`, 'k5', EXTINCTION_AGI_PROB);
    if (r5) {
      hits5++;
      modesSeen.add(r5);
    }
    if (rollAiExtinction(`s-${i}`, 'k20', EXTINCTION_SYNTH_PROB)) hits20++;
  }
  assert(hits5 >= 65 && hits5 <= 135, `Expected ~100/2000 for 5% roll, got ${hits5}`);
  assert(hits20 >= 330 && hits20 <= 470, `Expected ~400/2000 for 20% roll, got ${hits20}`);
  assert.equal(modesSeen.size, 3, 'All 3 extinction modes must occur');
});
