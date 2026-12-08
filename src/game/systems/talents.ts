import {
  DIMS,
  MAX_RIVALS,
  average,
  clamp,
  round,
  type Dimension,
  type GameState,
  type IdeologyAxis,
  type IdeologyVector,
  type OriginId,
  type Rival,
  type Talent,
  type TalentIdeal,
  type TalentRole,
  type TalentTraitId,
} from '../state';
import {
  TALENT_ROLES,
  TALENT_TRAITS,
  TALENT_TRAIT_LIST,
  effectivePacingStance,
  generateTalentAvatar,
  pickTalentIdeals,
  pickTalentName,
} from '../content/talents';
import { SPINOFF_COLORS, SPINOFF_SUFFIXES } from '../content/entrants';
import {
  AGI_TECH_IDS,
  SYNTHETIC_MIND_ID,
  closeTechPrerequisites,
  countAgiTechs,
  techById,
} from '../content/techs';
import {
  computeIdeologyAlignment,
  createNeutralIdeology,
  ideologyEffects,
  ideologyVectorFromIdeals,
} from '../content/ideology';
import { random } from '../rng';

const ROLE_LIST: TalentRole[] = [
  'researcher',
  'engineer',
  'architect',
  'safety',
  'product',
  'principal',
];

const TRAIT_FOR_ROLE: Record<TalentRole, TalentTraitId[]> = {
  researcher: ['paper_machine', 'founder_soul', 'gpu_whisperer'],
  engineer: ['shipper', 'gpu_whisperer', 'meme_lord'],
  architect: ['gpu_whisperer', 'shipper', 'paper_machine'],
  safety: ['safety_monk', 'paper_machine', 'founder_soul'],
  product: ['shipper', 'meme_lord', 'founder_soul'],
  principal: ['founder_soul', 'paper_machine', 'safety_monk'],
};

/** Helper kept local to avoid circular import with research.ts. */
function eraScaleFromState(s: Pick<GameState, 'month' | 'campaign'>): number {
  const p = (s.month - 1) / Math.max(1, s.campaign.durationTurns);
  if (p < 0.25) return 1.0;
  if (p < 0.5) return 1.25;
  if (p < 0.75) return 1.55;
  return 1.85;
}

export function expectedCompFor(
  level: number,
  trait: TalentTraitId,
  eraScale = 1,
  jitter = 0,
): { salary: number; equity: number } {
  const baseSal = [0, 1.3, 2.2, 3.3, 4.7, 6.4][clamp(level, 1, 5)] ?? 1.5;
  const traitMult = trait === 'founder_soul' ? 1.18 : trait === 'meme_lord' ? 1.06 : 1;
  const salary = round(
    Math.max(0.8, baseSal * traitMult * (0.85 + eraScale * 0.15) * (1 + jitter * 0.14)),
  );
  const baseEq = [0, 0.2, 0.6, 1.2, 2.0, 3.0][clamp(level, 1, 5)] ?? 0.5;
  const eqTrait = trait === 'founder_soul' ? 1.4 : 1;
  const equity = Math.round(Math.max(0, baseEq * eqTrait) * 2) / 2; // clean 0.5% steps
  return { salary, equity };
}

export function spawnTalent(
  s: GameState,
  opts: {
    employer: string;
    level?: number;
    trait?: TalentTraitId;
    role?: TalentRole;
    preferredIdeal?: TalentIdeal;
    payMultiplier?: number;
    keyTag?: string;
  },
): Talent {
  const seq = s.nextTalentSeq++;
  const key = `talent:${seq}:${opts.keyTag ?? s.month}`;
  const used = new Set(s.talents.map((t) => t.name));
  const { name, nameEn } = pickTalentName(s.seed, key, used);
  const level = clamp(
    opts.level ??
      (random(s.seed, `${key}:lv`) < 0.52
        ? 1
        : random(s.seed, `${key}:lv2`) < 0.72
          ? 2
          : random(s.seed, `${key}:lv3`) < 0.85
            ? 3
            : 4),
    1,
    5,
  );
  const role =
    opts.role ??
    (level >= 4 && random(s.seed, `${key}:pr`) < 0.45
      ? 'principal'
      : ROLE_LIST[Math.floor(random(s.seed, `${key}:rl`) * ROLE_LIST.length)]);
  const roleTraits = TRAIT_FOR_ROLE[role];
  const trait =
    opts.trait ??
    (random(s.seed, `${key}:trBias`) < 0.68
      ? roleTraits[Math.floor(random(s.seed, `${key}:tr`) * roleTraits.length)]
      : TALENT_TRAIT_LIST[
          Math.floor(random(s.seed, `${key}:trAll`) * TALENT_TRAIT_LIST.length)
        ].id);

  const idealCount: 1 | 2 = random(s.seed, `${key}:ic`) < 0.2 ? 1 : 2;
  const ideals = pickTalentIdeals(s.seed, key, trait, idealCount);
  if (opts.preferredIdeal) {
    const idx = ideals.findIndex((x) => x.axis === opts.preferredIdeal!.axis);
    if (idx >= 0) ideals[idx] = { ...opts.preferredIdeal };
    else ideals[0] = { ...opts.preferredIdeal };
  }

  const traitMeta = TALENT_TRAITS[trait];
  const entrepreneurial =
    trait === 'founder_soul' ||
    random(s.seed, `${key}:ent`) < traitMeta.entrepreneurialBase;

  const basePower = 3.2 + (level - 1) * 2.55 + random(s.seed, `${key}:pw`) * 1.4;
  const power = round(basePower + (trait === 'founder_soul' ? 1.1 : 0));
  const jitter = random(s.seed, `${key}:jit`) * 2 - 1;
  const exp = expectedCompFor(level, trait, eraScaleFromState(s), jitter);
  const payMult = opts.payMultiplier ?? 1;
  const salary = round(Math.max(0.8, exp.salary * payMult));
  const equity =
    opts.employer === 'pool'
      ? 0
      : opts.employer === 'player'
        ? Math.min(exp.equity, Math.max(0, round(s.equity * 0.08)))
        : exp.equity;

  const specialty: Dimension =
    random(s.seed, `${key}:spB`) < 0.65
      ? TALENT_ROLES[role].specialty
      : DIMS[Math.floor(random(s.seed, `${key}:sp`) * DIMS.length)];

  const t: Talent = {
    id: `tal-${seq}`,
    name,
    nameEn,
    role,
    avatar: generateTalentAvatar(s.seed, key),
    trait,
    level,
    power,
    specialty,
    ideals,
    entrepreneurial,
    expectedSalary: exp.salary,
    expectedEquity: exp.equity,
    salary: opts.employer === 'pool' ? 0 : salary,
    equity,
    satisfaction: 74,
    compScore: 74,
    idealScore: 72,
    employer: opts.employer,
    joinedMonth: s.month,
    cooldownUntil: s.month + 1,
  };
  const scores = evaluateSatisfaction(s, t, opts.employer, t.salary, t.equity);
  t.compScore = scores.compScore;
  t.idealScore = scores.idealScore;
  t.satisfaction = opts.employer === 'pool' ? 72 : clamp(Math.round(scores.target), 45, 96);
  s.talents.push(t);
  return t;
}

