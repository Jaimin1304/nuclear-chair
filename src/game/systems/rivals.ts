import {
  PUBLIC_TECHS,
  closeTechPrerequisites,
  countRivalAgiTechs,
  techDepth,
} from '../content/techs';
import { ideologyEffects } from '../content/ideology';
import { SURPRISE_ENTRANTS, type SurpriseEntrantSpec } from '../content/entrants';
import {
  ERA_META,
  EXTINCTION_AGI_PROB,
  currentEra,
  eraCostMultiplier,
  estimateRivalAgiProgress,
  rivalAgiClaimChance,
  rollAiExtinction,
} from './research';
import { PRICE_VALUE } from './market';
import {
  poolTalents,
  registerRivalMarketSlot,
  spawnTalent,
} from './talents';
import {
  DIMS,
  MAX_RIVALS,
  PACES,
  average,
  clamp,
  round,
  type DiplomacyKind,
  type GameState,
  type Pace,
  type Rival,
} from '../state';
import { random } from '../rng';
import { duration, tntYield } from '../presentation';
import { rivalProfile } from '../content/rival-profiles';

function scaledCadence(
  id: string,
  pace: Pace,
  custom?: [number, number],
): [number, number] {
  const [min, max] = custom ?? rivalProfile(id)?.cadence ?? [4, 5];
  const div = PACES[pace].rivalCadenceDivisor;
  return [Math.max(2, Math.round(min / div)), Math.max(2, Math.round(max / div))];
}

export function initialRivalRelease(
  seed: string,
  id: string,
  pace: Pace = 'standard',
  custom?: [number, number],
): number {
  const [min, max] = scaledCadence(id, pace, custom);
  return min + Math.floor(random(seed, `initial:${id}`) * (max - min + 1));
}

function nextRelease(s: GameState, r: Rival): number {
  const [min, max] = scaledCadence(r.id, s.pace, r.cadence);
  return (
    s.month +
    min +
    Math.floor(random(s.seed, `schedule:${r.id}:${s.month}`) * (max - min + 1))
  );
}

function announce(
  s: GameState,
  r: Rival,
  message: string,
  kind: 'rival' | 'warning' = 'rival',
) {
  s.news.unshift({
    month: s.month,
    kind,
    rivalId: r.id,
    text: `${r.name}：${message}`,
  });
}

export function isAllied(s: GameState, r: Rival): boolean {
  return (r.allyUntil ?? 0) > s.month;
}

export function diplomacyCost(s: GameState, kind: DiplomacyKind): number {
  const base = kind === 'snipe' ? 10 : 12;
  const ideo = ideologyEffects(s.ideology);
  const mult =
    (0.75 + eraCostMultiplier(s) * 0.45) *
    (kind === 'ally' ? ideo.allyCostMult : ideo.snipeCostMult);
  return Math.max(5, Math.round(base * mult));
}

/**
 * Progressively unlocks real DAG-valid public techs for each rival (never secret Artificial Consciousness).
 * Returns true if unlocking a ★AGI tech triggered the fixed 5% global AI extinction ending!
 */
