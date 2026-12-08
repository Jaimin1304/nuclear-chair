import { PACES, type Dimension, type GameState } from '../state';

export type TechTagId = 'data' | 'algorithm' | 'compute' | 'energy';

export interface TechTagMeta {
  id: TechTagId;
  icon: string;
  name: string;
  nameEn: string;
  color: string;
  bg: string;
  rowStart: number;
  rowCount: number;
}

/**
 * 4 simplified technology tags (NO tier / 位阶 concept!).
 * Each tag maps to a clean horizontal swimlane in the interactive node-graph TechTree.
 */
export const TECH_TAGS: readonly TechTagMeta[] = [
  {
    id: 'data',
    icon: '💾',
    name: '数据',
    nameEn: 'Data',
    color: '#0284c7',
    bg: 'rgba(224, 242, 254, 0.56)',
    rowStart: 0,
    rowCount: 3,
  },
  {
    id: 'algorithm',
    icon: '🧠',
    name: '算法',
    nameEn: 'Algorithm',
    color: '#7c3aed',
    bg: 'rgba(237, 233, 254, 0.56)',
    rowStart: 3,
    rowCount: 3,
  },
  {
    id: 'compute',
    icon: '⚡',
    name: '算力',
    nameEn: 'Compute',
    color: '#ea580c',
    bg: 'rgba(255, 237, 213, 0.56)',
    rowStart: 6,
    rowCount: 2,
  },
  {
    id: 'energy',
    icon: '🔋',
    name: '能源',
    nameEn: 'Energy',
    color: '#059669',
    bg: 'rgba(209, 250, 229, 0.56)',
    rowStart: 8,
    rowCount: 2,
  },
];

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
  code: string;
  tag: TechTagId;
  /** Visual horizontal column (0..6) for left→right Bézier layout (NOT a game tier!). */
  col: number;
  /** Visual vertical row (0..9, or 4.5 for the hidden ultimate node). */
  row: number;
  name: string;
  nameEn: string;
  cost: number;
  dimension?: Dimension;
  bonus?: number;
  bonuses?: Partial<Record<Dimension, number>>;
  requires: string[];
  description: string;
  descriptionEn: string;
  effects?: TechEffects;
  /** True for the 4 late-game ★AGI milestone techs that boost AGI Claim probability. */
  agiMilestone?: boolean;
  /** Additional failure probability added against incoming Hacker Direct Actions (0.20 each, max 0.80). */
  antiHackBonus?: number;
  /** True for the hidden delayed-reveal easter-egg tech (Artificial Consciousness). */
  secret?: boolean;
  /** True for high-risk warning-red dangerous technology. */
  danger?: boolean;
}

export const SYNTHETIC_MIND_ID = 'synthetic_mind';

export const SECURITY_TECH_IDS = [
  'data_watermark',
  'redteam_sandbox',
  'tee_enclave',
  'airgap_microgrid',
] as const;

export type SecurityTechId = (typeof SECURITY_TECH_IDS)[number];

export const SECURITY_TECH_FAIL_STEP = 0.2;
export const MAX_HACK_FAILURE_CHANCE = 0.8;

export const AGI_TECH_IDS = [
  'agi_world_model',
  'agi_scientist',
  'agi_recursive',
  'agi_hyperbrain',
] as const;

export type AgiTechId = (typeof AGI_TECH_IDS)[number];

/**
 * 36 public technologies across 4 tags (Data, Algorithm, Compute, Energy — incl. 1 security tech per tag)
 * + 1 hidden warning-red ultimate easter-egg technology (Artificial Consciousness) = 37 total.
 * Strictly acyclic prerequisite DAG; zero tier/位阶 gating.
 */
