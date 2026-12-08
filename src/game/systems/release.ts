import {
  PACES,
  average,
  clamp,
  round,
  share,
  type GameState,
  type Policy,
} from '../state';
import { ideologyEffects, shiftIdeology } from '../content/ideology';
import { projectedScores } from './research';
import { PRICE_VALUE, updateMarket } from './market';
import { tntYield } from '../presentation';
import { reactToPlayerRelease } from './rivals';

function rivalAverageShare(s: GameState, id: string) {
  return (
    ((s.market.developers[id] ?? 0) +
      (s.market.consumers[id] ?? 0) +
      (s.market.enterprise[id] ?? 0)) /
    3
  );
}

export function release(s: GameState, policy: Policy): void {
  const p = s.project!;
  const earlyRelease = p.work < p.required;
  const scores = projectedScores(s)!;
  const previous = s.models.at(-1);
  const beforeShare = share(s);
  const beforeRivalShares = Object.fromEntries(
    s.rivals.map((r) => [r.id, rivalAverageShare(s, r.id)]),
  );
  const frontier = Math.max(...s.rivals.map((r) => average(r.scores)));
  const lead = average(scores) - frontier;
  const price = PRICE_VALUE[policy.price];
  const value = average(scores) / price;
  const rivalValue = Math.max(
    ...s.rivals.map((r) => average(r.scores) / PRICE_VALUE[r.policy.price]),
  );
  const surprise = average(scores) - (previous ? average(previous.scores) : 35);
  const imminent = s.rivals.some((r) => r.nextRelease - s.month <= 1) ? 7 : 0;
  const silent =
    s.month - (previous?.month ?? 0) >= PACES[s.pace].hackerSilentTurns;

  const ideo = ideologyEffects(s.ideology);
  const openBlast = policy.open ? ideo.openBlastBonus : 0;
  const eliteBlast = s.ideology.governance >= 1 && lead > 0 ? 6 : 0;

  const index = clamp(
    Math.round(
      (25 +
        lead * 1.4 +
        (value - rivalValue) * 0.13 +
        surprise * 0.55 +
        imminent +
        (policy.open ? 10 : 0) +
        s.resources.hype * 0.2 +
        (s.origin === 'opensource' && policy.open ? 10 : 0) +
        openBlast +
        ideo.accelBlastBonus +
        eliteBlast) *
        (s.origin === 'hacker' && silent ? 1.35 : 1),
    ),
  );
  const tons = tntYield(index);
  const safety = Math.round(
    clamp(p.safety * (0.6 + 0.4 * Math.min(1, p.work / p.required))),
  );
  const model = {
    id: s.models.length + 1,
    name: p.name,
    month: s.month,
    scores,
    safety,
    policy: { ...policy },
    stability: p.stability,
    weird: p.weird,
  };
  s.models.push(model);
  s.project = null;
  s.resources.hype = clamp(
    s.resources.hype +
      index * 0.28 -
      (!policy.open ? ideo.closedLaunchHypePenalty : 0),
  );

  const lowSafetyExtra =
    safety < 60 ? ideo.enterpriseStrictPenalty + ideo.accelTrustPenalty : 0;
  const chipClosedHit = s.origin === 'chipmaker' && !policy.open ? -4 : 0;
  s.resources.trust = clamp(
    s.resources.trust +
      (safety >= 70
        ? 5 + ideo.safeTrustGainBonus
        : safety < 45
          ? -10 - lowSafetyExtra
          : -Math.round(lowSafetyExtra * 0.6)) +
      chipClosedHit,
  );
  if (chipClosedHit < 0) {
    s.news.unshift({
      month: s.month,
      kind: 'warning',
      text: '下游云厂忌惮你发布闭源竞品模型：客户信任 -4。',
    });
  }
  const quantDudHit = s.origin === 'quant' && index < 30 ? 2 : 0;
  s.patience = clamp(
    s.patience +
      6 +
      (index >= 70 ? 6 : 0) -
      (policy.open ? ideo.openPivotPatiencePenalty : 0) -
      quantDudHit,
  );

  // Discrete behavioral ideology drift from actual launch policy (OSGR left < 0, CEAB right > 0)!
  shiftIdeology(s.ideology, {
    openness: policy.open ? -1 : 1,
    pacing: earlyRelease ? 1 : safety >= 78 ? -1 : 0,
    governance:
      policy.price === 'premium' ? 1 : policy.price === 'low' ? -1 : 0,
    mission: policy.price === 'premium' ? 1 : policy.open ? -1 : 0,
  });

  if (policy.open) {
    s.openReleases++;
    if (ideo.openRivalLeak > 0) {
      s.rivals.forEach((r) => {
        r.researchPower = round(r.researchPower + ideo.openRivalLeak);
      });
    }
  }
  if (s.origin === 'opensource' && policy.open) {
    const added = 8 + Math.floor(index / 10);
    s.originState.contributors += added;
    s.resources.hype = clamp(s.resources.hype + 16);
    s.resources.cash += round(5 + Math.log1p(added) * 3.2);
    s.rivals.forEach((r) => {
      r.researchPower += 0.2;
    });
    s.news.unshift({
      month: s.month,
      kind: 'good',
      text: `社区飞轮启动：永久贡献者 +${added}。研发、推理、修复与生态持续受益。`,
    });
  }
  reactToPlayerRelease(s);
  updateMarket(s, 0.7);

  // Rank rivals most shocked by this release (biggest share loss + score overtaken).
  const victimIds = [...s.rivals]
    .sort((a, b) => {
      const hitA =
        (beforeRivalShares[a.id] - rivalAverageShare(s, a.id)) * 4 +
        Math.max(0, average(scores) - average(a.scores));
      const hitB =
        (beforeRivalShares[b.id] - rivalAverageShare(s, b.id)) * 4 +
        Math.max(0, average(scores) - average(b.scores));
      return hitB - hitA;
    })
    .slice(0, 3)
    .map((r) => r.id);

  s.maxTons = Math.max(s.maxTons, tons);
  s.reports.push({
    id: `player-${model.id}`,
    month: s.month,
    name: model.name,
    company: s.company,
    rival: false,
    victimIds,
    index,
    tons,
    scores: { ...scores },
    previous: previous
      ? { ...previous.scores }
      : { reasoning: 0, coding: 0, multimodal: 0, agent: 0, efficiency: 0 },
    price: policy.price,
    priceDrop: previous
      ? Math.round((1 - price / PRICE_VALUE[previous.policy.price]) * 100)
      : 0,
    shareDelta: round(share(s) - beforeShare),
    open: policy.open,
    earlyRelease,
    safety,
    quote:
      index >= 85
        ? '三家竞争对手 CEO 同时失去坐姿。'
        : index >= 65
          ? '竞品 CEO 已失去坐姿。'
          : index >= 40
            ? '办公室的咖啡，晃了一下。'
            : index >= 20
              ? '行业很安静。财务不太安静。'
              : '一只乌鸦飞过窗外。账单已经寄到。',
  });
  s.news.unshift({
    month: s.month,
    kind: 'good',
    text: `${model.name} 已发布：核爆指数 ${index}，${tons} 吨 TNT 当量。${policy.open ? '权重已开源。' : 'API 已上线。'}`,
  });
}