function advanceRivalTechs(s: GameState, r: Rival): boolean {
  if ((r.techDelayUntil ?? 0) > s.month) {
    r.coreTechs = r.technologies.length;
    return false;
  }
  const target = Math.min(
    PUBLIC_TECHS.length,
    Math.floor(s.month / PACES[s.pace].rivalTechInterval) +
      (r.researchPower >= 8.5 ? 1 : 0),
  );
  if (r.technologies.length >= target) {
    r.coreTechs = r.technologies.length;
    return false;
  }
  const available = PUBLIC_TECHS.filter(
    (t) =>
      !r.technologies.includes(t.id) &&
      t.requires.every((req) => r.technologies.includes(req)),
  );
  if (!available.length) {
    r.coreTechs = r.technologies.length;
    return false;
  }
  const era = currentEra(s);
  const specs = new Set(r.specialtyDims ?? []);
  const weighted = [...available].sort((a, b) => {
    // Rivals save ★AGI breakthroughs for mid-late game rather than rushing one in 2023.
    const aAgiPenalty = a.agiMilestone && era < 3 ? 10 : a.agiMilestone ? -1 : 0;
    const bAgiPenalty = b.agiMilestone && era < 3 ? 10 : b.agiMilestone ? -1 : 0;
    if (aAgiPenalty !== bAgiPenalty) return aAgiPenalty - bAgiPenalty;

    const aSpec =
      (a.dimension && specs.has(a.dimension) ? 2 : 0) +
      Object.keys(a.bonuses ?? {}).filter((d) =>
        specs.has(
          d as Rival['specialtyDims'] extends (infer U)[] | undefined
            ? U
            : never,
        ),
      ).length;
    const bSpec =
      (b.dimension && specs.has(b.dimension) ? 2 : 0) +
      Object.keys(b.bonuses ?? {}).filter((d) =>
        specs.has(
          d as Rival['specialtyDims'] extends (infer U)[] | undefined
            ? U
            : never,
        ),
      ).length;

    const hackerActive = s.origin === 'hacker' && !s.originState.formalized;
    const aSec =
      a.antiHackBonus && (hackerActive || r.ideology.pacing <= -1) ? 1 : 0;
    const bSec =
      b.antiHackBonus && (hackerActive || r.ideology.pacing <= -1) ? 1 : 0;

    const aDepth = techDepth(a.id);
    const bDepth = techDepth(b.id);
    if (aDepth !== bDepth) return aDepth - bDepth;
    if (aSec !== bSec) return bSec - aSec;
    if (aSpec !== bSpec) return bSpec - aSpec;
    return (
      random(s.seed, `rtech:${r.id}:${s.month}:${a.id}`) -
      random(s.seed, `rtech:${r.id}:${s.month}:${b.id}`)
    );
  });
  const picked = weighted[0];
  r.technologies.push(picked.id);
  r.coreTechs = r.technologies.length;

  if (picked.agiMilestone) {
    const ownedAgi = countRivalAgiTechs(r.technologies);
    announce(
      s,
      r,
      `⚠️ 点亮了 ★AGI 里程碑【${picked.name}】（${ownedAgi}/4）！`,
      'warning',
    );
    const doom = rollAiExtinction(
      s.seed,
      `doom:rival:${r.id}:${picked.id}:${s.month}`,
      EXTINCTION_AGI_PROB,
    );
    if (doom) {
      s.ending = doom;
      s.doomTriggerCompany = r.nameZh ?? r.name;
      s.doomTriggerTech = picked.name;
      announce(
        s,
        r,
        `☢️ 触发 5% AI 毁灭人类判定！因【${picked.name}】失控，全行业与全人类一同下线！`,
        'warning',
      );
      return true;
    }
  }
  return false;
}

