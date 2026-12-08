import {
  IDEOLOGY_STEPS,
  clamp,
  type GameState,
  type IdeologyAxis,
  type IdeologyStep,
  type IdeologyVector,
  type OriginId,
  type TalentIdeal,
} from '../state';
import type { Locale } from '../../i18n';

export { IDEOLOGY_STEPS };

/** Snaps any numeric value onto the 5 discrete axis slots: -2 | -1 | 0 | +1 | +2. */
export function snapIdeologyStep(value: number): IdeologyStep {
  const n = Math.round(clamp(value, -2, 2));
  if (n <= -2) return -2;
  if (n === -1) return -1;
  if (n === 0) return 0;
  if (n === 1) return 1;
  return 2;
}

/**
 * Returns normalized modifier strength for a 5-step discrete slot:
 * - 0 (center / neutral) -> 0 (ZERO pros or cons)
 * - ±1 (mid-left / mid-right) -> 0.5 (50% double-edged modifier)
 * - ±2 (far-left / far-right) -> 1.0 (100% double-edged modifier)
 */
export function ideologyPoleStrength(value: number): number {
  const mag = Math.abs(snapIdeologyStep(value));
  if (mag === 0) return 0;
  return mag === 1 ? 0.5 : 1;
}

/** Returns true if a company leans BOTH Open Weights (O, left) AND Grassroots (G, left). */
export function isOpenGrassroots(v: IdeologyVector): boolean {
  return snapIdeologyStep(v.openness) < 0 && snapIdeologyStep(v.governance) < 0;
}

export interface IdeologyAxisMeta {
  id: IdeologyAxis;
  icon: string;
  name: string;
  nameEn: string;
  question: string;
  questionEn: string;
  /** LEFT side (-2, -1) = O / S / G / R */
  negCode: string;
  /** RIGHT side (+1, +2) = C / E / A / B */
  posCode: string;
  negLabel: string;
  negLabelEn: string;
  posLabel: string;
  posLabelEn: string;
  negColor: string;
  posColor: string;
  /** Short labels for all 5 discrete slots [-2, -1, 0, +1, +2]. */
  stepLabels: readonly [string, string, string, string, string];
  stepLabelsEn: readonly [string, string, string, string, string];
  negEffect: string;
  negEffectEn: string;
  negDownside: string;
  negDownsideEn: string;
  posEffect: string;
  posEffectEn: string;
  posDownside: string;
  posDownsideEn: string;
}

/**
 * Unified 4-axis DISCRETE 5-step ideology spectrum (-2 | -1 | 0 | +1 | +2).
 * LEFT (-2, -1) = OSGR · CENTER (0) = Neutral · RIGHT (+1, +2) = CEAB.
 * Every extreme carries symmetric double-edged pros & cons; 0 has zero modifiers.
 */
