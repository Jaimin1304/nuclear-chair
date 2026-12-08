import {
  type Dimension,
  type GlassesStyleId,
  type HairStyleId,
  type IdeologyAxis,
  type IdeologyStep,
  type Talent,
  type TalentAvatar,
  type TalentIdeal,
  type TalentRole,
  type TalentTraitId,
} from '../state';
import { IDEOLOGY_AXIS_IDS, snapIdeologyStep } from './ideology';
import { random } from '../rng';

export interface TalentTraitMeta {
  id: TalentTraitId;
  emoji: string;
  name: string;
  nameEn: string;
  color: string;
  bg: string;
  summary: string;
  summaryEn: string;
  /** Characteristic 4-axis stances favored by talents carrying this trait. */
  preferredIdeals: TalentIdeal[];
  /** Baseline pacing tilt (-2 safety .. +2 e/acc) when talent has no explicit pacing stance. */
  defaultPacing: IdeologyStep;
  entrepreneurialBase: number;
}

/** 6 distinctive AI-industry & talent-management traits. */
export const TALENT_TRAITS: Record<TalentTraitId, TalentTraitMeta> = {
  paper_machine: {
    id: 'paper_machine',
    emoji: '📄',
    name: '论文永动机',
    nameEn: 'Paper Machine',
    color: '#4c1d95',
    bg: '#ede9fe',
    summary: '科技费用 -4%/人（最多 -24%），额外提升推理潜力',
    summaryEn: 'Tech cost -4% (max -24%), boosts reasoning potential',
    preferredIdeals: [
      { axis: 'mission', target: -2 },
      { axis: 'openness', target: -1 },
      { axis: 'pacing', target: -1 },
    ],
    defaultPacing: 0,
    entrepreneurialBase: 0.14,
  },
  gpu_whisperer: {
    id: 'gpu_whisperer',
    emoji: '🔥',
    name: '炼丹术士',
    nameEn: 'GPU Whisperer',
    color: '#0f766e',
    bg: '#ccfbf1',
    summary: '研发速度 +6%/人，推理支出 -4%/人，提升效率潜力',
    summaryEn: 'R&D speed +6%, inference cost -4%, boosts efficiency',
    preferredIdeals: [
      { axis: 'pacing', target: 2 },
      { axis: 'mission', target: -1 },
      { axis: 'openness', target: -1 },
    ],
    defaultPacing: 1,
    entrepreneurialBase: 0.14,
  },
  shipper: {
    id: 'shipper',
    emoji: '🚀',
    name: '产品黑客',
    nameEn: '10x Shipper',
    color: '#1d4ed8',
    bg: '#dbeafe',
    summary: '每回合产品化 +1.2，额外提升编程与 Agent 潜力',
    summaryEn: '+1.2 product/turn, boosts coding & agent potential',
    preferredIdeals: [
      { axis: 'mission', target: 2 },
      { axis: 'pacing', target: 1 },
      { axis: 'governance', target: -1 },
    ],
    defaultPacing: 1,
    entrepreneurialBase: 0.22,
  },
  safety_monk: {
    id: 'safety_monk',
    emoji: '🛡️',
    name: '对齐布道者',
    nameEn: 'Safety Monk',
    color: '#166534',
    bg: '#dcfce7',
    summary: '新模型初始安全 +3，每回合信任 +0.8，偏爱稳健对齐',
    summaryEn: '+3 launch safety, +0.8 trust/turn, prefers careful safety',
    preferredIdeals: [
      { axis: 'pacing', target: -2 },
      { axis: 'openness', target: 1 },
      { axis: 'governance', target: -1 },
    ],
    defaultPacing: -2,
    entrepreneurialBase: 0.12,
  },
  meme_lord: {
    id: 'meme_lord',
    emoji: '📣',
    name: '开源布道师',
    nameEn: 'Hype Evangelist',
    color: '#9d174d',
    bg: '#fce7f3',
    summary: '每回合热度 +1.8，社区与开发者声量加成',
    summaryEn: '+1.8 hype/turn, amplifies dev & viral buzz',
    preferredIdeals: [
      { axis: 'openness', target: -2 },
      { axis: 'governance', target: -2 },
      { axis: 'pacing', target: 1 },
    ],
    defaultPacing: 1,
    entrepreneurialBase: 0.18,
  },
  founder_soul: {
    id: 'founder_soul',
    emoji: '👑',
    name: '创业野心家',
    nameEn: 'Founder Soul',
    color: '#92400e',
    bg: '#fef3c7',
    summary: '全能高产出（全维潜力 +1、速度 +5%），但自带创业野心，不满易带队出走！',
    summaryEn: 'All-around star (+1 all dims, +5% speed), may spin off with allies if unhappy!',
    preferredIdeals: [
      { axis: 'pacing', target: 2 },
      { axis: 'governance', target: 1 },
      { axis: 'mission', target: -1 },
    ],
    defaultPacing: 1,
    entrepreneurialBase: 1,
  },
};