const ORIGIN_STARTING_TEAM: Record<
  OriginId,
  {
    count: number;
    levels: number[];
    traits: TalentTraitId[];
    ideal?: TalentIdeal;
    payMult: number;
  }
> = {
  corporate: {
    count: 4,
    levels: [2, 2, 1, 1],
    traits: ['gpu_whisperer', 'safety_monk', 'shipper', 'paper_machine'],
    ideal: { axis: 'governance', target: 2 },
    payMult: 1.05,
  },
  chipmaker: {
    count: 4,
    levels: [2, 2, 1, 1],
    traits: ['gpu_whisperer', 'gpu_whisperer', 'shipper', 'safety_monk'],
    ideal: { axis: 'governance', target: 1 },
    payMult: 1.04,
  },
  university: {
    count: 5,
    levels: [2, 2, 2, 1, 1],
    traits: ['paper_machine', 'paper_machine', 'safety_monk', 'gpu_whisperer', 'founder_soul'],
    ideal: { axis: 'mission', target: -2 },
    payMult: 0.96,
  },
  quant: {
    count: 4,
    levels: [2, 2, 2, 1],
    traits: ['gpu_whisperer', 'paper_machine', 'paper_machine', 'shipper'],
    ideal: { axis: 'openness', target: -1 },
    payMult: 1.02,
  },
  garage: {
    count: 3,
    levels: [2, 1, 1],
    traits: ['shipper', 'gpu_whisperer', 'founder_soul'],
    ideal: { axis: 'pacing', target: 1 },
    payMult: 1.0,
  },
  opensource: {
    count: 4,
    levels: [2, 2, 1, 1],
    traits: ['meme_lord', 'paper_machine', 'shipper', 'gpu_whisperer'],
    ideal: { axis: 'openness', target: -2 },
    payMult: 0.92,
  },
  hacker: {
    count: 2,
    levels: [1, 1],
    traits: ['gpu_whisperer', 'meme_lord'],
    ideal: { axis: 'pacing', target: 2 },
    payMult: 0.85,
  },
};

/** Populates initial player staff, initial staff for every rival, and the unified free-agent pool. */
export function initializeTalentWorld(s: GameState): void {
  const cfg = ORIGIN_STARTING_TEAM[s.origin];
  for (let i = 0; i < cfg.count; i++) {
    const t = spawnTalent(s, {
      employer: 'player',
      level: cfg.levels[i],
      trait: cfg.traits[i],
      preferredIdeal: i < 2 ? cfg.ideal : undefined,
      payMultiplier: cfg.payMult,
      keyTag: `init-p-${i}`,
    });
    // Keep initial startup founder equity near 96–100% by treating co-founding team stock gracefully.
    t.equity = t.expectedEquity;
    t.satisfaction = clamp(Math.round(Math.max(70, t.satisfaction)), 65, 92);
  }

  for (const r of s.rivals) {
    const teamSize = r.researchPower >= 8 ? 4 : 3;
    const prefIdeal: TalentIdeal = {
      axis: 'openness',
      target: r.openness >= 0.8 ? -2 : 2,
    };
    for (let i = 0; i < teamSize; i++) {
      spawnTalent(s, {
        employer: r.id,
        level: i === 0 ? 3 : i === 1 ? 2 : 1,
        preferredIdeal: i === 0 ? prefIdeal : undefined,
        payMultiplier: r.cash >= 1000 ? 1.08 : 0.98,
        keyTag: `init-r-${r.id}-${i}`,
      });
    }
  }

  // Unified global free-agent market (10 diverse candidates)
  const poolTraits: (TalentTraitId | undefined)[] = [
    'paper_machine',
    'gpu_whisperer',
    'shipper',
    'safety_monk',
    'meme_lord',
    'founder_soul',
    undefined,
    undefined,
    undefined,
    undefined,
  ];
  for (let i = 0; i < poolTraits.length; i++) {
    spawnTalent(s, {
      employer: 'pool',
      level: i < 4 ? 1 : i < 8 ? 2 : 3,
      trait: poolTraits[i],
      keyTag: `init-pool-${i}`,
    });
  }
  syncTalentMetrics(s);
}

