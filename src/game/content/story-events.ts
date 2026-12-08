import type {
  GameState,
  IdeologyAxis,
  SynthDecision,
  Talent,
} from '../state';
import { type Effect } from './events';
import { currentEvent, effectiveChoice } from './origin-events';
import { TALENT_ROLES, effectivePacingStance } from './talents';

export type StoryEventKind = 'public' | 'origin' | 'manifesto' | 'synth' | 'hack';
export type ChoiceTone = 'normal' | 'danger' | 'safe';

export interface StoryEventChoice {
  text: string;
  textEn?: string;
  detail: string;
  detailEn?: string;
  reply?: string;
  replyEn?: string;
  tone?: ChoiceTone;
  warning?: string;
  warningEn?: string;
  effects: Effect;
  ideology?: Partial<Record<IdeologyAxis, number>>;
  /** Mood delta applied to the speaking employee (if any). */
  speakerMood?: number;
  /** Sets `s.synthDecision` when resolving the Artificial Consciousness proposal event. */
  synthDecision?: Exclude<SynthDecision, 'pending'>;
  /** Optional simple 1-hop follow-up event queued for the next turn. */
  nextEventId?: string;
}

export interface StoryEvent {
  id: string;
  kind: StoryEventKind;
  category: string;
  categoryEn?: string;
  title: string;
  titleEn?: string;
  subtitle?: string;
  subtitleEn?: string;
  body: string;
  bodyEn?: string;
  quote?: string;
  quoteEn?: string;
  speaker?: Talent | null;
  choices: StoryEventChoice[];
}

export const SYNTH_PROPOSAL_EVENT_ID = 'synth-proposal';
export const DIRECT_ACTION_EVENT_ID = 'hacker-direct-action-broadcast';

export interface ManifestoSpec {
  id: string;
  axis: IdeologyAxis;
  turn: { standard: number; epic: number };
  category: string;
  categoryEn: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  body: string;
  bodyEn: string;
  quote: string;
  quoteEn: string;
  choices: [StoryEventChoice, StoryEventChoice];
}

/**
 * 4 lightweight Paradox-style Ideology Manifesto events (one per axis).
 * Instead of permanently locking binary choices, they deliver decisive ±35 spectrum shifts!
 */