export const TALENT_TRAIT_LIST = Object.values(TALENT_TRAITS);

export const TALENT_ROLES: Record<
  TalentRole,
  { name: string; nameEn: string; specialty: Dimension }
> = {
  researcher: { name: '研究员', nameEn: 'Researcher', specialty: 'reasoning' },
  engineer: { name: '算法工程师', nameEn: 'ML Engineer', specialty: 'coding' },
  architect: { name: '系统架构师', nameEn: 'Systems Arch', specialty: 'efficiency' },
  safety: { name: '对齐专家', nameEn: 'Safety Lead', specialty: 'reasoning' },
  product: { name: 'Agent 工程师', nameEn: 'Agent Eng', specialty: 'agent' },
  principal: { name: '首席科学家', nameEn: 'Principal Sci', specialty: 'multimodal' },
};

/** Effective discrete pacing score (-2 strict safety .. +2 extreme e/acc) used to pick the most accelerationist employee. */
export function effectivePacingStance(
  t: Pick<Talent, 'ideals' | 'trait'>,
): IdeologyStep {
  const explicit = t.ideals.find((it) => it.axis === 'pacing');
  if (explicit) return snapIdeologyStep(explicit.target);
  return TALENT_TRAITS[t.trait].defaultPacing;
}

const SURNAMES_ZH: readonly [string, string][] = [
  ['林', 'Lin'],
  ['陈', 'Chen'],
  ['苏', 'Su'],
  ['周', 'Zhou'],
  ['陆', 'Lu'],
  ['沈', 'Shen'],
  ['顾', 'Gu'],
  ['许', 'Xu'],
  ['叶', 'Ye'],
  ['唐', 'Tang'],
  ['宋', 'Song'],
  ['韩', 'Han'],
  ['何', 'He'],
  ['谢', 'Xie'],
  ['程', 'Cheng'],
  ['梁', 'Liang'],
  ['郑', 'Zheng'],
  ['高', 'Gao'],
  ['江', 'Jiang'],
  ['秦', 'Qin'],
  ['魏', 'Wei'],
  ['夏', 'Xia'],
  ['傅', 'Fu'],
  ['方', 'Fang'],
];

const GIVEN_ZH: readonly [string, string][] = [
  ['致远', 'Zhiyuan'],
  ['一诺', 'Yinuo'],
  ['明哲', 'Mingzhe'],
  ['星河', 'Xinghe'],
  ['知夏', 'Zhixia'],
  ['思齐', 'Siqi'],
  ['子墨', 'Zimo'],
  ['清扬', 'Qingyang'],
  ['予安', 'Yuan'],
  ['景行', 'Jingxing'],
  ['嘉禾', 'Jiahe'],
  ['云深', 'Yunshen'],
  ['若愚', 'Ruoyu'],
  ['浩然', 'Haoran'],
  ['晚晴', 'Wanqing'],
  ['图灵', 'Turing'],
  ['梯度', 'Grad'],
  ['伯伦', 'Bolun'],
  ['听澜', 'Tinglan'],
  ['闻道', 'Wendao'],
  ['千帆', 'Qianfan'],
  ['初见', 'Chujian'],
  ['言蹊', 'Yanxi'],
  ['南风', 'Nanfeng'],
];