export function employerIdeology(
  s: Pick<GameState, 'ideology' | 'rivals'>,
  employerId: string,
): IdeologyVector {
  if (employerId === 'player') return s.ideology;
  return s.rivals.find((r) => r.id === employerId)?.ideology ?? createNeutralIdeology();
}

/** Picks the active player employee who most strongly favors accelerationism (highest discrete pacing stance +2). */
export function mostAccelerationistTalent(
  s: Pick<GameState, 'talents'>,
): Talent | null {
  const staff = playerStaff(s);
  if (!staff.length) return null;
  return [...staff].sort(
    (a, b) =>
      effectivePacingStance(b) - effectivePacingStance(a) ||
      b.power - a.power ||
      b.level - a.level,
  )[0];
}

export function idealAlignmentScore(
  s: Pick<GameState, 'ideology' | 'rivals' | 'models' | 'resources'>,
  talent: Pick<Talent, 'ideals' | 'trait'>,
  employerId: string,
): { score: number; matches: IdeologyAxis[]; conflicts: IdeologyAxis[] } {
  if (employerId === 'pool') return { score: 68, matches: [], conflicts: [] };
  const vec = employerIdeology(s, employerId);
  const res = computeIdeologyAlignment(vec, talent.ideals);
  let score = res.score;

  // Lightweight live safety/trust check for Safety Monks
  if (talent.trait === 'safety_monk') {
    if (employerId === 'player') {
      const last = s.models.at(-1);
      if (last && last.safety >= 78) score += 5;
      else if (last && last.safety < 52) score -= 9;
      if (s.resources.trust < 40) score -= 7;
    } else {
      const r = s.rivals.find((x) => x.id === employerId);
      if (r) {
        if (r.safety >= 78) score += 5;
        if (r.trust < 48) score -= 8;
      }
    }
  }

  return { score: clamp(Math.round(score), 5, 100), matches: res.matches, conflicts: res.conflicts };
}

export function compensationScore(
  talent: Pick<Talent, 'expectedSalary' | 'expectedEquity'>,
  salary: number,
  equity: number,
): number {
  const salRatio = salary / Math.max(0.5, talent.expectedSalary);
  const eqRatio =
    talent.expectedEquity <= 0
      ? equity > 0
        ? 1.25
        : 1
      : equity / talent.expectedEquity;
  const weighted = salRatio * 0.68 + Math.min(1.8, eqRatio) * 0.32;
  // weighted = 1.0 -> 74, 1.35 -> 97, 0.7 -> 48, 0.4 -> 18
  const raw =
    weighted >= 1
      ? 74 + (weighted - 1) * 66
      : 74 - (1 - weighted) * 92;
  return clamp(Math.round(raw), 5, 100);
}

export function evaluateSatisfaction(
  s: GameState,
  talent: Pick<Talent, 'expectedSalary' | 'expectedEquity' | 'ideals' | 'trait'>,
  employerId: string,
  salary: number,
  equity: number,
): { compScore: number; idealScore: number; target: number; matches: IdeologyAxis[]; conflicts: IdeologyAxis[] } {
  const compScore = employerId === 'pool' ? 72 : compensationScore(talent, salary, equity);
  const align = idealAlignmentScore(s, talent, employerId);
  const target = clamp(Math.round(compScore * 0.54 + align.score * 0.46), 5, 100);
  return {
    compScore,
    idealScore: align.score,
    target,
    matches: align.matches,
    conflicts: align.conflicts,
  };
}

/** Exact effective capability output of one employee factoring in satisfaction (0.45× .. 1.20×). */
export function talentOutput(t: Pick<Talent, 'power' | 'satisfaction'>): number {
  return round(t.power * (0.45 + (clamp(t.satisfaction) / 100) * 0.75));
}

export const playerStaff = (s: Pick<GameState, 'talents'>) =>
  s.talents.filter((t) => t.employer === 'player');

export const rivalStaff = (s: Pick<GameState, 'talents'>, rivalId: string) =>
  s.talents.filter((t) => t.employer === rivalId);

export const poolTalents = (s: Pick<GameState, 'talents'>) =>
  s.talents.filter((t) => t.employer === 'pool');

export function playerPayroll(s: Pick<GameState, 'talents'>): number {
  return round(playerStaff(s).reduce((sum, t) => sum + t.salary, 0));
}

export function playerEmployeeEquity(s: Pick<GameState, 'talents'>): number {
  return round(playerStaff(s).reduce((sum, t) => sum + t.equity, 0));
}

export interface TeamTraitBonuses {
  techDiscountMult: number;
  speedMult: number;
  inferenceMult: number;
  productPerTurn: number;
  safetyBonus: number;
  trustPerTurn: number;
  hypePerTurn: number;
  dimPotential: Record<Dimension, number>;
  avgSatisfaction: number;
}

