import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, disabledReason } from '../src/game/engine';
import { DIMS, END_DATE, PACES, START_DATE, VERSION, share, type OriginId } from '../src/game/state';
import { ORIGINS } from '../src/game/content/origins';
import {
  IDEOLOGY_AXES,
  IDEOLOGY_STEPS,
  ORIGIN_IDEOLOGY,
  createNeutralIdeology,
  describeAxisActiveModifiers,
  diagnoseSect,
  ideologyEffects,
  ideologyPoleStrength,
  isOpenGrassroots,
} from '../src/game/content/ideology';
import {
  DIRECT_ACTION_EVENT_ID,
  MANIFESTO_EVENTS,
  resolveStoryEvent,
} from '../src/game/content/story-events';
import {
  ORIGIN_EVENTS,
  currentEvent,
  effectiveChoice,
} from '../src/game/content/origin-events';
import { endingFor } from '../src/game/content/endings';
import {
  researchCost,
  researchSpeed,
  techCost,
} from '../src/game/systems/research';
import { SECURITY_TECH_IDS } from '../src/game/content/techs';
import { directActionCashPreview } from '../src/game/systems/origins';
import { playerStaff, rivalStaff } from '../src/game/systems/talents';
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

void test('campaigns span 2022–2036 (14 years) in both Standard (56Q) and Epic (168M) paces', () => {
  const std = createGame('calendar');
  assert.equal(std.version, VERSION);
  assert.equal(std.pace, 'standard');
  assert.equal(std.origin, 'garage');
  assert.equal(duration(std), 56);
  assert.equal(gameDate(std), START_DATE);
  assert.equal(dateLabel(1, 'standard'), '2022 Q1');
  assert.equal(dateLabel(56, 'standard'), '2035 Q4');
  assert.equal(dateAtTurn(57, 'standard'), END_DATE);

  const epic = createGame('calendar', 'Epic', 'E', 'free', 'garage', 'epic');
  assert.equal(duration(epic), 168);
  assert.equal(dateAtTurn(1, 'epic'), '2022-01-01');
  assert.equal(dateAtTurn(168, 'epic'), '2035-12-01');
  assert.equal(dateAtTurn(169, 'epic'), '2036-01-01');

  assert.equal(ORIGINS.length, 7);
  for (let i = 1; i < ORIGINS.length; i++) {
    assert(
      ORIGINS[i].difficulty >= ORIGINS[i - 1].difficulty,
      `ORIGINS must be sorted ascending by difficulty: ${ORIGINS[i - 1].id} -> ${ORIGINS[i].id}`,
    );
  }
  for (const o of ORIGINS) {
    const s = createGame('calendar', 'Test', 'T', 'free', o.id, 'standard');
    assert.equal(s.resources.cash, o.resources.cash);
    assert.equal(s.resources.compute, o.resources.compute);
    assert.equal(s.resources.hype, o.resources.hype);
    assert.equal(s.resources.trust, o.resources.trust);
    assert.deepEqual(s.ideology, ORIGIN_IDEOLOGY[o.id]);
    assert(s.resources.talent > 0);
    const staffCount = s.talents.filter((t) => t.employer === 'player').length;
    if (o.id === 'hacker') assert.equal(staffCount, 2);
    else assert(staffCount >= 3);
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
  const rescued = step(poor, { type: 'act', action: 'marketing' });
  assert.equal(rescued.resources.cash, 225);
  assert(rescued.originState.bailoutUsed);

  // University insights & product manager
  let lab = createGame('lab', 'Lab', 'L', 'free', 'university');
  lab = step(lab, { type: 'tech', id: 'long_context' });
  assert.equal(lab.originState.insights, 1);
  lab = step(lab, { type: 'origin', skill: 'productManager' });
  assert(lab.originState.productGapClosed);

  // Chipmaker tapeout, compute discount, GPU-shortage immunity & non-infra tech penalty
  const chip = project('chipmaker', 'chip-test', 'standard');
  chip.project!.potential.efficiency = 40;
  const chipBefore = chip.resources.compute;
  const chipTape = step(chip, { type: 'origin', skill: 'tapeout' });
  assert.equal(chipTape.resources.compute, chipBefore + 14);
  assert.equal(chipTape.project!.potential.efficiency, 44);
  assert.equal(chipTape.ap, chip.ap); // 0 AP!
  assert.throws(() => step(chipTape, { type: 'origin', skill: 'tapeout' }), /冷却/);
  const chipShortage = createGame('chip-gpu', 'C', 'C', 'free', 'chipmaker');
  chipShortage.environment.gpu = 1.25;
  const normalShortage = createGame('chip-gpu', 'G', 'G', 'free', 'garage');
  normalShortage.environment.gpu = 1.25;
  assert(researchCost(chipShortage, 'medium') < researchCost(normalShortage, 'medium'));
  assert(techCost(chipShortage, 'data_clean') > techCost(normalShortage, 'data_clean'));

  // Quant alpha skill & setup/inference efficiency
  const q = project('quant', 'quant-test', 'standard');
  q.project!.work = 40;
  const qCashBefore = q.resources.cash;
  const qAfter = step(q, { type: 'origin', skill: 'alpha' });
  assert(qAfter.resources.cash > qCashBefore + 30);
  assert(qAfter.project!.work < 40);
  assert.throws(() => step(qAfter, { type: 'origin', skill: 'alpha' }), /冷却/);

  // Renamed Hacker Collective: no fundraising or rogue before formalizing; Direct Action heist + global tech leak + PR event!
  const hackerOrigin = ORIGINS.find((o) => o.id === 'hacker')!;
  assert.equal(hackerOrigin.name, '黑客团体');
  let hacker = createGame('hack', 'H', 'H', 'free', 'hacker');
  assert.equal(hacker.resources.cash, 48);
  assert.equal(hacker.resources.trust, 18);
  assert.throws(() => step(hacker, { type: 'act', action: 'finance' }), /无法融资/);
  const hackerProj = project('hacker', 'hack-proj', 'standard');
  assert.throws(() => step(hackerProj, { type: 'origin', skill: 'rogue' }), /正规化/);
  // Open + Grassroots rivals ('deep' and 'common') are strictly protected from Direct Action!
  assert(isOpenGrassroots(hacker.rivals.find((r) => r.id === 'deep')!.ideology));
  assert(isOpenGrassroots(hacker.rivals.find((r) => r.id === 'common')!.ideology));
  assert.throws(
    () => step(hacker, { type: 'origin', skill: 'directAction', rivalId: 'deep' }),
    /开源普惠/,
  );
  // Seed target rival 'crown' with a proprietary tech, execute Direct Action
  const crown = hacker.rivals.find((r) => r.id === 'crown')!;
  crown.technologies = ['data_clean', 'long_context'];
  crown.coreTechs = 2;
  const crownCashBefore = crown.cash;
  const crownTrustBefore = crown.trust;
  const crownHypeBefore = crown.hype;
  const hacked = step(hacker, {
    type: 'origin',
    skill: 'directAction',
    rivalId: 'crown',
  });
  const rep = hacked.directActionReport!;
  assert.equal(rep.outcome, 'success');
  assert.equal(rep.stolenCash, Math.round(crownCashBefore * 0.15)); // exact 15% heist!
  assert.equal(rep.targetBankrupted, false);
  assert.equal(hacked.resources.cash, 48 + rep.stolenCash);
  assert.equal(hacked.rivals.find((r) => r.id === 'crown')!.cash, crownCashBefore - rep.stolenCash);
  assert(rep.leakedTechId === 'data_clean' || rep.leakedTechId === 'long_context');
  // Disclosed tech is forced open to EVERY company (player + all rivals)!
  assert(hacked.technologies.includes(rep.leakedTechId!));
  for (const r of hacked.rivals) {
    assert(r.technologies.includes(rep.leakedTechId!), `Rival ${r.id} missing leaked tech`);
  }
  // Global broadcast story event pops up immediately
  assert.equal(hacked.eventId, DIRECT_ACTION_EVENT_ID);
  assert.equal(hacked.eventResolved, false);
  assert.equal(resolveStoryEvent(hacked)?.kind, 'hack');
  // Target PR event resolved (trust hit + either apologize recovery or deny drop, hype rises)
  const crownAfter = hacked.rivals.find((r) => r.id === 'crown')!;
  assert(crownAfter.trust < crownTrustBefore);
  assert(crownAfter.hype > crownHypeBefore);
  if (rep.prResponse === 'apologize') {
    assert(rep.prTrustDelta > 0 && rep.prHypeDelta >= 8);
  }
  // Verify across multiple seeds that target PR 'apologize' branch occurs & recovers trust + raises hype
  let sawApology = false;
  for (let i = 0; i < 20 && !sawApology; i++) {
    const tRun = createGame(`pr-seed-${i}`, 'H', 'H', 'free', 'hacker');
    const titan = tRun.rivals.find((r) => r.id === 'titan')!;
    titan.technologies = ['data_clean'];
    const out = step(tRun, { type: 'origin', skill: 'directAction', rivalId: 'titan' });
    if (out.directActionReport?.prResponse === 'apologize') {
      sawApology = true;
      assert.equal(out.directActionReport.prTrustDelta, 6);
      assert.equal(out.directActionReport.prHypeDelta, 10);
    }
  }
  assert(sawApology, 'Expected at least one target company to apologize sincerely in PR event');
  // Self cost & long cooldown
  assert.equal(hacked.resources.trust, 6); // 18 - 12
  assert.equal(hacked.resources.hype, 46); // 30 + 16
  assert.equal(
    hacked.originState.skillReadyMonth,
    1 + PACES.standard.directActionCooldown,
  );
  hacked.ap = 2;
  hacked.resources.trust = 30;
  assert.throws(
    () => step(hacked, { type: 'origin', skill: 'directAction', rivalId: 'titan' }),
    /冷却/,
  );

  // Direct Action $20M extraction floor & instant bankruptcy elimination below $20M!
  assert.deepEqual(directActionCashPreview(700), { stolen: 105, bankrupts: false });
  assert.deepEqual(directActionCashPreview(100), { stolen: 20, bankrupts: false });
  assert.deepEqual(directActionCashPreview(20), { stolen: 20, bankrupts: false });
  assert.deepEqual(directActionCashPreview(19.9), { stolen: 19, bankrupts: true });
  assert.deepEqual(directActionCashPreview(14), { stolen: 14, bankrupts: true });
  assert.deepEqual(directActionCashPreview(0), { stolen: 0, bankrupts: true });

  const floorRun = createGame('hack-floor', 'H', 'H', 'free', 'hacker');
  floorRun.rivals.find((r) => r.id === 'crown')!.cash = 100;
  const floorAfter = step(floorRun, { type: 'origin', skill: 'directAction', rivalId: 'crown' });
  assert.equal(floorAfter.directActionReport?.stolenCash, 20);
  assert.equal(floorAfter.directActionReport?.targetBankrupted, false);
  assert.equal(floorAfter.rivals.find((r) => r.id === 'crown')!.cash, 80);

  const koRun = createGame('hack-ko', 'H', 'H', 'free', 'hacker');
  const koTarget = koRun.rivals.find((r) => r.id === 'crown')!;
  koTarget.cash = 14;
  koTarget.technologies = ['data_clean'];
  const crownStaffIds = rivalStaff(koRun, 'crown').map((t) => t.id);
  assert(crownStaffIds.length > 0);
  const koAfter = step(koRun, { type: 'origin', skill: 'directAction', rivalId: 'crown' });
  assert.equal(koAfter.directActionReport?.outcome, 'success');
  assert.equal(koAfter.directActionReport?.targetBankrupted, true);
  assert.equal(koAfter.directActionReport?.stolenCash, 14);
  assert.equal(koAfter.directActionReport?.prResponse, 'bankrupt');
  assert.equal(koAfter.rivals.some((r) => r.id === 'crown'), false);
  assert.equal(koAfter.resources.cash, 48 + 14);
  // Displaced rival employees return to unified talent pool & market shares still sum to 100%!
  for (const tid of crownStaffIds) {
    assert.equal(koAfter.talents.find((t) => t.id === tid)?.employer, 'pool');
  }
  for (const seg of ['developers', 'consumers', 'enterprise'] as const) {
    assert.equal(koAfter.market[seg].crown, undefined);
    const total = Object.values(koAfter.market[seg]).reduce((a, b) => a + b, 0);
    assert(Math.abs(total - 100) < 1e-6, `Market ${seg} sum = ${total}`);
  }

  // 4 Security Technologies raise Direct Action failure rate to 80%; failure yields ZERO gains, -20 trust & arrests 1 random employee!
  let failCount = 0;
  let checkedFailDetail = false;
  for (let i = 0; i < 400; i++) {
    const fRun = createGame(`sec-fail-${i}`, 'H', 'H', 'free', 'hacker');
    fRun.resources.trust = 50;
    const tRival = fRun.rivals.find((r) => r.id === 'crown')!;
    tRival.technologies = [...SECURITY_TECH_IDS, 'data_clean'];
    const cashBefore = fRun.resources.cash;
    const hypeBefore = fRun.resources.hype;
    const rivalCashBefore = tRival.cash;
    const rivalTrustBefore = tRival.trust;
    const staffBefore = playerStaff(fRun).length;
    const totalTalentsBefore = fRun.talents.length;
    const out = step(fRun, { type: 'origin', skill: 'directAction', rivalId: 'crown' });
    if (out.directActionReport?.outcome === 'failed') {
      failCount++;
      if (!checkedFailDetail) {
        checkedFailDetail = true;
        assert.equal(out.directActionReport.securityTechCount, 4);
        assert.equal(out.directActionReport.failChance, 0.8);
        assert.equal(out.directActionReport.stolenCash, 0);
        assert.equal(out.directActionReport.leakedTechId, null);
        assert.equal(out.resources.cash, cashBefore);
        assert.equal(out.resources.hype, hypeBefore);
        assert.equal(out.resources.trust, 30); // 50 - 20
        assert.equal(out.technologies.length, 0);
        assert.equal(out.rivals.find((r) => r.id === 'crown')!.cash, rivalCashBefore);
        assert.equal(out.rivals.find((r) => r.id === 'crown')!.trust, rivalTrustBefore);
        // 1 random employee permanently removed (arrested, NOT returned to pool!)
        assert.equal(playerStaff(out).length, staffBefore - 1);
        assert.equal(out.talents.length, totalTalentsBefore - 1);
        assert(out.directActionReport.arrestedTalentName);
        const failStory = resolveStoryEvent(out)!;
        assert.equal(failStory.kind, 'hack');
        for (const ch of failStory.choices) {
          assert.equal(Object.keys(ch.effects).length, 0, 'Failed hack event must grant zero benefits');
        }
      }
    }
  }
  const failRate = failCount / 400;
  assert(
    failRate >= 0.72 && failRate <= 0.88,
    `Expected ~80% failure rate with 4 security techs, got ${(failRate * 100).toFixed(1)}%`,
  );
  assert(checkedFailDetail);

  // Regulatory penalty 1.75x before incorporation, $28M incorporation unlocks finance & rogue and disables directAction
  hacker = createGame('hack', 'H', 'H', 'free', 'hacker');
  const leak = ORIGIN_EVENTS.hacker[1];
  const beforeInc = effectiveChoice(hacker, leak, 0);
  assert.equal(beforeInc.effects.cash, -14);
  assert.equal(effectiveChoice(hacker, leak, 1).effects.trust, -14);
  let inc = step(hacker, { type: 'origin', skill: 'incorporate' });
  assert(inc.originState.formalized);
  assert.equal(inc.resources.cash, 20);
  assert.equal(effectiveChoice(inc, leak, 0).effects.cash, -8);
  assert.throws(
    () => step(inc, { type: 'origin', skill: 'directAction', rivalId: 'crown' }),
    /邪道优化/,
  );
  inc = step(inc, { type: 'act', action: 'finance' });
  assert(inc.resources.cash > 20);
  inc.ap = 2;
  inc = step(inc, {
    type: 'start',
    name: 'something.zip',
    scale: 'small',
    focus: ['reasoning', 'agent'],
  });
  const rogued = step(inc, { type: 'origin', skill: 'rogue' });
  assert.equal(rogued.project!.trainingMultiplier, 0.45);

  // Origin events fire on schedule and stay isolated
  let ev = createGame('events-check', 'E', 'E', 'free', 'garage', 'standard');
  for (let i = 1; i < PACES.standard.originEventEvery; i++) {
    if (!ev.eventResolved) ev = step(ev, { type: 'event', choice: 1 });
    ev = step(ev, { type: 'endMonth' });
  }
  assert(ORIGIN_EVENTS.garage.some((e) => e.id === currentEvent(ev)?.id));

  // Unified 4-axis ideology & 4-letter MBTI AI Sect diagnosis + 4 Manifesto events
  assert.equal(IDEOLOGY_AXES.length, 4);
  assert.equal(MANIFESTO_EVENTS.length, 4);
  const full = play('charter-full', 'balanced', 'corporate', 'standard');
  const zhSect = diagnoseSect(full, 'zh');
  const enSect = diagnoseSect(full, 'en');
  assert.equal(zhSect.code.length, 4);
  assert(!/\p{Script=Han}/u.test(enSect.title));
  assert.equal(new Set(full.seenEvents).size, full.seenEvents.length);

  // Open-source AGI special variant
  const oss = createGame('oss', 'OSS', 'O', 'free', 'opensource');
  oss.openReleases = 3;
  oss.ending = 'agi';
  assert.equal(endingFor(oss)?.title, 'git clone AGI');

  // All 7 origins can finish a standard campaign cleanly
  for (const o of ORIGINS) {
    const done = play(`origin-${o.id}`, 'profit', o.id, 'standard');
    assert(done.ending);
    assert(share(done) >= 0);
    for (const m of done.models) {
      for (const d of DIMS) assert(m.scores[d] >= 0 && m.scores[d] <= 99);
    }
  }
});

void test('ideology spectrum has 5 discrete slots with OSGR on the left, CEAB on the right, neutral center 0, and double-edged modifiers', () => {
  assert.deepEqual([...IDEOLOGY_STEPS], [-2, -1, 0, 1, 2]);
  // Verify OSGR on LEFT (negCode) and CEAB on RIGHT (posCode)
  assert.equal(IDEOLOGY_AXES.map((a) => a.negCode).join(''), 'OSGR');
  assert.equal(IDEOLOGY_AXES.map((a) => a.posCode).join(''), 'CEAB');

  assert.equal(ideologyPoleStrength(0), 0);
  assert.equal(ideologyPoleStrength(-1), 0.5);
  assert.equal(ideologyPoleStrength(1), 0.5);
  assert.equal(ideologyPoleStrength(-2), 1);
  assert.equal(ideologyPoleStrength(2), 1);

  // All 7 origins use strict discrete values in [-2, -1, 0, 1, 2]
  for (const o of ORIGINS) {
    for (const ax of IDEOLOGY_AXES) {
      assert(IDEOLOGY_STEPS.includes(ORIGIN_IDEOLOGY[o.id][ax.id]), `${o.id}.${ax.id}`);
    }
  }

  // Every axis at -2, -1, +1, +2 exposes BOTH pros and cons; 0 is strictly neutral
  for (const ax of IDEOLOGY_AXES) {
    const neu = describeAxisActiveModifiers(ax.id, 0, 'zh');
    assert.equal(neu.pole, 'neutral');
    assert.equal(neu.intensityPct, 0);
    assert.equal(neu.pros.length, 0);
    assert.equal(neu.cons.length, 0);
    for (const val of [-2, -1, 1, 2] as const) {
      const zh = describeAxisActiveModifiers(ax.id, val, 'zh');
      const en = describeAxisActiveModifiers(ax.id, val, 'en');
      assert(zh.pros.length >= 2 && zh.cons.length >= 2, `${ax.id}@${val}`);
      assert(en.pros.length >= 2 && en.cons.length >= 2, `${ax.id}@${val} en`);
      assert(!/\p{Script=Han}/u.test([...en.pros, ...en.cons].join(' ')));
    }
  }

  // Spot-check OSGR (left = -2) & CEAB (right = +2) double-edged mechanics
  const open = ideologyEffects({ ...createNeutralIdeology(), openness: -2 });
  assert(open.openBlastBonus >= 12 && open.devOpenAppeal > 1.3 && open.techCostMult < 0.95);
  assert(open.openMonetizationMult < 0.6 && open.openRivalLeak > 0.15 && open.closedLaunchHypePenalty >= 5);

  const closed = ideologyEffects({ ...createNeutralIdeology(), openness: 2 });
  assert(closed.closedRevenueMult > 1.2 && closed.rivalCatchupBrake < 0.75);
  assert(closed.devClosedAppeal < 0.85 && closed.extraHypeDecay >= 2 && closed.openPivotPatiencePenalty >= 6);

  const safe = ideologyEffects({ ...createNeutralIdeology(), pacing: -2 });
  assert(safe.launchSafetyBonus >= 14 && safe.safetyActionBonus >= 6 && safe.claimSafetyBonus >= 0.07);
  assert(safe.researchSpeedMult < 0.9 && safe.trainingCostMult > 1.1 && safe.extraHypeDecay >= 1);

  const accel = ideologyEffects({ ...createNeutralIdeology(), pacing: 2 });
  assert(accel.researchSpeedMult > 1.2 && accel.moonCostMult < 0.85 && accel.accelBlastBonus >= 5);
  assert(accel.launchSafetyBonus <= -12 && accel.safetyActionBonus <= -3 && accel.claimSafetyBonus <= -0.04);

  const grass = ideologyEffects({ ...createNeutralIdeology(), governance: -2 });
  assert(grass.consumerAppealMult > 1.3 && grass.marketingMult > 1.25 && grass.allyCostMult < 0.6);
  assert(grass.serverLoadMult > 1.15 && grass.enterpriseAppealMult < 0.85 && grass.poachSuccessBonus < 0);

  const elite = ideologyEffects({ ...createNeutralIdeology(), governance: 2 });
  assert(elite.enterpriseAppealMult > 1.35 && elite.snipeCostMult < 0.65 && elite.poachSuccessBonus > 0.1);
  assert(elite.consumerAppealMult < 0.8 && elite.allyCostMult > 1.45 && elite.rivalAggroBonus > 0.1);

  const sci = ideologyEffects({ ...createNeutralIdeology(), mission: -2 });
  assert(sci.techCostMult < 0.78 && sci.ceilingOffset >= 3 && sci.techPotentialExtra >= 2);
  assert(sci.revenueMult < 0.88 && sci.fundingMult < 0.9 && sci.lossPatiencePenalty >= 2 && sci.techRivalLeak > 0.1);

  const biz = ideologyEffects({ ...createNeutralIdeology(), mission: 2 });
  assert(biz.revenueMult > 1.2 && biz.fundingMult > 1.2 && biz.turnPatienceBonus >= 1);
  assert(biz.techCostMult > 1.18 && biz.ceilingOffset <= -2 && biz.moonCostMult > 1.1);
});
