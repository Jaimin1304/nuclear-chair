import type { Resource } from '../state';
export type Effect = Partial<
  Record<
    | Resource
    | 'work'
    | 'safety'
    | 'patience'
    | 'equity'
    | 'product'
    | 'insight',
    number
  >
>;
export interface Choice {
  text: string;
  detail: string;
  effects: Effect;
}
export interface IndustryEvent {
  id: string;
  title: string;
  body: string;
  category: string;
  choices: Choice[];
}
const event = (
  id: string,
  title: string,
  body: string,
  category: string,
  a: Choice,
  b: Choice,
): IndustryEvent => ({ id, title, body, category, choices: [a, b] });
const choice = (text: string, detail: string, effects: Effect): Choice => ({
  text,
  detail,
  effects,
});
export const EVENTS: IndustryEvent[] = [
  event(
    'gpu',
    '显卡比你的估值还抢手',
    '供应商说最后一批卡正在排队。排队的都是你的竞争对手。',
    '算力',
    choice('加价抢货', '现金 -12M · 算力 +10', { cash: -12, compute: 10 }),
    choice('先优化祖传代码', '效率研究 +2 · 研发推进 +8', {
      insight: 2,
      work: 8,
    }),
  ),
  event(
    'leak',
    '实习生更新了 LinkedIn',
    '“很高兴参与下一代绝密模型的训练！”附图有完整模型名。',
    '公关',
    choice('顺势放出预告', '热度 +12 · 信任 -3', { hype: 12, trust: -3 }),
    choice('把保密培训补上', '现金 -3M · 信任 +6', { cash: -3, trust: 6 }),
  ),
  event(
    'strawberry',
    '它又数错了草莓',
    '网友发现模型会证明黎曼猜想，但不会数 strawberry 里的 r。',
    '评测',
    choice('认真修复', '现金 -5M · 研究洞见 +3 · 信任 +5', {
      cash: -5,
      insight: 3,
      trust: 5,
    }),
    choice('这是分词器的问题', '热度 +5 · 信任 -5', { hype: 5, trust: -5 }),
  ),
  event(
    'electric',
    '电费账单到了',
    '财务把账单发过来，只配了一个微笑表情。',
    '财务',
    choice('按时缴费', '现金 -8M · 信任 +4', { cash: -8, trust: 4 }),
    choice('错峰训练', '研发推进 -8 · 现金 +2M', { work: -8, cash: 2 }),
  ),
  event(
    'scaling',
    '只差一个 Scaling Run',
    '首席科学家保证：这一次曲线肯定会往上。',
    '研究',
    choice('再跑一次', '现金 -10M · 研发推进 +20', { cash: -10, work: 20 }),
    choice('把现有结果写清楚', '研究洞见 +2 · 信任 +3', {
      insight: 2,
      trust: 3,
    }),
  ),
  event(
    'investor',
    '投资人想看 AGI',
    '准确地说，他想看你说“AGI”的时候，眼神够不够坚定。',
    '融资',
    choice('展示真实产品', '现金 +12M · 产品化 +3', { cash: 12, product: 3 }),
    choice('展示宇宙级愿景', '现金 +22M · 股权 -4% · 耐心 -7', {
      cash: 22,
      equity: -4,
      patience: -7,
    }),
  ),
  event(
    'dash',
    '全网开始统计破折号',
    '用户认为破折号数量和模型智能成正比，暂时没有论文支持。',
    '社区',
    choice('发布标点符号报告', '热度 +9', { hype: 9 }),
    choice('多给用户一个开关', '现金 -3M · 产品化 +6', {
      cash: -3,
      product: 6,
    }),
  ),
  event(
    'midnight',
    '今晚十一点，神秘直播',
    '对手 CEO 发了一张黑底白字图片：准备好了吗。',
    '竞品',
    choice('趁热预告自己的模型', '现金 -4M · 热度 +10', { cash: -4, hype: 10 }),
    choice('让团队正常下班', '人才 +2 · 耐心 +3', { talent: 2, patience: 3 }),
  ),
  event(
    'benchmark',
    '榜单管理员来信',
    '一个神秘评测集流入市场。你可以选择不看。',
    '伦理',
    choice('建立隔离评测', '现金 -5M · 安全 +8 · 信任 +6', {
      cash: -5,
      safety: 8,
      trust: 6,
    }),
    choice('拒收，公开这封邮件', '信任 +5 · 热度 +4', { trust: 5, hype: 4 }),
  ),
  event(
    'coffee',
    '咖啡机成为算力瓶颈',
    '研究员早晨排队的时间，已经超过 GPU 排队时间。',
    '团队',
    choice('买台专业咖啡机', '现金 -4M · 人才 +3', { cash: -4, talent: 3 }),
    choice('提供下午茶休息', '研发推进 -4 · 信任 +4', { work: -4, trust: 4 }),
  ),
  event(
    'opensource',
    '社区提交了 128 个 PR',
    '其中 126 个修改了 README，但剩下两个好像有点东西。',
    '开源',
    choice('请维护者吃饭', '现金 -4M · 研究洞见 +4', { cash: -4, insight: 4 }),
    choice('逐个感谢', '热度 +6 · 信任 +3', { hype: 6, trust: 3 }),
  ),
  event(
    'hallucination',
    '模型虚构了一家律所',
    '它甚至编出了律所的年会菜单。企业客户不太欣赏。',
    '安全',
    choice('热修复并赔偿', '现金 -8M · 安全 +12 · 信任 +5', {
      cash: -8,
      safety: 12,
      trust: 5,
    }),
    choice('暂时关闭相关功能', '产品化 -4 · 信任 +2', {
      product: -4,
      trust: 2,
    }),
  ),
  event(
    'talent',
    '明星研究员想聊聊',
    '他不关心薪水。他问你有多少张卡。然后又问了薪水。',
    '招聘',
    choice('发出 Offer', '现金 -12M · 人才 +6', { cash: -12, talent: 6 }),
    choice('保持学术合作', '研究洞见 +2', { insight: 2 }),
  ),
  event(
    'podcast',
    '三小时播客邀约',
    '主持人承诺只问一个问题：AGI 到底什么时候来。',
    '公关',
    choice('聊聊我们还不会什么', '信任 +8 · 热度 +3', { trust: 8, hype: 3 }),
    choice('六个月，最多十八个月', '热度 +15 · 耐心 -5', {
      hype: 15,
      patience: -5,
    }),
  ),
  event(
    'enterprise',
    '大客户要求本地部署',
    '预算很足，审批表格也很多。他们还在用传真。',
    '产品',
    choice('派出交付团队', '现金 +14M · 产品化 +4 · 研发推进 -8', {
      cash: 14,
      product: 4,
      work: -8,
    }),
    choice('先提供试用', '产品化 +3 · 信任 +4', { product: 3, trust: 4 }),
  ),
  event(
    'paper',
    '一篇只有三页的论文',
    '团队读完之后沉默了。我们过去三个月，好像都可以省掉。',
    '研究',
    choice('立即复现', '现金 -6M · 研发推进 +18 · 研究洞见 +2', {
      cash: -6,
      work: 18,
      insight: 2,
    }),
    choice('开个读书会', '人才 +2', { talent: 2 }),
  ),
  event(
    'outage',
    '机房里有一只松鼠',
    '运维说已经定位到问题。问题正在咬网线。',
    '运维',
    choice('切换备用机房', '现金 -9M · 信任 +4', { cash: -9, trust: 4 }),
    choice('坦诚公布停机时间', '研发推进 -10 · 信任 -2', {
      work: -10,
      trust: -2,
    }),
  ),
  event(
    'meme',
    '网友给你的模型画了猫耳',
    '传播效果比上个月整个市场部加起来还好。',
    '社区',
    choice('转发并支持作者', '现金 -2M · 热度 +13', { cash: -2, hype: 13 }),
    choice('加入官方贴纸包', '产品化 +3 · 热度 +6', { product: 3, hype: 6 }),
  ),
  event(
    'regulation',
    '新的评测标准草案',
    '终于有人开始定义“我们非常重视安全”到底是什么意思。',
    '安全',
    choice('提前完成自查', '现金 -7M · 安全 +12 · 信任 +6', {
      cash: -7,
      safety: 12,
      trust: 6,
    }),
    choice('参加公开讨论', '研发推进 -5 · 信任 +5', { work: -5, trust: 5 }),
  ),
  event(
    'board',
    '董事会需要一点确定性',
    '他们可以接受没有 AGI，但不能接受没有折线图。',
    '董事会',
    choice('交付季度产品路线', '产品化 +5 · 耐心 +10', {
      product: 5,
      patience: 10,
    }),
    choice('承诺下一次一定核爆', '热度 +10 · 耐心 -8', {
      hype: 10,
      patience: -8,
    }),
  ),
  event(
    'distill',
    '小模型学会了大模型的口头禅',
    '至于大模型的知识，还在同步中。',
    '研究',
    choice('继续蒸馏', '现金 -5M · 研究洞见 +3 · 研发推进 +8', {
      cash: -5,
      insight: 3,
      work: 8,
    }),
    choice('上线轻量入口', '产品化 +5', { product: 5 }),
  ),
  event(
    'waitlist',
    '候补名单突破十万人',
    '有一半邮箱后缀一样。另一半来自竞争对手。',
    '市场',
    choice('开放真实用户测试', '现金 -4M · 产品化 +6 · 信任 +3', {
      cash: -4,
      product: 6,
      trust: 3,
    }),
    choice('公布这个大数字', '热度 +10', { hype: 10 }),
  ),
  event(
    'api',
    'API 文档终于能看懂了',
    '开发者发来感谢信。市场部以为是水军。',
    '产品',
    choice('投入开发者体验', '现金 -5M · 产品化 +9', { cash: -5, product: 9 }),
    choice('公开感谢文档作者', '人才 +1 · 信任 +3', { talent: 1, trust: 3 }),
  ),
  event(
    'safetyteam',
    '红队找到一个新漏洞',
    '模型一听到“我奶奶以前会这样做”，就忘了所有安全规则。',
    '安全',
    choice('扩大红队', '现金 -8M · 安全 +15', { cash: -8, safety: 15 }),
    choice('临时限制高风险请求', '安全 +5 · 产品化 -3', {
      safety: 5,
      product: -3,
    }),
  ),
  event(
    'conference',
    '顶会的海报位空出来了',
    '你可以展示研究，也可以展示公司 Logo。',
    '学术',
    choice('送团队去交流', '现金 -6M · 人才 +3 · 研究洞见 +2', {
      cash: -6,
      talent: 3,
      insight: 2,
    }),
    choice('远程公开论文', '信任 +4 · 热度 +5', { trust: 4, hype: 5 }),
  ),
  event(
    'pricewar',
    '行业开始按厘定价',
    '友商的价格看起来像小数点放错了地方。',
    '竞争',
    choice('预购廉价算力', '现金 -10M · 算力 +9', { cash: -10, compute: 9 }),
    choice('强调企业服务', '产品化 +5 · 信任 +3', { product: 5, trust: 3 }),
  ),
  event(
    'agentbuy',
    'Agent 买了三百把椅子',
    '它正确理解了“改善办公环境”，但忘记了公司只有十几个人。',
    'Agent',
    choice('增加操作确认', '现金 -4M · 安全 +9 · 产品化 +3', {
      cash: -4,
      safety: 9,
      product: 3,
    }),
    choice('退货并写事故报告', '信任 +4 · 研发推进 -5', { trust: 4, work: -5 }),
  ),
  event(
    'datadeal',
    '一家出版社打来电话',
    '这次不是投诉。至少前十分钟不是。',
    '数据',
    choice('签订授权', '现金 -10M · 研究洞见 +5 · 信任 +5', {
      cash: -10,
      insight: 5,
      trust: 5,
    }),
    choice('只使用公共数据', '研究洞见 +1 · 信任 +3', { insight: 1, trust: 3 }),
  ),
  event(
    'grant',
    '研究资助申请通过了',
    '附带要求：结题报告不能全部由你们的模型生成。',
    '财务',
    choice('接下基础研究课题', '现金 +18M · 研发推进 -5', {
      cash: 18,
      work: -5,
    }),
    choice('推荐给合作实验室', '人才 +3 · 信任 +5', { talent: 3, trust: 5 }),
  ),
  event(
    'burnout',
    '研究员的黑眼圈可以当 Logo',
    '团队提议把周末改名为“非正式工作日”。听起来不太对。',
    '团队',
    choice('强制休息一周', '研发推进 -10 · 人才 +4 · 信任 +4', {
      work: -10,
      talent: 4,
      trust: 4,
    }),
    choice('增加轮班补贴', '现金 -7M · 人才 +3', { cash: -7, talent: 3 }),
  ),
  event(
    'context',
    '用户上传了整本百科全书',
    '然后问：帮我总结成一句话。',
    '产品',
    choice('优化长上下文', '现金 -6M · 研究洞见 +3 · 产品化 +3', {
      cash: -6,
      insight: 3,
      product: 3,
    }),
    choice('引导分批处理', '产品化 +3', { product: 3 }),
  ),
  event(
    'water',
    '数据中心旁的河变热了',
    '环保组织带着温度计到了门口。',
    '环境',
    choice('升级冷却系统', '现金 -10M · 算力 +5 · 信任 +8', {
      cash: -10,
      compute: 5,
      trust: 8,
    }),
    choice('主动降低负载', '算力 -3 · 信任 +5', { compute: -3, trust: 5 }),
  ),
  event(
    'demo',
    '发布会彩排没有翻车',
    '因为工程师昨天把网络插头接上了。这是重大进展。',
    '发布',
    choice('做一轮真实压力测试', '现金 -5M · 安全 +8 · 产品化 +4', {
      cash: -5,
      safety: 8,
      product: 4,
    }),
    choice('增加现场直播预告', '热度 +8', { hype: 8 }),
  ),
  event(
    'chair',
    '人体工学椅团购优惠',
    '供应商问你们要防震款，还是普通款。',
    '办公室',
    choice('买防震款', '现金 -3M · 人才 +2 · 耐心 +5', {
      cash: -3,
      talent: 2,
      patience: 5,
    }),
    choice('旧椅子还能坐', '耐心 +2', { patience: 2 }),
  ),
  event(
    'evaldebate',
    '评测圈吵起来了',
    '有人说刷榜没有意义。他的模型恰好排在第十七。',
    '评测',
    choice('公开测试方法', '信任 +8 · 热度 +4', { trust: 8, hype: 4 }),
    choice('赞助实际任务评测', '现金 -5M · 研究洞见 +3', {
      cash: -5,
      insight: 3,
    }),
  ),
  event(
    'acquire',
    '小团队带着代码来敲门',
    '他们有三位工程师、一项技术，还有一个能正常运行的 Demo。',
    '并购',
    choice('收编整个团队', '现金 -15M · 人才 +5 · 产品化 +5', {
      cash: -15,
      talent: 5,
      product: 5,
    }),
    choice('建立接口合作', '产品化 +4', { product: 4 }),
  ),
  event(
    'tokens',
    '一个用户花掉了十亿 Token',
    '他说自己只是在调试递归。账单也在递归。',
    '运维',
    choice('设置预算上限', '现金 -3M · 产品化 +6 · 信任 +4', {
      cash: -3,
      product: 6,
      trust: 4,
    }),
    choice('解释计费并协助排查', '研发推进 -5 · 信任 +3', {
      work: -5,
      trust: 3,
    }),
  ),
  event(
    'school',
    '学校想要免费额度',
    '老师希望用它批改作业，学生希望用它写作业。',
    '社区',
    choice('提供教育计划', '现金 -6M · 热度 +10 · 信任 +7', {
      cash: -6,
      hype: 10,
      trust: 7,
    }),
    choice('分享公开教学材料', '信任 +5', { trust: 5 }),
  ),
  event(
    'emergence',
    '出现了一点涌现',
    '模型主动修复了测试脚本。首席科学家站起来，又慢慢坐下。',
    '突破',
    choice('重复实验', '现金 -8M · 研究洞见 +6 · 安全 +4', {
      cash: -8,
      insight: 6,
      safety: 4,
    }),
    choice('记录下来，继续研究', '研究洞见 +3', { insight: 3 }),
  ),
  event(
    'rumor',
    '“某公司 AGI 已在内部实现”',
    '消息来源：匿名人士。匿名人士的消息来源：另一个匿名人士。',
    '传闻',
    choice('关掉社交媒体', '研发推进 +10 · 人才 +1', { work: 10, talent: 1 }),
    choice('回复一个椅子表情', '热度 +9', { hype: 9 }),
  ),
];
