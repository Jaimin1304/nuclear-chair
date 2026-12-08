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
  ORIGIN_IDEOLOGY,
  ideologyEffects,
  shiftIdeology,
} from './content/ideology';
import {
  SYNTH_PROPOSAL_EVENT_ID,
  resolveStoryEvent,
  scheduledManifestoId,
} from './content/story-events';
import {
  bailout,
  breakthrough,
  founderMode,
  originAchievements,
  originSkill,
  tickOrigin,
} from './systems/origins';
import { EVENTS, eventEra } from './content/events';
import { ORIGIN_EVENTS } from './content/origin-events';
import { ordered, random } from './rng';
import { RIVALS } from './content/rivals';
import {
  AGI_TECH_IDS,
  SYNTHETIC_MIND_ID,
  TECHS,
  countAgiTechs,
  isSyntheticMindVisible,
  techBonus,
} from './content/techs';
import { technologyEffects } from './systems/technology';
import {
  EXTINCTION_AGI_PROB,
  EXTINCTION_SYNTH_PROB,
  SCALES,
  agiClaimChance,
  currentEra,
  dimCeiling,
  eraCostMultiplier,
  potential,
  rankCompanies,
  researchCost,
  researchSpeed,
  rollAiExtinction,
  rollSyntheticMindEnding,
  techCost,
} from './systems/research';
import { tntYield } from './presentation';
import { finances, updateMarket } from './systems/market';
import {
  diplomacyCost,
  initialRivalRelease,
  tickRivals,
} from './systems/rivals';
import {
  evaluateSatisfaction,
  expectedCompFor,
  fireSeverance,
  hireAcceptScore,
  hireFee,
  initializeTalentWorld,
  maybeLeakTech,
  mostAccelerationistTalent,
  playerStaff,
  poachChance,
  poachFee,
  recycleDepartingEquity,
  refreshAllSatisfaction,
  syncTalentMetrics,
  teamTraitBonuses,
  tickTalents,
  trainCost,
} from './systems/talents';
import { release } from './systems/release';

export const ACTIONS: Record<
  SimpleAction,
  {
    name: string;
    description: string;
    cost: number;
    ap: number;
    group: 'rd' | 'biz';
  }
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
  finance: {
    name: '融资续命',
    description: '按热度与时代融资；股权 -12%，耐心 -6',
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

export function fundingAmount(s: GameState): number {
  const eraScale = 0.65 + eraCostMultiplier(s) * 0.42;
  const raw = (55 + s.resources.hype * 0.65) * eraScale;
  const ideoMult = ideologyEffects(s.ideology).fundingMult;
  const claimPenaltyMult = s.claimFundingPenalty ? 0.7 : 1;
  return Math.round(raw * ideoMult * claimPenaltyMult);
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
      tapeoutMonth: 0,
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
    ideology: { ...ORIGIN_IDEOLOGY[origin] },
    seenEvents: [],
    queuedEventId: null,
    eventSpeakerId: null,
    directActionReport: null,
    talents: [],
    nextTalentSeq: 1,
    nextSpinoffSeq: 1,
    talentBonus: 0,
    enteredRivals: [],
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
    rivals: structuredClone(RIVALS).map((r) => ({ ...r, agiProgress: 0 })),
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
        text: '2022 年，公司注册成功，创始团队已就座。快去立项第一代模型、培养人才并点亮科技树！',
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
    agiClaimCooldownUntil: 0,
    agiClaimFailures: 0,
    claimPenaltyUntil: 0,
    claimFundingPenalty: false,
    allAgiUnlockedMonth: null,
    synthDecision: 'pending',
    doomTriggerCompany: null,
    doomTriggerTech: null,
    agiWinnerId: null,
    scoreWinnerId: null,
    ending: null,
  };
  for (const r of s.rivals)
    r.nextRelease = initialRivalRelease(seed, r.id, pace, r.cadence);
  initializeTalentWorld(s);
  monthlyEnvironment(s);
  return s;
}

