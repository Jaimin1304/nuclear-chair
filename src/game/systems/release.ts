import {
  average,
  clamp,
  round,
  share,
  type GameState,
  type Policy,
} from '../state';
import { projectedScores } from './research';
import { PRICE_VALUE, updateMarket } from './market';
export function release(s: GameState, policy: Policy): void {
  const p = s.project!;
  const scores = projectedScores(s)!;
  const previous = s.models.at(-1);
  const beforeShare = share(s);
  const frontier = Math.max(...s.rivals.map((r) => average(r.scores)));
  const lead = average(scores) - frontier;
  const price = PRICE_VALUE[policy.price];
  const value = average(scores) / price;
  const rivalValue = Math.max(
    ...s.rivals.map((r) => average(r.scores) / PRICE_VALUE[r.policy.price]),
  );
  const surprise = average(scores) - (previous ? average(previous.scores) : 35);
  const imminent = s.rivals.some((r) => r.nextRelease - s.month <= 1) ? 7 : 0;
  const index = clamp(
    Math.round(
      25 +
        lead * 1.35 +
        (value - rivalValue) * 0.13 +
        surprise * 0.55 +
        imminent +
        (policy.open ? 10 : 0) +
        s.resources.hype * 0.2,
    ),
  );
  const tons = round(index ** 2 / 80);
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
  };
  s.models.push(model);
  s.project = null;
  s.resources.hype = clamp(s.resources.hype + index * 0.28);
  s.resources.trust = clamp(
    s.resources.trust + (safety >= 70 ? 5 : safety < 45 ? -10 : 0),
  );
  s.patience = clamp(s.patience + 6 + (index >= 70 ? 6 : 0));
  if (policy.open) s.openReleases++;
  updateMarket(s, 0.7);
  s.maxTons = Math.max(s.maxTons, tons);
  s.reports.push({
    id: `player-${model.id}`,
    month: s.month,
    name: model.name,
    company: s.company,
    rival: false,
    index,
    tons,
    scores: { ...scores },
    previous: previous
      ? { ...previous.scores }
      : { reasoning: 0, coding: 0, multimodal: 0, agent: 0, efficiency: 0 },
    priceDrop: previous
      ? Math.round((1 - price / PRICE_VALUE[previous.policy.price]) * 100)
      : 0,
    shareDelta: round(share(s) - beforeShare),
    open: policy.open,
    safety,
    quote:
      index >= 85
        ? '三家竞争对手 CEO 同时失去坐姿。'
        : index >= 65
          ? '竞品 CEO 已失去坐姿。'
          : index >= 40
            ? '办公室的咖啡，晃了一下。'
            : '行业很安静。财务不太安静。',
  });
  s.news.unshift({
    month: s.month,
    kind: 'good',
    text: `${model.name} 已发布：核椅指数 ${index}，${tons} 椅吨。${policy.open ? '权重已开源。' : 'API 已上线。'}`,
  });
}
