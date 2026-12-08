import { technologyEffects } from './technology';
import { eraCostMultiplier } from './research';
import { playerPayroll, teamTraitBonuses } from './talents';
import { duration } from '../presentation';
import { ideologyEffects } from '../content/ideology';
import {
  PACES,
  average,
  round,
  type GameState,
  type Policy,
  type Scores,
  type Segment,
} from '../state';

export const PRICE_VALUE = { low: 0.45, standard: 1, premium: 1.42 };

export function appeal(
  scores: Scores,
  safety: number,
  trust: number,
  hype: number,
  product: number,
  policy: Policy,
  segment: Segment,
  freeBoost = 0.007,
): number {
  const price = PRICE_VALUE[policy.price];
  let quality = 0;
  if (segment === 'developers')
    quality =
      scores.coding * 0.48 +
      scores.agent * 0.19 +
      scores.efficiency * 0.22 +
      product * 0.11;
  if (segment === 'consumers')
    quality =
      average(scores) * 0.28 +
      scores.multimodal * 0.34 +
      scores.efficiency * 0.18 +
      hype * 0.12 +
      product * 0.08;
  if (segment === 'enterprise')
    quality =
      scores.agent * 0.27 +
      safety * 0.28 +
      trust * 0.22 +
      scores.reasoning * 0.12 +
      product * 0.11;
  const priceFactor =
    segment === 'enterprise'
      ? 1 / (0.78 + price * 0.22)
      : 1 / (0.54 + price * 0.46);
  const openFactor = policy.open ? (segment === 'developers' ? 1.36 : 1.08) : 1;
  return (
    Math.max(1, quality) ** 3 *
    priceFactor *
    openFactor *
    (0.85 + (product / 100) ** 2 * 0.8) *
    (1 + policy.free * freeBoost)
  );
}

export function updateMarket(s: GameState, inertia = 0.45): void {
  const model = s.models.at(-1);
  const ideo = ideologyEffects(s.ideology);
  const freeBoost = ideo.freeBoost;
  for (const segment of [
    'developers',
    'consumers',
    'enterprise',
  ] as Segment[]) {
    const weights: Record<string, number> = {};
    for (const r of s.rivals)
      weights[r.id] =
        appeal(r.scores, r.safety, r.trust, r.hype, 55, r.policy, segment) *
        (r.segments?.[segment] ?? 1) *
        (r.marketPush?.segment === segment && s.month < r.marketPush.untilMonth
          ? r.marketPush.multiplier
          : 1);
    weights.player = model
      ? appeal(
          model.scores,
          model.safety,
          s.resources.trust,
          s.resources.hype,
          s.product,
          model.policy,
          segment,
          freeBoost,
        )
      : 0;
    if (model) {
      weights.player *=
        1 +
        Math.min(1.15, s.models.length * 0.03 + s.technologies.length * 0.026);
      weights.player *= ideo.productAppealMult;
      if (model.policy.open && segment === 'developers')
        weights.player *= ideo.devOpenAppeal;
      if (!model.policy.open && segment === 'developers')
        weights.player *= ideo.devClosedAppeal;
      if (segment === 'consumers') weights.player *= ideo.consumerAppealMult;
      if (segment === 'enterprise') weights.player *= ideo.enterpriseAppealMult;
      if (
        s.origin === 'university' &&
        !s.originState.productGapClosed &&
        segment === 'consumers'
      )
        weights.player *= 0.8;
      if (
        s.origin === 'hacker' &&
        (!s.originState.formalized || s.resources.trust < 60) &&
        segment === 'enterprise'
      )
        weights.player *= 0.03;
      if (s.origin === 'opensource') {
        weights.player *=
          1 + 0.36 * Math.log1p(s.originState.contributors / 10);
        if (model.policy.open && segment === 'developers') weights.player *= 1.65;
      }
      if (s.month < (s.claimPenaltyUntil ?? 0) && segment === 'enterprise') {
        weights.player *= 0.6;
      }
    }
    const activeIds = new Set(Object.keys(weights));
    for (const stale of Object.keys(s.market[segment])) {
      if (!activeIds.has(stale)) delete s.market[segment][stale];
    }
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    if (total <= 0) {
      const shareEach = 100 / Math.max(1, activeIds.size);
      for (const id of activeIds) s.market[segment][id] = shareEach;
      continue;
    }
    for (const id of activeIds)
      s.market[segment][id] =
        (s.market[segment][id] ?? 0) * (1 - inertia) +
        (weights[id] / total) * 100 * inertia;
    const sum = [...activeIds].reduce(
      (a, id) => a + s.market[segment][id],
      0,
    );
    if (sum > 0) {
      for (const id of activeIds) s.market[segment][id] *= 100 / sum;
    } else {
      const shareEach = 100 / Math.max(1, activeIds.size);
      for (const id of activeIds) s.market[segment][id] = shareEach;
    }
  }
}