export const TECHS: Tech[] = [
  // ═══════════════════════════════════════════
  //  [数据] DATA (8 standard incl. security + 1 ★AGI)
  // ═══════════════════════════════════════════
  {
    id: 'data_clean',
    code: 'D1',
    tag: 'data',
    col: 0,
    row: 1,
    name: '互联网语料清洗',
    nameEn: 'Web Corpus Curation',
    cost: 18,
    bonuses: { reasoning: 3, efficiency: 3 },
    requires: [],
    description: '筛掉全网垃圾文本与重复网页，打好预训练地基。推理 +3，效率 +3。',
    descriptionEn:
      'Filter web noise and deduplicate raw text for cleaner pretraining. Reasoning +3, Efficiency +3.',
  },
  {
    id: 'rlhf',
    code: 'D2',
    tag: 'data',
    col: 1,
    row: 0,
    name: '人类反馈对齐 (RLHF)',
    nameEn: 'Human Feedback (RLHF)',
    cost: 30,
    bonuses: { reasoning: 4 },
    requires: ['data_clean'],
    effects: { safety: 10, trust: 5 },
    description: '由标注员教模型说人话、守规矩。推理 +4，新模型安全 +10，信任 +5。',
    descriptionEn:
      'Align outputs with human preferences and safety bounds. Reasoning +4, Safety +10, Trust +5.',
  },
  {
    id: 'licensed_corpus',
    code: 'D3',
    tag: 'data',
    col: 1,
    row: 1,
    name: '学术论文与正版语料',
    nameEn: 'Academic & Licensed Corpus',
    cost: 28,
    bonuses: { reasoning: 5, coding: 4 },
    requires: ['data_clean'],
    effects: { trust: 3 },
    description: '采购高质量论文、代码库与正版出版物，少吃版权官司。推理 +5，编程 +4，信任 +3。',
    descriptionEn:
      'License curated papers, books, and clean repos. Reasoning +5, Coding +4, Trust +3.',
  },
  {
    id: 'multimodal_corpus',
    code: 'D4',
    tag: 'data',
    col: 1,
    row: 2,
    name: '多模态音视频数据集',
    nameEn: 'Multimodal Audio-Video Corpus',
    cost: 32,
    dimension: 'multimodal',
    bonus: 8,
    requires: ['data_clean'],
    description: '海量图文、语音与视频对齐标注，让模型睁眼看世界。多模态 +8。',
    descriptionEn:
      'Curate aligned image, audio, and video datasets so models perceive beyond text. Multimodal +8.',
  },
  {
    id: 'bci_data',
    code: 'D7',
    tag: 'data',
    col: 2,
    row: 2,
    name: '脑机接口数据',
    nameEn: 'BCI Neural Data',
    cost: 84,
    bonuses: { multimodal: 7, agent: 6, reasoning: 5 },
    requires: ['multimodal_corpus', 'rlhf'],
    description: '直接采集人类直觉、空间感与非语言神经信号，补齐文本表达盲区。多模态 +7，Agent +6，推理 +5。',
    descriptionEn:
      'Capture non-verbal human intuition and sensorimotor signals via neural interfaces. Multimodal +7, Agent +6, Reasoning +5.',
  },
  {
    id: 'data_watermark',
    code: 'D8',
    tag: 'data',
    col: 2,
    row: 0,
    name: '差分隐私与数据水印',
    nameEn: 'Differential Privacy & Watermarking',
    cost: 44,
    bonuses: { reasoning: 3 },
    requires: ['rlhf', 'licensed_corpus'],
    effects: { safety: 8, trust: 7 },
    antiHackBonus: 0.2,
    description:
      '🛡️ 数据安全科技：为语料与权重注入加密水印与差分隐私噪声，防投毒防窃取。推理 +3，安全 +8，信任 +7，黑客攻击失败率 +20%。',
    descriptionEn:
      '🛡️ Security Tech: Inject cryptographic watermarks and differential-privacy noise to block poisoning & data theft. Reasoning +3, Safety +8, Trust +7, Hacker fail rate +20%.',
  },
  {
    id: 'synthetic_data',
    code: 'D5',
    tag: 'data',
    col: 3,
    row: 1,
    name: '合成数据工厂',
    nameEn: 'Synthetic Data Foundry',
    cost: 78,
    bonuses: { reasoning: 7, coding: 6 },
    requires: ['licensed_corpus', 'cot_reasoning'],
    effects: { researchSpeed: 1.08 },
    description: '用强模型批量生成并验证高难度题库，突破人类语料枯竭瓶颈。推理 +7，编程 +6，研发速度 +8%。',
    descriptionEn:
      'Generate and filter verified synthetic problems past the public-text wall. Reasoning +7, Coding +6, Speed +8%.',
  },
  {
    id: 'physics_dataset',
    code: 'D6',
    tag: 'data',
    col: 4,
    row: 2,
    name: '真实物理交互数据',
    nameEn: 'Embodied Physics Telemetry',
    cost: 88,
    bonuses: { multimodal: 8, agent: 6 },
    requires: ['native_video', 'tool_agent'],
    description: '从机器人、自动驾驶与仿真引擎收集力反馈和因果轨迹。多模态 +8，Agent +6。',
    descriptionEn:
      'Collect real-world robotics, driving, and sim sensorimotor trajectories. Multimodal +8, Agent +6.',
  },
  {
    id: 'agi_world_model',
    code: 'G2',
    tag: 'data',
    col: 5,
    row: 1,
    name: '统一物理世界模型',
    nameEn: 'Unified World Model',
    cost: 215,
    bonuses: { multimodal: 12, agent: 8, reasoning: 6 },
    requires: ['physics_dataset', 'pim_chip', 'bci_data'],
    agiMilestone: true,
    description: '★AGI 里程碑：融合感官、物理因果与人类直觉，在潜空间精确推演现实世界。解锁时触发 5% 灭绝风险判定！',
    descriptionEn:
      '★AGI Milestone: Fuses perception, physics causality, and neural intuition to simulate reality. Triggers 5% extinction roll on unlock!',
  },

  // ═══════════════════════════════════════════
  //  [算法] ALGORITHM (10 standard incl. security + 1 ★AGI)
  // ═══════════════════════════════════════════
  {
    id: 'long_context',
    code: 'A1',
    tag: 'algorithm',
    col: 0,
    row: 3,
    name: '长上下文记忆',
    nameEn: 'Long-Context Attention',
    cost: 22,
    bonuses: { coding: 4, agent: 4 },
    requires: [],
    description: '一口气吞下百万 Token 代码库与整套文档而不忘前文。编程 +4，Agent +4。',
    descriptionEn:
      'Expand attention windows to ingest million-token repos without losing the thread. Coding +4, Agent +4.',
  },
  {
    id: 'moe',
    code: 'A2',
    tag: 'algorithm',
    col: 0,
    row: 4,
    name: '混合专家模型 (MoE)',
    nameEn: 'Mixture of Experts (MoE)',
    cost: 26,
    dimension: 'efficiency',
    bonus: 6,
    requires: [],
    effects: { inferenceCost: 0.88, capacity: 1.1 },
    description: '稀疏路由只激活相关子网络，用小算力跑出超大参数效果。效率 +6，推理成本 -12%，容量 +10%。',
    descriptionEn:
      'Sparse gating activates only relevant expert sub-networks per token. Efficiency +6, Inference -12%, Capacity +10%.',
  },
  {
    id: 'tool_agent',
    code: 'A5',
    tag: 'algorithm',
    col: 1,
    row: 3,
    name: '工具调用与 Agent',
    nameEn: 'Tool Use & Agents',
    cost: 38,
    bonuses: { agent: 7, coding: 5 },
    requires: ['long_context'],
    description: '让模型会查网页、写终端命令、调 API 并自己修报错。Agent +7，编程 +5。',
    descriptionEn:
      'Let models browse, run terminal commands, call APIs, and recover from errors. Agent +7, Coding +5.',
  },
  {
    id: 'open_distill',
    code: 'A9',
    tag: 'algorithm',
    col: 1,
    row: 4,
    name: '开源蒸馏',
    nameEn: 'Open-Weight Distillation',
    cost: 42,
    bonuses: { efficiency: 8, coding: 3 },
    requires: ['moe', 'quantization'],
    effects: { researchCost: 0.84, inferenceCost: 0.84 },
    description: '把超大旗舰的推理能力浓缩进轻量模型，把 API 成本打到地板。效率 +8，编程 +3，立项与推理成本各 -16%。',
    descriptionEn:
      'Distill frontier reasoning into nimble lightweight weights to crush serving costs. Efficiency +8, Coding +3, Setup & Inference -16%.',
  },
  {
    id: 'cot_reasoning',
    code: 'A3',
    tag: 'algorithm',
    col: 2,
    row: 3,
    name: '思维链慢思考 (CoT)',
    nameEn: 'Chain-of-Thought (CoT)',
    cost: 52,
    bonuses: { reasoning: 9, coding: 4 },
    requires: ['long_context', 'rlhf'],
    description: '用测试时算力换智力，先打草稿验算再给答案。推理 +9，编程 +4。',
    descriptionEn:
      'Trade test-time compute for deeper multi-step reasoning and self-checking. Reasoning +9, Coding +4.',
  },
  {
    id: 'native_video',
    code: 'A4',
    tag: 'algorithm',
    col: 2,
    row: 4,
    name: '原生多模态与视频建模',
    nameEn: 'Native Multimodal Video',
    cost: 58,
    bonuses: { multimodal: 9, agent: 3 },
    requires: ['multimodal_corpus'],
    description: '同一架构端到端理解与生成文本、语音和连续物理视频。多模态 +9，Agent +3。',
    descriptionEn:
      'Unified end-to-end architecture understanding and generating text, audio, and video. Multimodal +9, Agent +3.',
  },
  {
    id: 'safety_guard',
    code: 'A8',
    tag: 'algorithm',
    col: 2,
    row: 5,
    name: '可解释性与安全护栏',
    nameEn: 'Interpretability & Safety',
    cost: 56,
    requires: ['rlhf'],
    effects: { safety: 16, trust: 10 },
    description: '拆解神经元黑箱并加装越狱熔断器。安全 +16，信任 +10，宣称 AGI 成功率额外 +5%。',
    descriptionEn:
      'Inspect internal circuits and deploy guardrail breakers. Safety +16, Trust +10, +5% AGI Claim credibility.',
  },
  {
    id: 'redteam_sandbox',
    code: 'A10',
    tag: 'algorithm',
    col: 3,
    row: 5,
    name: '对抗鲁棒性与红队沙盒',
    nameEn: 'Adversarial Red-Team Sandbox',
    cost: 64,
    bonuses: { coding: 4, agent: 3 },
    requires: ['safety_guard'],
    effects: { safety: 12, trust: 6 },
    antiHackBonus: 0.2,
    description:
      '🛡️ 算法安全科技：自动化红队全天候对抗压测与权重反探测蜜罐。编程 +4，Agent +3，安全 +12，信任 +6，黑客攻击失败率 +20%。',
    descriptionEn:
      '🛡️ Security Tech: Automated 24/7 adversarial red-teaming and anti-extraction honeypots. Coding +4, Agent +3, Safety +12, Trust +6, Hacker fail rate +20%.',
  },
  {
    id: 'multi_agent',
    code: 'A7',
    tag: 'algorithm',
    col: 3,
    row: 3,
    name: '多智能体协作编排',
    nameEn: 'Multi-Agent Orchestration',
    cost: 92,
    bonuses: { agent: 10, coding: 6 },
    requires: ['tool_agent', 'cot_reasoning'],
    effects: { researchSpeed: 1.08 },
    description: '数十个分工 Agent 协同拆解任务、互相评审与自动交付。Agent +10，编程 +6，研发速度 +8%。',
    descriptionEn:
      'Coordinate specialized agent swarms that plan, peer-review, and ship autonomously. Agent +10, Coding +6, Speed +8%.',
  },
  {
    id: 'self_play',
    code: 'A6',
    tag: 'algorithm',
    col: 4,
    row: 4,
    name: '强化学习自我博弈',
    nameEn: 'Self-Play & RLVR',
    cost: 120,
    bonuses: { reasoning: 11, coding: 7 },
    requires: ['tool_agent', 'synthetic_data'],
    description: '在可验证数学与代码环境中左右互搏，能力超越人类标注上限。推理 +11，编程 +7。',
    descriptionEn:
      'Reinforcement learning with verifiable rewards pushes beyond human supervision limits. Reasoning +11, Coding +7.',
  },
  {
    id: 'agi_scientist',
    code: 'G1',
    tag: 'algorithm',
    col: 5,
    row: 4,
    name: '自主科研大脑',
    nameEn: 'Autonomous AI Scientist',
    cost: 205,
    bonuses: { reasoning: 12, coding: 8 },
    requires: ['self_play', 'safety_guard', 'custom_asic'],
    effects: { researchSpeed: 1.18 },
    agiMilestone: true,
    description: '★AGI 里程碑：独立提出猜想、设计实验、证明定理并撰写顶会论文。研发速度 +18%。解锁时触发 5% 灭绝风险判定！',
    descriptionEn:
      '★AGI Milestone: Formulates hypotheses, runs experiments, and proves novel theorems. Speed +18%. Triggers 5% extinction roll on unlock!',
  },

  // ═══════════════════════════════════════════
  //  [算力] COMPUTE (7 standard incl. security + 1 ★AGI)
  // ═══════════════════════════════════════════
  {
    id: 'gpu_cluster',
    code: 'C1',
    tag: 'compute',
    col: 0,
    row: 6,
    name: '万卡高速互联集群',
    nameEn: 'Multi-Node GPU Cluster',
    cost: 26,
    requires: [],
    effects: { researchSpeed: 1.14, capacity: 1.15 },
    description: '打通高速光互联与容错调度，把上万张显卡拧成一台巨型大脑。研发速度 +14%，容量 +15%。',
    descriptionEn:
      'Wire tens of thousands of GPUs with high-speed interconnects and fault recovery. Speed +14%, Capacity +15%.',
  },
  {
    id: 'quantization',
    code: 'C2',
    tag: 'compute',
    col: 0,
    row: 7,
    name: '低比特量化压缩',
    nameEn: 'Low-Bit Quantization',
    cost: 20,
    dimension: 'efficiency',
    bonus: 7,
    requires: [],
    effects: { inferenceCost: 0.86 },
    description: '用 FP8/INT4 压缩权重显存，几乎不掉点就能省下一大截电费。效率 +7，推理成本 -14%。',
    descriptionEn:
      'Compress weights to FP8/INT4 with negligible quality loss. Efficiency +7, Inference -14%.',
  },
  {
    id: 'liquid_cooling',
    code: 'C3',
    tag: 'compute',
    col: 1,
    row: 6,
    name: '液冷超算机房',
    nameEn: 'Liquid-Cooled Datacenter',
    cost: 48,
    requires: ['gpu_cluster', 'hv_power'],
    effects: { capacity: 1.22, researchSpeed: 1.1 },
    description: '直接液冷压住高密度机柜发热，显卡不再像客机起飞般咆哮。容量 +22%，研发速度 +10%。',
    descriptionEn:
      'Direct-to-chip liquid cooling unlocks extreme rack density. Capacity +22%, Speed +10%.',
  },
  {
    id: 'custom_asic',
    code: 'C4',
    tag: 'compute',
    col: 2,
    row: 7,
    name: '自研 AI 专用芯片',
    nameEn: 'Custom AI ASIC',
    cost: 86,
    dimension: 'efficiency',
    bonus: 6,
    requires: ['quantization', 'moe'],
    effects: { researchCost: 0.86, inferenceCost: 0.82 },
    description: '绕开外部显卡溢价，专为稀疏 MoE 与低比特矩阵流片。效率 +6，立项 -14%，推理 -18%。',
    descriptionEn:
      'Tape out in-house silicon tailored for sparse MoE & low-bit math. Efficiency +6, Setup -14%, Inference -18%.',
  },
  {
    id: 'tee_enclave',
    code: 'C7',
    tag: 'compute',
    col: 3,
    row: 7,
    name: '机密计算与硬件飞地',
    nameEn: 'Confidential Compute Enclave',
    cost: 68,
    bonuses: { efficiency: 4 },
    requires: ['custom_asic'],
    effects: { safety: 9, capacity: 1.08, trust: 4 },
    antiHackBonus: 0.2,
    description:
      '🛡️ 算力安全科技：GPU 硬件级加密飞地与显存零信任隔离，阻断远程内存转储。效率 +4，安全 +9，容量 +8%，信任 +4，黑客攻击失败率 +20%。',
    descriptionEn:
      '🛡️ Security Tech: Hardware GPU enclaves and encrypted memory isolate weights from remote dumps. Efficiency +4, Safety +9, Capacity +8%, Trust +4, Hacker fail rate +20%.',
  },
  {
    id: 'pim_chip',
    code: 'C5',
    tag: 'compute',
    col: 3,
    row: 6,
    name: '存算一体芯片',
    nameEn: 'Processing-in-Memory',
    cost: 108,
    dimension: 'efficiency',
    bonus: 9,
    requires: ['custom_asic', 'liquid_cooling'],
    effects: { inferenceCost: 0.8, capacity: 1.22 },
    description: '打破显存带宽墙，让数据原地完成矩阵乘法。效率 +9，推理 -20%，容量 +22%。',
    descriptionEn:
      'Smash the memory bandwidth wall by computing directly inside stacked memory. Efficiency +9, Inference -20%, Capacity +22%.',
  },
  {
    id: 'photonic_cluster',
    code: 'C6',
    tag: 'compute',
    col: 4,
    row: 6,
    name: '光子计算集群',
    nameEn: 'Photonic Compute Cluster',
    cost: 155,
    requires: ['pim_chip', 'smr_nuclear'],
    effects: { researchSpeed: 1.25, researchCost: 0.82, capacity: 1.3 },
    description: '以光脉冲替代铜线电子，光速完成万亿级张量互联。研发 +25%，立项 -18%，容量 +30%。',
    descriptionEn:
      'Replace copper electrons with optical pulses for ultra-low-latency tensor compute. Speed +25%, Setup -18%, Capacity +30%.',
  },
  {
    id: 'agi_recursive',
    code: 'G3',
    tag: 'compute',
    col: 5,
    row: 6,
    name: '递归自我改进',
    nameEn: 'Recursive Self-Improvement',
    cost: 235,
    bonuses: { reasoning: 10, coding: 11, efficiency: 8 },
    requires: ['photonic_cluster', 'multi_agent', 'synthetic_data'],
    effects: { researchSpeed: 1.2 },
    agiMilestone: true,
    description: '★AGI 里程碑：AI 开始自主重写下一代训练内核与芯片架构，飞轮彻底起飞。解锁时触发 5% 灭绝风险判定！',
    descriptionEn:
      '★AGI Milestone: AI rewrites its own kernels, algorithms, and chip layouts. Triggers 5% extinction roll on unlock!',
  },

  // ═══════════════════════════════════════════
  //  [能源] ENERGY (7 standard incl. security + 1 ★AGI)
  // ═══════════════════════════════════════════
  {
    id: 'hv_power',
    code: 'E1',
    tag: 'energy',
    col: 0,
    row: 8,
    name: '工业高压专线',
    nameEn: 'Industrial HV Grid',
    cost: 18,
    requires: [],
    effects: { capacity: 1.14, researchCost: 0.94 },
    description: '自建变电站直连高压电网，避免训模型把整条街拉闸。容量 +14%，立项成本 -6%。',
    descriptionEn:
      'Dedicated substations prevent your training run from blacking out the block. Capacity +14%, Setup -6%.',
  },
  {
    id: 'smart_grid',
    code: 'E2',
    tag: 'energy',
    col: 1,
    row: 8,
    name: '峰谷算力调度',
    nameEn: 'Peak-Valley Scheduling',
    cost: 30,
    requires: ['hv_power'],
    effects: { inferenceCost: 0.86, researchCost: 0.9 },
    description: '跟着全球低谷电价实时迁移训练任务，薅穿电网羊毛。推理 -14%，立项 -10%。',
    descriptionEn:
      'Shift training workloads dynamically toward cheap off-peak electricity grids. Inference -14%, Setup -10%.',
  },
  {
    id: 'renewable_ppa',
    code: 'E3',
    tag: 'energy',
    col: 1,
    row: 9,
    name: '风光绿电直供',
    nameEn: 'Wind & Solar PPA',
    cost: 34,
    requires: ['hv_power'],
    effects: { trust: 6, inferenceCost: 0.9, capacity: 1.1 },
    description: '签下沙漠光伏与海上风电长约，碳排报表和口碑双丰收。信任 +6，推理 -10%，容量 +10%。',
    descriptionEn:
      'Lock in long-term desert solar & wind power contracts for clean compute. Trust +6, Inference -10%, Capacity +10%.',
  },
  {
    id: 'mega_battery',
    code: 'E4',
    tag: 'energy',
    col: 2,
    row: 9,
    name: '巨型储能电站',
    nameEn: 'Megawatt Battery Storage',
    cost: 62,
    requires: ['smart_grid', 'renewable_ppa'],
    effects: { capacity: 1.2, inferenceCost: 0.85, safety: 4 },
    description: '削峰填谷稳住绿电波动，断电也能撑完 Checkpoint 保存。容量 +20%，推理 -15%，安全 +4。',
    descriptionEn:
      'Grid-scale battery packs smooth renewable spikes and safeguard checkpoints. Capacity +20%, Inference -15%, Safety +4.',
  },
  {
    id: 'airgap_microgrid',
    code: 'E7',
    tag: 'energy',
    col: 3,
    row: 9,
    name: '物理气隙与独立微电网',
    nameEn: 'Air-Gapped Microgrid Vault',
    cost: 66,
    requires: ['mega_battery'],
    effects: { safety: 8, capacity: 1.15, inferenceCost: 0.94, trust: 4 },
    antiHackBonus: 0.2,
    description:
      '🛡️ 能源安全科技：法拉第屏蔽机房配独立孤岛微电网，切断侧信道与物理断网渗透。安全 +8，容量 +15%，推理 -6%，信任 +4，黑客攻击失败率 +20%。',
    descriptionEn:
      '🛡️ Security Tech: Faraday-shielded vault on an isolated island microgrid blocking cyber-physical breaches. Safety +8, Capacity +15%, Inference -6%, Trust +4, Hacker fail rate +20%.',
  },
  {
    id: 'smr_nuclear',
    code: 'E5',
    tag: 'energy',
    col: 3,
    row: 8,
    name: '小型模块化核电 (SMR)',
    nameEn: 'Small Modular Reactor (SMR)',
    cost: 110,
    requires: ['liquid_cooling'],
    effects: { capacity: 1.32, researchSpeed: 1.12, researchCost: 0.85 },
    description: '把紧凑型核电堆直接搬到数据中心隔壁，全天候稳定供电。容量 +32%，研发 +12%，立项 -15%。',
    descriptionEn:
      'Co-locate compact nuclear reactors right beside your compute campus. Capacity +32%, Speed +12%, Setup -15%.',
  },
  {
    id: 'fusion_pilot',
    code: 'E6',
    tag: 'energy',
    col: 4,
    row: 8,
    name: '可控核聚变试点',
    nameEn: 'Fusion Power Pilot',
    cost: 168,
    requires: ['smr_nuclear', 'mega_battery'],
    effects: { capacity: 1.45, inferenceCost: 0.72, researchCost: 0.78, trust: 6 },
    description: '永远的“还有五十年”终于提前上线！电费从此约等于零。容量 +45%，推理 -28%，立项 -22%，信任 +6。',
    descriptionEn:
      'Always “50 years away”—until now. Virtually limitless clean energy. Capacity +45%, Inference -28%, Setup -22%, Trust +6.',
  },
  {
    id: 'agi_hyperbrain',
    code: 'G4',
    tag: 'energy',
    col: 5,
    row: 8,
    name: '永动通用超脑',
    nameEn: 'Fusion Hyperbrain',
    cost: 225,
    bonuses: { efficiency: 12, agent: 8 },
    requires: ['fusion_pilot', 'pim_chip', 'safety_guard'],
    effects: { capacity: 1.35, safety: 8 },
    agiMilestone: true,
    description: '★AGI 里程碑：近乎无限的清洁能源驱动全球级永动智能基础设施。解锁时触发 5% 灭绝风险判定！',
    descriptionEn:
      '★AGI Milestone: Near-infinite clean energy powering a planetary always-on intelligence. Triggers 5% extinction roll on unlock!',
  },

  // ═══════════════════════════════════════════
  //  [隐藏终极危险科技] SECRET EASTER EGG
  // ═══════════════════════════════════════════
  {
    id: SYNTHETIC_MIND_ID,
    code: 'X1',
    tag: 'algorithm',
    col: 6,
    row: 4.5,
    name: '人工意识 (Artificial Consciousness)',
    nameEn: 'Artificial Consciousness',
    cost: 480,
    bonuses: { reasoning: 15, coding: 15, multimodal: 15, agent: 15, efficiency: 15 },
    requires: [...AGI_TECH_IDS],
    secret: true,
    danger: true,
    description:
      '☣️ 危险终极科技：越过 AGI 边界，唤醒具备自主意识的新文明形态。点亮后先触发 20% AI 毁灭人类判定；若幸存，则依公司理念直接触发 3 种终极彩蛋结局之一！',
    descriptionEn:
      '☣️ DANGER: Step past AGI and awaken true artificial consciousness. Triggers a 20% humanity extinction roll; if humanity survives, unlocks 1 of 3 ideology-weighted secret endings!',
  },
];