export function teamTraitBonuses(s: Pick<GameState, 'talents'>): TeamTraitBonuses {
  const staff = playerStaff(s);
  const dimPotential: Record<Dimension, number> = {
    reasoning: 0,
    coding: 0,
    multimodal: 0,
    agent: 0,
    efficiency: 0,
  };
  let papers = 0;
  let gpus = 0;
  let founders = 0;
  let productPerTurn = 0;
  let safetyBonus = 0;
  let trustPerTurn = 0;
  let hypePerTurn = 0;
  let satSum = 0;

  for (const t of staff) {
    const mood = 0.5 + (clamp(t.satisfaction) / 100) * 0.6;
    satSum += t.satisfaction;
    if (t.trait === 'paper_machine') {
      papers++;
      dimPotential.reasoning += 1.2 * mood;
    } else if (t.trait === 'gpu_whisperer') {
      gpus++;
      dimPotential.efficiency += 1.4 * mood;
    } else if (t.trait === 'shipper') {
      productPerTurn += 1.2 * mood;
      dimPotential.coding += 1.0 * mood;
      dimPotential.agent += 0.9 * mood;
    } else if (t.trait === 'safety_monk') {
      safetyBonus += 3 * mood;
      trustPerTurn += 0.8 * mood;
    } else if (t.trait === 'meme_lord') {
      hypePerTurn += 1.8 * mood;
    } else if (t.trait === 'founder_soul') {
      founders++;
      for (const d of DIMS) dimPotential[d] += 0.9 * mood;
    }
    // High-level specialty mastery
    if (t.level >= 3) {
      dimPotential[t.specialty] += (t.level - 2) * 0.65 * mood;
    }
  }

  return {
    techDiscountMult: Math.max(0.76, 1 - papers * 0.04),
    speedMult: Math.min(1.65, 1 + gpus * 0.06 + founders * 0.05),
    inferenceMult: Math.max(0.72, 1 - gpus * 0.04),
    productPerTurn: round(productPerTurn),
    safetyBonus: Math.round(safetyBonus),
    trustPerTurn: round(trustPerTurn),
    hypePerTurn: round(hypePerTurn),
    dimPotential: Object.fromEntries(
      DIMS.map((d) => [d, Math.min(12, Math.round(dimPotential[d]))]),
    ) as Record<Dimension, number>,
    avgSatisfaction: staff.length ? Math.round(satSum / staff.length) : 0,
  };
}

/** Keeps aggregate `s.resources.talent` strictly synced with real entity staff + minor bonus. */
export function syncTalentMetrics(s: GameState): void {
  const sum = playerStaff(s).reduce((acc, t) => acc + talentOutput(t), 0);
  s.resources.talent = round(clamp(sum + (s.talentBonus ?? 0), 1, 120));
}

export function hireFee(s: GameState, t: Pick<Talent, 'level'>): number {
  return Math.max(4, Math.round((5 + t.level * 3) * (0.78 + eraScaleFromState(s) * 0.22)));
}

export function trainCost(s: GameState, t: Pick<Talent, 'level'>): number {
  return Math.max(6, Math.round((6 + t.level * 5) * (0.78 + eraScaleFromState(s) * 0.22)));
}

export function poachFee(s: GameState, t: Pick<Talent, 'level'>): number {
  const mult = ideologyEffects(s.ideology).poachCostMult;
  return Math.max(
    5,
    Math.round((8 + t.level * 4) * (0.78 + eraScaleFromState(s) * 0.26) * mult),
  );
}

export function fireSeverance(t: Pick<Talent, 'salary'>): number {
  return Math.max(0, round(t.salary));
}

/** Signing probability when hiring from unified pool (if offer >= expected it's 100%). */
export function hireAcceptScore(
  s: GameState,
  t: Talent,
  salary: number,
  equity: number,
): number {
  const ev = evaluateSatisfaction(s, t, 'player', salary, equity);
  return ev.target;
}

/**
 * Exact poaching success probability (0.05 .. 0.95).
 * Driven by: new employer ideal alignment + offered comp + target's dissatisfaction at current employer!
 */
export function poachChance(
  s: GameState,
  t: Talent,
  targetEmployer: string,
  offerSalary: number,
  offerEquity: number,
): number {
  const offerEval = evaluateSatisfaction(s, t, targetEmployer, offerSalary, offerEquity);
  const currentSat = t.satisfaction;
  const salJump =
    offerSalary / Math.max(0.6, t.salary > 0 ? t.salary : t.expectedSalary);
  const eqBonus = (offerEquity - t.equity) * 0.045;
  const idealDelta = (offerEval.idealScore - t.idealScore) * 0.0055;
  const satGap = (68 - currentSat) * 0.0085;
  const compDelta = (offerEval.compScore - 68) * 0.0045;
  const zeroBoost =
    targetEmployer === 'player'
      ? ideologyEffects(s.ideology).poachSuccessBonus
      : 0;
  const raw =
    0.34 + (salJump - 1) * 0.42 + eqBonus + idealDelta + satGap + compDelta + zeroBoost;
  return clamp(Math.round(raw * 100) / 100, 0.05, 0.95);
}

/** Probability a poached or departing talent carries 1 random unlocked tech to the new company. */
export function techLeakChance(t: Pick<Talent, 'level' | 'trait'>): number {
  const base = 0.24 + t.level * 0.07;
  const extra =
    t.trait === 'paper_machine' || t.trait === 'founder_soul' ? 0.08 : 0;
  return clamp(Math.round((base + extra) * 100) / 100, 0.2, 0.65);
}

function companyTechList(s: GameState, id: string): string[] {
  if (id === 'player') return s.technologies;
  return s.rivals.find((r) => r.id === id)?.technologies ?? [];
}

function companyLabel(s: GameState, id: string): string {
  if (id === 'player') return s.company;
  const r = s.rivals.find((x) => x.id === id);
  return r?.nameZh ?? r?.name ?? id;
}

/**
 * Attempts to leak 1 random unlocked tech from `fromId` to `toId` when a talent switches companies.
 * Returns the leaked tech ID if transferred, else null.
 */