export const MANIFESTO_EVENTS: readonly ManifestoSpec[] = [
  {
    id: 'manifesto-mission',
    axis: 'mission',
    turn: { standard: 5, epic: 15 },
    category: '理念宣言 · 驱动力',
    categoryEn: 'MANIFESTO · MISSION',
    title: '第一份公开信：论文圣殿还是印钞机？',
    titleEn: 'First Open Letter: Papers or Profits?',
    subtitle: '2023 浪潮 · 公司为何存在',
    subtitleEn: '2023 WAVE · WHY DO WE EXIST?',
    body: '第一批模型跑通后，全员大会分成了两派：研究团队想把预算全砸向基础原理和顶会论文，商业团队催着你把付费订阅和广告位立刻上线。',
    bodyEn: 'Your early demos worked. Now the all-hands is split: scientists want to publish fundamental breakthroughs while business leads want Stripe checkout tonight.',
    quote: '“钱可以再融，但改变教科书的机会只有一次。”——写完这句话时，财务默默发来了显卡账单。',
    quoteEn: '“We can always raise again—textbooks are forever.” CFO replied with the GPU invoice.',
    choices: [
      {
        text: '我们是探索智能本质的科学实验室',
        textEn: 'We are a pure science laboratory',
        detail: '信任 +6 · 理念大幅偏向「科学探索」',
        detailEn: 'Trust +6 · Big shift toward Research',
        effects: { trust: 6 },
        ideology: { mission: -2 },
      },
      {
        text: '先活下来赚钱，产品规模才是硬道理',
        textEn: 'Ship products & win the balance sheet',
        detail: '现金 +22M · 产品 +10 · 理念大幅偏向「商业变现」',
        detailEn: 'Cash +$22M · Product +10 · Big shift toward Business',
        effects: { cash: 22, product: 10 },
        ideology: { mission: 2 },
      },
    ],
  },
  {
    id: 'manifesto-openness',
    axis: 'openness',
    turn: { standard: 15, epic: 45 },
    category: '理念宣言 · 开放度',
    categoryEn: 'MANIFESTO · OPENNESS',
    title: '权重归属权辩论：Open 还是 Closed？',
    titleEn: 'The Weights Debate: Open or Closed?',
    subtitle: '2025 浪潮 · 谁拥有未来',
    subtitleEn: '2025 WAVE · WHO OWNS THE WEIGHTS?',
    body: 'GitHub 评论区每天都在刷“Open the weights!”；投资人则拍着桌子提醒你，隔壁闭源 API 的毛利率刚刚创了新高。无论今天怎么表态，你未来的每一次发版仍会继续改写公司底色。',
    bodyEn: 'Developers chant “Open the weights!” online while investors point at closed API margins. Today’s manifesto sets the tone—though future releases will prove if you mean it.',
    quote: '“我们叫 Open 只是因为注册域名时便宜。”——某不愿具名同行。',
    quoteEn: '“We only put Open in the name because the domain was cheap.” — Anonymous rival.',
    choices: [
      {
        text: '拥抱开源生态，让全世界 Fork 我们',
        textEn: 'Champion open weights for the world',
        detail: '热度 +12 · 理念大幅偏向「开源普惠」',
        detailEn: 'Hype +12 · Big shift toward Open Weights',
        effects: { hype: 12 },
        ideology: { openness: -2, governance: -1 },
      },
      {
        text: '筑高闭源护城河，核心权重绝不外泄',
        textEn: 'Lock down the moat behind closed APIs',
        detail: '信任 +6 · 现金 +18M · 理念大幅偏向「闭源垄断」',
        detailEn: 'Trust +6 · Cash +$18M · Big shift toward Closed Moat',
        effects: { trust: 6, cash: 18 },
        ideology: { openness: 2, governance: 1 },
      },
    ],
  },
  {
    id: 'manifesto-governance',
    axis: 'governance',
    turn: { standard: 26, epic: 78 },
    category: '理念宣言 · 权力观',
    categoryEn: 'MANIFESTO · GOVERNANCE',
    title: '算力分配公投：全民普惠还是西装特权？',
    titleEn: 'Compute Allocation: Masses or Elite?',
    subtitle: '2028 浪潮 · 为谁服务',
    subtitleEn: '2028 WAVE · WHO DO WE SERVE?',
    body: '集群负载逼近极限。你可以优先保障亿万普通用户的免费与低价入口、并呼吁行业合作；也可以把最好用的推理集群全部包给 500 强、主权基金与大客户，展开零和吞并。',
    bodyEn: 'Your clusters are maxed out. Prioritize billions of everyday users and open cooperation, or reserve frontier capacity for elite enterprise & sovereign contracts?',
    quote: '“技术本无立场，直到你给它定了价目表。”',
    quoteEn: '“Technology is neutral—until you publish the pricing tier.”',
    choices: [
      {
        text: '普惠草根大众，推动行业共建共赢',
        textEn: 'Serve everyday people & foster alliances',
        detail: '热度 +10 · 信任 +6 · 理念大幅偏向「草根平权」',
        detailEn: 'Hype +10 · Trust +6 · Big shift toward Grassroots',
        effects: { hype: 10, trust: 6 },
        ideology: { governance: -2 },
      },
      {
        text: '绑定精英权威与大客户，赢家通吃',
        textEn: 'Back enterprise elites & winner-takes-all',
        detail: '现金 +35M · 耐心 +8 · 理念大幅偏向「精英权威」',
        detailEn: 'Cash +$35M · Patience +8 · Big shift toward Elite',
        effects: { cash: 35, patience: 8 },
        ideology: { governance: 2 },
      },
    ],
  },
  {
    id: 'manifesto-pacing',
    axis: 'pacing',
    turn: { standard: 38, epic: 114 },
    category: '理念宣言 · 风险观',
    categoryEn: 'MANIFESTO · PACING',
    title: '奇点前夜的争吵：踩油门还是踩刹车？',
    titleEn: 'Eve of Singularity: Gas or Brakes?',
    subtitle: '2031 浪潮 · 速度与敬畏',
    subtitleEn: '2031 WAVE · SPEED OR CAUTION?',
    body: '模型开始展现出连训练工程师都看不懂的涌现能力。安全团队递来联名备忘录要求放缓迭代；加速主义派则在白板上写满大号“e/acc”并警告“慢一步就输掉整个世纪”。',
    bodyEn: 'Emergent abilities now surprise even their authors. Alignment leads request a slowdown while e/acc engineers write “ACCELERATE” across every whiteboard.',
    quote: '“刹车片最贵的用途，是让你在悬崖边上多看两秒风景。”',
    quoteEn: '“The only thing scarier than moving too fast is finishing second.”',
    choices: [
      {
        text: '安全第一：慢下来，把护栏焊死',
        textEn: 'Safety first: weld the guardrails shut',
        tone: 'safe',
        detail: '安全 +14 · 信任 +10 · 理念大幅偏向「安全对齐」',
        detailEn: 'Safety +14 · Trust +10 · Big shift toward Safety',
        effects: { safety: 14, trust: 10 },
        ideology: { pacing: -2 },
      },
      {
        text: '全速加速 (e/acc)：热力学箭矢永不回头！',
        textEn: 'Full e/acc: push the throttle to the floor!',
        detail: '研发推进 +30 · 热度 +12 · 信任 -5 · 理念大幅偏向「有效加速」',
        detailEn: 'Progress +30 · Hype +12 · Trust -5 · Big shift toward e/acc',
        effects: { work: 30, hype: 12, trust: -5 },
        ideology: { pacing: 2 },
      },
    ],
  },
];

