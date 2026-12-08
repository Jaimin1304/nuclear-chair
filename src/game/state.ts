export const VERSION = 10;
export const START_DATE = '2022-01-01';
export const END_DATE = '2036-01-01';
export const CAMPAIGN_YEARS = 14;
export const MAX_ACTIONS = 2600;
export const MAX_RIVALS = 10;

export type Pace = 'standard' | 'epic';
export interface PaceConfig {
  id: Pace;
  name: string;
  shortName: string;
  description: string;
  turns: number;
  monthsPerTurn: number;
  unitZh: string;
  unitEn: string;
  speedMultiplier: number;
  cashflowMultiplier: number;
  hypeDecay: number;
  skillCooldown: number;
  directActionCooldown: number;
  originEventEvery: number;
  agiUnlockTurn: number;
  agiTestTurns: number;
  agiClaimCooldownBase: number;
  agiClaimCooldownStep: number;
  synthRevealWaitTurns: number;
  hackerSilentTurns: number;
  rivalGrowthMultiplier: number;
  rivalCadenceDivisor: number;
  rivalTechInterval: number;
  rocketHeadlineEvery: number;
  diplomacyCooldown: number;
  allianceTurns: number;
}
export const PACES: Record<Pace, PaceConfig> = {
  standard: {
    id: 'standard',
    name: '标准局',
    shortName: '14年 · 56季',
    description: '每回合 1 季度，约 12–18 分钟走完 2022–2036',
    turns: 56,
    monthsPerTurn: 3,
    unitZh: '季',
    unitEn: 'Q',
    speedMultiplier: 1.24,
    cashflowMultiplier: 1.38,
    hypeDecay: 4,
    skillCooldown: 3,
    directActionCooldown: 6,
    originEventEvery: 8,
    agiUnlockTurn: 14,
    agiTestTurns: 2,
    agiClaimCooldownBase: 4,
    agiClaimCooldownStep: 2,
    /** 2 quarters = 6 months after unlocking all 4 ★AGI techs */
    synthRevealWaitTurns: 2,
    hackerSilentTurns: 3,
    rivalGrowthMultiplier: 1.48,
    rivalCadenceDivisor: 2,
    rivalTechInterval: 1.95,
    rocketHeadlineEvery: 3,
    diplomacyCooldown: 3,
    allianceTurns: 4,
  },
  epic: {
    id: 'epic',
    name: '史诗局',
    shortName: '14年 · 168月',
    description: '每回合 1 个月，深度长线经营 2022–2036',
    turns: 168,
    monthsPerTurn: 1,
    unitZh: '月',
    unitEn: 'M',
    speedMultiplier: 0.6,
    cashflowMultiplier: 0.66,
    hypeDecay: 3,
    skillCooldown: 6,
    directActionCooldown: 18,
    originEventEvery: 16,
    agiUnlockTurn: 42,
    agiTestTurns: 3,
    agiClaimCooldownBase: 12,
    agiClaimCooldownStep: 6,
    /** 6 months after unlocking all 4 ★AGI techs */
    synthRevealWaitTurns: 6,
    hackerSilentTurns: 6,
    rivalGrowthMultiplier: 0.62,
    rivalCadenceDivisor: 1,
    rivalTechInterval: 5.8,
    rocketHeadlineEvery: 5,
    diplomacyCooldown: 6,
    allianceTurns: 8,
  },
};

/**
 * Unified 4-axis orthogonal DISCRETE ideology spectrum (-2 | -1 | 0 | +1 | +2)
 * shared by the player company, all rivals, every individual talent, events, and endings.
 * LEFT (-2, -1) = OSGR · CENTER (0) = Neutral · RIGHT (+1, +2) = CEAB:
 * - openness:   -2 开源普惠 (O) ↔ 0 中庸 ↔ +2 闭源垄断 (C)
 * - pacing:     -2 安全对齐 (S) ↔ 0 中庸 ↔ +2 有效加速 (E)
 * - governance: -2 草根平权 (G) ↔ 0 中庸 ↔ +2 精英权威 (A)
 * - mission:    -2 科学探索 (R) ↔ 0 中庸 ↔ +2 商业变现 (B)
 */
export const IDEOLOGY_STEPS = [-2, -1, 0, 1, 2] as const;
export type IdeologyStep = (typeof IDEOLOGY_STEPS)[number];
export type IdeologyAxis = 'openness' | 'pacing' | 'governance' | 'mission';
export type IdeologyVector = Record<IdeologyAxis, IdeologyStep>;

