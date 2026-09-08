import {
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
      weights[r.id] = appeal(
        r.scores,
        r.safety,
        r.id === 'titan' ? 85 : 65,
        55,
        55,
        r.policy,
        segment,
      );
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
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    for (const id of Object.keys(weights))
      s.market[segment][id] =
        s.market[segment][id] * (1 - inertia) +
        (weights[id] / total) * 100 * inertia;
    // Keep exact conservation without accumulated display rounding.
    const sum = Object.values(s.market[segment]).reduce((a, b) => a + b, 0);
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
  const size = (0.7 + s.month * 0.065) * s.environment.demand;
  const weight =
    s.market.developers.player * 0.5 +
    s.market.consumers.player * 0.6 +
    s.market.enterprise.player;
  const load = m ? weight * (1 + m.policy.free / 100) : 0;
  const capacity =
    s.resources.compute *
    (0.8 + (m?.scores.efficiency ?? 30) / 100) *
    (1 + s.optimizations * 0.1);
  const served = load ? Math.min(1, capacity / load) : 1;
  const monetization = m
    ? (0.4 + PRICE_VALUE[m.policy.price] * 0.6) *
      (m.policy.open ? 0.7 : 1) *
      (1 - m.policy.free / 100)
    : 0;
  const revenue = round(weight * size * monetization * served);
  const fixed = 3.5 + s.resources.talent * 0.32 + s.resources.compute * 0.11;
  const inference =
    load *
    0.12 *
    (1 - (m?.scores.efficiency ?? 30) / 150) *
    0.9 ** s.optimizations;
  const training = s.project
    ? { small: 2, medium: 4, moon: 7 }[s.project.scale] * s.environment.gpu
    : 0;
  return {
    revenue,
    expense: round(fixed + inference + training),
    capacity: round(capacity),
    load: round(load),
  };
}
