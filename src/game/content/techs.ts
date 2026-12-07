import type { Dimension } from '../state';

export const TECH_TIERS = [
  { tier: 1, name: '基础模型', era: '2022–2024' },
  { tier: 2, name: '推理与工具', era: '2024–2026' },
  { tier: 3, name: '通用智能', era: '2027–2029' },
  { tier: 4, name: '奇点工程', era: '2030–2032' },
] as const;

export interface TechEffects {
  researchSpeed?: number;
  researchCost?: number;
  inferenceCost?: number;
  capacity?: number;
  safety?: number;
  trust?: number;
}

export interface Tech {
  id: string;
  name: string;
  description: string;
  cost: number;
  requires: string[];
  dimension?: Dimension;
  bonus: number;
  tier: number;
  bonuses?: Partial<Record<Dimension, number>>;
  effects?: TechEffects;
}

const catalog: Tech[] = [
  {
    id: 'data',
    name: '数据清洗',
    description: '去掉三遍互联网里的两遍垃圾。所有能力 +3。',
    cost: 12,
    requires: [],
    bonus: 3,
    tier: 1,
  },
  {
    id: 'cot',
    name: '慢思考',
    description: '让模型先想一想，再自信地回答。推理 +7。',
    cost: 16,
    requires: [],
    dimension: 'reasoning',
    bonus: 7,
    tier: 1,
  },
  {
    id: 'code',
    name: '代码沙盒',
    description: '代码终于在一台真实电脑上跑过了。编程 +7。',
    cost: 16,
    requires: [],
    dimension: 'coding',
    bonus: 7,
    tier: 1,
  },
  {
    id: 'vision',
    name: '视觉对齐',
    description: '分清猫、烤面包机和 CEO。多模态 +7。',
    cost: 16,
    requires: [],
    dimension: 'multimodal',
    bonus: 7,
    tier: 1,
  },
  {
    id: 'tools',
    name: '工具调用',
    description: '不只告诉你怎么做，开始真的做。Agent +7。',
    cost: 16,
    requires: [],
    dimension: 'agent',
    bonus: 7,
    tier: 1,
  },
  {
    id: 'quant',
    name: '低比特量化',
    description: '把模型塞进更小的显存。效率 +7。',
    cost: 14,
    requires: [],
    dimension: 'efficiency',
    bonus: 7,
    tier: 1,
  },
  {
    id: 'rl',
    name: '可验证奖励',
    description: '答案对了才给小红花。推理 +9。',
    cost: 24,
    requires: ['cot'],
    dimension: 'reasoning',
    bonus: 9,
    tier: 2,
  },
  {
    id: 'synthetic',
    name: '合成数据工厂',
    description: '模型出题，模型批改。所有能力 +4。',
    cost: 24,
    requires: ['data'],
    bonus: 4,
    tier: 2,
  },
  {
    id: 'memory',
    name: '长程记忆',
    description: '开会前能记住上次开会说了什么。Agent +9。',
    cost: 24,
    requires: ['tools'],
    dimension: 'agent',
    bonus: 9,
    tier: 2,
  },
  {
    id: 'moe',
    name: '专家混合',
    description: '不必叫醒所有专家来回复“你好”。效率 +9。',
    cost: 24,
    requires: ['quant'],
    dimension: 'efficiency',
    bonus: 9,
    tier: 2,
  },
  {
    id: 'alignment',
    name: '对齐实验室',
    description: '每一代新模型安全性 +15；信任 +8。',
    cost: 20,
    requires: ['data'],
    bonus: 0,
    tier: 2,
  },
  {
    id: 'programsearch',
    name: '程序搜索',
    description: '让测试用例决定哪段代码配活下去。编程 +9。',
    cost: 26,
    requires: ['code'],
    dimension: 'coding',
    bonus: 9,
    tier: 2,
  },
  {
    id: 'learning',
    name: '自主学习',
    description: '模型开始从自己的错误里学习。AGI 的关键拼图。',
    cost: 32,
    requires: ['rl', 'synthetic'],
    bonus: 3,
    tier: 3,
  },
  {
    id: 'general',
    name: '跨域泛化',
    description: '从没见过的题，也不能现场装死。AGI 的关键拼图。',
    cost: 32,
    requires: ['vision', 'memory'],
    bonus: 3,
    tier: 3,
  },
  {
    id: 'distill',
    name: '蒸馏流水线',
    description: '每次研发成本降低 20%；效率 +8。',
    cost: 28,
    requires: ['moe'],
    dimension: 'efficiency',
    bonus: 8,
    tier: 3,
  },
  {
    id: 'selfplay',
    name: '递归自博弈',
    description: '自己出题，自己推翻，再来一次。所有能力 +5。',
    cost: 35,
    requires: ['learning', 'general'],
    bonus: 5,
    tier: 3,
  },
  {
    id: 'nativevideo',
    name: '原生视频建模',
    description: '不只认出一帧猫，还知道下一秒猫会掀桌。多模态 +12。',
    cost: 38,
    requires: ['vision', 'synthetic'],
    dimension: 'multimodal',
    bonus: 12,
    tier: 3,
  },
  {
    id: 'agentswarm',
    name: '多智能体协作',
    description: '让一群 Agent 分工干活。Agent +12。',
    cost: 40,
    requires: ['memory', 'programsearch'],
    dimension: 'agent',
    bonus: 12,
    tier: 3,
  },
  {
    id: 'spiking',
    name: '脉冲神经网络',
    description:
      '把神经脉冲训成通用模型，机房终于不再像烤箱。效率 +16；研发速度 ×1.25，推理支出 ×0.80。',
    cost: 160,
    requires: ['distill', 'agentswarm'],
    dimension: 'efficiency',
    bonus: 16,
    tier: 4,
    effects: {
      researchSpeed: 1.25,
      inferenceCost: 0.8,
    },
  },
  {
    id: 'inmemory',
    name: '存算一体',
    description:
      '让参数在存储阵列里直接开工，数据搬运工集体放假。效率 +18；服务容量 ×1.50，推理支出 ×0.65。',
    cost: 220,
    requires: ['distill', 'nativevideo'],
    dimension: 'efficiency',
    bonus: 18,
    tier: 4,
    effects: {
      capacity: 1.5,
      inferenceCost: 0.65,
    },
  },
  {
    id: 'worldmodel',
    name: '真正的世界模型',
    description:
      '在潜空间里排演现实，不再只会把视频续得像真的。多模态 +20、Agent +12、推理 +8。',
    cost: 280,
    requires: ['general', 'nativevideo'],
    bonus: 0,
    bonuses: {
      multimodal: 20,
      agent: 12,
      reasoning: 8,
    },
    tier: 4,
  },
  {
    id: 'recursive',
    name: '递归自我改进',
    description:
      '模型开始改进训练自己的方法。人类负责批准电费。所有能力 +10；研发速度 ×1.35，模型立项费 ×0.85。',
    cost: 360,
    requires: ['selfplay', 'agentswarm'],
    bonus: 10,
    tier: 4,
    effects: {
      researchSpeed: 1.35,
      researchCost: 0.85,
    },
  },
  {
    id: 'neurocompiler',
    name: '自演化神经编译器',
    description:
      '模型给自己重写算子，CUDA 工程师开始监督它加班。编程 +20；模型立项费 ×0.70。',
    cost: 240,
    requires: ['distill', 'programsearch'],
    dimension: 'coding',
    bonus: 20,
    tier: 4,
    effects: {
      researchCost: 0.7,
    },
  },
  {
    id: 'alignmentcore',
    name: '可验证对齐内核',
    description:
      '给模型的关键行动装上可检查的安全边界。在研及后续模型安全 +20；信任 +10。',
    cost: 200,
    requires: ['learning', 'alignment'],
    bonus: 0,
    tier: 4,
    effects: {
      safety: 20,
      trust: 10,
    },
  },
];

export const TECHS: Tech[] = catalog.toSorted((a, b) => a.tier - b.tier);

export function techBonus(tech: Tech, dimension: Dimension): number {
  return (
    (!tech.dimension || tech.dimension === dimension ? tech.bonus : 0) +
    (tech.bonuses?.[dimension] ?? 0)
  );
}