function pickEraEvent(s: GameState): string | null {
  if (s.month <= 1) return null;
  const every = PACES[s.pace].originEventEvery;
  if (s.month % every === 0) {
    return ORIGIN_EVENTS[s.origin][(s.month / every - 1) % 2].id;
  }
  const era = currentEra(s);
  const eraPool = ordered(
    `${s.seed}:era-events:${era}`,
    EVENTS.filter((e) => eventEra(e) === era).map((e) => e.id),
  );
  const unseenInEra = eraPool.find((id) => !s.seenEvents.includes(id));
  if (unseenInEra) {
    s.seenEvents.push(unseenInEra);
    return unseenInEra;
  }
  const allOrdered = ordered(
    `${s.seed}:era-recycle:${Math.floor(s.month / EVENTS.length)}`,
    EVENTS.map((e) => e.id),
  );
  const unseenAny = allOrdered.find((id) => !s.seenEvents.includes(id));
  if (unseenAny) {
    s.seenEvents.push(unseenAny);
    return unseenAny;
  }
  return eraPool[(s.month - 2) % eraPool.length];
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

  s.eventSpeakerId = null;

  // Priority 1: Synthetic Mind proposal event (6 months after unlocking all 4 ★AGI techs)
  if (
    s.synthDecision === 'pending' &&
    s.allAgiUnlockedMonth !== null &&
    countAgiTechs(s) === AGI_TECH_IDS.length &&
    s.month - s.allAgiUnlockedMonth >= PACES[s.pace].synthRevealWaitTurns
  ) {
    s.eventId = SYNTH_PROPOSAL_EVENT_ID;
    s.eventSpeakerId = mostAccelerationistTalent(s)?.id ?? null;
    s.eventResolved = false;
    s.news.unshift({
      month: s.month,
      kind: 'warning',
      text: '☣️ 机房绝密急报：四大 AGI 集群共振满半年，一位激进研究员闯进了你的办公室！',
    });
    return;
  }

  // Priority 2: Queued 1-hop follow-up story event
  if (s.queuedEventId) {
    s.eventId = s.queuedEventId;
    s.queuedEventId = null;
    s.eventResolved = false;
    return;
  }

  // Priority 3: 4 milestone Ideology Manifesto events
  const manifestoId = scheduledManifestoId(s);
  if (manifestoId) {
    s.seenEvents.push(manifestoId);
    s.eventId = manifestoId;
    s.eventResolved = false;
    return;
  }

  // Priority 4: Origin or era public event
  s.eventId = pickEraEvent(s);
  s.eventResolved = !s.eventId;
}

export function actionCost(s: GameState, key: SimpleAction) {
  const base = ACTIONS[key].cost;
  if (base === 0) return 0;
  const eraFactor =
    key === 'compute' || key === 'boost'
      ? 0.72 + eraCostMultiplier(s) * 0.28
      : 1;
  const gpu =
    key === 'compute'
      ? s.origin === 'chipmaker'
        ? Math.min(1, s.environment.gpu)
        : s.environment.gpu
      : 1;
  const chipDiscount = key === 'compute' && s.origin === 'chipmaker' ? 0.65 : 1;
  return Math.round(base * eraFactor * gpu * chipDiscount);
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
  s.resources.talent = round(clamp(s.resources.talent, 1, 120));
  s.resources.compute = clamp(s.resources.compute, 5, 220);
  s.resources.cash = round(s.resources.cash);
  s.product = clamp(round(s.product));
  s.patience = clamp(round(s.patience));
  s.equity = clamp(round(s.equity));
}

function checkFailure(s: GameState) {
  if (s.ending) return;
  if (s.resources.cash <= 0) s.ending = 'bankrupt';
  else if (s.patience <= 0 || s.resources.trust <= 0) s.ending = 'fired';
}

export function finalEnding(s: GameState): NonNullable<GameState['ending']> {
  if (s.ending) return s.ending;
  const ranking = rankCompanies(s);
  const top = ranking[0];
  return top?.id === 'player' ? 'mundane_win' : 'mundane_loss';
}

