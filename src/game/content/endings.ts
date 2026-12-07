import type { EndingId, GameState } from '../state';

export const ENDINGS: Record<
  EndingId,
  { title: string; tag: string; quote: string; description: string }
> = {
  agi: {
    title: '这次，真的 AGI',
    tag: 'THE SINGULARITY',
    quote: '模型说它想休假。团队认为，这是通用智能的有力证据。',
    description:
      '你突破了推理、Agent、自主学习与泛化，并通过独立安全评估。人类终于可以把周报交出去了。',
  },
  ppt: {
    title: 'PPT AGI',
    tag: 'SIX MONTHS AWAY',
    quote: '本公司距离 AGI 还有六个月。——你又一次这么说。',
    description:
      '发布会成功了，独立评测没成功。你的幻灯片实现了通用智能，模型暂时没有。',
  },
  monopoly: {
    title: '全球椅子收购计划',
    tag: 'MARKET MONOPOLY',
    quote: '你不再需要击败对手。你可以买下他们的椅子。',
    description: '你拿下超过半数市场份额。董事会正在讨论是不是应该再涨一点价。',
  },
  opensource: {
    title: '全世界都在 Fork 你',
    tag: 'OPEN SOURCE WORLD',
    quote: '模型不属于你。整个行业属于你。',
    description:
      '至少三代开源模型，加上开发者市场的绝对优势，让社区成为你的护城河。',
  },
  profit: {
    title: '不 AGI，也能 IPO',
    tag: 'CASH IS INTELLIGENCE',
    quote: '有人实现通用智能，有人实现通用收款。',
    description:
      '累计经营利润超过 250M。你证明了最聪明的公司不一定要做最聪明的模型。',
  },
  fired: {
    title: '请离开这把椅子',
    tag: 'BOARD HAS SPOKEN',
    quote: '董事会感谢你的愿景，并收回了你的门禁卡。',
    description: '董事会的耐心或社会信任耗尽。下一位 CEO 承诺 AGI 只差六个月。',
  },
  bankrupt: {
    title: '算力归零，梦想在线',
    tag: 'RUNWAY ENDED',
    quote: '我们没有失败。只是资金先实现了归零。',
    description:
      '现金耗尽，GPU 被拉走了。公司唯一还能正常工作的产品，是发布会倒计时。',
  },
  survivor: {
    title: '活着，就已经赢了',
    tag: 'STILL IN THE CHAIR',
    quote: '十年过去了，你还坐在这把椅子上。2032 年，AGI 仍然只差六个月。',
    description:
      '你在价格战、融资与研究的不确定性中活了下来。下一次，也许可以炸得更响。',
  },
};

export function endingFor(s: GameState) {
  if (!s.ending) return null;
  if (
    s.origin === 'opensource' &&
    s.openReleases >= 3 &&
    s.market.developers.player >= 40 &&
    ['opensource', 'monopoly'].includes(s.ending)
  )
    return {
      title: '许可证统治世界',
      tag: 'LICENSE TO CHANGE THE WORLD',
      quote:
        '没人知道你的公司到底靠什么赚钱。但全世界的 AI 都有一部分代码来自你。',
      description:
        '你的开放权重和社区生态成为行业基础设施。每一次 git clone，都是一张新的选票。',
    };
  return ENDINGS[s.ending];
}