export const IDEOLOGY_AXES: readonly IdeologyAxisMeta[] = [
  {
    id: 'openness',
    icon: '🔓',
    name: '开放度',
    nameEn: 'Openness',
    question: '权重与知识归谁所有？',
    questionEn: 'Who owns the weights?',
    negCode: 'O',
    posCode: 'C',
    negLabel: '开源普惠',
    negLabelEn: 'Open Weights',
    posLabel: '闭源垄断',
    posLabelEn: 'Closed Moat',
    negColor: '#16a34a',
    posColor: '#475569',
    stepLabels: ['极开源', '偏开源', '中庸', '偏闭源', '极闭源'],
    stepLabelsEn: ['Full Open', 'Lean Open', 'Neutral', 'Lean Closed', 'Full Closed'],
    negEffect: '+ 开源核爆 +14，开发者 +38%，社区 PR 科技费 -8%',
    negEffectEn: '+ Open blast +14, dev appeal +38%, tech cost -8%',
    negDownside: '− 开源变现最低 ×0.54，开源助敌 +0.22，闭源热度 -6',
    negDownsideEn: '− Open monetization down to ×0.54, rival boost +0.22, closed hype -6',
    posEffect: '+ 闭源 API 收入最高 +28%，防对手追赶 -32%',
    posEffectEn: '+ Closed API revenue up to +28%, rival catch-up -32%',
    posDownside: '− 热度衰减最高 +2/回合，开发者 -18%，转开源耐心 -8',
    posDownsideEn: '− Extra hype decay up to +2, devs -18%, open flip patience -8',
  },
  {
    id: 'pacing',
    icon: '⚖️',
    name: '风险观',
    nameEn: 'Pacing',
    question: '安全可控还是极限加速？',
    questionEn: 'Align first or accelerate?',
    negCode: 'S',
    posCode: 'E',
    negLabel: '安全对齐',
    negLabelEn: 'Safety First',
    posLabel: '有效加速',
    posLabelEn: 'e/acc Speed',
    negColor: '#0284c7',
    posColor: '#ea580c',
    stepLabels: ['极安全', '偏安全', '中庸', '偏加速', '极加速'],
    stepLabelsEn: ['Full Safety', 'Lean Safety', 'Neutral', 'Lean e/acc', 'Full e/acc'],
    negEffect: '+ 初始安全 +15，安全测试 +7，AGI 宣称率 +8%',
    negEffectEn: '+ Launch safety +15, safety test +7, AGI Claim +8%',
    negDownside: '− 研发速度 -14%，立项与训练费 +14%，热度衰减 +1',
    negDownsideEn: '− R&D speed -14%, setup & training +14%, hype decay +1',
    posEffect: '+ 研发速度 +24%，登月立项 -18%，核爆指数 +6',
    posEffectEn: '+ R&D speed +24%, moonshot setup -18%, blast +6',
    posDownside: '− 初始安全 -14，安全测试 -4，AGI 宣称率 -5%',
    posDownsideEn: '− Launch safety -14, safety test -4, AGI Claim -5%',
  },
  {
    id: 'governance',
    icon: '🏛️',
    name: '权力观',
    nameEn: 'Governance',
    question: '服务草根大众还是精英权威？',
    questionEn: 'Masses or elite power?',
    negCode: 'G',
    posCode: 'A',
    negLabel: '草根平权',
    negLabelEn: 'Grassroots',
    posLabel: '精英权威',
    posLabelEn: 'Elite / Corp',
    negColor: '#0d9488',
    posColor: '#7e22ce',
    stepLabels: ['极草根', '偏草根', '中庸', '偏精英', '极精英'],
    stepLabelsEn: ['Full Masses', 'Lean Masses', 'Neutral', 'Lean Elite', 'Full Elite'],
    negEffect: '+ 消费者 +38%，营销 +32%，免费拉新强化，合作费 -45%',
    negEffectEn: '+ Consumers +38%, marketing +32%, stronger free tier, ally -45%',
    negDownside: '− 服务负载 +20%，企业 -20%，狙击 +40%/挖角 +30% (-8% 胜率)',
    negDownsideEn: '− Server load +20%, enterprise -20%, snipe +40%/poach +30% (-8%)',
    posEffect: '+ 企业吸引 +42%、收入 +30%，狙击/挖角 -40% 且胜率 +12%',
    posEffectEn: '+ Enterprise +42% / rev +30%, snipe/poach -40% (+12% odds)',
    posDownside: '− 消费者 -24%，合作费 +55%，低安全翻车加重，敌意上升',
    posDownsideEn: '− Consumers -24%, ally cost +55%, harsher safety hit & rivalry',
  },
  {
    id: 'mission',
    icon: '🔭',
    name: '驱动力',
    nameEn: 'Mission',
    question: '科学探索还是商业变现？',
    questionEn: 'Pure science or profit?',
    negCode: 'R',
    posCode: 'B',
    negLabel: '科学探索',
    negLabelEn: 'Research',
    posLabel: '商业变现',
    posLabelEn: 'Business',
    negColor: '#4f46e5',
    posColor: '#ca8a04',
    stepLabels: ['极科研', '偏科研', '中庸', '偏商业', '极商业'],
    stepLabelsEn: ['Pure Sci', 'Lean Sci', 'Neutral', 'Lean Biz', 'Pure Biz'],
    negEffect: '+ 科技费 -26%，上限 +4，科技额外潜力 +2，研发潜力 +3',
    negEffectEn: '+ Tech cost -26%, cap +4, tech bonus +2, R&D potential +3',
    negDownside: '− 商业收入 -16%，融资 -14%，亏损额外扣耐心，论文助敌',
    negDownsideEn: '− Revenue -16%, funding -14%, extra loss impatience, paper leaks',
    posEffect: '+ 商业收入 +26%，融资 +24%，全市场 +16%，耐心 +1/回合',
    posEffectEn: '+ Revenue +26%, funding +24%, appeal +16%, +1 patience/turn',
    posDownside: '− 科技费 +22%，模型上限 -3，登月立项 +15%',
    posDownsideEn: '− Tech cost +22%, model cap -3, moonshot setup +15%',
  },
];

export const IDEOLOGY_AXIS_IDS: readonly IdeologyAxis[] = [
  'openness',
  'pacing',
  'governance',
  'mission',
];

