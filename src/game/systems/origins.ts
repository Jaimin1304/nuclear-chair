import { TECHS } from '../content/techs';
import {
  DIMS,
  PACES,
  average,
  clamp,
  round,
  share,
  type GameState,
  type OriginSkill,
} from '../state';
import { originById } from '../content/origins';
import { random } from '../rng';
import { finances } from './market';
import { potential, researchSpeed } from './research';

export const isOrigin = (s: GameState, id: GameState['origin']) =>
  s.origin === id;

export function founderMode(s: GameState) {
  if (!isOrigin(s, 'garage')) return false;
  const f = finances(s);
  const threshold = s.pace === 'standard' ? 3 : 6;
  return (
    f.expense > f.revenue && s.resources.cash / (f.expense - f.revenue) < threshold
  );
}

const need = (ok: unknown, message: string) => {
  if (!ok) throw new Error(message);
};

const news = (s: GameState, text: string) =>
  s.news.unshift({ month: s.month, kind: 'good', text });

export function originSkill(
  s: GameState,
  skill: OriginSkill,
  spend: (cash: number, ap?: number) => void,
) {
  const o = s.originState;
  const p = s.project;
  const generation = s.models.length + 1;
  const cooldown = PACES[s.pace].skillCooldown;
  switch (skill) {
    case 'priority':
      need(isOrigin(s, 'corporate'), '当前起源无法使用这个技能。');
      need(p, '先立项一个模型。');
      need(s.month >= o.skillReadyMonth, '起源技能还在冷却。');
      spend(0, 0);
      p!.work = Math.min(p!.required, p!.work + researchSpeed(s));
      o.priorityMonth = s.month;
      o.skillReadyMonth = s.month + cooldown;
      news(s, '算力优先级已生效：额外推进一回合研发，本回合训练开销减半。');
      break;
    case 'paper':
      need(isOrigin(s, 'university'), '当前起源无法使用这个技能。');
      need(s.month >= o.skillReadyMonth, '起源技能还在冷却。');
      need(
        s.technologies.length + s.models.length > o.publications,
        '先取得一项新科技或发布一个新模型。',
      );
      spend(0);
      o.publications = s.technologies.length + s.models.length;
      o.skillReadyMonth = s.month + cooldown;
      s.resources.talent += 5;
      s.resources.trust += 8;
      s.resources.hype += 12;
      s.resources.cash += 18;
      s.rivals.forEach((r) => {
        r.researchPower += 0.5;
      });
      news(
        s,
        '论文爆了：人才 +5，信任 +8，热度 +12，研究资助 +18M；所有对手研发能力 +0.5。',
      );
      break;
    case 'allIn':
      need(isOrigin(s, 'garage'), '当前起源无法使用这个技能。');
      need(p, '先立项一个模型。');
      need(o.skillGeneration !== generation, '这一代已经使用过起源技能。');
      spend(round(s.resources.cash * 0.3));
      p!.work = Math.min(p!.required, p!.work + p!.required * 0.4);
      DIMS.forEach((d) => {
        p!.potential[d] = clamp(p!.potential[d] + 3, 0, 99);
      });
      o.skillGeneration = generation;
      news(
        s,
        'ALL IN：投入当前现金的 30%，进度 +40%，各项潜力 +3。没有退款按钮。',
      );
      break;
    case 'rogue': {
      need(isOrigin(s, 'hacker'), '当前起源无法使用这个技能。');
      need(p, '先立项一个模型。');
      need(o.skillGeneration !== generation, '这一代已经使用过起源技能。');
      spend(0, 0);
      s.resources.cash += round(p!.setupCost * 0.25);
      p!.trainingMultiplier = 0.45;
      o.skillGeneration = generation;
      const effect = Math.floor(random(s.seed, `rogue:${generation}`) * 4);
      if (effect === 0) p!.safety = clamp(p!.safety - 18);
      if (effect === 1) p!.stability = 0.7;
      if (effect === 2) s.resources.trust -= 12;
      if (effect === 3) {
        p!.weird = true;
        p!.potential.reasoning = clamp(p!.potential.reasoning + 4, 0, 99);
      }
      news(s, '邪道优化：返还 25% 立项费，训练开销 -55%。');
      news(
        s,
        [
          '副作用：安全 -18。',
          '副作用：本代模型服务容量 -30%。',
          '副作用：信任 -12。',
          '副作用：推理潜力 +4，但模型每回合有 20% 概率出现奇怪行为并损失 3 点信任。',
        ][effect],
      );
      break;
    }
    case 'insightReroll':
    case 'insightDiscount':
    case 'insightTech': {
      need(isOrigin(s, 'university'), '当前起源无法使用这个技能。');
      const cost = skill === 'insightTech' ? 2 : 1;
      need(o.insights >= cost, '研究洞见不足。');
      if (skill === 'insightReroll') need(p, '先立项一个模型。');
      if (skill === 'insightDiscount')
        need(!o.nextDiscount, '下一代立项折扣已经准备好了。');
      if (skill === 'insightTech') need(!o.theory, '已解锁跨域理论。');
      spend(0, skill === 'insightTech' ? 1 : 0);
      o.insights -= cost;
      if (skill === 'insightReroll') {
        const before = potential(s, p!.scale, p!.focus);
        o.insightUses++;
        const after = potential(s, p!.scale, p!.focus);
        DIMS.forEach((d) => {
          p!.potential[d] = clamp(
            p!.potential[d] + after[d] - before[d],
            0,
            99,
          );
        });
        news(s, '消耗 1 点洞见：重新抽取了本代研发波动，结果可能变好或变差。');
      }
      if (skill === 'insightDiscount') {
        o.nextDiscount = true;
        news(s, '消耗 1 点洞见：下一次立项成本 -25%。');
      }
      if (skill === 'insightTech') {
        o.theory = true;
        if (p)
          DIMS.forEach((d) => {
            p.potential[d] = clamp(p.potential[d] + 3, 0, 99);
          });
        news(s, '跨域理论已解锁：当前及未来模型所有潜力 +3。');
      }
      break;
    }
    case 'productManager':
      need(
        isOrigin(s, 'university') && !o.productGapClosed,
        '无需重复雇用产品经理。',
      );
      spend(18);
      o.productGapClosed = true;
      s.product += 15;
      news(
        s,
        '我们终于雇了产品经理：产品 +15，大学起源的收入和消费者惩罚解除。',
      );
      break;
    case 'incorporate':
      need(isOrigin(s, 'hacker') && !o.formalized, '无需重复完成公司化。');
      spend(18);
      o.formalized = true;
      s.resources.trust += 15;
      news(
        s,
        '正式公司化完成：信任 +15，融资及监管惩罚解除；信任达到 55 后企业市场恢复正常。',
      );
      break;
    default:
      throw new Error('未知起源技能。');
  }
}

