import { EVENTS, type IndustryEvent } from './events';
import type { GameState, OriginId } from '../state';

export const ORIGIN_EVENTS: Record<OriginId, IndustryEvent[]> = {
  corporate: [
    {
      id: 'corp-legal',
      category: '起源',
      title: '法务正在阅读模型卡',
      body: '发布会已经彩排完了，法务对第一个标点提出了意见。',
      choices: [
        {
          text: '给法务一个完整的测试周期',
          detail: '现金 -6M · 安全 +12 · 信任 +5',
          effects: { cash: -6, safety: 12, trust: 5 },
        },
        {
          text: '请集团副总签字',
          detail: '研发推进 +12 · 耐心 -6',
          effects: { work: 12, patience: -6 },
        },
      ],
    },
    {
      id: 'corp-budget',
      category: '起源',
      title: '集团年度预算会',
      body: '兄弟事业部也想要你的显卡。他们的 PPT 有三百页。',
      choices: [
        {
          text: '用模型演示争取预算',
          detail: '现金 +20M · 热度 +5',
          effects: { cash: 20, hype: 5 },
        },
        {
          text: '共享算力换组织支持',
          detail: '算力 -5 · 耐心 +15 · 信任 +6',
          effects: { compute: -5, patience: 15, trust: 6 },
        },
      ],
    },
  ],
  chipmaker: [
    {
      id: 'chip-customer',
      category: '起源',
      title: '大客户质疑你下场抢饭碗',
      body: '三大云厂联合来电：“我们一年买你几百亿的卡，现在你在拿更好的卡训竞品？”',
      choices: [
        {
          text: '承诺开源参考模型与优化库',
          detail: '信任 +10 · 热度 +8 · 现金 +10M',
          effects: { trust: 10, hype: 8, cash: 10 },
        },
        {
          text: '优先留出最先进晶圆自用',
          detail: '算力 +12 · 研发推进 +14 · 信任 -8',
          effects: { compute: 12, work: 14, trust: -8 },
        },
      ],
    },
    {
      id: 'chip-yield',
      category: '起源',
      title: '新工艺良率突然飙升',
      body: '晶圆厂发来捷报：最新一代 AI 加速卡良率远超预期，多出一整批工程样品。',
      choices: [
        {
          text: '全部拉进自家训练集群',
          detail: '算力 +16 · 模型潜力 +2',
          effects: { compute: 16, insight: 2 },
        },
        {
          text: '高价拍卖给饥渴的同行',
          detail: '现金 +36M · 耐心 +8 · 热度 +4',
          effects: { cash: 36, patience: 8, hype: 4 },
        },
      ],
    },
  ],
  university: [
    {
      id: 'lab-review',
      category: '起源',
      title: 'Reviewer 2 有一个小问题',
      body: '“请补充全部消融实验。”截稿时间是明天。',
      choices: [
        {
          text: '认真补实验',
          detail: '现金 -5M · 研究洞见 +3 · 信任 +6',
          effects: { cash: -5, insight: 3, trust: 6 },
        },
        {
          text: '先传预印本',
          detail: '热度 +10 · 人才 +2 · 信任 -3',
          effects: { hype: 10, talent: 2, trust: -3 },
        },
      ],
    },
    {
      id: 'lab-graduate',
      category: '起源',
      title: '博士生终于要毕业了',
      body: '他知道集群密码，也知道为什么第三台机器不能重启。',
      choices: [
        {
          text: '设立青年研究员职位',
          detail: '现金 -8M · 人才 +4 · 研发推进 +10',
          effects: { cash: -8, talent: 4, work: 10 },
        },
        {
          text: '带着论文送他去创业',
          detail: '人才 -2 · 信任 +10 · 现金 +12M',
          effects: { talent: -2, trust: 10, cash: 12 },
        },
      ],
    },
  ],
  quant: [
    {
      id: 'quant-lp',
      category: '起源',
      title: 'LP 季度电话会灵魂发问',
      body: '投资人盯着机房电费账单问：“你们到底是做量化对冲，还是在偷偷炼 AGI？”',
      choices: [
        {
          text: '拿出策略超额收益稳住 LP',
          detail: '现金 +22M · 耐心 +10 · 研发推进 -8',
          effects: { cash: 22, patience: 10, work: -8 },
        },
        {
          text: '把大模型包装成下一代交易引擎',
          detail: '热度 +12 · 模型潜力 +2 · 耐心 -4',
          effects: { hype: 12, insight: 2, patience: -4 },
        },
      ],
    },
    {
      id: 'quant-kernel',
      category: '起源',
      title: '底薪极客重写了通信算子',
      body: '一位写惯了纳秒级撮合系统的工程师，顺手把训练集群通信延迟砍掉一半。',
      choices: [
        {
          text: '公开硬核技术报告震动 AI 圈',
          detail: '热度 +16 · 信任 +8 · 人才 +3',
          effects: { hype: 16, trust: 8, talent: 3 },
        },
        {
          text: '作为绝密护城河闷声狂训',
          detail: '研发推进 +22 · 模型潜力 +3',
          effects: { work: 22, insight: 3 },
        },
      ],
    },
  ],
  garage: [
    {
      id: 'garage-demo',
      category: '起源',
      title: 'Demo Day，Wi-Fi 坏了',
      body: '投资人已经坐下。联合创始人举起了自己的手机热点。',
      choices: [
        {
          text: '直接跑本地模型',
          detail: '热度 +12 · 信任 +5 · 现金 +8M',
          effects: { hype: 12, trust: 5, cash: 8 },
        },
        {
          text: '先讲愿景',
          detail: '热度 +20 · 信任 -6',
          effects: { hype: 20, trust: -6 },
        },
      ],
    },
    {
      id: 'garage-equity',
      category: '起源',
      title: '联合创始人的凌晨消息',
      body: '“我们应该谈谈股权。”距离下一轮训练结束还有三小时。',
      choices: [
        {
          text: '调整期权池',
          detail: '股权 -4% · 人才 +4 · 耐心 +8',
          effects: { equity: -4, talent: 4, patience: 8 },
        },
        {
          text: '发现金奖金',
          detail: '现金 -8M · 人才 +2 · 研发推进 +12',
          effects: { cash: -8, talent: 2, work: 12 },
        },
      ],
    },
  ],
  opensource: [
    {
      id: 'open-license',
      category: '起源',
      title: '许可证战争',
      body: '社区正在争论：“限制商业用途还算开源吗？”',
      choices: [
        {
          text: '坚持宽松许可证',
          detail: '热度 +12 · 信任 +8 · 现金 -4M',
          effects: { hype: 12, trust: 8, cash: -4 },
        },
        {
          text: '推出企业支持合同',
          detail: '现金 +16M · 产品 +8 · 热度 -5',
          effects: { cash: 16, product: 8, hype: -5 },
        },
      ],
    },
    {
      id: 'open-fork',
      category: '起源',
      title: '一个 Fork 突然起飞',
      body: '匿名维护者用你的模型做出了更快的推理实现。',
      choices: [
        {
          text: '把贡献者请进主仓库',
          detail: '人才 +4 · 研发推进 +16 · 信任 +4',
          effects: { talent: 4, work: 16, trust: 4 },
        },
        {
          text: '赞助独立生态',
          detail: '现金 -6M · 产品 +12 · 热度 +12',
          effects: { cash: -6, product: 12, hype: 12 },
        },
      ],
    },
  ],
  hacker: [
    {
      id: 'hacker-patch',
      category: '起源',
      title: '凌晨三点的匿名补丁',
      body: '只有一行说明：“你们的 attention 写慢了。”',
      choices: [
        {
          text: '审计后合并',
          detail: '现金 -4M · 研究洞见 +4 · 安全 +8',
          effects: { cash: -4, insight: 4, safety: 8 },
        },
        {
          text: '跑通就直接用',
          detail: '研发推进 +25 · 安全 -12',
          effects: { work: 25, safety: -12 },
        },
      ],
    },
    {
      id: 'hacker-leak',
      category: '监管',
      title: '权重出现在陌生网盘',
      body: '那个文件叫 final_final_really_final.zip。你确信没人发过它。',
      choices: [
        {
          text: '调查泄露并补安全评估',
          detail: '现金 -8M · 信任 +8 · 安全 +8',
          effects: { cash: -8, trust: 8, safety: 8 },
        },
        {
          text: '承认这是一次意外预览',
          detail: '热度 +18 · 信任 -8',
          effects: { hype: 18, trust: -8 },
        },
      ],
    },
  ],
};
export const campaignEvents = (s: GameState) => [
  ...EVENTS,
  ...ORIGIN_EVENTS[s.origin],
];
export const currentEvent = (s: GameState) =>
  campaignEvents(s).find((e) => e.id === s.eventId);
export function effectiveChoice(
  s: GameState,
  event: IndustryEvent,
  index: number,
) {
  const c = structuredClone(event.choices[index]);
  c.detail = c.detail.replace(/研究洞见/g, '模型潜力');
  if (
    s.origin !== 'hacker' ||
    s.originState.formalized ||
    !['监管', '安全', '伦理', '法律'].includes(event.category)
  )
    return c;
  for (const key of ['cash', 'trust'] as const)
    if ((c.effects[key] ?? 0) < 0)
      c.effects[key] = Math.round(c.effects[key]! * 1.75);
  const labels: Record<string, string> = {
    cash: '现金',
    compute: '算力',
    talent: '人才',
    hype: '热度',
    trust: '信任',
    work: '研发推进',
    safety: '安全',
    patience: '耐心',
    equity: '股权',
    product: '产品',
    insight: '模型潜力',
  };
  c.detail = Object.entries(c.effects)
    .map(
      ([k, v]) =>
        `${labels[k]} ${v >= 0 ? '+' : ''}${v}${k === 'cash' ? 'M' : k === 'equity' ? '%' : ''}`,
    )
    .join(' · ');
  return c;
}