export function maybeLeakTech(
  s: GameState,
  t: Talent,
  fromId: string,
  toId: string,
  rngTag: string,
): string | null {
  if (fromId === 'pool' || toId === 'pool' || fromId === toId) return null;
  const src = companyTechList(s, fromId);
  const dst = companyTechList(s, toId);
  const candidates = src.filter(
    (id) => id !== SYNTHETIC_MIND_ID && !dst.includes(id),
  );
  if (!candidates.length) return null;
  if (random(s.seed, `${rngTag}:leakRoll:${t.id}:${s.month}`) >= techLeakChance(t)) {
    return null;
  }
  const picked =
    candidates[
      Math.floor(
        random(s.seed, `${rngTag}:leakPick:${t.id}:${s.month}`) * candidates.length,
      )
    ];
  if (toId === 'player') {
    s.technologies.push(picked);
    if (
      countAgiTechs(s) === AGI_TECH_IDS.length &&
      s.allAgiUnlockedMonth === null
    ) {
      s.allAgiUnlockedMonth = s.month;
    }
  } else {
    const r = s.rivals.find((x) => x.id === toId);
    if (r) {
      r.technologies.push(picked);
      r.coreTechs = r.technologies.length;
      r.researchPower = round(r.researchPower + 0.18);
    }
  }
  const tech = techById(picked);
  const techName = tech?.name ?? picked;
  s.news.unshift({
    month: s.month,
    kind: toId === 'player' ? 'good' : 'warning',
    rivalId: fromId !== 'player' ? fromId : toId !== 'player' ? toId : undefined,
    text: `💼 核心机密外流：${t.name} 从 ${companyLabel(s, fromId)} 跳槽至 ${companyLabel(s, toId)}，顺手带去了【${techName}】关键技术！`,
  });
  return picked;
}

/** Releases a fraction of unvested equity back to the founder when a player employee departs. */
export function recycleDepartingEquity(s: GameState, grantedEquity: number): void {
  if (grantedEquity <= 0) return;
  const returned = round(grantedEquity * 0.6);
  s.equity = clamp(round(s.equity + returned), 0, 100);
}

/** Registers a brand-new dynamic rival into market shares cleanly (conserving 100%). */
export function registerRivalMarketSlot(s: GameState, rivalId: string): void {
  s.market.developers[rivalId] = 0;
  s.market.consumers[rivalId] = 0;
  s.market.enterprise[rivalId] = 0;
}

/**
 * Triggers a founder spin-off: an entrepreneurial talent leaves `fromId`, founds a new rival
 * company, pulls dissatisfied former colleagues with them, and inherits a portion of unlocked tech!
 */
