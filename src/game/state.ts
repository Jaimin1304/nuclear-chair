export const VERSION = 1;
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
  id: number;
  name: string;
  month: number;
  scores: Scores;
  safety: number;
  policy: Policy;
}
export interface Project {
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
  index: number;
  tons: number;
  scores: Scores;
  previous: Scores;
  priceDrop: number;
  shareDelta: number;
  open: boolean;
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
  | { type: 'endMonth' };
export interface GameState {
  version: number;
  seed: string;
  mode: 'daily' | 'free' | 'challenge';
  company: string;
  series: string;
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