const INTL_NAMES: readonly [string, string][] = [
  ['艾莉丝·沃克', 'Alice Walker'],
  ['伊利亚·科瓦奇', 'Ilya Kovacs'],
  ['玛雅·帕特尔', 'Maya Patel'],
  ['卢卡斯·迈尔', 'Lukas Meyer'],
  ['佐伊·田中', 'Zoe Tanaka'],
  ['诺亚·布鲁克斯', 'Noah Brooks'],
  ['艾琳·朴', 'Elin Park'],
  ['马特奥·罗西', 'Matteo Rossi'],
  ['索菲·杜邦', 'Sophie Dupont'],
  ['利亚姆·奥康纳', 'Liam O’Connor'],
  ['娜塔莎·沃尔科夫', 'Natasha Volkov'],
  ['山姆·拉希德', 'Sam Rashid'],
  ['克洛伊·金', 'Chloe Kim'],
  ['奥利弗·格兰特', 'Oliver Grant'],
  ['悠斗·佐藤', 'Yuto Sato'],
  ['汉娜·伯格', 'Hannah Berg'],
];

export const AVATAR_SKINS = [
  ['#ffe0c2', '#e6b48c'],
  ['#ffd4a6', '#e3a574'],
  ['#f5c598', '#d49a68'],
  ['#dca578', '#b87d50'],
  ['#a8704c', '#824f30'],
] as const;

export const AVATAR_HAIRS = [
  '#1e2438',
  '#3b2454',
  '#5c3c24',
  '#8a4b2a',
  '#c97834',
  '#475569',
  '#7c2d64',
  '#254d63',
  '#d4a84f',
] as const;

export const AVATAR_SHIRTS = [
  ['#6d66e8', '#4a43b8'],
  ['#2ea06e', '#1c6e49'],
  ['#3b82c4', '#24588a'],
  ['#d9654a', '#a34029'],
  ['#c94b82', '#912d5a'],
  ['#d9922b', '#a36814'],
  ['#334155', '#1e293b'],
  ['#0d9488', '#0a665e'],
  ['#8b5cf6', '#5b34b5'],
] as const;

export const AVATAR_ACCENTS = [
  '#ffe456',
  '#fff6cf',
  '#7cd4ff',
  '#baf4bc',
  '#ffd1dc',
  '#ffffff',
] as const;

export const AVATAR_BGS = [
  ['#f3e8ff', '#d8c2f5'],
  ['#e0f2fe', '#b3dbf5'],
  ['#dcfce7', '#ade8c2'],
  ['#fef3c7', '#f5da8c'],
  ['#ffe4e6', '#f5bcc2'],
  ['#ccfbf1', '#99e6d6'],
] as const;

const HAIR_STYLES: HairStyleId[] = [
  'short',
  'messy',
  'curly',
  'slick',
  'swept',
  'bangs',
];
const GLASSES_STYLES: GlassesStyleId[] = [
  'none',
  'none',
  'none',
  'round',
  'gold',
  'shades',
  'visor',
];