export function breakthrough(s: GameState, field: string) {
  if (
    !isOrigin(s, 'university') ||
    s.originState.breakthroughs.includes(field)
  )
    return;
  s.originState.breakthroughs.push(field);
  s.originState.insights++;
  news(
    s,
    '首次突破技术领域：研究洞见 +1。可以重抽研发、降低立项成本或解锁跨域理论。',
  );
}

export function bailout(s: GameState) {
  if (
    isOrigin(s, 'corporate') &&
    !s.originState.bailoutUsed &&
    s.resources.cash <= 30
  ) {
    s.originState.bailoutUsed = true;
    s.resources.cash += 200;
    news(
      s,
      '集团输血：CFO 沉默了十四秒，又批了 200M。本局唯一一次救援已使用。',
    );
  }
}

export function tickOrigin(s: GameState) {
  if (
    isOrigin(s, 'garage') &&
    random(s.seed, `attrition:${s.month}`) < (founderMode(s) ? 0.06 : 0.05)
  ) {
    s.resources.talent -= 1;
    news(s, '研究员决定休息一下：人才 -1。');
  }
  if (s.models.at(-1)?.weird && random(s.seed, `weird:${s.month}`) < 0.2) {
    s.resources.trust -= 3;
    news(s, '模型开始追问自己为什么存在。客户没有准备好：信任 -3。');
  }
  if (isOrigin(s, 'opensource') && s.originState.contributors > 0) {
    const m = s.models.at(-1);
    if (m)
      m.safety = clamp(
        m.safety + Math.min(2, s.originState.contributors * 0.03),
      );
  }
}

export function originAchievements(s: GameState) {
  const qualifies =
    s.origin === 'corporate'
      ? share(s) > 70
      : s.origin === 'university'
        ? TECHS.every((t) => s.technologies.includes(t.id)) &&
          s.rivals.every((r) => r.coreTechs < TECHS.length)
        : s.origin === 'garage'
          ? s.ending === 'agi'
          : s.origin === 'opensource'
            ? !!s.models.at(-1)?.policy.open &&
              average(s.models.at(-1)!.scores) >
                Math.max(...s.rivals.map((r) => average(r.scores)))
            : s.maxTons >= 10_000_000;
  if (qualifies && !s.originState.achievements.includes(s.origin)) {
    s.originState.achievements.push(s.origin);
    news(s, `起源成就解锁：${originById(s.origin).achievement}`);
  }
}