export interface TalentIdeal {
  axis: IdeologyAxis;
  /** Preferred company position along this axis (-2 | -1 | 0 | +1 | +2). */
  target: IdeologyStep;
}

export interface DirectActionReport {
  month: number;
  outcome: 'success' | 'failed';
  targetId: string;
  targetName: string;
  targetNameZh: string;
  securityTechCount: number;
  failChance: number;
  stolenCash: number;
  targetBankrupted: boolean;
  releasedStaffCount: number;
  leakedTechId: string | null;
  leakedTechName: string | null;
  leakedTechNameEn: string | null;
  recipientsCount: number;
  targetTrustDrop: number;
  prResponse: 'apologize' | 'deny' | 'bankrupt' | 'none';
  prTrustDelta: number;
  prHypeDelta: number;
  selfTrustDrop: number;
  selfHypeGain: number;
  arrestedTalentName: string | null;
  arrestedTalentNameEn: string | null;
  arrestedTalentRole: TalentRole | null;
  arrestedTalentLevel: number | null;
}

export type SynthDecision = 'pending' | 'accepted' | 'rejected';

export type DiplomacyKind = 'snipe' | 'ally';

export type TalentTraitId =
  | 'paper_machine'
  | 'gpu_whisperer'
  | 'shipper'
  | 'safety_monk'
  | 'meme_lord'
  | 'founder_soul';

export type TalentRole =
  | 'researcher'
  | 'engineer'
  | 'architect'
  | 'safety'
  | 'product'
  | 'principal';

export type HairStyleId =
  | 'short'
  | 'messy'
  | 'curly'
  | 'slick'
  | 'swept'
  | 'bangs';

export type GlassesStyleId = 'none' | 'gold' | 'round' | 'shades' | 'visor';

export interface TalentAvatar {
  skin: number;
  hair: number;
  hairStyle: HairStyleId;
  shirt: number;
  accent: number;
  glasses: GlassesStyleId;
  bg: number;
  headphones: boolean;
  tie: boolean;
  eyeBags: boolean;
}

export interface Talent {
  id: string;
  name: string;
  nameEn: string;
  role: TalentRole;
  avatar: TalentAvatar;
  trait: TalentTraitId;
  /** Kairosoft employee rank: 1..5 */
  level: number;
  /** Base capability output before satisfaction multiplier. */
  power: number;
  specialty: Dimension;
  /** 1–2 personal ideology stances on the unified 4-axis spectrum. */
  ideals: TalentIdeal[];
  /** True for founder_soul and select ambitious talents who may spin off a new rival company. */
  entrepreneurial: boolean;
  /** Desired cash pay per turn ($M). */
  expectedSalary: number;
  /** Desired equity grant (%). */
  expectedEquity: number;
  /** Actual cash pay per turn ($M). */
  salary: number;
  /** Actual equity grant (%). */
  equity: number;
  /** Combined 0..100 satisfaction driving output, retention & poaching resistance. */
  satisfaction: number;
  /** 0..100 snapshot of pay/equity satisfaction. */
  compScore: number;
  /** 0..100 snapshot of ideology alignment with current employer. */
  idealScore: number;
  /** 'pool' = unified free-agent market, 'player' = your company, or a rival ID. */
  employer: string;
  /** Previous employer ID (for flavor, tech-leak lore & anti-exploit tracking). */
  formerEmployer?: string;
  joinedMonth: number;
  cooldownUntil: number;
}

export type RivalOriginKind = 'original' | 'entrant' | 'spinoff';

export type OriginId =
  | 'corporate'
  | 'chipmaker'
  | 'university'
  | 'quant'
  | 'garage'
  | 'opensource'
  | 'hacker';
export type OriginSkill =
  | 'priority'
  | 'tapeout'
  | 'paper'
  | 'alpha'
  | 'allIn'
  | 'directAction'
  | 'rogue'
  | 'insightReroll'
  | 'insightDiscount'
  | 'insightTech'
  | 'productManager'
  | 'incorporate';
