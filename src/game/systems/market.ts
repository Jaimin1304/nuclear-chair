import { technologyEffects } from './technology';
import { duration } from '../presentation';
import {
  PACES,
  average,
  round,
  type GameState,
  type Policy,
  type Scores,
  type Segment,
} from '../state';

export const PRICE_VALUE = { low: 0.45, standard: 1, premium: 1.8 };

export function appeal(
  scores: Scores,
  safety: number,
  trust: number,
  hype: number,
  product: number,
  policy: Policy,
  segment: Segment,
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
      ? 1 / (0.85 + price * 0.15)
      : 1 / (0.6 + price * 0.4);
  const openFactor = policy.open ? (segment === 'developers' ? 1.36 : 1.08) : 1;
  return (
    Math.max(1, quality) ** 3 *
    priceFactor *
    openFactor *
    (0.85 + (product / 100) ** 2 * 0.8) *
    (1 + policy.free * 0.007)
  );
}

export function updateMarket(s: GameState, inertia = 0.45): void {
  const model = s.models.at(-1);
  for (const segment of [
    'developers',
    'consumers',
    'enterprise',
  ] as Segment[]) {
    const weights: Record<string, number> = {};
    for (const r of s.rivals)
      weights[r.id] =
        appeal(
          r.scores,
          r.safety,
          r.trust,
          r.hype,
          55,
          r.policy,
          segment,
        ) *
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
        )
      : 0;
    if (model) {
      weights.player *=
        1 +
        Math.min(1.5, s.models.length * 0.035 + s.technologies.length * 0.03);
      if (
        s.origin === 'university' &&
        !s.originState.productGapClosed &&
        segment === 'consumers'
      )
        weights.player *= 0.8;
      if (
        s.origin === 'hacker' &&
        (!s.originState.formalized || s.resources.trust < 55) &&
        segment === 'enterprise'
      )
        weights.player *= 0.03;
      if (s.origin === 'opensource') {
        weights.player *=
          1 + Math.min(2, s.originState.contributors * 0.015);
        if (model.policy.open && segment === 'developers') weights.player *= 2;
      }
    }
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    for (const id of Object.keys(weights))
      s.market[segment][id] =
        (s.market[segment][id] ?? 0) * (1 - inertia) +
        (weights[id] / total) * 100 * inertia;
    const sum = Object.keys(weights).reduce(
      (a, id) => a + s.market[segment][id],
      0,
    );
    for (const id of Object.keys(weights)) s.market[segment][id] *= 100 / sum;
  }
}

export function finances(s: GameState): {
  revenue: number;
  expense: number;
  capacity: number;
  load: number;
} {
  const m = s.models.at(-1);
  const contributors = s.originState.contributors;
  const technology = technologyEffects(s);
  const progress = s.month / duration(s);
  const paceScale = PACES[s.pace].cashflowMultiplier;
  const size = (0.75 + progress * 4.2) * s.environment.demand;
  const weight =
    s.market.developers.player * 0.5 +
    s.market.consumers.player * 0.6 +
    s.market.enterprise.player;
  const load = m ? weight * (1 + m.policy.free / 100) : 0;
  const capacity =
    s.resources.compute *
    (0.8 + (m?.scores.efficiency ?? 30) / 100) *
    (1 + s.optimizations * 0.1) *
    (1 + Math.min(2.5, contributors * 0.015)) *
    (m?.stability ?? 1) *
    technology.capacity;
  const served = load ? Math.min(1, capacity / load) : 1;
  const monetization = m
    ? (0.4 + PRICE_VALUE[m.policy.price] * 0.6) *
      (m.policy.open ? 0.7 : 1) *
      (1 - m.policy.free / 100)
    : 0;
  const originIncome =
    s.origin === 'university' && !s.originState.productGapClosed
      ? 0.75
      : s.origin === 'opensource'
        ? 0.65
        : 1;
  const revenue = round(
    (weight * size * monetization * served * originIncome +
      Math.min(18, contributors * 0.08)) *
      paceScale,
  );
  const fixed = 3.5 + s.resources.talent * 0.32 + s.resources.compute * 0.11;
  const inference =
    (load *
      0.12 *
      (1 - (m?.scores.efficiency ?? 30) / 150) *
      0.9 ** s.optimizations *
      technology.inferenceCost) /
    (1 + Math.min(2, contributors * 0.01));
  const training = s.project
    ? { small: 2, medium: 4, moon: 7 }[s.project.scale] *
      s.environment.gpu *
      s.project.trainingMultiplier *
      (s.originState.priorityMonth === s.month ? 0.5 : 1)
    : 0;
  return {
    revenue,
    expense: round((fixed + inference + training) * paceScale),
    capacity: round(capacity),
    load: round(load),
  };
}
