import {
  DIMS,
  END_DATE,
  MAX_ACTIONS,
  PACES,
  START_DATE,
  VERSION,
  clamp,
  round,
  share,
  type Action,
  type GameState,
  type OriginId,
  type Pace,
  type Resource,
  type SimpleAction,
} from './state';
import { originById, ORIGINS } from './content/origins';
import {
  bailout,
  breakthrough,
  founderMode,
  originAchievements,
  originSkill,
  tickOrigin,
} from './systems/origins';
import {
  campaignEvents,
  currentEvent,
  effectiveChoice,
  ORIGIN_EVENTS,
} from './content/origin-events';
import { ordered, random } from './rng';
import { RIVALS } from './content/rivals';
import { TECHS, techBonus } from './content/techs';
import { technologyEffects } from './systems/technology';
import {
  agiReadiness,
  potential,
  researchCost,
  researchSpeed,
  SCALES,
} from './systems/research';
import { finances, updateMarket } from './systems/market';
import { tickRivals, initialRivalRelease } from './systems/rivals';
import { release } from './systems/release';

export const ACTIONS: Record<
  SimpleAction,
  { name: string; description: string; cost: number; ap: number; group: 'rd' | 'biz' }
> = {
  boost: {
    name: '追加训练',
    description: '研发推进 +30，潜力 +1（每代至多 4 次）',
    cost: 8,
    ap: 1,
    group: 'rd',
  },
  eval: {
    name: '内部 Eval',
    description: '查看能力预测区间；每代一次，不耗行动',
    cost: 5,
    ap: 0,
    group: 'rd',
  },
  compute: {
    name: '扩建算力',
    description: '算力 +10，训练和服务更快',
    cost: 18,
    ap: 1,
    group: 'rd',
  },
  optimize: {
    name: '优化推理',
    description: '服务成本 -10%，容量 +10%（至多 6 次）',
    cost: 12,
    ap: 1,
    group: 'rd',
  },
  recruit: {
    name: '挖研究员',
    description: '人才 +5，提高研发速度与潜力',
    cost: 15,
    ap: 1,
    group: 'rd',
  },
  finance: {
    name: '融资续命',
    description: '按热度融资；股权 -12%，耐心 -6',
    cost: 0,
    ap: 1,
    group: 'biz',
  },
  marketing: {
    name: '整点营销',
    description: '热度 +16，发布更容易引爆行业',
    cost: 10,
    ap: 1,
    group: 'biz',
  },
  product: {
    name: '产品化',
    description: '产品成熟度 +12，更容易赢得用户',
    cost: 14,
    ap: 1,
    group: 'biz',
  },
  safety: {
    name: '安全测试',
    description: '安全 +12，信任 +7',
    cost: 10,
    ap: 1,
    group: 'biz',
  },
};

function requireCondition(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}

