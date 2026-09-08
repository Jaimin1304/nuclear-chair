import { average, clamp, DIMS, type GameState } from '../state';
import { random } from '../rng';
export function tickRivals(s: GameState): void {
  for (const r of s.rivals) {
    if (s.month !== r.nextRelease) continue;
    const before = { ...r.scores };
    const leader = Math.max(
      average(s.models.at(-1)?.scores ?? r.scores),
      ...s.rivals.map((x) => average(x.scores)),
    );
    const catchup = clamp((leader - average(r.scores) - 6) * 0.18, 0, 3);
    for (const d of DIMS) {
      const specialty =
        (r.id === 'crown' && d === 'reasoning') ||
        (r.id === 'deep' && d === 'efficiency') ||
        (r.id === 'common' && d === 'coding') ||
        (r.id === 'titan' && (d === 'agent' || d === 'multimodal'));
      r.scores[d] = clamp(
        Math.round(
          r.scores[d] +
            r.researchPower * 0.58 +
            random(s.seed, `rival:${r.id}:${s.month}:${d}`) * 3 +
            catchup +
            (specialty ? 2 : 0),
        ),
        0,
        98,
      );
    }
    r.generation++;
    r.lastRelease = s.month;
    r.nextRelease =
      s.month +
      3 +
      Math.floor(random(s.seed, `schedule:${r.id}:${s.month}`) * 3);
    r.cash = Math.max(0, r.cash - 15 + r.costEfficiency * 20);
    const my = s.models.at(-1);
    const lead = average(r.scores) - (my ? average(my.scores) : 30);
    const index = clamp(
      Math.round(
        37 +
          lead * 1.6 +
          (r.id === 'deep' ? 10 : 0) +
          random(s.seed, `shock:${r.id}:${s.month}`) * 12,
      ),
    );
    const tons = Math.round((index ** 2 / 80) * 10) / 10;
    s.news.unshift({
      month: s.month,
      kind: 'rival',
      text: `${r.name} 发布第 ${r.generation} 代模型。${r.id === 'deep' ? 'API 价格再次击穿地板。' : r.id === 'common' ? '权重已开放，社区正在 Fork。' : r.id === 'titan' ? '已接入全家桶，采购合同准备好了。' : '发布会的形容词比参数还多。'}`,
    });
    s.reports.push({
      id: `rival-${r.id}-${s.month}`,
      month: s.month,
      name: `${r.name.split(' ')[0]}-${r.generation}`,
      company: r.name,
      rival: true,
      index,
      tons,
      scores: { ...r.scores },
      previous: before,
      priceDrop: 0,
      shareDelta: 0,
      open: r.policy.open,
      safety: r.safety,
      quote:
        index >= 70
          ? '你的 CEO 正在缓慢失去坐姿。'
          : '窗外有点亮。还好，椅子还在。',
    });
    if (index >= 75) {
      s.resources.hype = clamp(s.resources.hype - 5);
      s.patience = clamp(s.patience - 3);
    }
  }
}