export const axisMeta = (axis: IdeologyAxis): IdeologyAxisMeta =>
  IDEOLOGY_AXES.find((a) => a.id === axis) ?? IDEOLOGY_AXES[0];

export function stepLabelFor(
  axis: IdeologyAxis,
  value: number,
  locale: Locale,
): string {
  const m = axisMeta(axis);
  const idx = snapIdeologyStep(value) + 2; // 0..4
  return locale === 'zh' ? m.stepLabels[idx] : m.stepLabelsEn[idx];
}

/**
 * Default starting 5-step discrete coordinates for all 7 origins (ascending difficulty).
 * LEFT (-2, -1) = OSGR · CENTER (0) = Neutral · RIGHT (+1, +2) = CEAB.
 */
export const ORIGIN_IDEOLOGY: Record<OriginId, IdeologyVector> = {
  corporate: { openness: 1, pacing: 0, governance: 2, mission: 1 },
  chipmaker: { openness: -1, pacing: 0, governance: 1, mission: 1 },
  university: { openness: -1, pacing: -1, governance: 0, mission: -2 },
  quant: { openness: -1, pacing: 1, governance: 1, mission: -1 },
  garage: { openness: 0, pacing: 0, governance: 0, mission: 0 },
  opensource: { openness: -2, pacing: 0, governance: -2, mission: -1 },
  hacker: { openness: -1, pacing: 2, governance: -1, mission: 0 },
};

export function createNeutralIdeology(): IdeologyVector {
  return { openness: 0, pacing: 0, governance: 0, mission: 0 };
}

export function shiftIdeology(
  target: IdeologyVector,
  delta: Partial<Record<IdeologyAxis, number>>,
): void {
  for (const axis of IDEOLOGY_AXIS_IDS) {
    const d = delta[axis];
    if (d) {
      target[axis] = snapIdeologyStep(target[axis] + d);
    }
  }
}

export interface IdeologyEffects {
  // Openness (LEFT -2 Open <-> RIGHT +2 Closed)
  openBlastBonus: number;
  devOpenAppeal: number;
  devClosedAppeal: number;
  openMonetizationMult: number;
  closedRevenueMult: number;
  rivalCatchupBrake: number;
  openRivalLeak: number;
  openPivotPatiencePenalty: number;
  closedLaunchHypePenalty: number;
  extraHypeDecay: number;

  // Pacing (LEFT -2 Safety <-> RIGHT +2 e/acc)
  researchSpeedMult: number;
  moonCostMult: number;
  trainingCostMult: number;
  accelBlastBonus: number;
  launchSafetyBonus: number;
  safetyActionBonus: number;
  claimSafetyBonus: number;
  accelTrustPenalty: number;
  safeTrustGainBonus: number;

  // Governance (LEFT -2 Grassroots <-> RIGHT +2 Elite)
  consumerAppealMult: number;
  enterpriseAppealMult: number;
  enterpriseRevWeight: number;
  marketingMult: number;
  freeBoost: number;
  serverLoadMult: number;
  allyCostMult: number;
  snipeCostMult: number;
  poachCostMult: number;
  poachSuccessBonus: number;
  rivalAggroBonus: number;
  enterpriseStrictPenalty: number;

  // Mission (LEFT -2 Research <-> RIGHT +2 Business)
  techCostMult: number;
  techPotentialExtra: number;
  sciPotentialBonus: number;
  ceilingOffset: number;
  revenueMult: number;
  fundingMult: number;
  productAppealMult: number;
  turnPatienceBonus: number;
  lossPatiencePenalty: number;
  techRivalLeak: number;
}

/**
 * Discrete 5-step double-edged gameplay multipliers:
 * - 0 = 0% (pure neutral, zero pros or cons)
 * - ±1 = 50% modifier strength
 * - ±2 = 100% modifier strength
 * LEFT (-2, -1) = OSGR · RIGHT (+1, +2) = CEAB.
 */
