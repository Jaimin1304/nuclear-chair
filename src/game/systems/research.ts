import {
  DIMS,
  PACES,
  average,
  clamp,
  type GameState,
  type Scale,
  type Scores,
} from '../state';
import { TECHS, techBonus } from '../content/techs';
import { technologyEffects } from './technology';
import { random } from '../rng';
import { founderMode } from './origins';

export const SCALES = {
  small: {
    name: '小步快跑',
    cost: 18,
    work: 68,
    bonus: 8,
    description: '低成本快速试水',
  },
  medium: {
    name: '主流规模',
    cost: 42,
    work: 115,
    bonus: 18,
    description: '能力与成本平衡',
  },
  moon: {
    name: '登月计划',
    cost: 78,
    work: 175,
    bonus: 29,
    description: '赌一颗大的',
  },
};

export const researchCost = (s: GameState, scale: Scale) =>
  Math.round(
    SCALES[scale].cost *
      s.environment.gpu *
      (s.technologies.includes('distill') ? 0.8 : 1) *
      (s.originState.nextDiscount ? 0.75 : 1) *
      technologyEffects(s).researchCost,
  );

export const researchSpeed = (s: GameState) =>
  (24 +
    s.resources.talent * 0.65 +
    s.resources.compute * 0.22 +
    Math.min(45, s.originState.contributors * 0.35)) *
  PACES[s.pace].speedMultiplier *
  (founderMode(s) ? 1.2 : 1) *
  technologyEffects(s).researchSpeed;

export function potential(s: GameState, scale: Scale, focus: string[]): Scores {
  const old = s.models.at(-1)?.scores;
  const best = Math.max(...s.rivals.map((r) => average(r.scores)));
  const catchup = old && best - average(old) > 12 ? 4 : 0;
  return Object.fromEntries(
    DIMS.map((d) => {
      const tech = TECHS.filter((t) => s.technologies.includes(t.id)).reduce(
        (n, t) => n + techBonus(t, d),
        0,
      );
      const jitter =
        random(
          s.seed,
          `research:${s.models.length}:${d}:${s.originState.insightUses}`,
        ) *
          8 -
        4;
      return [
        d,
        clamp(
          Math.round(
            19 +
              (old?.[d] ?? 20) * 0.48 +
              SCALES[scale].bonus +
              s.resources.talent * 0.22 +
              tech +
              (s.originState.theory ? 3 : 0) +
              (focus.includes(d) ? 10 : 0) +
              jitter +
              catchup,
          ),
          10,
          99,
        ),
      ];
    }),
  ) as Scores;
}

export function projectedScores(s: GameState): Scores | null {
  const p = s.project;
  if (!p) return null;
  const readiness = clamp(p.work / p.required, 0, 1);
  return Object.fromEntries(
    DIMS.map((d) => [
      d,
      Math.round(clamp(p.potential[d] * (0.55 + 0.45 * readiness), 0, 99)),
    ]),
  ) as Scores;
}

export const agiReadiness = (s: GameState) => {
  const m = s.models.at(-1);
  return [
    {
      name: '推理突破',
      ready: !!m && m.scores.reasoning >= 90,
      hint: '已发布模型推理 ≥90',
    },
    {
      name: '长程自主行动',
      ready: !!m && m.scores.agent >= 88,
      hint: '已发布模型 Agent ≥88',
    },
    {
      name: '自主学习',
      ready: s.technologies.includes('learning'),
      hint: '解锁自主学习科技',
    },
    {
      name: '跨域泛化',
      ready:
        s.technologies.includes('general') &&
        !!m &&
        m.scores.multimodal >= 78 &&
        m.scores.coding >= 78,
      hint: '泛化科技 + 编程、多模态 ≥78',
    },
    {
      name: '安全与信任',
      ready: !!m && m.safety >= 80 && s.resources.trust >= 65,
      hint: '安全 ≥80，信任 ≥65',
    },
  ];
};