export function executeFounderSpinoff(
  s: GameState,
  founder: Talent,
  fromId: string,
): Rival | null {
  if (s.rivals.length >= MAX_RIVALS) return null;
  const seq = s.nextSpinoffSeq++;
  const rId = `spinoff-${seq}`;
  const suffix = SPINOFF_SUFFIXES[(seq - 1) % SPINOFF_SUFFIXES.length];
  const color = SPINOFF_COLORS[(seq - 1) % SPINOFF_COLORS.length];
  const parentName = companyLabel(s, fromId);
  const shortZh = founder.name.split('·')[0].slice(0, 2);
  const shortEn = founder.nameEn.split(' ')[0];
  const nameZh = `${shortZh}·${suffix[0]}`;
  const nameEn = `${shortEn} ${suffix[1]}`;

  // Recycle player equity if founder left player's company
  if (fromId === 'player') {
    recycleDepartingEquity(s, founder.equity);
  }

  // Inherit 35%–55% of parent's unlocked technologies (closed under prerequisites!)
  const parentTechs = [...companyTechList(s, fromId)];
  const chosen: string[] = [];
  if (parentTechs.length > 0) {
    const keepRatio = 0.35 + random(s.seed, `spinoff:tr:${seq}:${s.month}`) * 0.2;
    const targetCount = Math.max(1, Math.round(parentTechs.length * keepRatio));
    const shuffled = [...parentTechs].sort(
      (a, b) =>
        random(s.seed, `spinoff:ts:${seq}:${a}`) -
        random(s.seed, `spinoff:ts:${seq}:${b}`),
    );
    for (const tid of shuffled) {
      if (chosen.length >= targetCount) break;
      chosen.push(tid);
    }
  }
  const inheritedTechs = closeTechPrerequisites(chosen);

  // Build new rival discrete ideology vector directly from founder's personal ideals (OSGR left < 0)!
  const openIdeal = founder.ideals.find((it) => it.axis === 'openness');
  const isOpen = openIdeal
    ? openIdeal.target < 0
    : random(s.seed, `spinoff:op:${seq}`) < 0.45;
  const ideology = ideologyVectorFromIdeals(founder.ideals, {
    openness: isOpen ? -1 : 1,
    pacing: effectivePacingStance(founder),
    governance: founder.trait === 'founder_soul' ? 1 : -1,
    mission: founder.trait === 'paper_machine' ? -2 : -1,
  });

  // Pull up to 3 dissatisfied colleagues from the same parent company!
  const pulled: Talent[] = [];
  const colleagues = s.talents
    .filter(
      (x) =>
        x.id !== founder.id &&
        x.employer === fromId &&
        x.satisfaction < 58 &&
        s.month >= x.cooldownUntil,
    )
    .sort((a, b) => a.satisfaction - b.satisfaction);

  for (const col of colleagues) {
    if (pulled.length >= 3) break;
    // Never leave the player with 0 employees if avoidable
    if (fromId === 'player' && playerStaff(s).length - pulled.length <= 2) break;
    const pullProb = clamp((62 - col.satisfaction) / 68, 0.15, 0.8);
    if (random(s.seed, `spinoff:pull:${seq}:${col.id}:${s.month}`) < pullProb) {
      if (fromId === 'player') recycleDepartingEquity(s, col.equity);
      col.formerEmployer = fromId;
      col.employer = rId;
      col.salary = round(col.expectedSalary * 1.1);
      col.equity = Math.max(1.5, col.expectedEquity * 1.5);
      col.satisfaction = 86;
      col.compScore = 88;
      col.idealScore = 82;
      col.joinedMonth = s.month;
      col.cooldownUntil = s.month + 3;
      pulled.push(col);
    }
  }

  // Move founder into the new rival company as its CEO/Principal
  founder.formerEmployer = fromId;
  founder.employer = rId;
  founder.salary = round(founder.expectedSalary * 1.15);
  founder.equity = 20;
  founder.satisfaction = 92;
  founder.compScore = 95;
  founder.idealScore = 92;
  founder.joinedMonth = s.month;
  founder.cooldownUntil = s.month + 5;

  // Baseline scores derived from parent or world average
  const parentScores =
    fromId === 'player'
      ? s.models.at(-1)?.scores
      : s.rivals.find((r) => r.id === fromId)?.scores;
  const worldAvg = Math.max(
    42,
    Math.round(
      s.rivals.reduce((acc, r) => acc + average(r.scores), 0) /
        Math.max(1, s.rivals.length),
    ),
  );
  const scores = Object.fromEntries(
    DIMS.map((d) => {
      const base = parentScores ? parentScores[d] - 5 : worldAvg - 4;
      const bonus = d === founder.specialty ? 5 : 0;
      return [d, clamp(Math.round(base + bonus), 34, 88)];
    }),
  ) as Rival['scores'];

  const startCash = round(180 + (founder.level + pulled.length) * 38);
  const newRival: Rival = {
    id: rId,
    name: nameEn,
    nameZh,
    originKind: 'spinoff',
    foundedMonth: s.month,
    founderName: founder.name,
    founderNameEn: founder.nameEn,
    founderFrom: parentName,
    founderAvatar: { ...founder.avatar },
    color,
    personality: isOpen ? '出走创业 · 开源新锐' : '出走创业 · 闭源黑马',
    personalityEn: isOpen ? 'Spin-off · Open Rebel' : 'Spin-off · Stealth Lab',
    background: `前 ${parentName} 核心 ${founder.name} 带队出走创立的新锐实验室，首发带走 ${pulled.length} 位同事与 ${inheritedTechs.length} 项技术积累。`,
    backgroundEn: `Founded by ex-${parentName} star ${founder.nameEn} with ${pulled.length} departing teammates and ${inheritedTechs.length} inherited technologies.`,
    quirkName: '核心出走基因',
    quirkNameEn: 'Ex-Insider DNA',
    quirkRule: `继承自 ${parentName}（${inheritedTechs.length} 项科技），主攻 ${founder.specialty}。`,
    quirkRuleEn: `Inherited ${inheritedTechs.length} techs from ${parentName}; focused on ${founder.specialty}.`,
    technologies: inheritedTechs,
    coreTechs: inheritedTechs.length,
    ideology,
    cadence: [3, 5],
    specialtyDims: [founder.specialty],
    researchPower: round(6.2 + founder.level * 0.55 + pulled.length * 0.45),
    cash: startCash,
    aggressiveness: round(clamp(0.65 + ideology.governance * 0.08 + ideology.pacing * 0.06, 0.35, 1.05)),
    openness: isOpen ? 0.92 : 0.12,
    costEfficiency: 0.72,
    scores,
    safety: founder.trait === 'safety_monk' ? 84 : 62,
    trust: 66,
    hype: clamp(68 + pulled.length * 6),
    policy: { open: isOpen, price: isOpen ? 'low' : 'standard', free: isOpen ? 10 : 0 },
    generation: 1,
    lastRelease: s.month,
    nextRelease: s.month + (s.pace === 'standard' ? 2 : 4),
    agiProgress: 0,
  };

  s.rivals.push(newRival);
  registerRivalMarketSlot(s, rId);

  if (fromId !== 'player') {
    const parent = s.rivals.find((r) => r.id === fromId);
    if (parent) {
      parent.researchPower = round(Math.max(4.5, parent.researchPower - 0.35 - pulled.length * 0.15));
    }
  } else {
    s.patience = clamp(s.patience - (3 + pulled.length * 2));
  }

  const colText = pulled.length
    ? `，顺手带走了 ${pulled.map((c) => c.name).join('、')} 等 ${pulled.length} 名不满同事`
    : '';
  const techText = inheritedTechs.length
    ? `并继承了 ${inheritedTechs.length} 项核心科技`
    : '';
  s.news.unshift({
    month: s.month,
    kind: fromId === 'player' ? 'warning' : 'rival',
    rivalId: rId,
    text: `🚀 震动 AI 圈！${parentName} 的 ${founder.name} 宣布辞职创业，成立【${nameZh}】${colText}${techText ? `，${techText}` : ''}！`,
  });

  syncTalentMetrics(s);
  return newRival;
}

/** Recalculates satisfaction smoothly across all employed talents and runs trait side effects. */
export function refreshAllSatisfaction(s: GameState, snap = false): void {
  const eraScale = eraScaleFromState(s);
  for (const t of s.talents) {
    if (t.employer === 'pool') {
      // Gently keep free-agent expectations aligned with current era
      const targetExp = expectedCompFor(t.level, t.trait, eraScale, 0);
      t.expectedSalary = round(t.expectedSalary * 0.9 + targetExp.salary * 0.1);
      continue;
    }
    const ev = evaluateSatisfaction(s, t, t.employer, t.salary, t.equity);
    t.compScore = ev.compScore;
    t.idealScore = ev.idealScore;
    t.satisfaction = snap
      ? ev.target
      : clamp(Math.round(t.satisfaction + (ev.target - t.satisfaction) * 0.42), 5, 100);
  }
  syncTalentMetrics(s);
}