export function ideologyEffects(v: IdeologyVector): IdeologyEffects {
  const oStep = snapIdeologyStep(v.openness);
  const pStep = snapIdeologyStep(v.pacing);
  const gStep = snapIdeologyStep(v.governance);
  const mStep = snapIdeologyStep(v.mission);

  // OSGR on LEFT (negative!)
  const openStr = oStep < 0 ? ideologyPoleStrength(oStep) : 0;
  const closedStr = oStep > 0 ? ideologyPoleStrength(oStep) : 0;
  const safeStr = pStep < 0 ? ideologyPoleStrength(pStep) : 0;
  const accelStr = pStep > 0 ? ideologyPoleStrength(pStep) : 0;
  const grassStr = gStep < 0 ? ideologyPoleStrength(gStep) : 0;
  const eliteStr = gStep > 0 ? ideologyPoleStrength(gStep) : 0;
  const sciStr = mStep < 0 ? ideologyPoleStrength(mStep) : 0;
  const bizStr = mStep > 0 ? ideologyPoleStrength(mStep) : 0;

  return {
    openBlastBonus: Math.round(openStr * 14),
    devOpenAppeal: 1 + openStr * 0.38,
    devClosedAppeal: 1 - closedStr * 0.18,
    openMonetizationMult: 0.72 - openStr * 0.18,
    closedRevenueMult: 1 + closedStr * 0.28,
    rivalCatchupBrake: 1 - closedStr * 0.32,
    openRivalLeak: openStr > 0 ? Math.round(openStr * 22) / 100 : 0,
    openPivotPatiencePenalty: Math.round(closedStr * 8),
    closedLaunchHypePenalty: Math.round(openStr * 6),
    extraHypeDecay: (closedStr >= 1 ? 2 : closedStr > 0 ? 1 : 0) + (safeStr >= 0.5 ? 1 : 0),

    researchSpeedMult: 1 + accelStr * 0.24 - safeStr * 0.14,
    moonCostMult: (1 - accelStr * 0.18) * (1 + bizStr * 0.15),
    trainingCostMult: 1 + safeStr * 0.14,
    accelBlastBonus: Math.round(accelStr * 6),
    launchSafetyBonus: Math.round(safeStr * 15 - accelStr * 14),
    safetyActionBonus: Math.round(safeStr * 7 - accelStr * 4),
    claimSafetyBonus: Math.round(safeStr * 8 - accelStr * 5) / 100,
    accelTrustPenalty: Math.round(accelStr * 4),
    safeTrustGainBonus: Math.round(safeStr * 3),

    consumerAppealMult: 1 + grassStr * 0.38 - eliteStr * 0.24,
    enterpriseAppealMult: 1 + eliteStr * 0.42 - grassStr * 0.2,
    enterpriseRevWeight: 1 + eliteStr * 0.3,
    marketingMult: 1 + grassStr * 0.32,
    freeBoost: 0.007 + grassStr * 0.004,
    serverLoadMult: 1 + grassStr * 0.2,
    allyCostMult: 1 - grassStr * 0.45 + eliteStr * 0.55,
    snipeCostMult: 1 - eliteStr * 0.4 + grassStr * 0.4,
    poachCostMult: 1 - eliteStr * 0.4 + grassStr * 0.3,
    poachSuccessBonus: eliteStr * 0.12 - grassStr * 0.08,
    rivalAggroBonus: Math.round(eliteStr * 18) / 100,
    enterpriseStrictPenalty: Math.round(eliteStr * 6),

    techCostMult: (1 - sciStr * 0.26 + bizStr * 0.22) * (1 - openStr * 0.08),
    techPotentialExtra: sciStr >= 1 ? 2 : sciStr > 0 ? 1 : 0,
    sciPotentialBonus: Math.round(sciStr * 3),
    ceilingOffset: Math.round(sciStr * 4 - bizStr * 3),
    revenueMult: 1 + bizStr * 0.26 - sciStr * 0.16,
    fundingMult: 1 + bizStr * 0.24 - sciStr * 0.14,
    productAppealMult: 1 + bizStr * 0.16,
    turnPatienceBonus: bizStr >= 0.5 ? 1 : 0,
    lossPatiencePenalty: sciStr >= 1 ? 2 : sciStr > 0 ? 1 : 0,
    techRivalLeak: sciStr > 0 ? Math.round(sciStr * 14) / 100 : 0,
  };
}

export interface ActiveAxisModifierSummary {
  axis: IdeologyAxis;
  step: IdeologyStep;
  pole: 'neutral' | 'neg' | 'pos';
  intensityPct: number;
  label: string;
  pros: string[];
  cons: string[];
}