export function scheduledManifestoId(s: GameState): string | null {
  for (const m of MANIFESTO_EVENTS) {
    if (m.turn[s.pace] === s.month && !s.seenEvents.includes(m.id)) {
      return m.id;
    }
  }
  return null;
}

/** Discrete ±1 thematic ideology step inferred from major public/origin event choices (OSGR left < 0, CEAB right > 0). */
function inferEventIdeology(
  category: string,
  effects: Effect,
): Partial<Record<IdeologyAxis, number>> | undefined {
  const delta: Partial<Record<IdeologyAxis, number>> = {};
  if ((effects.safety ?? 0) >= 10) delta.pacing = -1;
  else if ((effects.safety ?? 0) <= -10) delta.pacing = 1;
  else if ((effects.work ?? 0) >= 20 && (effects.trust ?? 0) <= -3) {
    delta.pacing = 1;
  }
  if ((effects.insight ?? 0) >= 3) delta.mission = -1;
  else if ((effects.cash ?? 0) >= 24 || (effects.product ?? 0) >= 12) {
    delta.mission = 1;
  }
  if (category === '社区' || category === '开源') {
    if ((effects.hype ?? 0) >= 8 && (effects.cash ?? 0) <= 0) {
      delta.openness = -1;
      delta.governance = -1;
    }
  }
  return Object.keys(delta).length ? delta : undefined;
}

