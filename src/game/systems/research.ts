import {
  DIMS,
  PACES,
  average,
  clamp,
  share,
  type Dimension,
  type EndingId,
  type GameState,
  type Rival,
  type Scale,
  type Scores,
} from '../state';
import {
  AGI_TECH_IDS,
  PUBLIC_TECHS,
  SYNTHETIC_MIND_ID,
  TECHS,
  countAgiTechs,
  countRivalAgiTechs,
  techBonus,
  techById,
} from '../content/techs';
import { ideologyEffects } from '../content/ideology';
import { technologyEffects } from './technology';
import { teamTraitBonuses } from './talents';
import { duration } from '../presentation';
import { random } from '../rng';
import { founderMode } from './origins';

export const SCALES = {
  small: {
    name: '小步快跑',
    cost: 18,
    work: 72,
    bonus: 7,
    description: '低成本快速试水',
  },
  medium: {
    name: '主流规模',
    cost: 40,
    work: 128,
    bonus: 15,
    description: '能力与成本平衡',
  },
  moon: {
    name: '登月计划',
    cost: 74,
    work: 200,
    bonus: 25,
    description: '赌一颗大的',
  },
};

export type CampaignEra = 1 | 2 | 3 | 4;

/** Maps current turn inside 2022–2036 (14 years) into 4 macro economy waves. */
export function currentEra(
  s: Pick<GameState, 'month' | 'pace' | 'campaign'>,
): CampaignEra {
  const p = (s.month - 1) / Math.max(1, duration(s));
  if (p < 0.25) return 1;
  if (p < 0.5) return 2;
  if (p < 0.75) return 3;
  return 4;
}

export const ERA_META: Record<
  CampaignEra,
  {
    name: string;
    nameEn: string;
    years: string;
    costMult: number;
    rivalCap: number;
  }
> = {
  1: {
    name: '对话元年',
    nameEn: 'Chatbot Dawn',
    years: '2022–2025',
    costMult: 1.0,
    rivalCap: 64,
  },
  2: {
    name: '慢思考与价格战',
    nameEn: 'Reasoning & Price Wars',
    years: '2025–2028',
    costMult: 1.4,
    rivalCap: 76,
  },
  3: {
    name: 'Agent 与具身浪潮',
    nameEn: 'Agents & Embodied AI',
    years: '2029–2032',
    costMult: 2.0,
    rivalCap: 89,
  },
  4: {
    name: '奇点长夜',
    nameEn: 'Late Singularity Race',
    years: '2033–2036',
    costMult: 2.7,
    rivalCap: 98,
  },
};

export const eraCostMultiplier = (
  s: Pick<GameState, 'month' | 'pace' | 'campaign'>,
) => ERA_META[currentEra(s)].costMult;

/**
 * Smooth tier-free technology ceiling (52 → 99):
 * Scales continuously with unlocked tech count plus ★AGI milestones.
 */
export function baseTechCeiling(s: Pick<GameState, 'technologies'>): number {
  let standardCount = 0;
  let agiCount = 0;
  let hasSynth = false;
  for (const id of s.technologies) {
    if (id === SYNTHETIC_MIND_ID) {
      hasSynth = true;
      continue;
    }
    const t = techById(id);
    if (!t) continue;
    if (t.agiMilestone) agiCount++;
    else standardCount++;
  }
  if (hasSynth) return 99;
  const raw =
    52 + Math.min(35, Math.sqrt(standardCount) * 7.6) + agiCount * 4;
  return clamp(Math.round(raw), 52, 99);
}

export function dimCeiling(s: GameState, _dim?: Dimension): number {
  return clamp(
    baseTechCeiling(s) + ideologyEffects(s.ideology).ceilingOffset,
    46,
    99,
  );
}

export function techCost(s: GameState, techId: string): number {
  const t = TECHS.find((x) => x.id === techId);
  if (!t) return 0;
  const traitMult = teamTraitBonuses(s).techDiscountMult;
  const ideoMult = ideologyEffects(s.ideology).techCostMult;
  const chipPenalty =
    s.origin === 'chipmaker' && t.tag !== 'compute' && t.tag !== 'energy'
      ? 1.12
      : 1;
  return Math.max(6, Math.round(t.cost * ideoMult * traitMult * chipPenalty));
}

export function researchCost(s: GameState, scale: Scale): number {
  const ideo = ideologyEffects(s.ideology);
  const gpu =
    s.origin === 'chipmaker' ? Math.min(1, s.environment.gpu) : s.environment.gpu;
  let mult = eraCostMultiplier(s) * gpu * ideo.trainingCostMult;
  if (s.origin === 'quant') mult *= 0.85;
  if (s.originState.nextDiscount) mult *= 0.75;
  if (scale === 'moon') mult *= ideo.moonCostMult;
  mult *= technologyEffects(s).researchCost;
  return Math.max(8, Math.round(SCALES[scale].cost * mult));
}