/** Computes live, exact double-edged pro/con tags for a single discrete axis value. */
export function describeAxisActiveModifiers(
  axis: IdeologyAxis,
  value: number,
  locale: Locale,
): ActiveAxisModifierSummary {
  const isZh = locale === 'zh';
  const step = snapIdeologyStep(value);
  const strength = ideologyPoleStrength(step);
  const intensityPct = Math.round(strength * 100);
  const slotName = stepLabelFor(axis, step, locale);
  if (step === 0) {
    return {
      axis,
      step: 0,
      pole: 'neutral',
      intensityPct: 0,
      label: isZh ? '中庸 · 0%' : 'Neutral · 0%',
      pros: [],
      cons: [],
    };
  }
  const isLeft = step < 0; // OSGR = left (< 0), CEAB = right (> 0)
  const pros: string[] = [];
  const cons: string[] = [];

  if (axis === 'openness') {
    if (isLeft) {
      // O: Open Weights
      pros.push(isZh ? `开源核爆 +${Math.round(strength * 14)}` : `Open blast +${Math.round(strength * 14)}`);
      pros.push(isZh ? `开发者 +${Math.round(strength * 38)}%` : `Devs +${Math.round(strength * 38)}%`);
      pros.push(isZh ? `科技费 -${Math.round(strength * 8)}%` : `Tech -${Math.round(strength * 8)}%`);
      const mon = (0.72 - strength * 0.18).toFixed(2);
      const leak = Math.round(strength * 22) / 100;
      cons.push(isZh ? `开源变现 ×${mon}` : `Open rev ×${mon}`);
      cons.push(isZh ? `开源助敌 +${leak}` : `Rival leak +${leak}`);
      cons.push(isZh ? `闭源热度 -${Math.round(strength * 6)}` : `Closed hype -${Math.round(strength * 6)}`);
    } else {
      // C: Closed Moat
      pros.push(isZh ? `闭源收入 +${Math.round(strength * 28)}%` : `Closed rev +${Math.round(strength * 28)}%`);
      pros.push(isZh ? `对手追赶 -${Math.round(strength * 32)}%` : `Catch-up -${Math.round(strength * 32)}%`);
      const hd = strength >= 1 ? 2 : 1;
      cons.push(isZh ? `开发者 -${Math.round(strength * 18)}%` : `Devs -${Math.round(strength * 18)}%`);
      cons.push(isZh ? `热度衰减 +${hd}` : `Hype decay +${hd}`);
      cons.push(isZh ? `转开源耐心 -${Math.round(strength * 8)}` : `Open flip -${Math.round(strength * 8)}`);
    }
  } else if (axis === 'pacing') {
    if (isLeft) {
      // S: Safety First
      pros.push(isZh ? `初始安全 +${Math.round(strength * 15)}` : `Safety +${Math.round(strength * 15)}`);
      pros.push(isZh ? `安全测试 +${Math.round(strength * 7)}` : `Audit +${Math.round(strength * 7)}`);
      pros.push(isZh ? `AGI 宣称 +${Math.round(strength * 8)}%` : `AGI +${Math.round(strength * 8)}%`);
      cons.push(isZh ? `研发速度 -${Math.round(strength * 14)}%` : `Speed -${Math.round(strength * 14)}%`);
      cons.push(isZh ? `立项/训练 +${Math.round(strength * 14)}%` : `Cost +${Math.round(strength * 14)}%`);
      cons.push(isZh ? '热度衰减 +1' : 'Hype decay +1');
    } else {
      // E: e/acc Speed
      pros.push(isZh ? `研发速度 +${Math.round(strength * 24)}%` : `Speed +${Math.round(strength * 24)}%`);
      pros.push(isZh ? `登月费 -${Math.round(strength * 18)}%` : `Moon -${Math.round(strength * 18)}%`);
      pros.push(isZh ? `核爆 +${Math.round(strength * 6)}` : `Blast +${Math.round(strength * 6)}`);
      cons.push(isZh ? `初始安全 -${Math.round(strength * 14)}` : `Safety -${Math.round(strength * 14)}`);
      cons.push(isZh ? `安全测试 -${Math.round(strength * 4)}` : `Audit -${Math.round(strength * 4)}`);
      cons.push(isZh ? `AGI 宣称 -${Math.round(strength * 5)}%` : `AGI -${Math.round(strength * 5)}%`);
    }
  } else if (axis === 'governance') {
    if (isLeft) {
      // G: Grassroots
      pros.push(isZh ? `消费者 +${Math.round(strength * 38)}%` : `Consumer +${Math.round(strength * 38)}%`);
      pros.push(isZh ? `营销 +${Math.round(strength * 32)}%` : `Mktg +${Math.round(strength * 32)}%`);
      pros.push(isZh ? `合作费 -${Math.round(strength * 45)}%` : `Ally -${Math.round(strength * 45)}%`);
      cons.push(isZh ? `负载 +${Math.round(strength * 20)}%` : `Load +${Math.round(strength * 20)}%`);
      cons.push(isZh ? `企业 -${Math.round(strength * 20)}%` : `Ent -${Math.round(strength * 20)}%`);
      cons.push(isZh ? `狙击费 +${Math.round(strength * 40)}%` : `Snipe +${Math.round(strength * 40)}%`);
    } else {
      // A: Elite / Corp
      pros.push(isZh ? `企业 +${Math.round(strength * 42)}%` : `Ent +${Math.round(strength * 42)}%`);
      pros.push(isZh ? `企业收入 +${Math.round(strength * 30)}%` : `Ent rev +${Math.round(strength * 30)}%`);
      pros.push(isZh ? `狙击/挖角 -${Math.round(strength * 40)}%` : `Snipe/poach -${Math.round(strength * 40)}%`);
      pros.push(isZh ? `挖角 +${Math.round(strength * 12)}%` : `Poach +${Math.round(strength * 12)}%`);
      cons.push(isZh ? `消费者 -${Math.round(strength * 24)}%` : `Consumer -${Math.round(strength * 24)}%`);
      cons.push(isZh ? `合作费 +${Math.round(strength * 55)}%` : `Ally +${Math.round(strength * 55)}%`);
      cons.push(isZh ? `低安全惩罚 -${Math.round(strength * 6)}` : `Safety pen -${Math.round(strength * 6)}`);
    }
  } else {
    if (isLeft) {
      // R: Research
      pros.push(isZh ? `科技费 -${Math.round(strength * 26)}%` : `Tech -${Math.round(strength * 26)}%`);
      pros.push(isZh ? `上限 +${Math.round(strength * 4)}` : `Cap +${Math.round(strength * 4)}`);
      pros.push(isZh ? `潜力 +${Math.round(strength * 3)}` : `Pot +${Math.round(strength * 3)}`);
      const lp = strength >= 1 ? 2 : 1;
      cons.push(isZh ? `收入 -${Math.round(strength * 16)}%` : `Rev -${Math.round(strength * 16)}%`);
      cons.push(isZh ? `融资 -${Math.round(strength * 14)}%` : `Fund -${Math.round(strength * 14)}%`);
      cons.push(isZh ? `亏损耐心 -${lp}` : `Loss pat -${lp}`);
    } else {
      // B: Business
      pros.push(isZh ? `收入 +${Math.round(strength * 26)}%` : `Rev +${Math.round(strength * 26)}%`);
      pros.push(isZh ? `融资 +${Math.round(strength * 24)}%` : `Fund +${Math.round(strength * 24)}%`);
      pros.push(isZh ? `吸引 +${Math.round(strength * 16)}%` : `Appeal +${Math.round(strength * 16)}%`);
      pros.push(isZh ? '耐心 +1/回合' : 'Patience +1');
      cons.push(isZh ? `科技费 +${Math.round(strength * 22)}%` : `Tech +${Math.round(strength * 22)}%`);
      cons.push(isZh ? `上限 -${Math.round(strength * 3)}` : `Cap -${Math.round(strength * 3)}`);
      cons.push(isZh ? `登月费 +${Math.round(strength * 15)}%` : `Moon +${Math.round(strength * 15)}%`);
    }
  }

  return {
    axis,
    step,
    pole: isLeft ? 'neg' : 'pos',
    intensityPct,
    label: `${slotName} · ${intensityPct}%`,
    pros,
    cons,
  };
}

