import { TECHS } from '../content/techs';
import {
  DIMS,
  PACES,
  average,
  clamp,
  type GameState,
  type Pace,
  type Rival,
} from '../state';
import { random } from '../rng';
import { tntYield } from '../presentation';
import { rivalProfile } from '../content/rival-profiles';

function scaledCadence(id: string, pace: Pace): [number, number] {
  const [min, max] = rivalProfile(id)!.cadence;
  const div = PACES[pace].rivalCadenceDivisor;
  return [Math.max(2, Math.round(min / div)), Math.max(2, Math.round(max / div))];
}

export function initialRivalRelease(
  seed: string,
  id: string,
  pace: Pace = 'standard',
): number {
  const [min, max] = scaledCadence(id, pace);
  return min + Math.floor(random(seed, `initial:${id}`) * (max - min + 1));
}

function nextRelease(s: GameState, r: Rival): number {
  const [min, max] = scaledCadence(r.id, s.pace);
  return (
    s.month +
    min +
    Math.floor(random(s.seed, `schedule:${r.id}:${s.month}`) * (max - min + 1))
  );
}

function announce(s: GameState, r: Rival, message: string) {
  s.news.unshift({
    month: s.month,
    kind: 'rival',
    rivalId: r.id,
    text: `${r.name}：${message}`,
  });
}

export function reactToPlayerRelease(s: GameState): void {
  const model = s.models.at(-1);
  const crown = s.rivals.find((r) => r.id === 'crown');
  if (!model || !crown || crown.benchmarkPending) return;
  if (
    average(model.scores) <= Math.max(...s.rivals.map((r) => average(r.scores)))
  )
    return;
  crown.benchmarkPending = true;
  announce(
    s,
    crown,
    '声明称并不在意榜单，随后紧急加开集群。下次旗舰推理额外 +2。',
  );
}

function monthlyQuirks(s: GameState, r: Rival) {
  if (r.marketPush && s.month >= r.marketPush.untilMonth) delete r.marketPush;
  if (r.id !== 'rocket') return;
  r.hype = clamp(r.hype - 2);
  if (s.month % PACES[s.pace].rocketHeadlineEvery !== 0) return;
  r.hype = clamp(r.hype + 12);
  const controversy = random(s.seed, `rocket:headline:${s.month}`) < 0.35;
  r.trust = clamp(r.trust + (controversy ? -6 : 2), 30, 65);
  announce(
    s,
    r,
    controversy
      ? '老板又上热搜：围观很多，采购沉默。热度 +12，信任 -6（最低 30）。'
      : '宣布明天会有巨大更新。热度 +12，信任 +2（最高 65）；模型仍按研发节奏发布。',
  );
}

function releaseQuirk(s: GameState, r: Rival) {
  if (r.id === 'crown' && r.benchmarkPending) {
    r.scores.reasoning = clamp(r.scores.reasoning + 2, 0, 98);
    r.benchmarkPending = false;
    announce(s, r, '榜首反击兑现：本代推理额外 +2。发布会再次强调不在意榜单。');
  }
  if (r.id === 'deep') {
    const premium = s.models.at(-1)?.policy.price === 'premium';
    r.marketPush = {
      segment: 'developers',
      multiplier: premium ? 1.2 : 1.12,
      untilMonth: s.month + 2,
    };
    announce(
      s,
      r,
      premium
        ? '02:47 发出价格表，点名高价旗舰。开发者吸引力 +20%，持续两个结算回合。'
        : '02:47 开放权重并启动促销。开发者吸引力 +12%，持续两个结算回合。',
    );
  }
  if (r.id === 'common') {
    r.segments = {
      ...r.segments,
      developers: Math.min(
        1.45,
        Math.round(((r.segments?.developers ?? 1) + 0.03) * 100) / 100,
      ),
    };
    announce(
      s,
      r,
      '主业继续输血，社区又多一圈。开发者吸引力系数 +0.03，最高 1.45 倍。',
    );
  }
  if (r.id === 'titan') {
    const enterprise = r.generation % 2 === 0;
    r.marketPush = {
      segment: enterprise ? 'enterprise' : 'consumers',
      multiplier: 1.18,
      untilMonth: s.month + 3,
    };
    announce(
      s,
      r,
      enterprise
        ? '全家桶更名 Ultra，顺手塞进采购合同。企业吸引力 +18%，持续三个结算回合。'
        : '全家桶更名 One，顺手塞进办公软件。消费者吸引力 +18%，持续三个结算回合。',
    );
  }
  if (r.id === 'moonlake') {
    r.scores.agent = clamp(r.scores.agent + 3, 0, 98);
    r.scores.coding = clamp(r.scores.coding + 2, 0, 98);
    announce(
      s,
      r,
      '截稿前一夜，论文与权重同时落地。本代 Agent 额外 +3、编程额外 +2。',
    );
  }
}

export function tickRivals(s: GameState): void {
  const pace = PACES[s.pace];
  for (const r of s.rivals) {
    monthlyQuirks(s, r);
    r.coreTechs = Math.min(
      TECHS.length,
      Math.floor(s.month / pace.rivalTechInterval),
    );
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
        (r.id === 'titan' && (d === 'agent' || d === 'multimodal')) ||
        (r.id === 'rocket' && d === 'reasoning') ||
        (r.id === 'moonlake' && (d === 'agent' || d === 'coding'));
      const gain =
        (r.researchPower * 0.18 +
          random(s.seed, `rival:${r.id}:${s.month}:${d}`) * 1.5 +
          catchup +
          (specialty ? 1.5 : 0)) *
        pace.rivalGrowthMultiplier;
      r.scores[d] = clamp(
        Math.round(r.scores[d] + gain),
        0,
        specialty ? 98 : 88,
      );
    }
    r.generation++;
    r.lastRelease = s.month;
    r.nextRelease = nextRelease(s, r);
    r.cash = Math.max(0, r.cash - 15 + r.costEfficiency * 20);
    releaseQuirk(s, r);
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
    const tons = tntYield(index);
    s.news.unshift({
      month: s.month,
      kind: 'rival',
      rivalId: r.id,
      text: `${r.name} 发布第 ${r.generation} 代模型。${r.id === 'deep' ? 'API 价格再次击穿地板。' : r.id === 'common' ? '权重已开放，社区正在 Fork。' : r.id === 'titan' ? '已接入全家桶，采购合同准备好了。' : r.id === 'rocket' ? '火箭还没落地，模型的热搜已经起飞。' : r.id === 'moonlake' ? '长上下文塞进整座图书馆，Agent 正在替导师读论文。' : '发布会的形容词比参数还多。'}`,
    });
    s.reports.push({
      id: `rival-${r.id}-${s.month}`,
      month: s.month,
      name: `${r.name.split(' ')[0]}-${r.generation}`,
      company: r.name,
      rival: true,
      rivalId: r.id,
      victimIds: ['player'],
      index,
      tons,
      scores: { ...r.scores },
      previous: before,
      price: r.policy.price,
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
