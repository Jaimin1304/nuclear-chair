export const VERSION = 3;
export const START_DATE = '2022-01-01';
export const END_DATE = '2032-01-01';
export const CAMPAIGN_YEARS = 10;
export const MAX_ACTIONS = 2000;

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
  originEventEvery: number;
  agiUnlockTurn: number;
  agiTestTurns: number;
  hackerSilentTurns: number;
  rivalGrowthMultiplier: number;
  rivalCadenceDivisor: number;
  rivalTechInterval: number;
  rocketHeadlineEvery: number;
}
export const PACES: Record<Pace, PaceConfig> = {
  standard: {
    id: 'standard',
    name: '标准局',
    shortName: '10年 · 40季',
    description: '每回合 1 季度，约 10–15 分钟走完 2022–2032',
    turns: 40,
    monthsPerTurn: 3,
    unitZh: '季',
    unitEn: 'Q',
    speedMultiplier: 1.85,
    cashflowMultiplier: 1.55,
    hypeDecay: 4,
    skillCooldown: 3,
    originEventEvery: 5,
    agiUnlockTurn: 8,
    agiTestTurns: 2,
    hackerSilentTurns: 3,
    rivalGrowthMultiplier: 1.95,
    rivalCadenceDivisor: 2,
    rivalTechInterval: 1.5,
    rocketHeadlineEvery: 2,
  },
  epic: {
    id: 'epic',
    name: '史诗局',
    shortName: '10年 · 120月',
    description: '每回合 1 个月，深度长线经营 2022–2032',
    turns: 120,
    monthsPerTurn: 1,
    unitZh: '月',
    unitEn: 'M',
    speedMultiplier: 1,
    cashflowMultiplier: 1,
    hypeDecay: 3,
    skillCooldown: 6,
    originEventEvery: 10,
    agiUnlockTurn: 24,
    agiTestTurns: 3,
    hackerSilentTurns: 6,
    rivalGrowthMultiplier: 0.78,
    rivalCadenceDivisor: 1,
    rivalTechInterval: 4.5,
    rocketHeadlineEvery: 3,
  },
};

export type OriginId =
  | 'corporate'
  | 'university'
  | 'garage'
  | 'opensource'
  | 'hacker';
export type OriginSkill =
  | 'priority'
  | 'paper'
  | 'allIn'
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
  | 'ppt'
  | 'monopoly'
  | 'opensource'
  | 'profit'
  | 'fired'
  | 'bankrupt'
  | 'survivor';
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
  coreTechs: number;
  trust: number;
  hype: number;
  segments?: Partial<Record<Segment, number>>;
  id: string;
  name: string;
  color: string;
  personality: string;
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
  | 'recruit'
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
  | { type: 'event'; choice: number }
  | { type: 'agi'; choice: 'announce' | 'test' | 'product' }
  | { type: 'origin'; skill: OriginSkill }
  | { type: 'pivot'; focus: Dimension[] }
  | { type: 'cancel' }
  | { type: 'endMonth' };
export interface GameState {
  version: number;
  pace: Pace;
  origin: OriginId;
  originState: OriginProgress;
  campaign: { startDate: string; endDate: string; durationTurns: number; monthsPerTurn: number };
  seed: string;
  mode: 'daily' | 'free' | 'challenge';
  company: string;
  series: string;
  /** 1-indexed current turn (quarter in standard pace, month in epic pace). */
  month: number;
  ap: number;
  resources: Record<Resource, number>;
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