export function researchSpeed(s: GameState): number {
  const contribBoost = 12 * Math.log1p(s.originState.contributors / 4);
  const traitSpeed = teamTraitBonuses(s).speedMult;
  return (
    (24 +
      s.resources.talent * 0.65 +
      s.resources.compute * 0.22 +
      contribBoost) *
    PACES[s.pace].speedMultiplier *
    (founderMode(s) ? 1.2 : 1) *
    ideologyEffects(s.ideology).researchSpeedMult *
    traitSpeed *
    technologyEffects(s).researchSpeed
  );
}

export function potential(
  s: GameState,
  scale: Scale,
  focus: string[],
): Scores {
  const old = s.models.at(-1)?.scores;
  const best = Math.max(...s.rivals.map((r) => average(r.scores)));
  const catchup = old && best - average(old) > 10 ? 4 : 0;
  const staffDim = teamTraitBonuses(s).dimPotential;
  const sciBonus = ideologyEffects(s.ideology).sciPotentialBonus;
  return Object.fromEntries(
    DIMS.map((d) => {
      const tech = TECHS.filter((t) => s.technologies.includes(t.id)).reduce(
        (n, t) => n + techBonus(t, d),
        0,
      );
      const jitter =
        random(
          s.seed,
          `research:${s.models.length}:${d}:${s.originState.insightUses}`,
        ) *
          8 -
        4;
      const cap = dimCeiling(s, d);
      const raw =
        21 +
        (old?.[d] ?? 22) * 0.42 +
        SCALES[scale].bonus +
        s.resources.talent * 0.22 +
        tech * 0.72 +
        staffDim[d] +
        sciBonus +
        (s.originState.theory ? 3 : 0) +
        (focus.includes(d) ? 10 : 0) +
        jitter +
        catchup;
      return [d, clamp(Math.round(raw), 10, cap)];
    }),
  ) as Scores;
}

export function projectedScores(s: GameState): Scores | null {
  const p = s.project;
  if (!p) return null;
  const readiness = clamp(p.work / p.required, 0, 1);
  return Object.fromEntries(
    DIMS.map((d) => [
      d,
      Math.round(
        clamp(p.potential[d] * (0.55 + 0.45 * readiness), 0, dimCeiling(s, d)),
      ),
    ]),
  ) as Scores;
}

// ═══════════════════════════════════════════════════════════════
//  PROBABILISTIC AGI CLAIM, EXTINCTION ROLLS & SYNTHETIC MIND
// ═══════════════════════════════════════════════════════════════

/** Fixed 5% extinction roll whenever ANY company unlocks ANY ★AGI tech. */
export const EXTINCTION_AGI_PROB = 0.05;
/** Fixed 20% extinction roll whenever Synthetic Mind is unlocked. */
export const EXTINCTION_SYNTH_PROB = 0.2;

export const EXTINCTION_MODES = [
  'doom_bio',
  'doom_nuke',
  'doom_paperclip',
] as const;
export type ExtinctionEndingId = (typeof EXTINCTION_MODES)[number];
export type SynthEndingId = 'synth_utopia' | 'synth_mixed' | 'synth_dystopia';

const AGI_CLAIM_BASE = [0, 0.15, 0.45, 0.8, 0.95] as const;
const AGI_CLAIM_MIN = [0, 0.05, 0.25, 0.55, 0.78] as const;
/** 4/4 ★AGI techs intentionally caps at 95% for comedic variance! */
const AGI_CLAIM_MAX = [0, 0.32, 0.65, 0.9, 0.95] as const;

export interface AgiClaimBreakdown {
  ownedAgi: number;
  base: number;
  trustMod: number;
  safetyMod: number;
  auditMod: number;
  ideologyMod: number;
  maxCap: number;
  total: number;
  cooldownLeft: number;
  canAttempt: boolean;
}