export function finances(s: GameState): {
  revenue: number;
  expense: number;
  payroll: number;
  capacity: number;
  load: number;
} {
  const m = s.models.at(-1);
  const c = s.originState.contributors;
  const technology = technologyEffects(s);
  const traits = teamTraitBonuses(s);
  const progress = s.month / duration(s);
  const eraMult = eraCostMultiplier(s);
  const paceScale = PACES[s.pace].cashflowMultiplier;

  const ideo = ideologyEffects(s.ideology);
  const size = (0.82 + progress * 1.72) * s.environment.demand;
  const weight =
    s.market.developers.player * 0.5 +
    s.market.consumers.player * 0.6 +
    s.market.enterprise.player * ideo.enterpriseRevWeight;
  const load = m
    ? weight * (1 + m.policy.free / 100) * ideo.serverLoadMult
    : 0;

  const contribCap = 1 + 0.38 * Math.log1p(c / 8);
  const contribInf = 1 + 0.28 * Math.log1p(c / 8);
  const contribSponsor = 4.5 * Math.log1p(c / 6);

  const capacity =
    s.resources.compute *
    (0.8 + (m?.scores.efficiency ?? 30) / 100) *
    (1 + s.optimizations * 0.1) *
    contribCap *
    (m?.stability ?? 1) *
    technology.capacity;
  const served = load ? Math.min(1, capacity / load) : 1;

  const openMonetization = m?.policy.open
    ? ideo.openMonetizationMult
    : ideo.closedRevenueMult;
  const monetization = m
    ? (0.4 + PRICE_VALUE[m.policy.price] * 0.6) *
      openMonetization *
      ideo.revenueMult *
      (1 - m.policy.free / 100)
    : 0;
  const originIncome =
    s.origin === 'university' && !s.originState.productGapClosed
      ? 0.75
      : s.origin === 'opensource'
        ? 0.72
        : 1;
  const revenue = round(
    (weight * size * monetization * served * originIncome + contribSponsor) *
      paceScale,
  );

  // Real entity staff payroll replaces abstract talent multiplier!
  const payroll = round(playerPayroll(s) * paceScale);
  const fixedScale = 0.7 + eraMult * 0.35;
  const infraFixed = (3.4 + s.resources.compute * 0.14) * fixedScale;
  const inference =
    (load *
      0.13 *
      (1 - (m?.scores.efficiency ?? 30) / 150) *
      0.9 ** s.optimizations *
      technology.inferenceCost *
      traits.inferenceMult *
      (s.origin === 'quant' ? 0.78 : 1)) /
    contribInf;
  const gpu =
    s.origin === 'chipmaker' ? Math.min(1, s.environment.gpu) : s.environment.gpu;
  const training = s.project
    ? { small: 2.5, medium: 5, moon: 9 }[s.project.scale] *
      eraMult *
      gpu *
      ideo.trainingCostMult *
      s.project.trainingMultiplier *
      (s.originState.priorityMonth === s.month ? 0.5 : 1) *
      (s.originState.tapeoutMonth === s.month ? 0.6 : 1)
    : 0;
  return {
    revenue,
    payroll,
    expense: round(payroll + (infraFixed + inference + training) * paceScale),
    capacity: round(capacity),
    load: round(load),
  };
}