export interface OriginProgress {
  bailoutUsed: boolean;
  skillReadyMonth: number;
  skillGeneration: number;
  insights: number;
  insightUses: number;
  breakthroughs: string[];
  contributors: number;
  publications: number;
  nextDiscount: boolean;
  priorityMonth: number;
  tapeoutMonth: number;
  productGapClosed: boolean;
  formalized: boolean;
  theory: boolean;
  achievements: string[];
}
export const DIMS = [
  'reasoning',
  'coding',
  'multimodal',
  'agent',
  'efficiency',
] as const;
export type Dimension = (typeof DIMS)[number];
export type Scores = Record<Dimension, number>;
export type Segment = 'developers' | 'consumers' | 'enterprise';
export type Scale = 'small' | 'medium' | 'moon';
export type Price = 'low' | 'standard' | 'premium';
export type Resource = 'cash' | 'compute' | 'talent' | 'hype' | 'trust';
export type EndingId =
  | 'agi'
  | 'synth_utopia'
  | 'synth_mixed'
  | 'synth_dystopia'
  | 'doom_bio'
  | 'doom_nuke'
  | 'doom_paperclip'
  | 'mundane_win'
  | 'mundane_loss'
  | 'rival_agi'
  | 'fired'
  | 'bankrupt';
export interface Policy {
  open: boolean;
  price: Price;
  free: number;
}
export interface Model {
  stability: number;
  weird: boolean;
  id: number;
  name: string;
  month: number;
  scores: Scores;
  safety: number;
  policy: Policy;
}
export interface Project {
  setupCost: number;
  trainingMultiplier: number;
  stability: number;
  weird: boolean;
  name: string;
  scale: Scale;
  focus: Dimension[];
  work: number;
  required: number;
  potential: Scores;
  safety: number;
  eval: boolean;
  started: number;
  boosts: number;
}
export interface Rival {
  benchmarkPending?: boolean;
  marketPush?: { segment: Segment; multiplier: number; untilMonth: number };
  /** Concrete unlocked tech IDs owned by this rival (supports tech leaks & spin-off inheritance). */
  technologies: string[];
  coreTechs: number;
  /** Unified 4-axis ideology spectrum (-100..+100) driving talent alignment and poaching odds. */
  ideology: IdeologyVector;
  originKind?: RivalOriginKind;
  foundedMonth?: number;
  nameZh?: string;
  background?: string;
  backgroundEn?: string;
  quirkName?: string;
  quirkNameEn?: string;
  quirkRule?: string;
  quirkRuleEn?: string;
  founderName?: string;
  founderNameEn?: string;
  founderFrom?: string;
  founderAvatar?: TalentAvatar;
  cadence?: [number, number];
  specialtyDims?: Dimension[];
  /** 0..100 estimated readiness toward claiming AGI first (derived from ★AGI techs & prereqs). */
  agiProgress?: number;
  agiWarned70?: boolean;
  agiWarned90?: boolean;
  agiClaimCooldownUntil?: number;
  agiClaimFailures?: number;
  techDelayUntil?: number;
  allyUntil?: number;
  diplomacyCooldown?: number;
  trust: number;
  hype: number;
  segments?: Partial<Record<Segment, number>>;
  id: string;
  name: string;
  color: string;
  personality: string;
  personalityEn?: string;
  researchPower: number;
  cash: number;
  aggressiveness: number;
  openness: number;
  costEfficiency: number;
  scores: Scores;
  safety: number;
  policy: Policy;
  generation: number;
  lastRelease: number;
  nextRelease: number;
}
export interface Report {
  id: string;
  month: number;
  name: string;
  company: string;
  rival: boolean;
  rivalId?: string;
  /** Who got blasted back into their chair (rival IDs for player releases, ['player'] for rival releases). */
  victimIds: string[];
  index: number;
  tons: number;
  scores: Scores;
  previous: Scores;
  price: Price;
  priceDrop: number;
  shareDelta: number;
  open: boolean;
  earlyRelease?: boolean;
  quote: string;
  safety: number;
}
export type SimpleAction =
  | 'boost'
  | 'eval'
  | 'optimize'
  | 'finance'
  | 'marketing'
  | 'product'
  | 'safety'
  | 'compute';
export type Action =
  | { type: 'start'; name: string; scale: Scale; focus: Dimension[] }
  | { type: 'release'; policy: Policy }
  | { type: 'act'; action: SimpleAction }
  | { type: 'tech'; id: string }
  | { type: 'hire'; talentId: string; salary: number; equity: number }
  | { type: 'fire'; talentId: string }
  | { type: 'train'; talentId: string }
  | { type: 'adjustComp'; talentId: string; salary: number; equity: number }
  | { type: 'poachTalent'; talentId: string; salary: number; equity: number }
  | { type: 'event'; choice: number }
  | { type: 'diplomacy'; rivalId: string; kind: DiplomacyKind }
  | { type: 'agi'; choice: 'announce' | 'test' | 'product' }
  | { type: 'origin'; skill: OriginSkill; rivalId?: string }
  | { type: 'pivot'; focus: Dimension[] }
  | { type: 'cancel' }
  | { type: 'endMonth' };