export function agiClaimChance(
  s: Pick<
    GameState,
    | 'technologies'
    | 'resources'
    | 'agiVerified'
    | 'ideology'
    | 'month'
    | 'agiClaimCooldownUntil'
    | 'models'
  >,
): AgiClaimBreakdown {
  const ownedAgi = clamp(countAgiTechs(s), 0, AGI_TECH_IDS.length);
  const cooldownLeft = Math.max(0, (s.agiClaimCooldownUntil ?? 0) - s.month);
  if (ownedAgi === 0) {
    return {
      ownedAgi: 0,
      base: 0,
      trustMod: 0,
      safetyMod: 0,
      auditMod: 0,
      ideologyMod: 0,
      maxCap: 0,
      total: 0,
      cooldownLeft,
      canAttempt: false,
    };
  }
  const base = AGI_CLAIM_BASE[ownedAgi];
  const trustMod =
    Math.round(clamp((s.resources.trust - 60) * 0.2, -10, 8)) / 100;
  const safetyMod = s.technologies.includes('safety_guard') ? 0.05 : 0;
  const auditMod = s.agiVerified ? 0.08 : 0;
  const ideologyMod = ideologyEffects(s.ideology).claimSafetyBonus;
  const minCap = AGI_CLAIM_MIN[ownedAgi];
  const maxCap = AGI_CLAIM_MAX[ownedAgi];
  const total = clamp(
    Math.round((base + trustMod + safetyMod + auditMod + ideologyMod) * 100) /
      100,
    minCap,
    maxCap,
  );
  return {
    ownedAgi,
    base,
    trustMod,
    safetyMod,
    auditMod,
    ideologyMod,
    maxCap,
    total,
    cooldownLeft,
    canAttempt: s.models.length > 0 && cooldownLeft === 0,
  };
}

/** Rival AGI Claim probability using the exact same milestone ladder (4/4 capped at 95%). */
export function rivalAgiClaimChance(
  r: Pick<Rival, 'technologies' | 'trust' | 'ideology'>,
): number {
  const owned = clamp(countRivalAgiTechs(r.technologies), 0, AGI_TECH_IDS.length);
  if (owned === 0) return 0;
  const base = AGI_CLAIM_BASE[owned];
  const trustMod = Math.round(clamp((r.trust - 60) * 0.2, -10, 8)) / 100;
  const safetyMod = r.technologies.includes('safety_guard') ? 0.05 : 0;
  const ideoMod = ideologyEffects(r.ideology).claimSafetyBonus;
  return clamp(
    Math.round((base + trustMod + safetyMod + ideoMod) * 100) / 100,
    AGI_CLAIM_MIN[owned],
    AGI_CLAIM_MAX[owned],
  );
}

/** Smooth 0..95 progress estimate of how close a rival is to claiming AGI (100 only on win). */
export function estimateRivalAgiProgress(
  r: Pick<Rival, 'technologies'>,
): number {
  const owned = countRivalAgiTechs(r.technologies);
  const directPrereqs = new Set<string>();
  for (const id of AGI_TECH_IDS) {
    const t = techById(id);
    if (!t) continue;
    for (const req of t.requires) directPrereqs.add(req);
  }
  let preOwned = 0;
  for (const req of directPrereqs) {
    if (r.technologies.includes(req)) preOwned++;
  }
  const prePct =
    directPrereqs.size > 0 ? (preOwned / directPrereqs.size) * 28 : 0;
  const raw = Math.round(owned * 22 + prePct);
  return clamp(raw, 0, owned >= 4 ? 95 : 92);
}

/** Deterministic AI extinction roll (fixed 5% on ★AGI unlock, 20% on Synthetic Mind). */
export function rollAiExtinction(
  seed: string,
  key: string,
  probability: number,
): ExtinctionEndingId | null {
  if (probability <= 0) return null;
  if (random(seed, `${key}:roll`) >= probability) return null;
  const idx = Math.floor(
    random(seed, `${key}:mode`) * EXTINCTION_MODES.length,
  );
  return EXTINCTION_MODES[clamp(idx, 0, EXTINCTION_MODES.length - 1)];
}

export interface SynthEndingProbs {
  /** Solarpunk / harmonious cosmic era (HARD-CAPPED at 0.50 = 50%!). */
  utopia: number;
  /** Pragmatic prosperity + conflict / bugs mixed future. */
  mixed: number;
  /** Cyberpunk / techno-feudalism / permanent underclass dystopia. */
  dystopia: number;
  /** Normalized humanism score: -1 (closed elite accel) .. +1 (open grassroots safe). */
  ideologyScore: number;
}

/**
 * Computes Synthetic Mind secret ending probabilities straight from the unified 4-axis spectrum!
 * Weighted by openness (42%), governance (36%), pacing (22%), plus minor trust signal.
 * Even the purest open-source grassroots cooperative company is strictly capped at 50% utopia!
 */
export function syntheticMindEndingProbs(
  s: Pick<GameState, 'ideology' | 'resources'>,
): SynthEndingProbs {
  const v = s.ideology;
  // OSGR is on the LEFT (-2): open (-2), grassroots (-2), safe (-2) -> +1.0 humanism!
  const core = (-v.openness * 0.42 - v.governance * 0.36 - v.pacing * 0.22) / 2;
  const trustNudge = clamp((s.resources.trust - 60) * 0.0015, -0.06, 0.06);
  const ideologyScore = Math.round(clamp(core + trustNudge, -1, 1) * 100) / 100;

  let utopiaRaw: number;
  let dystopiaRaw: number;
  if (ideologyScore >= 0) {
    utopiaRaw = 0.14 + ideologyScore * 0.36; // max 0.50!
    dystopiaRaw = 0.22 - ideologyScore * 0.14; // 0.22 → 0.08
  } else {
    const k = -ideologyScore;
    utopiaRaw = 0.14 - k * 0.11; // 0.14 → 0.03
    dystopiaRaw = 0.22 + k * 0.48; // 0.22 → 0.70
  }

  const utopia = Math.min(0.5, Math.round(utopiaRaw * 100) / 100);
  const dystopia = clamp(Math.round(dystopiaRaw * 100) / 100, 0.05, 0.75);
  const mixed = Math.max(0, Math.round((1 - utopia - dystopia) * 100) / 100);
  return { utopia, mixed, dystopia, ideologyScore };
}