export function createGame(
  seed: string,
  company = '椅子智能',
  series = 'CHAIR',
  mode: GameState['mode'] = 'free',
  origin: OriginId = 'garage',
  pace: Pace = 'standard',
): GameState {
  requireCondition(seed && seed.length <= 100, '种子长度应为 1–100 个字符。');
  requireCondition(
    ORIGINS.some((o) => o.id === origin),
    '未知玩家起源。',
  );
  requireCondition(Object.hasOwn(PACES, pace), '未知游戏节奏。');

  const cfg = PACES[pace];
  const profile = originById(origin);
  const startingShares = () =>
    Object.fromEntries([
      ['player', 0],
      ...RIVALS.map((r) => [r.id, 100 / RIVALS.length]),
    ]);
  const s: GameState = {
    version: VERSION,
    pace,
    origin,
    originState: {
      bailoutUsed: false,
      skillReadyMonth: 1,
      skillGeneration: 0,
      insights: 0,
      insightUses: 0,
      breakthroughs: [],
      contributors: 0,
      publications: 0,
      nextDiscount: false,
      priorityMonth: 0,
      productGapClosed: false,
      formalized: false,
      theory: false,
      achievements: [],
    },
    campaign: {
      startDate: START_DATE,
      endDate: END_DATE,
      durationTurns: cfg.turns,
      monthsPerTurn: cfg.monthsPerTurn,
    },
    seed,
    mode,
    company: company.trim().slice(0, 20) || '椅子智能',
    series: series.trim().slice(0, 18) || 'CHAIR',
    month: 1,
    ap: 2,
    resources: { ...profile.resources },
    equity: 100,
    patience: profile.patience,
    product: profile.product,
    optimizations: 0,
    fundingRounds: 0,
    technologies: [],
    project: null,
    models: [],
    rivals: structuredClone(RIVALS),
    market: {
      developers: startingShares(),
      consumers: startingShares(),
      enterprise: startingShares(),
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
        text: '2022 年，公司注册成功，椅子已就位。建议先立项第一代模型，再用另一点行动招人或做安全测试。',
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
  for (const r of s.rivals) r.nextRelease = initialRivalRelease(seed, r.id, pace);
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
  const pool = campaignEvents(s);
  s.eventId =
    s.month > 1
      ? ordered(
          `${s.seed}:events:${Math.floor((s.month - 2) / pool.length)}`,
          pool.map((e) => e.id),
        )[(s.month - 2) % pool.length]
      : null;
  const every = PACES[s.pace].originEventEvery;
  if (s.month % every === 0)
    s.eventId = ORIGIN_EVENTS[s.origin][(s.month / every - 1) % 2].id;
  s.eventResolved = !s.eventId;
}

export function actionCost(s: GameState, key: SimpleAction) {
  return key === 'compute'
    ? Math.round(ACTIONS[key].cost * s.environment.gpu)
    : ACTIONS[key].cost;
}

function spend(s: GameState, cash: number, ap = 1) {
  requireCondition(s.ap >= ap, '本回合行动点不足。');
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
  requireCondition(
    current.history.length < MAX_ACTIONS,
    '本局操作数已达到上限。',
  );
  requireCondition(action && typeof action === 'object', '无效操作。');
  const s = structuredClone(current);
  const cfg = PACES[s.pace];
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
      const setupCost = researchCost(s, action.scale);
      spend(s, setupCost);
      s.project = {
        setupCost,
        trainingMultiplier: 1,
        stability: 1,
        weird: false,
        name: action.name.trim(),
        scale: action.scale,
        focus: [...action.focus],
        work: 0,
        required: SCALES[action.scale].work,
        potential: potential(s, action.scale, action.focus),
        safety:
          45 +
          s.resources.trust * 0.15 +
          (s.technologies.includes('alignment') ? 15 : 0) +
          technologyEffects(s).safety,
        eval: false,
        started: s.month,
        boosts: 0,
      };
      s.originState.nextDiscount = false;
      if (action.scale === 'moon' && s.origin !== 'hacker') {
        s.rivals.forEach((r) => {
          r.researchPower += 0.15;
        });
        s.news.unshift({
          month: s.month,
          kind: 'rival',
          text: '大规模训练引起了对手注意：各家研发能力 +0.15。',
        });
      }
      s.news.unshift({
        month: s.month,
        kind: 'news',
        text: `${action.name.trim()} 开始训练。研究团队表示：这次有点东西。`,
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
        s.resources.cash +=
          (55 + s.resources.hype * 0.6) *
          (s.origin === 'hacker' && !s.originState.formalized ? 0.55 : 1);
        s.equity -= 12;
        s.patience -= 6;
        s.fundingRounds++;
      }
      if (key === 'marketing')
        s.resources.hype += 16 * (founderMode(current) ? 1.2 : 1);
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
      const t = TECHS.find((item) => item.id === action.id);
      requireCondition(t, '未知科技。');
      requireCondition(!s.technologies.includes(t.id), '已解锁这项科技。');
      requireCondition(
        t.requires.every((x) => s.technologies.includes(x)),
        '请先解锁前置科技。',
      );
      spend(s, t.cost);
      s.technologies.push(t.id);
      breakthrough(
        s,
        t.id === 'memory'
          ? 'context'
          : (t.dimension ??
              (['data', 'synthetic'].includes(t.id) ? 'training' : 'general')),
      );
      if (t.id === 'alignment') {
        s.resources.trust += 8;
        if (s.project) s.project.safety = clamp(s.project.safety + 15);
      }
      s.resources.trust += t.effects?.trust ?? 0;
      if (s.project) {
        if (t.effects?.safety)
          s.project.safety = clamp(s.project.safety + t.effects.safety);
        for (const d of DIMS)
          s.project.potential[d] = clamp(
            s.project.potential[d] + techBonus(t, d),
            0,
            99,
          );
      }
      s.news.unshift({
        month: s.month,
        kind: 'good',
        text: `科技突破：${t.name}。${t.description}`,
      });
      break;
    }
    case 'event': {
      requireCondition(!s.eventResolved, '本回合事件已经处理。');
      const e = currentEvent(s);
      const c =
        e?.choices[action.choice] && effectiveChoice(s, e, action.choice);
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
      const reorganization =
        s.origin === 'corporate' && p.open && !s.models.at(-1)?.policy.open;
      spend(s, reorganization ? 18 : 0);
      if (reorganization) s.patience -= 5;
      release(s, p);
      break;
    }
    case 'origin':
      originSkill(s, action.skill, (cash, ap = 1) => spend(s, cash, ap));
      break;
    case 'pivot': {
      requireCondition(s.project, '先立项一个模型。');
      requireCondition(
        Array.isArray(action.focus) &&
          action.focus.length === 2 &&
          new Set(action.focus).size === 2 &&
          action.focus.every((d) => DIMS.includes(d)),
        '请选择两个不同的研发重点。',
      );
      requireCondition(
        action.focus.some((d) => !s.project!.focus.includes(d)),
        '研发方向没有变化。',
      );
      spend(s, s.origin === 'corporate' ? 12 : 4);
      const p = s.project!;
      for (const d of DIMS)
        p.potential[d] = clamp(
          p.potential[d] +
            (action.focus.includes(d) ? 10 : 0) -
            (p.focus.includes(d) ? 10 : 0),
          0,
          99,
        );
      p.focus = [...action.focus];
      p.work *= s.origin === 'corporate' ? 0.65 : 0.9;
      s.news.unshift({
        month: s.month,
        kind: 'news',
        text: '研发方向已调整。已完成进度按起源规则折损。',
      });
      break;
    }
    case 'cancel':
      requireCondition(s.project, '先立项一个模型。');
      spend(s, s.origin === 'corporate' ? 8 : 0);
      s.project = null;
      s.news.unshift({
        month: s.month,
        kind: 'warning',
        text: '项目已取消。已投入资金不退还，本代技能不会因此重置。',
      });
      break;
    case 'agi': {
      requireCondition(
        s.models.length > 0 && s.month >= cfg.agiUnlockTurn,
        `第 ${cfg.agiUnlockTurn} ${cfg.unitZh}之后，且发布过模型，才能评估 AGI。`,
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
        s.agiTest = cfg.agiTestTurns;
        s.news.unshift({
          month: s.month,
          kind: 'news',
          text: `独立 AGI 评测开始，需要 ${cfg.agiTestTurns} 个完整回合。期间可以继续经营。`,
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
      requireCondition(s.eventResolved, '先处理本回合新闻事件，再推进时间。');
      if (s.project)
        s.project.work = Math.min(
          s.project.required,
          s.project.work + researchSpeed(s),
        );
      tickRivals(s);
      updateMarket(s, 0.32);
      const f = finances(s);
      s.resources.cash += f.revenue - f.expense;
      bailout(s);
      tickOrigin(s);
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
      s.resources.hype -= cfg.hypeDecay;
      s.patience += f.revenue >= f.expense ? 2 : -3;
      if (!s.models.length && s.month > (s.pace === 'standard' ? 3 : 5))
        s.patience -= 3;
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
      if (s.month === s.campaign.durationTurns && !s.ending)
        s.ending = finalEnding(s);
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
  bailout(s);
  checkFailure(s);
  originAchievements(s);
  s.history.push(structuredClone(action));
  return s;
}

export function replay(
  seed: string,
  company: string,
  series: string,
  mode: GameState['mode'],
  actions: Action[],
  origin: OriginId = 'garage',
  pace: Pace = 'standard',
): GameState {
  requireCondition(
    Array.isArray(actions) && actions.length <= MAX_ACTIONS,
    '战报操作记录过长。',
  );
  return actions.reduce(
    (s, a) => step(s, a),
    createGame(seed, company, series, mode, origin, pace),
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