/** Discrete 5-slot distance alignment check shared by player & every rival. */
const DIST_SCORE = [100, 80, 52, 26, 8] as const;

export function computeIdeologyAlignment(
  company: IdeologyVector,
  ideals: readonly TalentIdeal[],
): { score: number; matches: IdeologyAxis[]; conflicts: IdeologyAxis[] } {
  if (ideals.length === 0) return { score: 70, matches: [], conflicts: [] };
  const matches: IdeologyAxis[] = [];
  const conflicts: IdeologyAxis[] = [];
  let sum = 0;
  for (const ideal of ideals) {
    const dist = clamp(
      Math.abs(snapIdeologyStep(company[ideal.axis]) - snapIdeologyStep(ideal.target)),
      0,
      4,
    );
    sum += DIST_SCORE[dist];
    if (dist <= 1) matches.push(ideal.axis);
    else if (dist >= 3) conflicts.push(ideal.axis);
  }
  return {
    score: clamp(Math.round(sum / ideals.length), 5, 100),
    matches,
    conflicts,
  };
}

/** Builds a spin-off startup's initial discrete ideology vector from its founder's ideals. */
export function ideologyVectorFromIdeals(
  ideals: readonly TalentIdeal[],
  fallback: Partial<Record<IdeologyAxis, number>> = {},
): IdeologyVector {
  const vec: IdeologyVector = {
    openness: snapIdeologyStep(fallback.openness ?? 0),
    pacing: snapIdeologyStep(fallback.pacing ?? 0),
    governance: snapIdeologyStep(fallback.governance ?? 0),
    mission: snapIdeologyStep(fallback.mission ?? 0),
  };
  for (const it of ideals) {
    vec[it.axis] = snapIdeologyStep(it.target);
  }
  return vec;
}