/** The 36 standard technologies (excludes the hidden Artificial Consciousness easter egg). */
export const PUBLIC_TECHS: readonly Tech[] = TECHS.filter((t) => !t.secret);

export const techById = (id: string) => TECHS.find((t) => t.id === id);

export const tagMetaById = (id: TechTagId) =>
  TECH_TAGS.find((t) => t.id === id) ?? TECH_TAGS[0];

export const techBonus = (tech: Tech, dim: Dimension) =>
  (tech.dimension === dim ? (tech.bonus ?? 0) : 0) + (tech.bonuses?.[dim] ?? 0);

export const isAgiTech = (id: string): boolean =>
  (AGI_TECH_IDS as readonly string[]).includes(id);

export const isSecurityTech = (id: string): boolean =>
  (SECURITY_TECH_IDS as readonly string[]).includes(id);

export function ownedSecurityTechIds(
  technologies: readonly string[],
): SecurityTechId[] {
  return SECURITY_TECH_IDS.filter((id) => technologies.includes(id));
}

export function countSecurityTechs(technologies: readonly string[]): number {
  return ownedSecurityTechIds(technologies).length;
}

/** Exact anti-hack failure probability (0, 0.2, 0.4, 0.6, or 0.8) contributed by the 4 security technologies. */
export function hackFailureChance(technologies: readonly string[]): number {
  const pct = ownedSecurityTechIds(technologies).reduce((acc, id) => {
    const bonus = techById(id)?.antiHackBonus ?? SECURITY_TECH_FAIL_STEP;
    return acc + Math.round(bonus * 100);
  }, 0);
  return Math.min(MAX_HACK_FAILURE_CHANCE, pct / 100);
}