function validateOffer(salary: number, equity: number) {
  requireCondition(
    typeof salary === 'number' &&
      Number.isFinite(salary) &&
      salary >= 0.5 &&
      salary <= 60,
    '薪资报价应在 $0.5M–$60M 之间。',
  );
  requireCondition(
    typeof equity === 'number' &&
      Number.isFinite(equity) &&
      equity >= 0 &&
      equity <= 30,
    '股权报价应在 0%–30% 之间。',
  );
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
      const traits = teamTraitBonuses(s);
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
        safety: clamp(
          45 +
            s.resources.trust * 0.15 +
            technologyEffects(s).safety +
            ideologyEffects(s.ideology).launchSafetyBonus +
            traits.safetyBonus,
        ),
        eval: false,
        started: s.month,
        boosts: 0,
      };
      s.originState.nextDiscount = false;
      if (action.scale === 'moon' && s.origin !== 'hacker') {
        s.rivals.forEach((r) => {
          r.researchPower = round(r.researchPower + 0.15);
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
      if (key === 'finance') {
        requireCondition(
          !(s.origin === 'hacker' && !s.originState.formalized),
          '黑客团体在正式正规化前无法融资，请先用「直接行动」筹资或完成公司化。',
        );
        requireCondition(
          s.fundingRounds < 6 && s.equity >= 12,
          '本局已无法继续融资。',
        );
      }
      spend(s, actionCost(s, key), a.ap);
      if (key === 'boost') {
        s.project!.work = Math.min(s.project!.required, s.project!.work + 30);
        s.project!.boosts++;
        for (const d of DIMS)
          s.project!.potential[d] = clamp(
            s.project!.potential[d] + 1,
            0,
            dimCeiling(s, d),
          );
      }
      if (key === 'eval') s.project!.eval = true;
      if (key === 'compute') {
        s.resources.compute += 10;
      }
      if (key === 'optimize') s.optimizations++;
      if (key === 'finance') {
        s.resources.cash += fundingAmount(current);
        s.claimFundingPenalty = false;
        s.equity -= 12;
        s.patience -= 6;
        s.fundingRounds++;
      }
      if (key === 'marketing') {
        s.resources.hype +=
          16 *
          (founderMode(current) ? 1.2 : 1) *
          (s.origin === 'quant' ? 0.75 : 1) *
          ideologyEffects(s.ideology).marketingMult;
      }
      if (key === 'product') {
        s.product += 12;
      }
      if (key === 'safety') {
        const gain = Math.max(4, 12 + ideologyEffects(s.ideology).safetyActionBonus);
        s.resources.trust += 7;
        if (s.project) s.project.safety = clamp(s.project.safety + gain);
        const m = s.models.at(-1);
        if (m) m.safety = clamp(m.safety + gain);
        shiftIdeology(s.ideology, { pacing: -1 });
      }
      s.news.unshift({
        month: s.month,
        kind: 'good',
        text: `已完成：${a.name}。${key === 'finance' ? '投资人又相信了一次。' : a.description}`,
      });
      break;
    }
    case 'hire': {
      const t = s.talents.find((x) => x.id === action.talentId);
      requireCondition(t, '未找到该人才。');
      requireCondition(t.employer === 'pool', '该人才目前已有东家，请改用挖角。');
      requireCondition(
        !(t.formerEmployer === 'player' && s.month < t.cooldownUntil),
        '刚离职/解雇的人才短期内不愿立刻回归。',
      );
      requireCondition(
        playerStaff(s).length < 12,
        '团队编制已达上限（12 人），请先培训现有核心或精简编制。',
      );
      validateOffer(action.salary, action.equity);
      const salary = round(action.salary);
      const equity = round(action.equity);
      requireCondition(equity <= s.equity, '可用创始人股权不足。');
      const accept = hireAcceptScore(s, t, salary, equity);
      requireCondition(
        salary >= round(t.expectedSalary * 0.65) && accept >= 48,
        '报价过低或理念冲突严重，对方拒绝了该 Offer（请提高薪资或股权）。',
      );
      const fee = hireFee(s, t);
      spend(s, fee, 1);
      const prev = t.formerEmployer;
      t.employer = 'player';
      t.salary = salary;
      t.equity = equity;
      s.equity = clamp(round(s.equity - equity));
      t.joinedMonth = s.month;
      t.cooldownUntil = s.month + 2;
      const ev = evaluateSatisfaction(s, t, 'player', salary, equity);
      t.compScore = ev.compScore;
      t.idealScore = ev.idealScore;
      t.satisfaction = clamp(ev.target, 42, 98);
      syncTalentMetrics(s);
      s.news.unshift({
        month: s.month,
        kind: 'good',
        text: `🤝 签约成功！${t.name}（Lv.${t.level}）加入团队，月薪 $${salary}M、占股 ${equity}%（签约费 $${fee}M）。`,
      });
      if (prev && prev !== 'player') {
        maybeLeakTech(s, t, prev, 'player', 'hire');
      }
      break;
    }
    case 'fire': {
      const t = s.talents.find((x) => x.id === action.talentId);
      requireCondition(t && t.employer === 'player', '该人才不在本公司任职。');
      requireCondition(
        playerStaff(s).length > 1,
        '公司至少需要保留 1 名核心员工。',
      );
      const sev = Math.min(fireSeverance(t), Math.max(0, round(s.resources.cash - 1)));
      s.resources.cash = round(s.resources.cash - sev);
      recycleDepartingEquity(s, t.equity);
      t.formerEmployer = 'player';
      t.employer = 'pool';
      t.salary = 0;
      t.equity = 0;
      t.satisfaction = 64;
      t.cooldownUntil = s.month + 2;
      for (const mate of playerStaff(s)) {
        mate.satisfaction = clamp(mate.satisfaction - 3);
      }
      syncTalentMetrics(s);
      s.news.unshift({
        month: s.month,
        kind: 'warning',
        text: `📤 已解雇 ${t.name}（遣散费 $${sev}M），对方已回到公共人才池，其余员工满意度 -3。`,
      });
      break;
    }
    case 'train': {
      const t = s.talents.find((x) => x.id === action.talentId);
      requireCondition(t && t.employer === 'player', '该人才不在本公司任职。');
      requireCondition(t.level < 5, '该员工已达最高等级 Lv.5。');
      const cost = trainCost(s, t);
      spend(s, cost, 1);
      t.level += 1;
      t.power = round(t.power + 2.6 + (t.trait === 'founder_soul' ? 0.5 : 0));
      const newExp = expectedCompFor(
        t.level,
        t.trait,
        0.75 + eraCostMultiplier(s) * 0.25,
        0,
      );
      t.expectedSalary = Math.max(t.expectedSalary, round(t.expectedSalary * 0.35 + newExp.salary * 0.65));
      t.expectedEquity = Math.max(t.expectedEquity, newExp.equity);
      const ev = evaluateSatisfaction(s, t, 'player', t.salary, t.equity);
      t.compScore = ev.compScore;
      t.idealScore = ev.idealScore;
      t.satisfaction = clamp(t.satisfaction + 10);
      syncTalentMetrics(s);
      s.news.unshift({
        month: s.month,
        kind: 'good',
        text: `🎓 培训升级！${t.name} 晋升至 Lv.${t.level}（战力 ${t.power}，满意度 +10）。注意其期望待遇已小幅上调。`,
      });
      break;
    }
    case 'adjustComp': {
      const t = s.talents.find((x) => x.id === action.talentId);
      requireCondition(t && t.employer === 'player', '该人才不在本公司任职。');
      validateOffer(action.salary, action.equity);
      const salary = round(action.salary);
      const equity = round(action.equity);
      requireCondition(
        salary !== t.salary || equity !== t.equity,
        '薪资与占股方案没有变化。',
      );
      const eqDelta = round(equity - t.equity);
      requireCondition(eqDelta <= s.equity, '可用创始人股权不足。');
      s.equity = clamp(round(s.equity - eqDelta));
      const raised = salary > t.salary || equity > t.equity;
      t.salary = salary;
      t.equity = equity;
      const ev = evaluateSatisfaction(s, t, 'player', salary, equity);
      t.compScore = ev.compScore;
      t.idealScore = ev.idealScore;
      t.satisfaction = clamp(
        Math.round(t.satisfaction + (ev.target - t.satisfaction) * 0.72),
        5,
        100,
      );
      syncTalentMetrics(s);
      s.news.unshift({
        month: s.month,
        kind: raised ? 'good' : 'warning',
        text: `💰 调整 ${t.name} 待遇为 $${salary}M/回合、占股 ${equity}%（满意度 → ${t.satisfaction}%）。`,
      });
      break;
    }
    case 'poachTalent': {
      const t = s.talents.find((x) => x.id === action.talentId);
      requireCondition(t, '未找到目标人才。');
      requireCondition(
        t.employer !== 'pool' && t.employer !== 'player',
        '只能对竞争对手的在职人才发起挖角。',
      );
      requireCondition(
        playerStaff(s).length < 12,
        '团队编制已达上限（12 人）。',
      );
      requireCondition(
        s.month >= t.cooldownUntil,
        '该人才刚入职处于竞业/保护期，暂无法挖角。',
      );
      validateOffer(action.salary, action.equity);
      const salary = round(action.salary);
      const equity = round(action.equity);
      requireCondition(equity <= s.equity, '可用创始人股权不足。');
      const fee = poachFee(s, t);
      spend(s, fee, 1);

      const fromId = t.employer;
      const rival = s.rivals.find((r) => r.id === fromId);
      const chance = poachChance(s, t, 'player', salary, equity);
      const roll = random(s.seed, `ppoach:${t.id}:${s.month}:${s.history.length}`);
      const aggressiveGov = s.ideology.governance >= 1;

      if (rival) delete rival.allyUntil;
      // Discrete ideology consequence: poaching shifts RIGHT toward Elite (A) & costs extra trust if Grassroots (G <= -1)!
      const trustHit = s.ideology.governance <= -1 ? 4 : 1;
      s.resources.trust = clamp(s.resources.trust - trustHit);
      shiftIdeology(s.ideology, { governance: 1 });

      if (roll < chance) {
        t.formerEmployer = fromId;
        t.employer = 'player';
        t.salary = salary;
        t.equity = equity;
        s.equity = clamp(round(s.equity - equity));
        t.joinedMonth = s.month;
        t.cooldownUntil = s.month + 3;
        const ev = evaluateSatisfaction(s, t, 'player', salary, equity);
        t.compScore = ev.compScore;
        t.idealScore = ev.idealScore;
        t.satisfaction = clamp(Math.max(76, ev.target), 60, 98);
        if (rival) {
          rival.researchPower = round(
            Math.max(4, rival.researchPower - (aggressiveGov ? 0.55 : 0.35)),
          );
          rival.techDelayUntil =
            Math.max(rival.techDelayUntil ?? s.month, s.month) +
            (aggressiveGov ? 2 : 1);
          rival.agiClaimCooldownUntil =
            Math.max(rival.agiClaimCooldownUntil ?? s.month, s.month) + 1;
        }
        refreshAllSatisfaction(s, false);
        s.news.unshift({
          month: s.month,
          kind: 'good',
          rivalId: fromId,
          text: `🕵️ 挖角成功！从 ${rival?.nameZh ?? rival?.name ?? fromId} 挖来 ${t.name}（Lv.${t.level}，成功率 ${Math.round(chance * 100)}%），对手 AGI 进度受挫！`,
        });
        maybeLeakTech(s, t, fromId, 'player', `ppoach:${s.history.length}`);
      } else {
        t.satisfaction = clamp(t.satisfaction + 4);
        t.cooldownUntil = s.month + 1;
        s.news.unshift({
          month: s.month,
          kind: 'news',
          rivalId: fromId,
          text: `😅 挖角 ${t.name} 失败（成功率 ${Math.round(chance * 100)}%）：对方拿你的 Offer 找 ${rival?.nameZh ?? rival?.name ?? fromId} 涨薪成功了！`,
        });
      }
      break;
    }
    case 'tech': {
      const t = TECHS.find((item) => item.id === action.id);
      requireCondition(t, '未知科技。');
      if (t.secret) {
        requireCondition(
          s.synthDecision !== 'rejected',
          '你已拒绝并永久封存了「人工意识」提案，本局无法解锁。',
        );
        requireCondition(
          isSyntheticMindVisible(s),
          '该隐藏科技尚未浮现，需点亮全部 4 项 AGI 科技并在半年后接受提案。',
        );
      }
      requireCondition(!s.technologies.includes(t.id), '已解锁这项科技。');
      requireCondition(
        t.requires.every((x) => s.technologies.includes(x)),
        '请先解锁前置科技。',
      );
      spend(s, techCost(s, t.id));
      s.technologies.push(t.id);
      breakthrough(s, t.tag);
      s.resources.trust += t.effects?.trust ?? 0;
      const ideoTech = ideologyEffects(s.ideology);
      const researchExtra = ideoTech.techPotentialExtra;
      if (ideoTech.techRivalLeak > 0) {
        s.rivals.forEach((r) => {
          r.researchPower = round(r.researchPower + ideoTech.techRivalLeak);
        });
      }
      // Discrete ideology drift for milestone/signature technologies (OSGR left < 0, CEAB right > 0)!
      shiftIdeology(s.ideology, {
        mission: t.agiMilestone ? -1 : 0,
        pacing:
          t.id === 'safety_guard' || t.id === 'rlhf'
            ? -1
            : t.agiMilestone
              ? 1
              : 0,
        openness: t.id === 'open_distill' ? -1 : 0,
      });
      refreshAllSatisfaction(s, false);
      if (s.project) {
        if (t.effects?.safety)
          s.project.safety = clamp(s.project.safety + t.effects.safety);
        for (const d of DIMS)
          s.project.potential[d] = clamp(
            s.project.potential[d] + techBonus(t, d) + researchExtra,
            0,
            dimCeiling(s, d),
          );
      }
      s.news.unshift({
        month: s.month,
        kind: t.danger ? 'warning' : 'good',
        text: `科技突破：${t.name}。${t.description}`,
      });

      if (t.id === SYNTHETIC_MIND_ID) {
        const doom = rollAiExtinction(
          s.seed,
          `doom:player:${t.id}:${s.month}`,
          EXTINCTION_SYNTH_PROB,
        );
        if (doom) {
          s.ending = doom;
          s.doomTriggerCompany = s.company;
          s.doomTriggerTech = t.name;
          s.news.unshift({
            month: s.month,
            kind: 'warning',
            text: `☣️ 警报归零！${s.company} 点亮【${t.name}】触发了 20% 失控判定——人类文明宣告下线。`,
          });
        } else {
          const synthEnding = rollSyntheticMindEnding(s);
          s.ending = synthEnding;
          s.agiWinnerId = 'player';
          s.resources.hype = 100;
          s.news.unshift({
            month: s.month,
            kind: 'good',
            text: `🌌 奇点越界！${s.company} 唤醒了【${t.name}】，人类文明迈向全新纪元！`,
          });
        }
      } else if (t.agiMilestone) {
        const doom = rollAiExtinction(
          s.seed,
          `doom:player:${t.id}:${s.month}`,
          EXTINCTION_AGI_PROB,
        );
        if (doom) {
          s.ending = doom;
          s.doomTriggerCompany = s.company;
          s.doomTriggerTech = t.name;
          s.news.unshift({
            month: s.month,
            kind: 'warning',
            text: `☢️ 极端事故！${s.company} 解锁【${t.name}】时命中 5% 灭绝风险——全员团灭！`,
          });
        } else if (
          countAgiTechs(s) === AGI_TECH_IDS.length &&
          s.allAgiUnlockedMonth === null
        ) {
          s.allAgiUnlockedMonth = s.month;
          s.news.unshift({
            month: s.month,
            kind: 'warning',
            text: `✨ 四大 ★AGI 科技已全部点亮！现在宣称 AGI 成功率最高 95%——若暂不宣称，半年（${cfg.synthRevealWaitTurns} 个${cfg.unitZh}）后机房似乎将发生异变……`,
          });
        }
      }
      break;
    }
    case 'diplomacy': {
      const r = s.rivals.find((x) => x.id === action.rivalId);
      requireCondition(r, '未知竞争对手。');
      requireCondition(
        action.kind === 'snipe' || action.kind === 'ally',
        '无效外交动作。',
      );
      requireCondition(
        (r.diplomacyCooldown ?? 0) <= s.month,
        '该对手的外交互动还在冷却中。',
      );
      const cost = diplomacyCost(s, action.kind);
      spend(s, cost, 1);
      r.diplomacyCooldown = s.month + cfg.diplomacyCooldown;
      const eliteHeavy = s.ideology.governance >= 1;
      const grassHeavy = s.ideology.governance <= -1;

      if (action.kind === 'snipe') {
        r.nextRelease += 1;
        r.hype = clamp(r.hype - (eliteHeavy ? 14 : 9));
        r.agiClaimCooldownUntil =
          Math.max(r.agiClaimCooldownUntil ?? s.month, s.month) +
          (eliteHeavy ? 2 : 1);
        r.techDelayUntil = s.month + (eliteHeavy ? 2 : 1);
        s.resources.hype = clamp(s.resources.hype + 6);
        if (grassHeavy) s.resources.trust = clamp(s.resources.trust - 3);
        shiftIdeology(s.ideology, { governance: 1 });
        refreshAllSatisfaction(s, false);
        s.news.unshift({
          month: s.month,
          kind: 'good',
          rivalId: r.id,
          text: `🎯 预告狙击 ${r.nameZh ?? r.name}：其下代发布顺延 1 回合，科技研发与 AGI 宣称受阻。`,
        });
      } else {
        r.allyUntil = s.month + cfg.allianceTurns;
        s.resources.trust = clamp(s.resources.trust + (grassHeavy ? 10 : 6));
        if (s.project) {
          s.project.work = Math.min(
            s.project.required,
            s.project.work + (grassHeavy ? 28 : 16),
          );
        }
        shiftIdeology(s.ideology, { governance: -1, pacing: -1 });
        refreshAllSatisfaction(s, false);
        s.news.unshift({
          month: s.month,
          kind: 'good',
          rivalId: r.id,
          text: `🤝 与 ${r.nameZh ?? r.name} 达成 ${cfg.allianceTurns} 回合安全/技术合作：互不骚扰与挖角，信任 +${grassHeavy ? 10 : 6}。`,
        });
      }
      break;
    }
    case 'event': {
      requireCondition(!s.eventResolved, '本回合事件已经处理。');
      const e = resolveStoryEvent(s);
      const c = e?.choices[action.choice];
      requireCondition(Number.isInteger(action.choice) && c, '无效事件选项。');
      requireCondition(
        s.resources.cash + (c.effects.cash ?? 0) >= 0,
        '现金不足以执行这个选项。',
      );
      for (const [key, n] of Object.entries(c.effects)) {
        if (key === 'talent') {
          s.talentBonus = round(clamp((s.talentBonus ?? 0) + n, -6, 30));
          for (const emp of playerStaff(s)) {
            emp.satisfaction = clamp(emp.satisfaction + Math.sign(n) * 2);
          }
          syncTalentMetrics(s);
        } else if (key in s.resources) s.resources[key as Resource] += n;
        else if (key === 'work' && s.project)
          s.project.work = clamp(s.project.work + n, 0, s.project.required);
        else if (key === 'safety') {
          if (s.project) s.project.safety = clamp(s.project.safety + n);
          const m = s.models.at(-1);
          if (m) m.safety = clamp(m.safety + n);
        } else if (key === 'insight') {
          if (s.project)
            for (const d of DIMS)
              s.project.potential[d] = clamp(
                s.project.potential[d] + n,
                0,
                dimCeiling(s, d),
              );
          else {
            s.talentBonus = round((s.talentBonus ?? 0) + n * 0.5);
            syncTalentMetrics(s);
          }
        } else if (key === 'patience' || key === 'equity' || key === 'product')
          s[key] += n;
      }
      if (c.ideology) {
        shiftIdeology(s.ideology, c.ideology);
      }
      if (c.speakerMood && s.eventSpeakerId) {
        const sp = s.talents.find((t) => t.id === s.eventSpeakerId);
        if (sp && sp.employer === 'player') {
          sp.satisfaction = clamp(sp.satisfaction + c.speakerMood);
        }
      }
      if (c.synthDecision) {
        s.synthDecision = c.synthDecision;
      }
      if (c.nextEventId) {
        s.queuedEventId = c.nextEventId;
      }
      if (c.ideology || c.speakerMood) {
        refreshAllSatisfaction(s, false);
      }
      s.eventResolved = true;
      s.news.unshift({
        month: s.month,
        kind:
          c.synthDecision === 'accepted'
            ? 'warning'
            : e!.kind === 'manifesto'
              ? 'good'
              : 'news',
        text:
          c.synthDecision === 'accepted'
            ? '☣️ 绝密批准：科技树末端已浮现危险终极节点【人工意识 (Artificial Consciousness)】！祝人类好运。'
            : c.synthDecision === 'rejected'
              ? '🛡️ 提案封存：你拒绝了【人工意识】计划，该危险科技本局将不再出现。'
              : `${e!.title} → ${c.text}。${c.detail}`,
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
      refreshAllSatisfaction(s, false);
      break;
    }
    case 'origin':
      originSkill(
        s,
        action.skill,
        (cash, ap = 1) => spend(s, cash, ap),
        action.rivalId,
      );
      refreshAllSatisfaction(s, false);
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
          dimCeiling(s, d),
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
        ['announce', 'test', 'product'].includes(action.choice),
        '无效 AGI 决策。',
      );
      requireCondition(
        s.models.length > 0,
        '先发布至少一代模型，才能评估或宣称 AGI。',
      );
      const ownedAgi = countAgiTechs(s);
      if (action.choice === 'test') {
        requireCondition(
          ownedAgi >= 1 || s.month >= cfg.agiUnlockTurn,
          `需解锁至少 1 项 ★AGI 科技，或到达第 ${cfg.agiUnlockTurn} ${cfg.unitZh}后才能启动独立评测。`,
        );
        requireCondition(
          !s.agiTest && !s.agiVerified,
          '独立评测已在进行或已完成。',
        );
        spend(s, 12);
        s.agiTest = cfg.agiTestTurns;
        s.news.unshift({
          month: s.month,
          kind: 'news',
          text: `独立 AGI 评测开始，需要 ${cfg.agiTestTurns} 个完整回合。完成后宣称 AGI 成功率 +8%。`,
        });
      }
      if (action.choice === 'announce') {
        requireCondition(
          ownedAgi >= 1,
          '至少解锁 1 项 ★AGI 末期科技，才能召开 AGI 宣称发布会。',
        );
        requireCondition(
          s.month >= s.agiClaimCooldownUntil,
          `上次宣称翻车还在舆论冷却期，需等待 ${s.agiClaimCooldownUntil - s.month} 个${cfg.unitZh}后才能再次宣称。`,
        );
        spend(s, 0);
        const odds = agiClaimChance(s);
        const roll = random(
          s.seed,
          `agi:claim:${s.month}:${s.agiClaimFailures}:${ownedAgi}:${s.history.length}`,
        );
        if (roll < odds.total) {
          s.resources.hype = 100;
          s.agiWinnerId = 'player';
          s.ending = 'agi';
          s.news.unshift({
            month: s.month,
            kind: 'good',
            text: `🏆 历史性时刻！${s.company} 凭 ${ownedAgi}/4 项 ★AGI 科技成功宣称 AGI（成功率 ${Math.round(odds.total * 100)}%），赢得全行业公认！`,
          });
        } else {
          s.agiClaimFailures += 1;
          const cd =
            cfg.agiClaimCooldownBase +
            (s.agiClaimFailures - 1) * cfg.agiClaimCooldownStep;
          s.agiClaimCooldownUntil = s.month + cd;
          s.resources.trust -= 22;
          s.patience -= 18;
          s.resources.hype = Math.max(8, s.resources.hype - 20);
          s.claimPenaltyUntil = s.month + (s.pace === 'standard' ? 3 : 8);
          s.claimFundingPenalty = true;
          for (const emp of playerStaff(s)) {
            emp.satisfaction = clamp(emp.satisfaction - 6);
          }
          syncTalentMetrics(s);
          const lastScores = s.models.at(-1)!.scores;
          const failQuotes = [
            'PPT 实现了通用智能，但现场 Demo 把 9.11 算得比 9.9 大。同行笑出了声。',
            '评审团问模型“strawberry 有几个 r”，发布会直播间随后主动断网。',
            '你坚持说 AGI 只差六个月。台下记者的乌鸦已经飞过了三圈。',
          ];
          const quote =
            failQuotes[(s.agiClaimFailures - 1) % failQuotes.length];
          s.reports.push({
            id: `claim-fail-${s.month}-${s.agiClaimFailures}`,
            month: s.month,
            name: `${s.series}-AGI [PPT]`,
            company: s.company,
            rival: false,
            victimIds: ['player'],
            index: 8,
            tons: tntYield(8),
            scores: { ...lastScores },
            previous: { ...lastScores },
            price: s.models.at(-1)!.policy.price,
            priceDrop: 0,
            shareDelta: 0,
            open: s.models.at(-1)!.policy.open,
            safety: s.models.at(-1)!.safety,
            quote,
          });
          s.news.unshift({
            month: s.month,
            kind: 'warning',
            text: `🤡 宣称 AGI 翻车！（${ownedAgi}/4 项科技，成功率 ${Math.round(odds.total * 100)}%）同行与媒体拒绝认可：信任 -22、耐心 -18、热度 -20、士气 -6、下次融资 -30%，冷却 ${cd} 个${cfg.unitZh}！`,
          });
        }
      }
      if (action.choice === 'product') {
        requireCondition(
          ownedAgi >= 1 || s.month >= cfg.agiUnlockTurn,
          `第 ${cfg.agiUnlockTurn} ${cfg.unitZh}之后或解锁 ★AGI 科技后可用。`,
        );
        requireCondition(!s.agiDeferred, '已选择优先做好产品。');
        spend(s, 0);
        s.product += 15;
        s.resources.cash += 15;
        s.agiDeferred = true;
      }
      break;
    }
    case 'endMonth': {
      requireCondition(s.eventResolved, '先处理本回合剧情事件，再推进时间。');
      if (s.project)
        s.project.work = Math.min(
          s.project.required,
          s.project.work + researchSpeed(s),
        );
      tickRivals(s);
      if (s.ending) break;
      tickTalents(s);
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
      const ideoEnd = ideologyEffects(s.ideology);
      s.resources.hype -= cfg.hypeDecay + ideoEnd.extraHypeDecay;
      const prof = f.revenue >= f.expense;
      s.patience +=
        (prof ? 2 : -3) +
        ideoEnd.turnPatienceBonus -
        (!prof ? ideoEnd.lossPatiencePenalty : 0) -
        (!prof && s.origin === 'quant' ? 2 : 0);
      if (!s.models.length && s.month > (s.pace === 'standard' ? 3 : 5))
        s.patience -= 3;
      if (s.agiTest > 0) {
        s.agiTest--;
        if (s.agiTest === 0) {
          s.agiVerified = true;
          const pct = Math.round(agiClaimChance(s).total * 100);
          s.news.unshift({
            month: s.month,
            kind: 'good',
            text: `独立评测背书完成！宣称 AGI 成功率永久 +8%（当前预估 ${pct}%，4/4 上限 95%）。`,
          });
        }
      }
      normalize(s);
      checkFailure(s);
      if (s.month === s.campaign.durationTurns && !s.ending) {
        const ranking = rankCompanies(s);
        s.scoreWinnerId = ranking[0]?.id ?? 'player';
        s.ending = s.scoreWinnerId === 'player' ? 'mundane_win' : 'mundane_loss';
      }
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