/** Dynamically spawns a concrete cross-industry entrant company into the live game! */
export function spawnSurpriseEntrant(
  s: GameState,
  spec: SurpriseEntrantSpec,
): Rival | null {
  if (s.rivals.length >= MAX_RIVALS) return null;
  if (s.rivals.some((r) => r.id === spec.id)) return null;

  const avgScores = Object.fromEntries(
    DIMS.map((d) => {
      const worldDim =
        s.rivals.reduce((acc, r) => acc + r.scores[d], 0) /
        Math.max(1, s.rivals.length);
      const specBoost = spec.specialtyDims.includes(d) ? 4 : -2;
      return [d, clamp(Math.round(worldDim + specBoost), 35, 90)];
    }),
  ) as Rival['scores'];

  const targetTechCount = Math.min(
    14,
    Math.max(2, Math.floor(s.month / (PACES[s.pace].rivalTechInterval * 1.4))),
  );
  const seedTechs = spec.techAffinity.slice(
    0,
    Math.min(spec.techAffinity.length, Math.max(1, Math.ceil(targetTechCount / 2))),
  );
  const technologies = closeTechPrerequisites(seedTechs).slice(0, targetTechCount + 2);

  const isOpen = spec.openness >= 0.8;
  const entrant: Rival = {
    id: spec.id,
    name: spec.name,
    nameZh: spec.nameZh,
    originKind: 'entrant',
    foundedMonth: s.month,
    color: spec.color,
    personality: spec.personality,
    personalityEn: spec.personalityEn,
    background: spec.background,
    backgroundEn: spec.backgroundEn,
    quirkName: spec.quirkName,
    quirkNameEn: spec.quirkNameEn,
    quirkRule: spec.quirkRule,
    quirkRuleEn: spec.quirkRuleEn,
    cadence: [...spec.cadence],
    specialtyDims: [...spec.specialtyDims],
    ideology: { ...spec.ideology },
    technologies,
    coreTechs: technologies.length,
    researchPower: spec.researchPower,
    cash: spec.cash,
    aggressiveness: spec.aggressiveness,
    openness: spec.openness,
    costEfficiency: spec.costEfficiency,
    scores: avgScores,
    safety: spec.ideology.pacing <= -1 ? 78 : 58,
    trust: spec.ideology.governance >= 1 ? 74 : 60,
    hype: 74,
    policy: { open: isOpen, price: spec.price, free: spec.free },
    generation: 1,
    lastRelease: s.month,
    nextRelease:
      s.month +
      Math.max(
        2,
        Math.round(spec.cadence[0] / PACES[s.pace].rivalCadenceDivisor),
      ),
    agiProgress: 0,
  };

  s.rivals.push(entrant);
  s.enteredRivals.push(spec.id);
  registerRivalMarketSlot(s, entrant.id);

  // Staff up the new entrant: grab up to 1 free agent from unified pool + spawn 2 internal transfers
  const pool = poolTalents(s);
  if (pool.length > 5) {
    const hire = pool[0];
    hire.employer = entrant.id;
    hire.salary = round(hire.expectedSalary * 1.15);
    hire.equity = hire.expectedEquity;
    hire.satisfaction = 82;
    hire.joinedMonth = s.month;
    hire.cooldownUntil = s.month + 2;
  }
  const lv = currentEra(s) >= 3 ? 3 : 2;
  spawnTalent(s, {
    employer: entrant.id,
    level: lv,
    preferredIdeal: { axis: 'openness', target: isOpen ? -2 : 2 },
    payMultiplier: 1.12,
    keyTag: `ent-${spec.id}-0`,
  });
  spawnTalent(s, {
    employer: entrant.id,
    level: Math.max(1, lv - 1),
    payMultiplier: 1.05,
    keyTag: `ent-${spec.id}-1`,
  });

  s.news.unshift({
    month: s.month,
    kind: 'warning',
    rivalId: entrant.id,
    text: `⚡ 行业巨震！【${spec.nameZh}】${spec.headline}`,
  });
  return entrant;
}

/** Low-probability surprise event: a new cross-industry player announces entering AI! */
export function maybeSpawnSurpriseEntrant(s: GameState): Rival | null {
  if (s.rivals.length >= MAX_RIVALS) return null;
  const minTurn = s.pace === 'standard' ? 5 : 14;
  if (s.month < minTurn) return null;
  // Cap total entrants at 3 per campaign (leaving room for organic founder spin-offs too!)
  if (s.enteredRivals.length >= 3) return null;
  const prob = s.pace === 'standard' ? 0.065 : 0.022;
  if (random(s.seed, `entrant:roll:${s.month}`) >= prob) return null;
  const remaining = SURPRISE_ENTRANTS.filter(
    (e) => !s.enteredRivals.includes(e.id) && !s.rivals.some((r) => r.id === e.id),
  );
  if (!remaining.length) return null;
  const pick =
    remaining[
      Math.floor(random(s.seed, `entrant:pick:${s.month}`) * remaining.length)
    ];
  return spawnSurpriseEntrant(s, pick);
}

export function reactToPlayerRelease(s: GameState): void {
  const model = s.models.at(-1);
  if (!model) return;
  const crown = s.rivals.find((r) => r.id === 'crown');
  if (
    crown &&
    !crown.benchmarkPending &&
    average(model.scores) > Math.max(...s.rivals.map((r) => average(r.scores)))
  ) {
    crown.benchmarkPending = true;
    announce(
      s,
      crown,
      '声明称并不在意榜单，随后紧急加开集群。下次旗舰推理额外 +2。',
    );
  }
  // DeepCut reactive 02:47 open-weight ambush against closed premium player launches!
  const deep = s.rivals.find((r) => r.id === 'deep');
  if (
    deep &&
    !isAllied(s, deep) &&
    !model.policy.open &&
    model.policy.price === 'premium' &&
    random(s.seed, `deep:ambush:${s.month}:${model.id}`) < 0.45 * deep.aggressiveness
  ) {
    deep.marketPush = {
      segment: 'developers',
      multiplier: 1.24,
      untilMonth: s.month + 2,
    };
    s.resources.hype = clamp(s.resources.hype - 5);
    announce(
      s,
      deep,
      '凌晨 02:47 贴脸晒出价格对比表并放出开源蒸馏权重，你方热度 -5！',
    );
  }
}