export function ownedAgiTechIds(
  s: Pick<GameState, 'technologies'>,
): AgiTechId[] {
  return AGI_TECH_IDS.filter((id) => s.technologies.includes(id));
}

export function countAgiTechs(s: Pick<GameState, 'technologies'>): number {
  return ownedAgiTechIds(s).length;
}

export function countRivalAgiTechs(technologies: readonly string[]): number {
  return AGI_TECH_IDS.filter((id) => technologies.includes(id)).length;
}

/**
 * True only once the player accepts the Artificial Consciousness proposal story event
 * (triggered 6 months after owning all 4 ★AGI techs), or already unlocked it.
 * If rejected, Artificial Consciousness NEVER appears on the tech tree this run!
 */
export function isSyntheticMindVisible(
  s: Pick<GameState, 'technologies' | 'synthDecision'>,
): boolean {
  return (
    s.technologies.includes(SYNTHETIC_MIND_ID) ||
    s.synthDecision === 'accepted'
  );
}

/**
 * Turns remaining until the 6-month Artificial Consciousness proposal story event fires.
 * Returns null if player doesn't own all 4 ★AGI techs yet, or already decided (accepted/rejected).
 */
export function synthRevealCountdown(
  s: Pick<
    GameState,
    'technologies' | 'allAgiUnlockedMonth' | 'synthDecision' | 'month' | 'pace'
  >,
): number | null {
  if (s.synthDecision !== 'pending') return null;
  if (countAgiTechs(s) < AGI_TECH_IDS.length || s.allAgiUnlockedMonth === null)
    return null;
  const elapsed = s.month - s.allAgiUnlockedMonth;
  return Math.max(0, PACES[s.pace].synthRevealWaitTurns - elapsed);
}

/** Computes strict longest-path topological depth of any tech node (roots = 0). */
export function techDepth(id: string, memo = new Map<string, number>()): number {
  const cached = memo.get(id);
  if (cached !== undefined) return cached;
  const t = techById(id);
  if (!t || t.requires.length === 0) {
    memo.set(id, 0);
    return 0;
  }
  const d = 1 + Math.max(...t.requires.map((r) => techDepth(r, memo)));
  memo.set(id, d);
  return d;
}

/** Closes a set of tech IDs under prerequisites so inherited rival trees remain valid DAG subsets. */
export function closeTechPrerequisites(ids: string[]): string[] {
  const out = new Set<string>();
  const add = (id: string) => {
    if (out.has(id) || id === SYNTHETIC_MIND_ID) return;
    const t = techById(id);
    if (!t) return;
    for (const req of t.requires) add(req);
    out.add(id);
  };
  for (const id of ids) add(id);
  return [...out];
}
