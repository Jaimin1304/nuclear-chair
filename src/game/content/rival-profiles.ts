import type { Locale } from '../../i18n';
import type { GameState, Rival } from '../state';

export const RIVAL_PROFILES = [
  {
    id: 'crown',
    name: 'OpenEnd',
    nameZh: 'OpenEnd',
    personality: '榜一执念 · 闭源旗舰',
    background:
      '靠旗舰订阅与融资扩张的前沿实验室。嘴上不看榜单，集群却从不下班。',
    strength: '推理与旗舰模型，擅长争夺能力榜首。',
    weakness: '收费高，效率偏低，价格敏感的开发者容易流失。',
    counter: '错开正面跑分战，用效率、低价或开放权重争取开发者。',
    quirk: '榜首反击',
    rule: '你的新模型登顶综合能力榜时，下次旗舰发布额外获得 2 点推理；同一轮不叠加。',
    cadence: [3, 5] as const,
  },
  {
    id: 'deep',
    name: 'DeepCut',
    nameZh: '大肥鱼智能',
    personality: '价格屠夫 · 凌晨偷跑',
    background:
      '靠工程优化把推理成本压到地板的效率派。最喜欢在别人发布会后贴价格表。',
    strength: '高效率、低价与开放权重，开发者吸引力强。',
    weakness: '安全与多模态相对薄弱，企业采购更看重可靠性。',
    counter: '高价模型会招来更猛的促销；用安全、产品成熟度和企业市场分散压力。',
    quirk: '凌晨价格战',
    rule: '每次发布，开发者吸引力提高 12%，持续两个结算回合；若你采用高价，提升改为 20%。',
    cadence: [3, 4] as const,
  },
  {
    id: 'common',
    name: 'HerdWorks',
    nameZh: '驼群智能',
    personality: '主业输血 · 开放生态',
    background:
      '有成熟主业持续输血的开放权重厂商。模型可以免费，生态必须姓驼。',
    strength: '开放模型不断积累社区，开发者吸引力随发布长期增长。',
    weakness: '社区优势需要时间，前期能力与企业信任并不突出。',
    counter: '尽早建立自己的产品和社区，不要指望它靠 API 收入才能活下去。',
    quirk: '社区滚雪球',
    rule: '每次发布，开发者吸引力系数永久增加 0.03，最高 1.45 倍。',
    cadence: [4, 5] as const,
  },
  {
    id: 'titan',
    name: 'Titan Cloud',
    nameZh: '泰坦云',
    personality: '全栈帝国 · 捆绑销售',
    background:
      '从芯片到办公软件都有业务的云巨头。产品名每季换，采购合同一直在。',
    strength: '多模态、Agent 与企业信任，拥有现成分发渠道。',
    weakness: '价格与开发者生态不占优，捆绑促销也有空窗期。',
    counter: '避开当期捆绑主场，争取开发者，等待促销结束再抢客户。',
    quirk: '全家桶轮换',
    rule: '每次发布交替捆绑企业与消费者产品，对应市场吸引力提高 18%，持续三个结算回合。',
    cadence: [4, 6] as const,
  },
  {
    id: 'rocket',
    name: 'RocketY',
    nameZh: 'RocketY',
    personality: '火箭富豪 · 热搜过山车',
    background:
      '背靠火箭富豪与社交平台，算力和话题都不缺。明天的大更新，可能明天再说明。',
    strength: '高热度、消费者渠道与推理能力。',
    weakness: '安全与信任偏低，争议会进一步拖累企业市场。',
    counter: '用稳定产品和安全测试积累信任，不必追逐每一条热搜。',
    quirk: '热搜过山车',
    rule: '定期热度增加 12；其中 35% 概率发生争议、信任下降 6，否则信任增加 2。热度每回合自然下降 2。',
    cadence: [3, 5] as const,
  },
  {
    id: 'moonlake',
    name: 'Lunarian AI',
    nameZh: '居月科技',
    personality: '学院血统 · 截稿爆发',
    background:
      '从顶尖理工实验室走出的团队。平时安静得像没开工，截稿日前所有灯一起亮。',
    strength: 'Agent、编程与低价开放模型，发布时集中突破。',
    weakness: '发布间隔长，多模态与消费者声量较弱。',
    counter: '利用漫长空窗抢先发布；临近截稿时预留产品化和安全投入。',
    quirk: '截稿日爆发',
    rule: '发布间隔较长，但每次额外增加 3 点 Agent 与 2 点编程，专长上限仍为 98。',
    cadence: [5, 6] as const,
  },
] as const;

export const rivalProfile = (id: string) =>
  RIVAL_PROFILES.find((p) => p.id === id);

export function rivalDisplayName(
  r: Pick<Rival, 'id' | 'name'>,
  locale: Locale,
): string {
  return locale === 'zh' ? (rivalProfile(r.id)?.nameZh ?? r.name) : r.name;
}

export function rivalIndexByName(name: string): number {
  return RIVAL_PROFILES.findIndex((p) => p.name === name || p.nameZh === name);
}

export function rivalIdByName(name: string): string | undefined {
  return RIVAL_PROFILES.find((p) => p.name === name || p.nameZh === name)?.id;
}

export function rivalCompanyName(name: string, locale: Locale): string {
  const profile = RIVAL_PROFILES[rivalIndexByName(name)];
  return locale === 'zh' && profile ? profile.nameZh : name;
}

export function rivalNewsText(
  news: GameState['news'][number],
  locale: Locale,
): string {
  if (locale !== 'zh' || news.kind !== 'rival') return news.text;
  for (const p of RIVAL_PROFILES) {
    if (news.text.startsWith(p.name + ' ') || news.text.startsWith(p.name + '：'))
      return p.nameZh + news.text.slice(p.name.length);
  }
  return news.text;
}

export function recentRivalNews(s: GameState, r: Rival) {
  return s.news
    .filter(
      (n) =>
        n.month <= s.month &&
        n.kind === 'rival' &&
        (n.rivalId === r.id ||
          n.text.startsWith(r.name + ' ') ||
          n.text.startsWith(r.name + '：')),
    )
    .slice(0, 3);
}
