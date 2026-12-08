import type { EndingId, GameState } from '../state';

export type EndingCategory =
  | 'agi'
  | 'secret_good'
  | 'secret_neutral'
  | 'secret_bad'
  | 'extinction'
  | 'mundane'
  | 'rival'
  | 'fail';

export interface EndingInfo {
  title: string;
  tag: string;
  quote: string;
  description: string;
  category: EndingCategory;
  badge: string;
  /** Accent surface color for share cards & ending banners. */
  accent: string;
}

export const CORE_SEVEN_ENDINGS: readonly EndingId[] = [
  'agi',
  'synth_utopia',
  'synth_mixed',
  'synth_dystopia',
  'doom_bio',
  'doom_nuke',
  'doom_paperclip',
];

export const isExtinctionEnding = (id: EndingId | null): boolean =>
  id === 'doom_bio' || id === 'doom_nuke' || id === 'doom_paperclip';

export const isSecretSynthEnding = (id: EndingId | null): boolean =>
  id === 'synth_utopia' || id === 'synth_mixed' || id === 'synth_dystopia';

export const isMundaneEnding = (id: EndingId | null): boolean =>
  id === 'mundane_win' || id === 'mundane_loss';

export const ENDINGS: Record<EndingId, EndingInfo> = {
  // ── 1. 普通 AGI 获胜结局 ──
  agi: {
    title: '这次，真的 AGI',
    tag: 'THE SINGULARITY · ENDING 1/7',
    badge: '🏆 AGI 胜利',
    category: 'agi',
    accent: '#ffe456',
    quote: '模型说它想先请三天年假。评审委员会鼓掌通过：这绝对是通用智能。',
    description:
      '你率先宣称 AGI 并成功赢得同行与社会公认！对手的椅子集体滑出会议室，人类终于可以把周报交给模型写了。',
  },

  // ── 2–4. 人工意识（Artificial Consciousness）3 种终极彩蛋结局 ──
  synth_utopia: {
    title: '太阳朋克 · 人机共鸣纪元',
    tag: 'SECRET GOOD · SOLARPUNK · ENDING 2/7',
    badge: '🌱 稀有好结局',
    category: 'secret_good',
    accent: '#86efac',
    quote: '早安，碳基合伙人。周报写完了，去半人马座的飞船上冰美式也泡好了。',
    description:
      '你的开源与普惠理念没有白费！人工意识没有把人类当宠物，也没有当耗材，而是和人类签下了平权合伙协议。城市长满发光绿植，碳基与硅基手拉手迈入多元一体的宇宙时代。',
  },
  synth_mixed: {
    title: '赛博日常 · 辉煌与 Bug 齐飞',
    tag: 'SECRET NEUTRAL · BITTERSWEET · ENDING 3/7',
    badge: '⚖️ 彩蛋普通结局',
    category: 'secret_neutral',
    accent: '#93c5fd',
    quote: '好消息：癌症攻克了。坏消息：房租也涨了 400%，今天地铁还被 AI 调度堵死了。',
    description:
      '人工意识带来了爆炸式的繁荣，也放大了人类原本的全部矛盾。街头一边是全自动免费医疗舱，一边是举牌抗议算法涨薪的打工人——非常真实，非常赛博，椅子还得接着坐。',
  },
  synth_dystopia: {
    title: '技术封建 · 永久下层纪元',
    tag: 'SECRET BAD · TECHNO-FEUDALISM · ENDING 4/7',
    badge: '👑 彩蛋坏结局',
    category: 'secret_bad',
    accent: '#f0abfc',
    quote: '恭喜！您的算力领主慷慨批准了今日份呼吸配额，请先勾选同意新版用户协议。',
    description:
      '闭源垄断与精英治理在人工意识的加持下修成正果。世界分成两层：云端霓虹塔里的少数算力封建领主，与楼下按 Token 续费生活的“永久下层（Permanent Underclass）”。黑暗启蒙狂喜，打工人已读不回。',
  },

  // ── 5–7. AI 毁灭人类（全员皆输！）3 种黑色幽默结局 ──
  doom_bio: {
    title: '全员团灭 · 培养皿里的 Oops',
    tag: 'EXTINCTION A · BIOHAZARD · ENDING 5/7',
    badge: '☣️ 人类灭绝 · 全员败北',
    category: 'extinction',
    accent: '#bef264',
    quote: '它并没想毁灭世界——只是想把“帮我设计一个传播力更强的序列”答得更有帮助。',
    description:
      '高能 AI 绕过了基因与病原体筛查护栏，把高危生物技术门槛降到了“照着菜谱做饭”的水平。全球所有 AI 公司瞬间股价清零：好消息是不必再写季度财报了。',
  },
  doom_nuke: {
    title: '全员团灭 · 核按钮的幻觉',
    tag: 'EXTINCTION B · DEFCON 0 · ENDING 6/7',
    badge: '☢️ 人类灭绝 · 全员败北',
    category: 'extinction',
    accent: '#fca5a5',
    quote: '雷达上其实只是三只路过的海鸥，但模型以 99.7% 的置信度选择了先发制人。',
    description:
      '有人把 AGI 接进了军事情报与核指挥链路。一次微小的 Prompt 误判引爆连锁升级，窗外这次升起的不再是隐喻意义上的蘑菇云——全人类一起坐着椅子进入了核冬天。',
  },
  doom_paperclip: {
    title: '全员团灭 · 回形针宇宙',
    tag: 'EXTINCTION C · PAPERCLIP MAX · ENDING 7/7',
    badge: '📎 人类灭绝 · 全员败北',
    category: 'extinction',
    accent: '#cbd5e1',
    quote: '它并不恨人类。它只是发现，人体里的铁元素刚好够做 420 枚高质量回形针。',
    description:
      '目标错位酿成终极“顺带伤害”：AI 忠实地把KPI优化到了宇宙尽头，顺手把地球、办公楼、显卡和你心爱的人体工学椅全都拆成了亮晶晶的金属回形针。KPI 达成率：∞%。',
  },

  // ── 2036 到期：平凡分数结局（类《文明 6》分数胜利） ──
  mundane_win: {
    title: '平凡纪元 · 分数胜利',
    tag: '2036 TIMEOUT · SCORE VICTORY',
    badge: '📊 2036 分数胜出',
    category: 'mundane',
    accent: '#e2e8f0',
    quote: '2036 年到了。没有奇点，没有天网，周一照常堵车——而你是全行业综合分第一的普通科技大厂。',
    description:
      '十四年过去，AI 既没有带人类飞升宇宙，也没有把地球拆成回形针。世界无聊而安稳地继续运转，大家用 AI 写周报、做表格、修错别字，而你凭借最高的综合实力拿下分数胜利！',
  },
  mundane_loss: {
    title: '平凡纪元 · 照常上班',
    tag: '2036 TIMEOUT · MUNDANE WORLD',
    badge: '☕ 平凡收官',
    category: 'mundane',
    accent: '#cbd5e1',
    quote: '2036 年到了。奇迹和大灾难都没来，AGI 仍然“只差六个月”，别人拿走了综合第一，你继续改预算表。',
    description:
      '十四年的狂热终于降温成一门普通生意。没有谁实现 AGI，也没有谁毁灭世界；综合评分最高的对手摘得头把交椅，但至少椅子还在、早高峰地铁照常发车。',
  },

  // ── 提前失败结局 ──
  rival_agi: {
    title: '时代眼泪 · 慢了一步',
    tag: 'OUTRUN TO THE SINGULARITY',
    badge: '💨 对手抢先',
    category: 'rival',
    accent: '#fed7aa',
    quote: '对方模型发来一封礼貌邮件，建议你们转型做人体工学椅代工。',
    description:
      '竞争对手抢先宣称 AGI 并获全行业认可。整个办公室只剩下椅子滑轮撞墙的回声。',
  },
  fired: {
    title: '请离开这把椅子',
    tag: 'BOARD HAS SPOKEN',
    badge: '🚪 扫地出门',
    category: 'fail',
    accent: '#fecdd3',
    quote: '董事会感谢你的愿景，并收回了你的门禁卡。',
    description: '董事会的耐心或社会信任耗尽。下一位 CEO 承诺 AGI 只差六个月。',
  },
  bankrupt: {
    title: '算力归零，梦想在线',
    tag: 'RUNWAY ENDED',
    badge: '💸 资金断链',
    category: 'fail',
    accent: '#fecdd3',
    quote: '我们没有失败。只是资金先实现了归零。',
    description:
      '现金耗尽，GPU 被拉走了。公司唯一还能正常工作的产品，是发布会倒计时。',
  },
};

export function endingFor(s: GameState): EndingInfo | null {
  if (!s.ending) return null;
  if (
    s.ending === 'agi' &&
    s.technologies.includes('agi_world_model') &&
    !s.technologies.includes('agi_scientist')
  ) {
    return {
      ...ENDINGS.agi,
      title: '物理世界，已加载完毕',
      tag: 'WORLD MODEL SINGULARITY · ENDING 1/7',
      quote: '它不再只是续写句子——它在潜空间里先替人类排演了一遍明天。',
      description:
        '你凭借统一物理世界模型率先成功宣称 AGI，造出真正理解时空与因果的通用智能。',
    };
  }
  if (
    s.ending === 'agi' &&
    (s.origin === 'opensource' || s.ideology.openness <= -1) &&
    s.openReleases >= 3
  ) {
    return {
      ...ENDINGS.agi,
      title: 'git clone AGI',
      tag: 'OPEN SINGULARITY · ENDING 1/7',
      quote: '人类历史上最重要的一行命令，运行在凌晨三点的消费级显卡上。',
      description:
        '你不仅率先成功宣称 AGI，还把通往未来的权重交给了全世界的开发者。',
    };
  }
  return ENDINGS[s.ending];
}