export function rollSyntheticMindEnding(
  s: Pick<GameState, 'seed' | 'month' | 'ideology' | 'models' | 'resources'>,
): SynthEndingId {
  const probs = syntheticMindEndingProbs(s);
  const roll = random(s.seed, `synth:ending:${s.month}:${s.models.length}`);
  if (roll < probs.utopia) return 'synth_utopia';
  if (roll < probs.utopia + probs.mixed) return 'synth_mixed';
  return 'synth_dystopia';
}

export function agiMilestoneChecklist(s: Pick<GameState, 'technologies'>) {
  return AGI_TECH_IDS.map((id) => {
    const t = techById(id)!;
    return {
      id: t.id,
      code: t.code,
      tag: t.tag,
      name: t.name,
      nameEn: t.nameEn,
      ready: s.technologies.includes(t.id),
      hint: t.description,
      hintEn: t.descriptionEn,
    };
  });
}

// ═══════════════════════════════════════════════════════════════
//  2036 MUNDANE SCORE VICTORY LEADERBOARD (Civ-6 style!)
// ═══════════════════════════════════════════════════════════════

export interface CompanyScoreEntry {
  id: string;
  name: string;
  nameZh?: string;
  isPlayer: boolean;
  color: string;
  sharePct: number;
  modelAvg: number;
  techCount: number;
  agiCount: number;
  cash: number;
  score: number;
}

export function rankCompanies(s: GameState): CompanyScoreEntry[] {
  const calc = (
    avgShare: number,
    modelAvg: number,
    techCount: number,
    agiCount: number,
    cash: number,
    trust: number,
    hype: number,
  ) =>
    Math.round(
      avgShare * 4.2 +
        modelAvg * 2.2 +
        techCount * 5 +
        agiCount * 18 +
        Math.min(120, Math.sqrt(Math.max(0, cash)) * 3) +
        trust * 0.8 +
        hype * 0.4,
    );

  const playerShare = share(s);
  const playerBestModel = s.models.length
    ? Math.max(...s.models.map((m) => average(m.scores)))
    : 0;
  const playerTechs = PUBLIC_TECHS.filter((t) =>
    s.technologies.includes(t.id),
  ).length;
  const playerAgi = countAgiTechs(s);

  const entries: CompanyScoreEntry[] = [
    {
      id: 'player',
      name: s.company,
      nameZh: s.company,
      isPlayer: true,
      color: '#6d66e8',
      sharePct: Math.round(playerShare * 10) / 10,
      modelAvg: Math.round(playerBestModel),
      techCount: playerTechs,
      agiCount: playerAgi,
      cash: Math.round(s.resources.cash),
      score: calc(
        playerShare,
        playerBestModel,
        playerTechs,
        playerAgi,
        s.resources.cash,
        s.resources.trust,
        s.resources.hype,
      ),
    },
  ];

  for (const r of s.rivals) {
    const rShare =
      ((s.market.developers[r.id] ?? 0) +
        (s.market.consumers[r.id] ?? 0) +
        (s.market.enterprise[r.id] ?? 0)) /
      3;
    const rModel = average(r.scores);
    const rTechs = r.technologies.length;
    const rAgi = countRivalAgiTechs(r.technologies);
    entries.push({
      id: r.id,
      name: r.name,
      nameZh: r.nameZh ?? r.name,
      isPlayer: false,
      color: r.color,
      sharePct: Math.round(rShare * 10) / 10,
      modelAvg: Math.round(rModel),
      techCount: rTechs,
      agiCount: rAgi,
      cash: Math.round(r.cash),
      score: calc(rShare, rModel, rTechs, rAgi, r.cash, r.trust, r.hype),
    });
  }

  return entries.sort(
    (a, b) =>
      b.score - a.score ||
      b.sharePct - a.sharePct ||
      (a.isPlayer ? -1 : b.isPlayer ? 1 : 0),
  );
}

export const isCoreVictoryEnding = (id: EndingId | null): boolean =>
  id === 'agi' ||
  id === 'synth_utopia' ||
  id === 'synth_mixed' ||
  id === 'synth_dystopia' ||
  id === 'mundane_win';