export interface GameState {
  version: number;
  pace: Pace;
  origin: OriginId;
  originState: OriginProgress;
  campaign: {
    startDate: string;
    endDate: string;
    durationTurns: number;
    monthsPerTurn: number;
  };
  /** Live unified 4-axis company ideology (-100..+100), continuously shaped by actions & story events. */
  ideology: IdeologyVector;
  /** IDs of story/public/manifesto events already shown this run. */
  seenEvents: string[];
  /** Optional queued follow-up event ID for simple 1-hop event chaining. */
  queuedEventId: string | null;
  /** Optional talent entity ID speaking in the active story event popup. */
  eventSpeakerId: string | null;
  /** Latest global broadcast snapshot from Hacker Collective's Direct Action. */
  directActionReport: DirectActionReport | null;
  /** Unified world talent registry (free-agent pool + player staff + all rival staff). */
  talents: Talent[];
  /** Monotonic counter for deterministic spawned talent IDs. */
  nextTalentSeq: number;
  /** Monotonic counter for deterministic spin-off rival IDs. */
  nextSpinoffSeq: number;
  /** Event-granted minor non-entity talent modifier (keeps legacy event bonuses meaningful). */
  talentBonus: number;
  /** Tracked entrant IDs already entered the AI race this run. */
  enteredRivals: string[];
  seed: string;
  mode: 'free' | 'challenge';
  company: string;
  series: string;
  /** 1-indexed current turn (quarter in standard pace, month in epic pace). */
  month: number;
  ap: number;
  resources: Record<Resource, number>;
  /** Remaining founder equity (%). Drops on fundraising & employee option grants; partially recycled on exit. */
  equity: number;
  patience: number;
  product: number;
  optimizations: number;
  fundingRounds: number;
  technologies: string[];
  project: Project | null;
  models: Model[];
  rivals: Rival[];
  market: Record<Segment, Record<string, number>>;
  environment: { gpu: number; demand: number; label: string };
  eventId: string | null;
  eventResolved: boolean;
  news: {
    rivalId?: string;
    month: number;
    text: string;
    kind: 'news' | 'rival' | 'good' | 'warning';
  }[];
  reports: Report[];
  history: Action[];
  ledger: {
    month: number;
    cash: number;
    revenue: number;
    expense: number;
    share: number;
  }[];
  totalRevenue: number;
  totalProfit: number;
  maxTons: number;
  openReleases: number;
  agiTest: number;
  agiVerified: boolean;
  agiDeferred: boolean;
  agiClaimCooldownUntil: number;
  agiClaimFailures: number;
  claimPenaltyUntil: number;
  claimFundingPenalty: boolean;
  allAgiUnlockedMonth: number | null;
  /** Decision on the Synthetic Mind proposal event (6 months after unlocking all 4 ★AGI techs). */
  synthDecision: SynthDecision;
  doomTriggerCompany: string | null;
  doomTriggerTech: string | null;
  agiWinnerId: string | null;
  /** Winner company ID ('player' or rival ID) on the 2036 mundane score-victory ending. */
  scoreWinnerId: string | null;
  ending: EndingId | null;
}
export const LABELS: Record<Dimension, string> = {
  reasoning: '推理',
  coding: '编程',
  multimodal: '多模态',
  agent: 'Agent',
  efficiency: '效率',
};
export const SEGMENTS: Record<Segment, string> = {
  developers: '开发者',
  consumers: '消费者',
  enterprise: '企业',
};
export const EMPTY_SCORES: Scores = {
  reasoning: 0,
  coding: 0,
  multimodal: 0,
  agent: 0,
  efficiency: 0,
};
export const average = (scores: Scores) =>
  DIMS.reduce((n, k) => n + scores[k], 0) / DIMS.length;
export const clamp = (n: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, n));
export const round = (n: number) => Math.round(n * 10) / 10;
export const share = (s: GameState) =>
  (s.market.developers.player +
    s.market.consumers.player +
    s.market.enterprise.player) /
  3;