export function pickTalentName(
  seed: string,
  key: string,
  used: Set<string>,
): { name: string; nameEn: string } {
  for (let attempt = 0; attempt < 16; attempt++) {
    const k = `${key}:${attempt}`;
    const intl = random(seed, `${k}:intl`) < 0.3;
    let pair: [string, string];
    if (intl) {
      const idx = Math.floor(random(seed, `${k}:i`) * INTL_NAMES.length);
      pair = [...INTL_NAMES[idx]] as [string, string];
    } else {
      const s = SURNAMES_ZH[Math.floor(random(seed, `${k}:s`) * SURNAMES_ZH.length)];
      const g = GIVEN_ZH[Math.floor(random(seed, `${k}:g`) * GIVEN_ZH.length)];
      pair = [`${s[0]}${g[0]}`, `${g[1]} ${s[1]}`];
    }
    if (!used.has(pair[0])) {
      used.add(pair[0]);
      return { name: pair[0], nameEn: pair[1] };
    }
  }
  const s = SURNAMES_ZH[Math.floor(random(seed, `${key}:fs`) * SURNAMES_ZH.length)];
  const g = GIVEN_ZH[Math.floor(random(seed, `${key}:fg`) * GIVEN_ZH.length)];
  const tag = 2 + Math.floor(random(seed, `${key}:ft`) * 8);
  return { name: `${s[0]}${g[0]}·${tag}`, nameEn: `${g[1]} ${s[1]} ${tag}` };
}

export function generateTalentAvatar(seed: string, key: string): TalentAvatar {
  const r = (sub: string) => random(seed, `${key}:av:${sub}`);
  return {
    skin: Math.floor(r('skin') * AVATAR_SKINS.length),
    hair: Math.floor(r('hair') * AVATAR_HAIRS.length),
    hairStyle: HAIR_STYLES[Math.floor(r('hs') * HAIR_STYLES.length)],
    shirt: Math.floor(r('shirt') * AVATAR_SHIRTS.length),
    accent: Math.floor(r('acc') * AVATAR_ACCENTS.length),
    glasses: GLASSES_STYLES[Math.floor(r('gl') * GLASSES_STYLES.length)],
    bg: Math.floor(r('bg') * AVATAR_BGS.length),
    headphones: r('hp') < 0.24,
    tie: r('tie') < 0.22,
    eyeBags: r('eb') < 0.35,
  };
}

export function pickTalentIdeals(
  seed: string,
  key: string,
  trait: TalentTraitId,
  count: 1 | 2 = 2,
): TalentIdeal[] {
  const meta = TALENT_TRAITS[trait];
  const out: TalentIdeal[] = [];
  const used = new Set<IdeologyAxis>();
  const tryAdd = (axis: IdeologyAxis, target: number) => {
    if (used.has(axis)) return false;
    used.add(axis);
    const snapped = snapIdeologyStep(target);
    const conv: IdeologyStep =
      snapped === 0 ? (target < 0 ? -1 : 1) : snapped;
    out.push({ axis, target: conv });
    return true;
  };

  if (random(seed, `${key}:pref`) < 0.8) {
    const p =
      meta.preferredIdeals[
        Math.floor(random(seed, `${key}:p0`) * meta.preferredIdeals.length)
      ];
    const strong = random(seed, `${key}:pj0`) < 0.45 ? 2 : 1;
    tryAdd(p.axis, Math.sign(p.target) * strong);
  }
  for (let i = 0; i < 16 && out.length < count; i++) {
    if (i === 0 && random(seed, `${key}:pref2`) < 0.55) {
      const p =
        meta.preferredIdeals[
          Math.floor(random(seed, `${key}:p1`) * meta.preferredIdeals.length)
        ];
      const strong = random(seed, `${key}:pj1`) < 0.45 ? 2 : 1;
      tryAdd(p.axis, Math.sign(p.target) * strong);
    } else {
      const axis =
        IDEOLOGY_AXIS_IDS[
          Math.floor(random(seed, `${key}:ax:${i}`) * IDEOLOGY_AXIS_IDS.length)
        ];
      const sign = random(seed, `${key}:sg:${i}`) < 0.5 ? -1 : 1;
      const mag = random(seed, `${key}:mg:${i}`) < 0.42 ? 2 : 1;
      tryAdd(axis, sign * mag);
    }
  }
  return out;
}