function updateRivalEconomy(s: GameState, r: Rival) {
  const avgShare =
    ((s.market.developers[r.id] ?? 0) +
      (s.market.consumers[r.id] ?? 0) +
      (s.market.enterprise[r.id] ?? 0)) /
    3;
  const progress = s.month / duration(s);
  const priceMult = 0.45 + PRICE_VALUE[r.policy.price] * 0.55;
  const openMult = r.openness >= 0.8 ? 0.68 : 1;
  const income = avgShare * (0.65 + progress * 1.6) * priceMult * openMult;
  const upkeep = (8 + r.researchPower * 1.4) * (1.25 - r.costEfficiency * 0.55);
  r.cash = round(Math.max(0, r.cash + income - upkeep));

  if (r.cash < 25) {
    r.cash = round(r.cash + 180 + r.hype * 1.4);
    r.nextRelease += 1;
    if (r.policy.price === 'low' && r.openness < 0.8) {
      r.policy.price = 'standard';
    }
    announce(s, r, '资金吃紧被迫紧急融资续命，下代模型顺延 1 回合。');
  }
}

function activeHarassment(s: GameState, r: Rival) {
  if (isAllied(s, r) || s.month < 3) return;
  const agg = clamp(
    r.aggressiveness + ideologyEffects(s.ideology).rivalAggroBonus,
    0,
    1.2,
  );
  const roll = random(s.seed, `harass:${r.id}:${s.month}`);
  const rate = s.pace === 'standard' ? 0.08 : 0.03;

  if (r.id === 'crown' && roll < rate * agg) {
    if (
      s.project &&
      s.project.work / s.project.required >= 0.7 &&
      r.nextRelease > s.month + 1
    ) {
      r.nextRelease -= 1;
      announce(
        s,
        r,
        '嗅到你方即将发版，宣布提前 1 回合召开神秘发布会截胡！',
        'warning',
      );
    }
  } else if (r.id === 'rocket' && roll < rate * 1.15 * agg) {
    if (random(s.seed, `rocket:tweet:${s.month}`) < 0.5) {
      s.resources.trust = clamp(s.resources.trust - 2);
      s.resources.hype = clamp(s.resources.hype + 4);
      announce(
        s,
        r,
        `老板发帖公开 @${s.company} 称其“只是高级自动补全”：你方热度 +4、信任 -2。`,
      );
    }
  } else if (r.id === 'titan' && s.environment.gpu > 1.1 && roll < rate * 1.4) {
    r.marketPush = {
      segment: 'enterprise',
      multiplier: 1.16,
      untilMonth: s.month + 2,
    };
    announce(s, r, '趁 GPU 紧缺包圆云端机柜，顺手抢占企业采购窗口！');
  }
}

function rivalVsRivalDrama(s: GameState) {
  const interval = s.pace === 'standard' ? 4 : 10;
  if (s.month < 4 || s.month % interval !== 0) return;
  const pick = Math.floor(random(s.seed, `drama:${s.month}`) * 4);
  const byId = (id: string) => s.rivals.find((r) => r.id === id);
  if (pick === 0) {
    const r = byId('rocket');
    const c = byId('crown');
    if (r && c) {
      r.hype = clamp(r.hype + 6);
      c.trust = clamp(c.trust - 3);
      s.news.unshift({
        month: s.month,
        kind: 'rival',
        rivalId: r.id,
        text: `${r.name}：公开起诉 ${c.name}“不够 Open”，双方热搜霸榜三天。`,
      });
    }
  } else if (pick === 1) {
    const d = byId('deep');
    const t = byId('titan');
    if (d && t) {
      t.cash = round(Math.max(40, t.cash - 35));
      d.hype = clamp(d.hype + 5);
      s.news.unshift({
        month: s.month,
        kind: 'rival',
        rivalId: d.id,
        text: `${d.name}：开源新推理引擎把价格砍半，逼得 ${t.name} 连夜调整云报价。`,
      });
    }
  } else if (pick === 2) {
    const m = byId('moonlake');
    const o = byId('common');
    if (m && o) {
      m.hype = clamp(m.hype + 4);
      o.hype = clamp(o.hype + 4);
      s.news.unshift({
        month: s.month,
        kind: 'rival',
        rivalId: m.id,
        text: `${m.name}：与 ${o.name} 在评测榜单互相质疑刷题，开发者围观吃瓜。`,
      });
    }
  } else {
    const c = byId('crown');
    const m = byId('moonlake');
    if (c && m) {
      c.agiProgress = Math.max(0, round((c.agiProgress ?? 0) - 2));
      m.researchPower = round(m.researchPower + 0.12);
      s.news.unshift({
        month: s.month,
        kind: 'rival',
        rivalId: m.id,
        text: `${m.name}：发布全新开源评测基准，令 ${c.name} 旗舰排名短暂下滑。`,
      });
    }
  }
}