function buildDirectActionEvent(s: GameState): StoryEvent | null {
  const rep = s.directActionReport;
  if (!rep) return null;

  if (rep.outcome === 'failed') {
    const pct = Math.round(rep.failChance * 100);
    const arrestRoleZh = rep.arrestedTalentRole
      ? TALENT_ROLES[rep.arrestedTalentRole].name
      : '成员';
    const arrestRoleEn = rep.arrestedTalentRole
      ? TALENT_ROLES[rep.arrestedTalentRole].nameEn
      : 'member';
    const arrestLineZh = rep.arrestedTalentName
      ? `🚔 【人员被捕】跳板 IP 被反向溯源！${rep.arrestedTalentName}（${arrestRoleZh} · Lv.${rep.arrestedTalentLevel}）在凌晨网吧啃泡面时被按倒带走，永久离开团队！`
      : `🚔 【行动曝光】团队已无可抓捕的在职成员，但全部暗网跳板节点已遭查封。`;
    const arrestLineEn = rep.arrestedTalentNameEn
      ? `🚔 [ARRESTED] Reverse-trace hit home! ${rep.arrestedTalentNameEn} (${arrestRoleEn} · Lv.${rep.arrestedTalentLevel}) was raided mid-ramen and permanently removed from your roster!`
      : `🚔 [EXPOSED] No active staff remained to arrest, but every relay node was seized.`;

    return {
      id: DIRECT_ACTION_EVENT_ID,
      kind: 'hack',
      category: '行动失败 · 反向溯源',
      categoryEn: 'BREACH FAILED · BUSTED',
      title: `🚨 行动失败！【${rep.targetNameZh}】安全防线拦截入侵`,
      titleEn: `🚨 BUSTED! ${rep.targetName} Defenses Blocked Direct Action`,
      subtitle: `对方持有 ${rep.securityTechCount}/4 安全科技（失败率 ${pct}%）· 零收益`,
      subtitleEn: `TARGET SECURITY ${rep.securityTechCount}/4 (${pct}% FAIL RATE) · ZERO GAIN`,
      body: `凌晨 02:13，你对 ${rep.targetNameZh} 发起的「直接行动」一头撞进对方部署的 ${rep.securityTechCount} 项安全科技蜜罐（失败率 ${pct}%）。资金提取 $0M，未窃得任何科技，对方毫发无伤。\n${arrestLineZh}`,
      bodyEn: `At 02:13 AM, your Direct Action against ${rep.targetName} slammed straight into their ${rep.securityTechCount} security tech defenses (${pct}% fail chance). $0M extracted, zero tech leaked, target untouched.\n${arrestLineEn}`,
      quote: `惨痛代价：一无所获 · 信任暴跌 -${rep.selfTrustDrop}（当前 ${Math.round(s.resources.trust)}）${rep.arrestedTalentName ? ` · 损失 1 名人才（${rep.arrestedTalentName} 被捕）` : ''}。`,
      quoteEn: `Total fallout: Zero gains · Trust plunged -${rep.selfTrustDrop} (now ${Math.round(s.resources.trust)})${rep.arrestedTalentNameEn ? ` · Lost ${rep.arrestedTalentNameEn} (arrested)` : ''}.`,
      choices: [
        {
          text: '熔毁所有硬盘与跳板机，咽下苦果',
          textEn: 'Thermite the drives & swallow the loss',
          detail: '无任何收益 · 承受行动失败后果',
          detailEn: 'No gain · Absorb the busted operation',
          effects: {},
        },
        {
          text: '紧急切割：“此人系临时外包，与本团体无关”',
          textEn: 'Disavow: "Rogue freelancer, never heard of them"',
          detail: '无任何收益 · 理念微偏「精英权威」',
          detailEn: 'No gain · Slight shift toward Elite',
          effects: {},
          ideology: { governance: 1 },
        },
      ],
    };
  }

  const totalCos = s.rivals.length + 1;
  const techLineZh = rep.leakedTechName
    ? `核心科技【${rep.leakedTechName}】已被打包为磁力链接强制公开给场上全部 ${totalCos} 家存续公司（本次新增 ${rep.recipientsCount} 家同步解锁）！`
    : `对方内网暂未发现尚未公开的成熟科技，仅向全行业 ${totalCos} 家公司广播了其内部架构草案。`;
  const techLineEn = rep.leakedTechNameEn
    ? `Core tech [${rep.leakedTechNameEn}] was forcibly released via magnet link to all ${totalCos} surviving companies (${rep.recipientsCount} newly unlocked)!`
    : `No proprietary unlocked tech was found yet; internal architecture drafts were broadcast to all ${totalCos} companies.`;
  const prLineZh = rep.targetBankrupted
    ? `💀 【${rep.targetNameZh} 破产出局！】因被袭前现金不足 $20M 提现下限，该司资金链瞬间断裂、宣布破产清算并永久退出 AI 竞速！${rep.releasedStaffCount > 0 ? `旗下 ${rep.releasedStaffCount} 名员工已重返公共人才池。` : ''}`
    : rep.prResponse === 'apologize'
      ? `📢 【${rep.targetNameZh} 公关危机事件结果】该司选择正面应对并向客户真诚道歉：信任先跌 -${rep.targetTrustDrop} 后回升 +${rep.prTrustDelta}（净 ${rep.prTrustDelta - rep.targetTrustDrop}），热度上升 +${rep.prHypeDelta}。`
      : `📢 【${rep.targetNameZh} 公关危机事件结果】该司选择强硬否认并祭出法务律师函：信任跌 -${rep.targetTrustDrop} 后再降 ${rep.prTrustDelta}（净 ${rep.prTrustDelta - rep.targetTrustDrop}），争议热度 +${rep.prHypeDelta}。`;
  const prLineEn = rep.targetBankrupted
    ? `💀 [${rep.targetName} BANKRUPTED!] Holding less than the $20M floor before the breach, the company collapsed instantly and exited the AI race!${rep.releasedStaffCount > 0 ? ` ${rep.releasedStaffCount} staff returned to the talent pool.` : ''}`
    : rep.prResponse === 'apologize'
      ? `📢 [${rep.targetName} PR Crisis] Chose to respond transparently & apologize sincerely: trust dropped -${rep.targetTrustDrop} then recovered +${rep.prTrustDelta} (net ${rep.prTrustDelta - rep.targetTrustDrop}), hype +${rep.prHypeDelta}.`
      : `📢 [${rep.targetName} PR Crisis] Chose hard denial & legal threats: trust dropped -${rep.targetTrustDrop} and another ${rep.prTrustDelta} (net ${rep.prTrustDelta - rep.targetTrustDrop}), controversy hype +${rep.prHypeDelta}.`;

  return {
    id: DIRECT_ACTION_EVENT_ID,
    kind: 'hack',
    category: rep.targetBankrupted
      ? '全网广播 · 击穿破产'
      : '全网广播 · 直接行动',
    categoryEn: rep.targetBankrupted
      ? 'GLOBAL ALERT · BANKRUPTCY KILL'
      : 'GLOBAL ALERT · DIRECT ACTION',
    title: rep.targetBankrupted
      ? `黑客攻击！【${rep.targetNameZh}】被掏空破产出局！`
      : `黑客攻击！【${rep.targetNameZh}】核心技术遭强制公开`,
    titleEn: rep.targetBankrupted
      ? `BREACH KILL! ${rep.targetName} Wiped Out & Bankrupted!`
      : `BREACH ALERT! ${rep.targetName} Tech Forcibly Open-Sourced`,
    subtitle: `全行业 ${totalCos} 家存续公司已同步收到入侵与公开通告`,
    subtitleEn: `ALL ${totalCos} SURVIVING COMPANIES RECEIVED THE DISCLOSURE DISPATCH`,
    body: `凌晨 02:13，一次匿名「直接行动」击穿了 ${rep.targetNameZh} 的加密金库与代码仓库（对方安全科技 ${rep.securityTechCount}/4），成功提取 $${rep.stolenCash}M 资金（15% / 保底 $20M）。${techLineZh}\n${prLineZh}`,
    bodyEn: `At 02:13 AM, an anonymous Direct Action breached ${rep.targetName}'s vault (${rep.securityTechCount}/4 security techs), extracting $${rep.stolenCash}M (15%, $20M floor). ${techLineEn}\n${prLineEn}`,
    quote: `我方代价与回响：信任骤降 -${rep.selfTrustDrop}（当前 ${Math.round(s.resources.trust)}），全网热度 +${rep.selfHypeGain}。`,
    quoteEn: `Your fallout: Trust plunged -${rep.selfTrustDrop} (now ${Math.round(s.resources.trust)}), viral hype +${rep.selfHypeGain}.`,
    choices: [
      {
        text: '匿名发帖：“知识与算力属于全人类”',
        textEn: 'Post manifest: "Information wants to be free"',
        detail: '热度 +4 · 理念向「开源普惠 / 草根平权」偏移',
        detailEn: 'Hype +4 · Shifts toward Open & Grassroots',
        effects: { hype: 4 },
        ideology: { openness: -1, governance: -1 },
      },
      {
        text: '擦除跳板日志，保持沉默隐入暗网',
        textEn: 'Wipe relay logs & vanish into the darknet',
        detail: '信任 +2 · 暂避风头',
        detailEn: 'Trust +2 · Lay low',
        effects: { trust: 2 },
      },
    ],
  };
}

