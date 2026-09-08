import {
  VERSION,
  DIMS,
  clamp,
  round,
  share,
  type Action,
  type GameState,
  type SimpleAction,
  type Resource,
} from './state';
import { ordered, random } from './rng';
import { EVENTS } from './content/events';
import { RIVALS } from './content/rivals';
import { TECHS } from './content/techs';
import {
  agiReadiness,
  potential,
  researchCost,
  researchSpeed,
  SCALES,
} from './systems/research';
import { finances, updateMarket } from './systems/market';
import { tickRivals } from './systems/rivals';
import { release } from './systems/release';
export const ACTIONS: Record<
  SimpleAction,
  { name: string; description: string; cost: number; ap: number }
> = {
  boost: {
    name: '追加训练',
    description: '研发推进 +30，潜力 +1（每代至多 4 次）',
    cost: 8,
    ap: 1,
  },
  eval: {
    name: '内部 Eval',
    description: '查看能力预测区间；每代一次，不消耗行动',
    cost: 5,
    ap: 0,
  },
  compute: {
    name: '扩建算力',
    description: '算力 +10，训练和服务更快',
    cost: 18,
    ap: 1,
  },
  optimize: {
    name: '优化推理',
    description: '服务成本 -10%，容量 +10%（至多 6 次）',
    cost: 12,
    ap: 1,
  },
  recruit: {
    name: '挖研究员',
    description: '人才 +5，提高研发速度与潜力',
    cost: 15,
    ap: 1,
  },
  finance: {
    name: '融资续命',
    description: '按热度融资；股权 -12%，董事会耐心 -6',
    cost: 0,
    ap: 1,
  },
  marketing: {
    name: '整点营销',
    description: '热度 +16，发布更容易引爆行业',
    cost: 10,
    ap: 1,
  },
  product: {
    name: '产品化',
    description: '产品成熟度 +12，更容易赢得用户',
    cost: 14,
    ap: 1,
  },
  safety: {
    name: '安全测试',
    description: '安全 +12，信任 +7',
    cost: 10,
    ap: 1,
  },
};
export function createGame(
  seed: string,
  company = '椅子智能',
  series = 'CHAIR',
  mode: GameState['mode'] = 'free',
): GameState {
  if (!seed || seed.length > 100)
    throw new Error('种子长度应为 1–100 个字符。');
  const s: GameState = {
    version: VERSION,
    seed,
    mode,
    company: company.trim().slice(0, 20) || '椅子智能',
    series: series.trim().slice(0, 18) || 'CHAIR',
    month: 1,
    ap: 2,
    resources: { cash: 180, compute: 20, talent: 12, hype: 18, trust: 60 },
    equity: 100,
    patience: 75,
    product: 25,
    optimizations: 0,
    fundingRounds: 0,
    technologies: [],
    project: null,
    models: [],
    rivals: structuredClone(RIVALS),
    market: {
      developers: { player: 0, crown: 25, deep: 25, common: 25, titan: 25 },
      consumers: { player: 0, crown: 25, deep: 25, common: 25, titan: 25 },
      enterprise: { player: 0, crown: 25, deep: 25, common: 25, titan: 25 },
    },
    environment: {
      gpu: 1,
      demand: 1,
      label: '行业正常运转，大家都说自己快了。',
    },
    eventId: null,
    eventResolved: true,
    news: [
      {
        month: 1,
        text: '公司注册成功。资金已到账，椅子已就位。建议先立项，再用另一个行动招募或做安全测试。',
        kind: 'good',
      },
    ],
    reports: [],
    history: [],
    ledger: [],
    totalRevenue: 0,
    totalProfit: 0,
    maxTons: 0,
    openReleases: 0,
    agiTest: 0,
    agiVerified: false,
    agiDeferred: false,
    ending: null,
  };
  for (const r of s.rivals)
    r.nextRelease = 3 + Math.floor(random(seed, `initial:${r.id}`) * 3);
  monthlyEnvironment(s);
  return s;
}
function monthlyEnvironment(s: GameState) {
  const n = random(s.seed, `environment:${s.month}`);
  s.environment =
    n < 0.2
      ? { gpu: 1.25, demand: 1, label: 'GPU 紧缺 · 研发立项成本 +25%' }
      : n > 0.8
        ? {
            gpu: 0.85,
            demand: 1.12,
            label: '算力降价 · 立项成本 -15%，市场需求 +12%',
          }
        : { gpu: 1, demand: 1, label: '市场平稳 · 对手都在憋下一颗大的' };
  s.eventId =
    s.month > 1
      ? ordered(
          s.seed,
          EVENTS.map((e) => e.id),
        )[s.month - 2]
      : null;
  s.eventResolved = !s.eventId;
}
export function actionCost(s: GameState, key: SimpleAction) {
  return key === 'compute'
    ? Math.round(ACTIONS[key].cost * s.environment.gpu)
    : ACTIONS[key].cost;
}
function requireCondition(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}
function spend(s: GameState, cash: number, ap = 1) {
  requireCondition(s.ap >= ap, '本月行动点不足。');
  requireCondition(
    s.resources.cash >= cash,
    '现金不足，先融资或选择更轻的方案。',
  );
  s.resources.cash = round(s.resources.cash - cash);
  s.ap -= ap;
}
function normalize(s: GameState) {
  for (const key of ['hype', 'trust'] as Resource[])
    s.resources[key] = round(clamp(s.resources[key]));
  s.resources.talent = clamp(s.resources.talent, 1, 100);
  s.resources.compute = clamp(s.resources.compute, 5, 200);
  s.resources.cash = round(s.resources.cash);
  s.product = clamp(s.product);
  s.patience = clamp(s.patience);
  s.equity = clamp(s.equity);
}
function checkFailure(s: GameState) {
  if (s.resources.cash <= 0) s.ending = 'bankrupt';
  else if (s.patience <= 0 || s.resources.trust <= 0) s.ending = 'fired';
}
export function finalEnding(s: GameState): NonNullable<GameState['ending']> {
  if (s.ending) return s.ending;
  if (share(s) >= 50) return 'monopoly';
  if (s.openReleases >= 3 && s.market.developers.player >= 40)
    return 'opensource';
  if (s.totalProfit >= 250) return 'profit';
  return 'survivor';
}
export function step(current: GameState, action: Action): GameState {
  requireCondition(!current.ending, '本局已结束，可以保存战报或重新开局。');
  requireCondition(current.history.length < 500, '本局操作数已达到上限。');
  requireCondition(action && typeof action === 'object', '无效操作。');
  const s = structuredClone(current);
  switch (action.type) {
    case 'start': {
      requireCondition(!s.project, '已有模型在训练。');
      requireCondition(Object.hasOwn(SCALES, action.scale), '未知训练规模。');
      requireCondition(
        Array.isArray(action.focus) &&
          action.focus.length === 2 &&
          new Set(action.focus).size === 2 &&
          action.focus.every((d) => DIMS.includes(d)),
        '请选择两个不同的研发重点。',
      );
      requireCondition(
        typeof action.name === 'string' &&
          action.name.trim().length > 0 &&
          action.name.length <= 32,
        '模型名应为 1–32 个字符。',
      );
      spend(s, researchCost(s, action.scale));
      s.project = {
        name: action.name.trim(),
        scale: action.scale,
        focus: [...action.focus],
        work: 0,
        required: SCALES[action.scale].work,
        potential: potential(s, action.scale, action.focus),
        safety:
          45 +
          s.resources.trust * 0.15 +
          (s.technologies.includes('alignment') ? 15 : 0),
        eval: false,
        started: s.month,
        boosts: 0,
      };
      s.news.unshift({
        month: s.month,
        kind: 'news',
        text: `${action.name} 开始训练。研究团队表示：这次有点东西。`,
      });
      break;
    }
    case 'act': {
      requireCondition(Object.hasOwn(ACTIONS, action.action), '未知经营行动。');
      const key = action.action;
      const a = ACTIONS[key];
      if (key === 'boost' || key === 'eval')
        requireCondition(s.project, '先立项一个模型。');
      if (key === 'boost')
        requireCondition(s.project!.boosts < 4, '这一代已经追加训练四次了。');
      if (key === 'eval')
        requireCondition(!s.project!.eval, '本代模型已经完成内部 Eval。');
      if (key === 'optimize')
        requireCondition(s.optimizations < 6, '推理优化已到上限。');
      if (key === 'finance')
        requireCondition(
          s.fundingRounds < 6 && s.equity >= 12,
          '本局已无法继续融资。',
        );
      spend(s, actionCost(s, key), a.ap);
      if (key === 'boost') {
        s.project!.work = Math.min(s.project!.required, s.project!.work + 30);
        s.project!.boosts++;
        for (const d of DIMS)
          s.project!.potential[d] = clamp(s.project!.potential[d] + 1, 0, 99);
      }
      if (key === 'eval') s.project!.eval = true;
      if (key === 'compute') s.resources.compute += 10;
      if (key === 'recruit') s.resources.talent += 5;
      if (key === 'optimize') s.optimizations++;
      if (key === 'finance') {
        s.resources.cash += 55 + s.resources.hype * 0.6;
        s.equity -= 12;
        s.patience -= 6;
        s.fundingRounds++;
      }
      if (key === 'marketing') s.resources.hype += 16;
      if (key === 'product') s.product += 12;
      if (key === 'safety') {
        s.resources.trust += 7;
        if (s.project) s.project.safety = clamp(s.project.safety + 12);
        const m = s.models.at(-1);
        if (m) m.safety = clamp(m.safety + 12);
      }
      s.news.unshift({
        month: s.month,
        kind: 'good',
        text: `已完成：${a.name}。${key === 'finance' ? '投资人又相信了一次。' : a.description}`,
      });
      break;
    }
    case 'tech': {
      const t = TECHS.find((t) => t.id === action.id);
      requireCondition(t, '未知科技。');
      requireCondition(!s.technologies.includes(t.id), '已解锁这项科技。');
      requireCondition(
        t.requires.every((x) => s.technologies.includes(x)),
        '请先解锁前置科技。',
      );
      spend(s, t.cost);
      s.technologies.push(t.id);
      if (t.id === 'alignment') {
        s.resources.trust += 8;
        if (s.project) s.project.safety = clamp(s.project.safety + 15);
      }
      if (s.project)
        for (const d of DIMS)
          if (!t.dimension || t.dimension === d)
            s.project.potential[d] = clamp(
              s.project.potential[d] + t.bonus,
              0,
              99,
            );
      s.news.unshift({
        month: s.month,
        kind: 'good',
        text: `科技突破：${t.name}。${t.description}`,
      });
      break;
    }
    case 'event': {
      requireCondition(!s.eventResolved, '本月事件已经处理。');
      const e = EVENTS.find((e) => e.id === s.eventId);
      const c = e?.choices[action.choice];
      requireCondition(Number.isInteger(action.choice) && c, '无效事件选项。');
      requireCondition(
        s.resources.cash + (c.effects.cash ?? 0) >= 0,
        '现金不足以执行这个选项。',
      );
      for (const [key, n] of Object.entries(c.effects)) {
        if (key in s.resources) s.resources[key as Resource] += n;
        else if (key === 'work' && s.project)
          s.project.work = clamp(s.project.work + n, 0, s.project.required);
        else if (key === 'safety') {
          if (s.project) s.project.safety = clamp(s.project.safety + n);
          const m = s.models.at(-1);
          if (m) m.safety = clamp(m.safety + n);
        } else if (key === 'insight') {
          if (s.project)
            for (const d of DIMS)
              s.project.potential[d] = clamp(s.project.potential[d] + n, 0, 99);
          else s.resources.talent += n * 0.5;
        } else if (key === 'patience' || key === 'equity' || key === 'product')
          s[key] += n;
      }
      s.eventResolved = true;
      s.news.unshift({
        month: s.month,
        kind: 'news',
        text: `${e!.title} → ${c.text}。${c.detail}`,
      });
      break;
    }
    case 'release': {
      requireCondition(
        s.project && s.project.work / s.project.required >= 0.65,
        '研发进度达到 65% 才能提前发布。',
      );
      const p = action.policy;
      requireCondition(
        p &&
          typeof p.open === 'boolean' &&
          ['low', 'standard', 'premium'].includes(p.price) &&
          [0, 10, 25].includes(p.free),
        '无效发布策略。',
      );
      spend(s, 0);
      release(s, p);
      break;
    }
    case 'agi': {
      requireCondition(
        s.models.length > 0 && s.month >= 12,
        '第 12 个月之后，且发布过模型，才能评估 AGI。',
      );
      requireCondition(
        ['announce', 'test', 'product'].includes(action.choice),
        '无效 AGI 决策。',
      );
      if (action.choice === 'test') {
        requireCondition(
          !s.agiTest && !s.agiVerified,
          '独立评测已在进行或已完成。',
        );
        spend(s, 12);
        s.agiTest = 3;
        s.news.unshift({
          month: s.month,
          kind: 'news',
          text: '独立 AGI 评测开始，需要三个完整月。期间可以继续经营。',
        });
      }
      if (action.choice === 'announce') {
        spend(s, 0);
        s.resources.hype = 100;
        s.ending = agiReadiness(s).every((g) => g.ready) ? 'agi' : 'ppt';
      }
      if (action.choice === 'product') {
        requireCondition(!s.agiDeferred, '已选择优先做好产品。');
        spend(s, 0);
        s.product += 15;
        s.resources.cash += 15;
        s.agiDeferred = true;
      }
      break;
    }
    case 'endMonth': {
      requireCondition(s.eventResolved, '先处理本月新闻事件，再推进时间。');
      if (s.project)
        s.project.work = Math.min(
          s.project.required,
          s.project.work + researchSpeed(s),
        );
      tickRivals(s);
      updateMarket(s, 0.32);
      const f = finances(s);
      s.resources.cash += f.revenue - f.expense;
      s.totalRevenue = round(s.totalRevenue + f.revenue);
      s.totalProfit = round(s.totalProfit + f.revenue - f.expense);
      if (f.load > f.capacity * 1.2) {
        s.resources.trust -= 4;
        s.news.unshift({
          month: s.month,
          kind: 'warning',
          text: '服务器过载：收入受到服务容量限制，信任 -4。扩建算力或优化推理可以缓解。',
        });
      }
      s.ledger.push({
        month: s.month,
        cash: round(s.resources.cash),
        revenue: f.revenue,
        expense: f.expense,
        share: round(share(s)),
      });
      s.resources.hype -= 3;
      s.patience += f.revenue >= f.expense ? 2 : -3;
      if (!s.models.length && s.month > 5) s.patience -= 3;
      if (s.agiTest > 0) {
        s.agiTest--;
        if (s.agiTest === 0) {
          s.agiVerified = true;
          s.news.unshift({
            month: s.month,
            kind: 'good',
            text: `独立评测完成：${agiReadiness(s).every((g) => g.ready) ? '所有关键门槛已通过，可以宣布 AGI。' : '仍有关键门槛未通过，研究室已公开各项要求。'}`,
          });
        }
      }
      normalize(s);
      checkFailure(s);
      if (s.month === 24 && !s.ending) s.ending = finalEnding(s);
      if (!s.ending) {
        s.month++;
        s.ap = 2;
        monthlyEnvironment(s);
      }
      break;
    }
    default:
      throw new Error('无法识别的操作。');
  }
  normalize(s);
  checkFailure(s);
  s.history.push(structuredClone(action));
  return s;
}
export function replay(
  seed: string,
  company: string,
  series: string,
  mode: GameState['mode'],
  actions: Action[],
): GameState {
  requireCondition(
    Array.isArray(actions) && actions.length <= 500,
    '战报操作记录过长。',
  );
  return actions.reduce(
    (s, a) => step(s, a),
    createGame(seed, company, series, mode),
  );
}
export function disabledReason(s: GameState, a: Action): string | null {
  try {
    step(s, a);
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : '操作不可用';
  }
}