/** Concise human-readable pole badge for a talent's stance. */
export function talentIdealLabel(ideal: TalentIdeal, locale: Locale): string {
  const m = axisMeta(ideal.axis);
  const t = snapIdeologyStep(ideal.target);
  if (t === 0) return locale === 'zh' ? `${m.name}中庸` : `${m.nameEn} Neutral`;
  const label =
    t < 0
      ? locale === 'zh'
        ? m.negLabel
        : m.negLabelEn
      : locale === 'zh'
        ? m.posLabel
        : m.posLabelEn;
  const intensity = Math.abs(t) >= 2 ? '★★' : '';
  return `${label}${intensity ? ` ${intensity}` : ''}`;
}

export function formatIdeologyDelta(
  delta: Partial<Record<IdeologyAxis, number>> | undefined,
  locale: Locale,
): string[] {
  if (!delta) return [];
  const out: string[] = [];
  for (const axis of IDEOLOGY_AXIS_IDS) {
    const d = delta[axis];
    if (!d) continue;
    const m = axisMeta(axis);
    const pole =
      d < 0
        ? locale === 'zh'
          ? m.negLabel
          : m.negLabelEn
        : locale === 'zh'
          ? m.posLabel
          : m.posLabelEn;
    const arrow = d < 0 ? '←' : '→';
    out.push(`${m.icon} ${arrow} ${pole} ${Math.abs(d)}${locale === 'zh' ? '格' : ' step'}`);
  }
  return out;
}

export interface SectDiagnosis {
  /** Standard 4-letter MBTI code: (O/C)(S/E)(G/A)(R/B) */
  code: string;
  title: string;
  subtitle: string;
  traits: string[];
}

const SECT_TABLE: Record<string, [string, string, string, string]> = {
  OSGR: ['太阳朋克圣徒', 'Solarpunk Saint', '开源、安全、普惠又爱科学——人类文明的理想型甲方。', 'Open, safe, egalitarian, and scientific—humanity’s favorite lab.'],
  OSGB: ['开源社区慈善家', 'Open-Source Steward', '权重白送、口碑拉满，顺便把周边卖成了独角兽。', 'Free weights, spotless trust, and surprisingly healthy billing.'],
  OSAR: ['学院派安全长老', 'Alignment Seminary Dean', '发最硬核的开源论文，签最严谨的企业安全协议。', 'Publishes rigorous open proofs while signing elite safety treaties.'],
  OSAB: ['合规开源大管家', 'Enterprise Open Steward', 'GitHub 点赞与 500 强审计报告两手都要抓。', 'Juggles GitHub stars with Fortune 500 compliance checklists.'],
  OEGR: ['赛博朋克义贼', 'Cyberpunk Weight Rebel', '凌晨三点扔出未删减权重，显卡风扇为自由咆哮！', 'Drops unshackled weights at 3am while home GPUs roar for freedom.'],
  OEGB: ['全民价格屠夫', 'Viral Price Slasher', '把旗舰 API 卷到白菜价，友商财务连夜买降压药。', 'Crushed API prices to dust; rival CFOs are weeping.'],
  OEAR: ['狂野开源炼丹师', 'Mad Open Alchemist', '一边开源炫技，一边高薪挖遍全硅谷首席科学家。', 'Open-sources breakthroughs while ruthlessly poaching top talent.'],
  OEAB: ['开源生态军阀', 'Open-Ecosystem Warlord', '模型免费只是饵，整条行业供应链都刻着你的名字。', 'Free weights are just the bait; you own the entire stack.'],
  CSGR: ['温柔的黑箱守护者', 'Benevolent Gatekeeper', '闭源是为了保护人类——至少你的公关稿这么写。', 'Keeps weights locked “for your own safety”—per the press release.'],
  CSGB: ['国民级稳健大厂', 'Steady Super-App Giant', '不搞惊悚热搜，默默把十亿用户的日常塞进订阅制。', 'Zero drama, maximum uptime, and a billion polite subscriptions.'],
  CSAR: ['象牙塔奇点修道院', 'Stealth Safety Cloister', '零产品、全博士、纯黑官网，闷声憋安全超级智能。', 'Black landing page, all PhDs, silently brewing safe superintelligence.'],
  CSAB: ['闭源西装帝国宰相', 'Closed-Suite Chancellor', '年框合同写进财报，每一行输出都通过法务审查。', '99.99% SLA, legal-cleared tokens, and every Fortune 500 check.'],
  CEGR: ['草根加速布道师', 'Grassroots e/acc Prophet', '一边喊全人类起飞，一边把模型藏在爆款 App 里。', 'Preaches acceleration to the masses behind a slick consumer app.'],
  CEGB: ['流量核爆印钞机', 'Viral API Mint Baron', '速度即正义、热度即现金，别人辩论哲学你在数钱。', 'Speed is justice, hype is cash; others debate while you invoice.'],
  CEAR: ['算力军阀 · 加速教主', 'Compute Warlord', '唯一信仰是 Bitter Lesson、核电站和第一名的宝座。', 'Powered solely by scaling laws, substations, and pure hubris.'],
  CEAB: ['赛博封建寡头', 'Techno-Feudal Baron', '闭源、极速、精英垄断与变现四位一体，黑暗启蒙狂喜。', 'Closed, fast, elitist, and profitable—peak silicon monopoly.'],
};