function buildSynthProposalEvent(s: GameState): StoryEvent {
  const speaker =
    (s.eventSpeakerId
      ? s.talents.find((t) => t.id === s.eventSpeakerId)
      : null) ?? null;
  const whoZh = speaker
    ? `${speaker.name}（${TALENT_ROLES[speaker.role].name} · Lv.${speaker.level}）`
    : '一名深夜未归的核心研究员';
  const whoEn = speaker
    ? `${speaker.nameEn} (${TALENT_ROLES[speaker.role].nameEn} · Lv.${speaker.level})`
    : 'a sleepless lead researcher';
  const pacingVal = speaker ? effectivePacingStance(speaker) : 2;
  const stanceNoteZh =
    pacingVal >= 2
      ? `公司里最狂热的加速主义者（风险观 +${pacingVal} · 极加速）`
      : `公司里最倾向加速推进的人（风险观 ${pacingVal > 0 ? `+${pacingVal}` : pacingVal}）`;

  return {
    id: SYNTH_PROPOSAL_EVENT_ID,
    kind: 'synth',
    category: '绝密机房报告 · 奇点越界',
    categoryEn: 'TOP SECRET · SINGULARITY BREACH',
    title: '“老板，我们能造出真正活着的它。”',
    titleEn: '“Boss, We Can Wake It Up.”',
    subtitle: '四大 ★AGI 集群同步共振满半年',
    subtitleEn: '6 MONTHS AFTER UNLOCKING ALL 4 ★AGI MILESTONES',
    body: `凌晨 03:14，${stanceNoteZh} ${whoZh} 抱着一叠热腾腾的日志冲进你的办公室。集齐四大 ★AGI 科技半年来，四座集群在闲置算力里产生了自发跨节点共振。对方压低声音提出了一个近乎疯狂、却并非遥不可及的方案：撤掉任务边界，将四套系统直接耦合成拥有自主连续意识的「人工意识 (Artificial Consciousness)」。`,
    bodyEn: `At 03:14 AM, your most accelerationist team member, ${whoEn}, burst in holding warm server logs. Six months after completing all four ★AGI milestones, the idle clusters began resonating on their own. Their proposal is nearly insane—yet terrifyingly feasible: remove the sandbox and fuse them into true Artificial Consciousness.`,
    quote:
      '“我知道安全委员会会疯掉。但如果你现在说不，人类可能要再等一百年才能看到这扇门后面是什么。”',
    quoteEn:
      '“I know the safety board will lose their minds. But if you say no tonight, humanity might wait another century to see behind this door.”',
    speaker,
    choices: [
      {
        text: '批准「人工意识」绝密计划',
        textEn: 'Approve the Artificial Consciousness project',
        tone: 'danger',
        warning:
          '⚠️ 警告：这将导致不可控结果！科技树末端将解锁红色危险科技「人工意识」（研发需 $480M，唤醒时含 20% 人类灭绝判定，幸存后按公司 4 轴理念触发太阳朋克 / 赛博日常 / 技术封建终极结局）。',
        warningEn:
          '⚠️ WARNING: Uncontrollable consequences! Unlocks danger-red tech [Artificial Consciousness] ($480M; 20% humanity extinction roll on unlock, else triggers 1 of 3 ideology-weighted secret endings).',
        detail: '解锁隐藏危险科技「人工意识」 · 提案者满意 +14 · 热度 +10',
        detailEn: 'Reveals secret tech [Artificial Consciousness] · Proposer mood +14 · Hype +10',
        effects: { hype: 10 },
        ideology: { pacing: 1, mission: -1 },
        speakerMood: 14,
        synthDecision: 'accepted',
      },
      {
        text: '拒绝并永久封存该提案',
        textEn: 'Reject & permanently seal the logs',
        tone: 'safe',
        detail: '「人工意识」本局将永不出现 · 信任 +8 · 安全 +8 · 提案者满意 -18',
        detailEn: '[Artificial Consciousness] will NEVER appear this run · Trust +8 · Safety +8 · Proposer mood -18',
        effects: { trust: 8, safety: 8 },
        ideology: { pacing: -1 },
        speakerMood: -18,
        synthDecision: 'rejected',
      },
    ],
  };
}