function advanceRivalAgi(s: GameState, r: Rival): boolean {
  const ownedAgi = countRivalAgiTechs(r.technologies);
  r.agiProgress = estimateRivalAgiProgress(r);

  if (ownedAgi >= 2 && !r.agiWarned70) {
    r.agiWarned70 = true;
    announce(
      s,
      r,
      `⚠️ AGI 竞速警报：已掌握 ${ownedAgi}/4 项 ★AGI 科技！随时可能尝试抢先宣称 AGI。`,
      'warning',
    );
  } else if (ownedAgi >= 3 && !r.agiWarned90) {
    r.agiWarned90 = true;
    announce(
      s,
      r,
      `🚨 最高警报：已掌握 ${ownedAgi}/4 项 ★AGI 科技，宣称成功率极高！`,
      'warning',
    );
  }

  if (ownedAgi === 0 || s.ending) return false;
  if ((r.agiClaimCooldownUntil ?? 0) > s.month) return false;
  if (isAllied(s, r) && ownedAgi < 4) return false;

  const era = currentEra(s);
  const reckless =
    r.id === 'rocket' || (r.aggressiveness >= 0.92 && r.trust < 58);
  const bold = r.aggressiveness >= 0.78;
  const minAgi = reckless
    ? era >= 4
      ? 1
      : 2
    : bold
      ? 3
      : 4;
  if (ownedAgi < minAgi) return false;

  // Rivals wait a beat with natural personality pacing rather than claiming on the exact same tick every seed.
  const attemptProb =
    ownedAgi >= 4
      ? s.pace === 'standard'
        ? 0.62
        : 0.25
      : ownedAgi === 3
        ? s.pace === 'standard'
          ? 0.28
          : 0.1
        : s.pace === 'standard'
          ? 0.16
          : 0.05;
  if (random(s.seed, `ragi:try:${r.id}:${s.month}`) >= attemptProb) return false;

  const odds = rivalAgiClaimChance(r);
  const fails = r.agiClaimFailures ?? 0;
  const roll = random(s.seed, `ragi:claim:${r.id}:${s.month}:${fails}`);
  if (roll < odds) {
    r.agiProgress = 100;
    s.ending = 'rival_agi';
    s.agiWinnerId = r.id;
    s.reports.push({
      id: `rival-agi-${r.id}-${s.month}`,
      month: s.month,
      name: `${r.name.split(' ')[0]}-AGI`,
      company: r.name,
      rival: true,
      rivalId: r.id,
      victimIds: ['player'],
      index: 100,
      tons: tntYield(100),
      scores: { ...r.scores },
      previous: { ...r.scores },
      price: r.policy.price,
      priceDrop: 0,
      shareDelta: -10,
      open: r.policy.open,
      safety: Math.max(82, r.safety),
      quote: '对方率先成功宣称 AGI。你的椅子飞出了大气层。',
    });
    announce(
      s,
      r,
      `凭 ${ownedAgi}/4 项 ★AGI 科技率先宣称 AGI 成功！十年竞赛提前终结。`,
      'warning',
    );
    return true;
  }

  // Hilarious rival claim failure + cooldown!
  const cfg = PACES[s.pace];
  r.agiClaimFailures = fails + 1;
  const cd =
    cfg.agiClaimCooldownBase +
    (r.agiClaimFailures - 1) * cfg.agiClaimCooldownStep;
  r.agiClaimCooldownUntil = s.month + cd;
  r.trust = clamp(r.trust - 18, 15, 100);
  r.hype = clamp(r.hype - 18, 10, 100);
  announce(
    s,
    r,
    `🤡 社死现场！提前用 ${ownedAgi}/4 项 ★AGI 科技宣称 AGI 被同行打假（成功率 ${Math.round(odds * 100)}%），信任与热度暴跌，冷却 ${cd} 个${cfg.unitZh}！`,
  );
  return false;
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
    const eraCap = ERA_META[currentEra(s)].rivalCap;
    r.scores.agent = clamp(r.scores.agent + 3, 0, Math.min(98, eraCap + 4));
    r.scores.coding = clamp(r.scores.coding + 2, 0, Math.min(98, eraCap + 4));
    announce(
      s,
      r,
      '截稿前一夜，论文与权重同时落地。本代 Agent 额外 +3、编程额外 +2。',
    );
  }
}

