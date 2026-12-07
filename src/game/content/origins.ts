import type { OriginId, OriginSkill, Resource } from "../state"
export interface Origin {
  id: OriginId
  name: string
  difficulty: number
  quote: string
  recommended: string
  ratings: Record<Resource, number>
  resources: Record<Resource, number>
  product: number
  patience: number
  trait: string
  description: string
  weakness: string
  risk: string
  skill: { id?: OriginSkill; name: string; description: string }
  achievement: string
  achievementHint: string
}
export const ORIGINS: Origin[] = [
  {
    id: "corporate",
    name: "互联网巨头",
    difficulty: 1,
    quote: "董事会批准我们进入 AI。预算是多少？他们说先花着。",
    recommended: "适合第一次上手：充足资源和一次额外生命。",
    ratings: { cash: 5, compute: 5, talent: 4, hype: 3, trust: 4 },
    resources: { cash: 420, compute: 50, talent: 20, hype: 36, trust: 75 },
    product: 38,
    patience: 90,
    trait: "集团输血",
    description: "现金跌到 $30M 或以下时，母公司自动注资 $200M，每局一次。",
    weakness: "大公司病",
    risk: "改方向花 $12M 并损失 35% 进度；取消项目花 $8M；从闭源转开源额外花 $18M，耐心 -5。",
    skill: {
      id: "priority",
      name: "算力优先级",
      description:
        "每 6 个月一次，不耗行动：本月训练费 -50%，立即推进一整月研发。",
    },
    achievement: "我们真的把整个互联网接进来了",
    achievementHint: "综合市场份额超过 70%。",
  },
  {
    id: "university",
    name: "大学实验室",
    difficulty: 2,
    quote: "论文已经发了。至于用户怎么用……这是下一篇论文研究的问题。",
    recommended: "适合研发玩家：人才与信任高，先解决商业化。",
    ratings: { cash: 2, compute: 3, talent: 5, hype: 2, trust: 5 },
    resources: { cash: 105, compute: 30, talent: 28, hype: 24, trust: 85 },
    product: 10,
    patience: 80,
    trait: "学术飞轮",
    description:
      "首次解锁一个研究领域获得 1 点洞见，可重抽研发波动、让下一代立项费 -25%，或用 2 点洞见解锁全能力 +3 的研究范式。",
    weakness: "产品化鸿沟",
    risk: "收入 -25%，消费者吸引力 -20%；花 $18M 和 1 行动雇产品经理后永久消除。",
    skill: {
      id: "paper",
      name: "论文爆了",
      description:
        "每 6 个月公开一次新成果，消耗 1 行动：人才 +5、信任 +8、热度 +12、现金 +$18M；对手研究实力 +0.5。",
    },
    achievement: "论文里真的有 AGI",
    achievementHint: "比六家对手更早完成全部 24 项科技。",
  },
  {
    id: "garage",
    name: "车库创业者",
    difficulty: 3,
    quote: "公司拥有三个人、两张 GPU，以及一个改变世界的 Notion 页面。",
    recommended: "推荐首次完整游戏。",
    ratings: { cash: 3, compute: 2, talent: 3, hype: 4, trust: 3 },
    resources: { cash: 180, compute: 20, talent: 12, hype: 48, trust: 60 },
    product: 25,
    patience: 75,
    trait: "Founder Mode",
    description:
      "现金跑道不足 6 个月时，研发速度与营销效果 +20%；每月员工流失概率从 5% 升至 6%。",
    weakness: "没有后台",
    risk: "没有自动救助。ALL IN 投入不会退还，低质量发布也不会返还资金。",
    skill: {
      id: "allIn",
      name: "ALL IN",
      description:
        "每代一次，消耗 1 行动和当前现金的 30%：推进 40% 总研发进度，所有潜力 +3。",
    },
    achievement: "从三张 GPU 到三万张 GPU",
    achievementHint: "达成真正的 AGI 结局。",
  },
  {
    id: "opensource",
    name: "开源组织",
    difficulty: 4,
    quote: "没有人知道商业模式是什么。但 GitHub Star 已经 180k 了。",
    recommended: "适合熟悉经济的玩家：让社区成为研发团队。",
    ratings: { cash: 2, compute: 2, talent: 4, hype: 4, trust: 4 },
    resources: { cash: 95, compute: 20, talent: 20, hype: 52, trust: 75 },
    product: 20,
    patience: 80,
    trait: "社区飞轮",
    description:
      "每次开放权重积累永久贡献者，提高研发速度、服务容量、维护效率与生态吸引力，并获得社区赞助。",
    weakness: "到底怎么赚钱？",
    risk: "商业收入额外 -35%；开源会提高对手未来的技术追赶。企业市场仍取决于安全与信任。",
    skill: {
      name: "OPEN THE WEIGHTS",
      description:
        "发布开放权重时自动触发：开发者吸引力 ×2、热度 +16、核爆指数 +10，并增加贡献者。份额仍按全市场竞争归一化。",
    },
    achievement: "git clone AGI",
    achievementHint: "发布综合能力超过全部对手的开源模型。",
  },
  {
    id: "hacker",
    name: "民间黑客社团",
    difficulty: 5,
    quote:
      "没有办公室，没有 PR 部门，也没有人知道你们有多少人。其实你也不太确定。",
    recommended: "高手向：半年不说话，再用 something.zip 震动行业。",
    ratings: { cash: 1, compute: 1, talent: 4, hype: 3, trust: 1 },
    resources: { cash: 65, compute: 10, talent: 20, hype: 36, trust: 22 },
    product: 12,
    patience: 70,
    trait: "影子研发",
    description:
      "大规模训练不会触发对手预警加速；沉默至少 6 个月再发布，核爆指数 ×1.3，上限仍为 100。",
    weakness: "来路不明",
    risk: "融资所得 -45%，企业吸引力几乎锁死；公司化前，监管事件的现金与信任损失 ×1.5。公司化并把信任补到 55 后开放企业市场。",
    skill: {
      id: "rogue",
      name: "邪道优化",
      description:
        "每代一次，不耗行动：返还 25% 立项费，后续训练费 -55%；固定种子抽取安全、稳定性、信任或异常行为副作用。",
    },
    achievement: "something.zip",
    achievementHint: "一次发布达到 1000 万吨 TNT 当量。",
  },
]
export const originById = (id?: OriginId) =>
  ORIGINS.find((o) => o.id === id) ?? ORIGINS[2]