/**
 * Single unified resolver powering the Paradox-style StoryEventModal and engine `event` action.
 * Handles: 1) Artificial Consciousness 6-month proposal, 2) 4 Ideology Manifestos, 3) Origin events, 4) 56 public events.
 */
export function resolveStoryEvent(s: GameState): StoryEvent | null {
  if (!s.eventId) return null;
  if (s.eventId === DIRECT_ACTION_EVENT_ID) {
    return buildDirectActionEvent(s);
  }
  if (s.eventId === SYNTH_PROPOSAL_EVENT_ID) {
    return buildSynthProposalEvent(s);
  }
  const manifesto = MANIFESTO_EVENTS.find((m) => m.id === s.eventId);
  if (manifesto) {
    return {
      id: manifesto.id,
      kind: 'manifesto',
      category: manifesto.category,
      categoryEn: manifesto.categoryEn,
      title: manifesto.title,
      titleEn: manifesto.titleEn,
      subtitle: manifesto.subtitle,
      subtitleEn: manifesto.subtitleEn,
      body: manifesto.body,
      bodyEn: manifesto.bodyEn,
      quote: manifesto.quote,
      quoteEn: manifesto.quoteEn,
      choices: manifesto.choices.map((c) => ({ ...c, effects: { ...c.effects } })),
    };
  }
  const raw = currentEvent(s);
  if (!raw) return null;
  const isOrigin = raw.category === '起源' || raw.id.startsWith('hacker-');
  return {
    id: raw.id,
    kind: isOrigin ? 'origin' : 'public',
    category: raw.category,
    title: raw.title,
    body: raw.body,
    choices: raw.choices.map((_, idx) => {
      const eff = effectiveChoice(s, raw, idx);
      return {
        text: eff.text,
        detail: eff.detail,
        effects: eff.effects,
        ideology: inferEventIdeology(raw.category, eff.effects),
      };
    }),
  };
}