export function tickRivals(s: GameState): void {
  const pace = PACES[s.pace];
  const era = currentEra(s);
  const eraCap = ERA_META[era].rivalCap;
  const closedBrake = ideologyEffects(s.ideology).rivalCatchupBrake;

  rivalVsRivalDrama(s);
  maybeSpawnSurpriseEntrant(s);

  for (const r of s.rivals) {
    monthlyQuirks(s, r);
    updateRivalEconomy(s, r);
    activeHarassment(s, r);
    if (advanceRivalTechs(s, r)) return;

    if (s.month === r.nextRelease) {
      const before = { ...r.scores };
      const leader = Math.max(
        average(s.models.at(-1)?.scores ?? r.scores),
        ...s.rivals.map((x) => average(x.scores)),
      );
      const catchup =
        clamp((leader - average(r.scores) - 6) * 0.18, 0, 3) * closedBrake;
      const openFlag = r.openness >= 0.8;
      const specs = new Set(r.specialtyDims ?? []);
      for (const d of DIMS) {
        const specialty =
          specs.has(d) ||
          (r.id === 'crown' && d === 'reasoning') ||
          (r.id === 'deep' && d === 'efficiency') ||
          (r.id === 'common' && d === 'coding') ||
          (r.id === 'titan' && (d === 'agent' || d === 'multimodal')) ||
          (r.id === 'rocket' && d === 'reasoning') ||
          (r.id === 'moonlake' && (d === 'agent' || d === 'coding'));
        const cap = specialty ? Math.min(98, eraCap + 4) : eraCap;
        const gain =
          (r.researchPower * 0.18 +
            random(s.seed, `rival:${r.id}:${s.month}:${d}`) * 1.5 +
            catchup +
            (specialty ? 1.5 : 0)) *
          pace.rivalGrowthMultiplier;
        r.scores[d] = clamp(Math.round(r.scores[d] + gain), 0, cap);
      }
      r.generation++;
      r.lastRelease = s.month;
      r.nextRelease = nextRelease(s, r);
      r.policy.open = openFlag;
      r.cash = round(Math.max(0, r.cash - 22 * (1.2 - r.costEfficiency * 0.4)));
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
      const flavor =
        r.id === 'deep'
          ? 'API 价格再次击穿地板。'
          : r.id === 'common'
            ? '权重已开放，社区正在 Fork。'
            : r.id === 'titan'
              ? '已接入全家桶，采购合同准备好了。'
              : r.id === 'rocket'
                ? '火箭还没落地，模型的热搜已经起飞。'
                : r.id === 'moonlake'
                  ? '长上下文塞进整座图书馆，Agent 正在替导师读论文。'
                  : r.originKind === 'spinoff'
                    ? '老东家连夜召开紧急复盘会。'
                    : r.originKind === 'entrant'
                      ? '跨界巨头带着海量资金与流量正式亮剑！'
                      : '发布会的形容词比参数还多。';
      s.news.unshift({
        month: s.month,
        kind: 'rival',
        rivalId: r.id,
        text: `${r.name} 发布第 ${r.generation} 代模型。${flavor}`,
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
    if (advanceRivalAgi(s, r)) return;
  }
}