/** Monthly/quarterly living talent ecosystem tick: satisfaction, pool refill, rival hiring, poaching, voluntary jumps, and founder spin-offs! */
export function tickTalents(s: GameState): void {
  const isStd = s.pace === 'standard';

  // 1. Apply passive trait perks from player's happy staff
  const perks = teamTraitBonuses(s);
  if (perks.productPerTurn > 0) s.product = clamp(round(s.product + perks.productPerTurn));
  if (perks.trustPerTurn > 0) s.resources.trust = clamp(round(s.resources.trust + perks.trustPerTurn));
  if (perks.hypePerTurn > 0) s.resources.hype = clamp(round(s.resources.hype + perks.hypePerTurn));

  // 2. Refresh satisfaction scores smoothly for all employed staff
  refreshAllSatisfaction(s, false);

  // 3. Refill unified talent pool up to 10 fresh candidates (cap total registry size cleanly)
  const desiredPool = 10;
  const currentPool = poolTalents(s).length;
  if (currentPool < desiredPool && s.talents.length < 62) {
    const toAdd = Math.min(2, desiredPool - currentPool);
    for (let i = 0; i < toAdd; i++) {
      const progress = s.month / Math.max(1, s.campaign.durationTurns);
      const roll = random(s.seed, `pool:lv:${s.month}:${i}`);
      const lv =
        progress > 0.65 && roll > 0.72
          ? 4
          : progress > 0.3 && roll > 0.5
            ? 3
            : roll > 0.4
              ? 2
              : 1;
      spawnTalent(s, { employer: 'pool', level: lv, keyTag: `refill-${s.month}-${i}` });
    }
  }

  // 4. Rivals occasionally hire from unified talent pool if understaffed & solvent
  for (const r of s.rivals) {
    const staff = rivalStaff(s, r.id);
    if (staff.length < 3 && r.cash > 180 && random(s.seed, `rhire:${r.id}:${s.month}`) < (isStd ? 0.35 : 0.14)) {
      const pool = poolTalents(s);
      if (pool.length > 3) {
        // Pick candidate with highest ideal alignment for this rival
        const best = [...pool].sort(
          (a, b) =>
            idealAlignmentScore(s, b, r.id).score -
            idealAlignmentScore(s, a, r.id).score,
        )[0];
        if (best) {
          const prev = best.formerEmployer;
          best.employer = r.id;
          best.salary = round(best.expectedSalary * (r.cash > 900 ? 1.1 : 1.0));
          best.equity = best.expectedEquity;
          best.joinedMonth = s.month;
          best.cooldownUntil = s.month + 2;
          const ev = evaluateSatisfaction(s, best, r.id, best.salary, best.equity);
          best.compScore = ev.compScore;
          best.idealScore = ev.idealScore;
          best.satisfaction = clamp(ev.target, 55, 92);
          r.cash = round(Math.max(20, r.cash - hireFee(s, best)));
          r.researchPower = round(r.researchPower + 0.15);
          if (prev && prev !== r.id) {
            maybeLeakTech(s, best, prev, r.id, `rhire:${r.id}`);
          }
        }
      }
    }
  }

  // 5. Active rival poaching (targets concrete Talent entities at other rivals OR player!)
  const poachRate = isStd ? 0.11 : 0.038;
  for (const r of s.rivals) {
    if (r.cash < 240 || rivalStaff(s, r.id).length >= 5) continue;
    const agg = clamp(
      r.aggressiveness + (s.ideology.governance >= 1 ? 0.1 : 0),
      0.1,
      1.2,
    );
    if (random(s.seed, `rpoach:try:${r.id}:${s.month}`) >= poachRate * agg) continue;

    const alliedWithPlayer = (r.allyUntil ?? 0) > s.month;
    const targets = s.talents.filter((t) => {
      if (t.employer === 'pool' || t.employer === r.id) return false;
      if (s.month < t.cooldownUntil) return false;
      if (t.employer === 'player') {
        if (alliedWithPlayer || playerStaff(s).length <= 2) return false;
        // Prefer tempting less satisfied players' staff
        return t.satisfaction < 78;
      }
      return rivalStaff(s, t.employer).length >= 2;
    });
    if (!targets.length) continue;

    // Score attractiveness: low satisfaction at current home + high ideal alignment with poacher
    const scored = targets
      .map((t) => ({
        t,
        score: (100 - t.satisfaction) * 0.7 + idealAlignmentScore(s, t, r.id).score * 0.55 + t.level * 5,
      }))
      .sort((a, b) => b.score - a.score);
    const pick = scored[0].t;
    const offerMult = r.cash > 1000 ? 1.32 : 1.18;
    const offerSal = round(Math.max(pick.salary, pick.expectedSalary) * offerMult);
    const offerEq = Math.max(pick.equity, pick.expectedEquity);
    const chance = poachChance(s, pick, r.id, offerSal, offerEq) * (pick.employer === 'player' ? 0.75 : 0.9);
    const fee = poachFee(s, pick);
    r.cash = round(Math.max(20, r.cash - fee * 0.6));

    if (random(s.seed, `rpoach:roll:${r.id}:${pick.id}:${s.month}`) < chance) {
      const fromId = pick.employer;
      if (fromId === 'player') recycleDepartingEquity(s, pick.equity);
      pick.formerEmployer = fromId;
      pick.employer = r.id;
      pick.salary = offerSal;
      pick.equity = offerEq;
      pick.joinedMonth = s.month;
      pick.cooldownUntil = s.month + (isStd ? 3 : 6);
      const ev = evaluateSatisfaction(s, pick, r.id, offerSal, offerEq);
      pick.compScore = ev.compScore;
      pick.idealScore = ev.idealScore;
      pick.satisfaction = clamp(Math.max(76, ev.target), 65, 96);
      r.researchPower = round(r.researchPower + 0.18);
      if (fromId !== 'player') {
        const victim = s.rivals.find((x) => x.id === fromId);
        if (victim) victim.researchPower = round(Math.max(4, victim.researchPower - 0.15));
      }
      s.news.unshift({
        month: s.month,
        kind: fromId === 'player' ? 'warning' : 'rival',
        rivalId: r.id,
        text:
          fromId === 'player'
            ? `🕵️ 人才被挖！${r.nameZh ?? r.name} 开出 $${offerSal}M 高薪挖走了你的 ${pick.name}（Lv.${pick.level}）！`
            : `🕵️ 业内挖角：${r.nameZh ?? r.name} 从 ${companyLabel(s, fromId)} 成功挖走核心人才 ${pick.name}。`,
      });
      maybeLeakTech(s, pick, fromId, r.id, `rpoach:${r.id}`);
      break; // At most 1 rival poach drama per turn to avoid news spam!
    }
  }

  // 6. Voluntary job-hopping for dissatisfied talents (even without active poaching!)
  let jumpsThisTurn = 0;
  for (const t of s.talents) {
    if (jumpsThisTurn >= 1) break;
    if (t.employer === 'pool' || s.month < t.cooldownUntil) continue;
    if (t.employer === 'player' && playerStaff(s).length <= 1) continue;
    if (t.employer !== 'player' && rivalStaff(s, t.employer).length <= 1) continue;
    if (t.satisfaction >= 52) continue;

    // Low satisfaction sharply increases voluntary departure chance
    const baseProb =
      t.satisfaction < 22
        ? 0.36
        : t.satisfaction < 35
          ? 0.18
          : 0.07;
    const prob = isStd ? baseProb : baseProb * 0.38;
    if (random(s.seed, `voljump:${t.id}:${s.month}`) >= prob) continue;

    const fromId = t.employer;
    // Look for a better ideological & financial home
    const destinations = s.rivals
      .filter((r) => r.id !== fromId && r.cash > 160 && rivalStaff(s, r.id).length < 5)
      .map((r) => ({ r, align: idealAlignmentScore(s, t, r.id).score }))
      .filter((x) => x.align >= t.idealScore + 8)
      .sort((a, b) => b.align - a.align);

    if (fromId === 'player') recycleDepartingEquity(s, t.equity);
    t.formerEmployer = fromId;
    t.joinedMonth = s.month;
    t.cooldownUntil = s.month + 2;

    if (destinations.length > 0 && random(s.seed, `voljump:dst:${t.id}:${s.month}`) < 0.7) {
      const dest = destinations[0].r;
      t.employer = dest.id;
      t.salary = round(t.expectedSalary * 1.05);
      t.equity = t.expectedEquity;
      const ev = evaluateSatisfaction(s, t, dest.id, t.salary, t.equity);
      t.compScore = ev.compScore;
      t.idealScore = ev.idealScore;
      t.satisfaction = clamp(ev.target, 60, 92);
      s.news.unshift({
        month: s.month,
        kind: fromId === 'player' ? 'warning' : 'rival',
        rivalId: dest.id,
        text:
          fromId === 'player'
            ? `📉 理念/待遇不满！${t.name} 主动离职并跳槽至 ${dest.nameZh ?? dest.name}。`
            : `🔄 自主跳槽：${t.name} 因不满 ${companyLabel(s, fromId)}，转投 ${dest.nameZh ?? dest.name}。`,
      });
      maybeLeakTech(s, t, fromId, dest.id, `voljump:${dest.id}`);
    } else {
      t.employer = 'pool';
      t.salary = 0;
      t.equity = 0;
      t.satisfaction = 68;
      s.news.unshift({
        month: s.month,
        kind: fromId === 'player' ? 'warning' : 'news',
        text:
          fromId === 'player'
            ? `🚪 员工辞职：${t.name} 因满意度过低（${t.compScore < t.idealScore ? '待遇偏低' : '理念冲突'}）离开公司，已回到人才市场。`
            : `🚪 ${companyLabel(s, fromId)} 的 ${t.name} 宣布离职，现已进入公共人才市场！`,
      });
    }
    jumpsThisTurn++;
  }

  // 7. Entrepreneurial founder spin-offs! (creates a brand-new dynamic rival company)
  const spinoffMinTurn = isStd ? 6 : 16;
  if (s.month >= spinoffMinTurn && s.rivals.length < MAX_RIVALS) {
    const candidates = s.talents.filter((t) => {
      if (!t.entrepreneurial || t.employer === 'pool' || t.level < 2) return false;
      if (s.month < t.cooldownUntil) return false;
      if (t.employer === 'player' && playerStaff(s).length <= 2) return false;
      if (t.employer !== 'player' && rivalStaff(s, t.employer).length <= 2) return false;
      const tenure = s.month - t.joinedMonth;
      return t.satisfaction < 50 || (t.level >= 3 && tenure >= (isStd ? 6 : 16) && t.satisfaction < 76);
    });
    for (const cand of candidates) {
      const unhappyBoost = cand.satisfaction < 40 ? 2.4 : cand.satisfaction < 52 ? 1.5 : 0.6;
      const base = isStd ? 0.035 : 0.011;
      const chance = base * unhappyBoost * (cand.trait === 'founder_soul' ? 1.35 : 0.7);
      if (random(s.seed, `spinoff:roll:${cand.id}:${s.month}`) < chance) {
        executeFounderSpinoff(s, cand, cand.employer);
        break; // At most 1 spin-off per turn!
      }
    }
  }

  syncTalentMetrics(s);
}