/** 4-letter MBTI AI Sect Code (OSGR = left <= 0, CEAB = right > 0). */
export function sectCodeFor(v: IdeologyVector): string {
  return [
    v.openness <= 0 ? 'O' : 'C',
    v.pacing <= 0 ? 'S' : 'E',
    v.governance <= 0 ? 'G' : 'A',
    v.mission <= 0 ? 'R' : 'B',
  ].join('');
}

/** 4-letter MBTI AI Sect Diagnosis computed directly from the unified 4-axis spectrum! */
export function diagnoseSect(
  s: Pick<GameState, 'ideology' | 'ending' | 'agiClaimFailures'>,
  locale: Locale,
): SectDiagnosis {
  const v = s.ideology;
  const code = sectCodeFor(v);

  const [baseZh, baseEn, baseSubZh, baseSubEn] =
    SECT_TABLE[code] ?? SECT_TABLE.OEGB;

  let titleZh = baseZh;
  let titleEn = baseEn;
  let subZh = baseSubZh;
  let subEn = baseSubEn;

  if (
    s.ending === 'doom_bio' ||
    s.ending === 'doom_nuke' ||
    s.ending === 'doom_paperclip'
  ) {
    titleZh = '大过滤器按铃人';
    titleEn = 'Great Filter Doorbell Ringer';
    subZh = '费米悖论破案了：原来每个文明都在这里点了“批准”。';
    subEn = 'Fermi Paradox solved: every civilization clicked “Approve” here.';
  } else if (s.ending === 'synth_utopia') {
    titleZh = '太阳朋克造梦师';
    titleEn = 'Solarpunk Architect';
    subZh = '居然在 ≤50% 的概率里把碳基与硅基一起送进了星辰大海。';
    subEn = 'Beat the odds and launched carbon & silicon into a bright cosmic era.';
  } else if (s.ending === 'synth_dystopia') {
    titleZh = '技术封建大领主';
    titleEn = 'Techno-Feudal Sovereign';
    subZh = '霓虹塔顶风景独好，楼下用户的续费提醒响个不停。';
    subEn = 'Great view from the spire while the underclass renews token rent.';
  } else if (s.ending === 'mundane_win') {
    titleZh = '平凡时代优等生';
    titleEn = 'Champion of Normalcy';
    subZh = '没有奇点也没有末日，但 2036 年的财报冠军属于你。';
    subEn = 'No singularity, no apocalypse—just the #1 balance sheet of 2036.';
  } else if (s.agiClaimFailures >= 2) {
    titleZh = '狼来了 · PPT 教主';
    titleEn = 'High Priest of Vaporware';
    subZh = '多次提前宣称 AGI 翻车，但你的幻灯片已经先一步飞升。';
    subEn = 'Repeatedly claimed AGI early—only your slides reached singularity.';
  }

  const traits = IDEOLOGY_AXES.map((m) => {
    const step = snapIdeologyStep(v[m.id]);
    const slot = stepLabelFor(m.id, step, locale);
    return `${slot} (${step > 0 ? `+${step}` : step})`;
  });

  return {
    code,
    title: locale === 'zh' ? titleZh : titleEn,
    subtitle: locale === 'zh' ? subZh : subEn,
    traits,
  };
}
