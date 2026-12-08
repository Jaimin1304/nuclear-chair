import {
  AGI_TECH_IDS,
  PUBLIC_TECHS,
  SYNTHETIC_MIND_ID,
  countAgiTechs,
  countSecurityTechs,
  hackFailureChance,
  techBonus,
  techById,
} from '../content/techs';
import { isOpenGrassroots, shiftIdeology } from '../content/ideology';
import {
  DIRECT_ACTION_EVENT_ID,
  SYNTH_PROPOSAL_EVENT_ID,
} from '../content/story-events';
import {
  DIMS,
  PACES,
  average,
  clamp,
  round,
  share,
  type GameState,
  type OriginSkill,
  type Segment,
} from '../state';
import { originById } from '../content/origins';
import { random } from '../rng';
import { finances } from './market';
import { dimCeiling, eraCostMultiplier, potential, researchSpeed } from './research';
import {
  playerStaff,
  recycleDepartingEquity,
  syncTalentMetrics,
} from './talents';

export const DIRECT_ACTION_CASH_RATE = 0.15;
export const DIRECT_ACTION_CASH_MIN = 20;
export const DIRECT_ACTION_SUCCESS_TRUST_DROP = 12;
export const DIRECT_ACTION_FAIL_TRUST_DROP = 20;

/**
 * Computes exact Direct Action cash extraction for a target rival:
 * - Takes 15% of target cash with a $20M floor.
 * - Any target holding strictly less than $20M is wiped out into immediate bankruptcy!
 */
export function directActionCashPreview(rivalCash: number): {
  stolen: number;
  bankrupts: boolean;
} {
  const cash = Math.max(0, round(rivalCash));
  if (cash < DIRECT_ACTION_CASH_MIN) {
    return { stolen: Math.floor(cash), bankrupts: true };
  }
  return {
    stolen: Math.max(
      DIRECT_ACTION_CASH_MIN,
      Math.round(cash * DIRECT_ACTION_CASH_RATE),
    ),
    bankrupts: false,
  };
}

/** Eliminates a bankrupted rival, frees all its staff to the talent pool, and re-normalizes market shares to 100%. */
export function eliminateRival(s: GameState, rivalId: string): number {
  s.rivals = s.rivals.filter((x) => x.id !== rivalId);
  let released = 0;
  for (const t of s.talents) {
    if (t.employer === rivalId) {
      t.formerEmployer = rivalId;
      t.employer = 'pool';
      t.salary = 0;
      t.equity = 0;
      t.satisfaction = 58;
      t.cooldownUntil = s.month;
      released++;
    }
  }
  const activeIds = ['player', ...s.rivals.map((x) => x.id)];
  for (const seg of ['developers', 'consumers', 'enterprise'] as Segment[]) {
    delete s.market[seg][rivalId];
    for (const key of Object.keys(s.market[seg])) {
      if (!activeIds.includes(key)) delete s.market[seg][key];
    }
    const sum = activeIds.reduce((acc, id) => acc + (s.market[seg][id] ?? 0), 0);
    if (sum > 0) {
      for (const id of activeIds) {
        s.market[seg][id] = ((s.market[seg][id] ?? 0) * 100) / sum;
      }
    } else {
      const even = 100 / Math.max(1, activeIds.length);
      for (const id of activeIds) s.market[seg][id] = even;
    }
  }
  return released;
}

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
  rivalId?: string,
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
    case 'tapeout':
      need(isOrigin(s, 'chipmaker'), '当前起源无法使用这个技能。');
      need(s.month >= o.skillReadyMonth, '起源技能还在冷却。');
      spend(18, 0);
      s.resources.compute += 14;
      o.tapeoutMonth = s.month;
      o.skillReadyMonth = s.month + cooldown;
      if (p) {
        p.potential.efficiency = clamp(
          p.potential.efficiency + 4,
          0,
          dimCeiling(s, 'efficiency'),
        );
      }
      shiftIdeology(s.ideology, { governance: 1 });
      news(
        s,
        '流片特供落地：自研加速卡算力 +14，本回合训练费 -40%（在研效率潜力 +4）。',
      );
      break;
    case 'alpha': {
      need(isOrigin(s, 'quant'), '当前起源无法使用这个技能。');
      need(s.month >= o.skillReadyMonth, '起源技能还在冷却。');
      spend(0, 1);
      const gain = Math.round(42 * (0.72 + eraCostMultiplier(s) * 0.35));
      s.resources.cash += gain;
      s.resources.hype = clamp(s.resources.hype - 4);
      if (p) {
        p.work = Math.max(0, round(p.work - p.required * 0.1));
      }
      o.skillReadyMonth = s.month + cooldown;
      shiftIdeology(s.ideology, { mission: 1 });
      news(
        s,
        `量化套利收割：抽调集群跑高频策略入账 +$${gain}M，热度 -4${p ? '，在研进度 -10%' : ''}。`,
      );
      break;
    }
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
      s.talentBonus = round((s.talentBonus ?? 0) + 4);
      for (const emp of playerStaff(s)) {
        emp.satisfaction = clamp(emp.satisfaction + 4);
      }
      syncTalentMetrics(s);
      s.resources.trust += 8;
      s.resources.hype += 12;
      s.resources.cash += 18;
      shiftIdeology(s.ideology, { mission: -1, openness: -1 });
      s.rivals.forEach((r) => {
        r.researchPower += 0.5;
      });
      news(
        s,
        '论文爆了：团队士气 +4、学术人才声望 +4，信任 +8，热度 +12，资助 +18M；对手研发 +0.5。',
      );
      break;
    case 'allIn':
      need(isOrigin(s, 'garage'), '当前起源无法使用这个技能。');
      need(p, '先立项一个模型。');
      need(o.skillGeneration !== generation, '这一代已经使用过起源技能。');
      spend(round(s.resources.cash * 0.3));
      p!.work = Math.min(p!.required, p!.work + p!.required * 0.4);
      DIMS.forEach((d) => {
        p!.potential[d] = clamp(p!.potential[d] + 3, 0, dimCeiling(s, d));
      });
      o.skillGeneration = generation;
      shiftIdeology(s.ideology, { pacing: 1 });
      news(
        s,
        'ALL IN：投入当前现金的 30%，进度 +40%，各项潜力 +3。没有退款按钮。',
      );
      break;
    case 'directAction': {
      need(isOrigin(s, 'hacker'), '当前起源无法使用这个技能。');
      need(
        !o.formalized,
        '已正式正规化，主动技能已变更为「邪道优化」，无法再发起直接行动。',
      );
      need(
        s.month >= o.skillReadyMonth,
        `直接行动还在冷却中（剩余 ${o.skillReadyMonth - s.month} 回合）。`,
      );
      const target = s.rivals.find((r) => r.id === rivalId);
      need(target, '请选择一家目标竞争对手公司。');
      need(
        !isOpenGrassroots(target!.ideology),
        '黑客守则：不能对同时具备「开源普惠」与「草根平权」理念的公司发起直接行动。',
      );
      spend(0, 1);

      const r = target!;
      const targetLabel = r.nameZh ?? r.name;
      const securityTechCount = countSecurityTechs(r.technologies);
      const failChance = hackFailureChance(r.technologies);
      const failRoll = random(
        s.seed,
        `direct:fail:${r.id}:${s.month}:${s.history.length}`,
      );
      const failed = failChance > 0 && failRoll < failChance;

      if (failed) {
        // Failed breach: ZERO benefits, sharp trust plunge, and 1 random employee gets arrested!
        const selfTrustDrop = DIRECT_ACTION_FAIL_TRUST_DROP;
        s.resources.trust = round(clamp(s.resources.trust - selfTrustDrop));
        o.skillReadyMonth = s.month + PACES[s.pace].directActionCooldown;

        const staff = playerStaff(s);
        let arrestedTalentName: string | null = null;
        let arrestedTalentNameEn: string | null = null;
        let arrestedTalentRole: GameState['talents'][number]['role'] | null =
          null;
        let arrestedTalentLevel: number | null = null;

        if (staff.length > 0) {
          const victimIdx = Math.floor(
            random(
              s.seed,
              `direct:arrest:${r.id}:${s.month}:${s.history.length}`,
            ) * staff.length,
          );
          const victim = staff[victimIdx];
          recycleDepartingEquity(s, victim.equity);
          s.talents = s.talents.filter((x) => x.id !== victim.id);
          arrestedTalentName = victim.name;
          arrestedTalentNameEn = victim.nameEn;
          arrestedTalentRole = victim.role;
          arrestedTalentLevel = victim.level;
          syncTalentMetrics(s);
        }

        s.directActionReport = {
          month: s.month,
          outcome: 'failed',
          targetId: r.id,
          targetName: r.name,
          targetNameZh: targetLabel,
          securityTechCount,
          failChance,
          stolenCash: 0,
          targetBankrupted: false,
          releasedStaffCount: 0,
          leakedTechId: null,
          leakedTechName: null,
          leakedTechNameEn: null,
          recipientsCount: 0,
          targetTrustDrop: 0,
          prResponse: 'none',
          prTrustDelta: 0,
          prHypeDelta: 0,
          selfTrustDrop,
          selfHypeGain: 0,
          arrestedTalentName,
          arrestedTalentNameEn,
          arrestedTalentRole,
          arrestedTalentLevel,
        };

        const pct = Math.round(failChance * 100);
        s.news.unshift({
          month: s.month,
          kind: 'warning',
          rivalId: r.id,
          text: `🚨 直接行动失败！突袭【${targetLabel}】撞上 ${securityTechCount}/4 安全科技防线（失败率 ${pct}%），一无所获！我方信任骤降 -${selfTrustDrop}${arrestedTalentName ? `，核心成员 ${arrestedTalentName}（Lv.${arrestedTalentLevel}）被警方抓获带走` : ''}！`,
        });

        if (s.eventId !== SYNTH_PROPOSAL_EVENT_ID) {
          if (!s.eventResolved && s.eventId && s.eventId !== DIRECT_ACTION_EVENT_ID) {
            s.queuedEventId = s.queuedEventId ?? s.eventId;
          }
          s.eventId = DIRECT_ACTION_EVENT_ID;
          s.eventResolved = false;
        }
        break;
      }

      delete r.allyUntil;

      // 1. Transfer 15% of target cash (minimum $20M; targets holding < $20M go bankrupt & exit!)
      const { stolen, bankrupts } = directActionCashPreview(r.cash);
      r.cash = bankrupts ? 0 : round(Math.max(0, r.cash - stolen));
      s.resources.cash = round(s.resources.cash + stolen);

      // 2. Force-disclose 1 random public technology from target to EVERY surviving company in the game
      const publicOwned = r.technologies.filter(
        (id) => id !== SYNTHETIC_MIND_ID && !!techById(id),
      );
      const otherRivals = s.rivals.filter((other) => other.id !== r.id);
      const unshared = publicOwned.filter(
        (id) =>
          !s.technologies.includes(id) ||
          otherRivals.some((other) => !other.technologies.includes(id)),
      );
      const pool = unshared.length > 0 ? unshared : publicOwned;
      let leakedTechId: string | null = null;
      let leakedTechName: string | null = null;
      let leakedTechNameEn: string | null = null;
      let recipientsCount = 0;

      if (pool.length > 0) {
        leakedTechId =
          pool[
            Math.floor(
              random(s.seed, `direct:tech:${r.id}:${s.month}:${s.history.length}`) *
                pool.length,
            )
          ];
        const tMeta = techById(leakedTechId)!;
        leakedTechName = tMeta.name;
        leakedTechNameEn = tMeta.nameEn;

        if (!s.technologies.includes(leakedTechId)) {
          s.technologies.push(leakedTechId);
          recipientsCount++;
          if (s.project) {
            if (tMeta.effects?.safety) {
              s.project.safety = clamp(s.project.safety + tMeta.effects.safety);
            }
            for (const d of DIMS) {
              s.project.potential[d] = clamp(
                s.project.potential[d] + techBonus(tMeta, d),
                0,
                dimCeiling(s, d),
              );
            }
          }
          if (
            countAgiTechs(s) === AGI_TECH_IDS.length &&
            s.allAgiUnlockedMonth === null
          ) {
            s.allAgiUnlockedMonth = s.month;
          }
        }
        for (const other of otherRivals) {
          if (!other.technologies.includes(leakedTechId)) {
            other.technologies.push(leakedTechId);
            other.coreTechs = other.technologies.length;
            recipientsCount++;
          }
        }
      }

      // 3. Target either collapses into bankruptcy (< $20M) or suffers trust drop + PR crisis event
      let targetTrustDrop = 14;
      let prResponse: 'apologize' | 'deny' | 'bankrupt' = 'deny';
      let prTrustDelta = 0;
      let prHypeDelta = 0;
      let releasedStaffCount = 0;

      if (bankrupts) {
        targetTrustDrop = Math.round(r.trust);
        prResponse = 'bankrupt';
        releasedStaffCount = eliminateRival(s, r.id);
      } else {
        r.trust = clamp(r.trust - targetTrustDrop, 5, 100);
        const apologyProb = clamp(
          0.38 +
            (r.ideology.pacing <= 0 ? 0.18 : 0) +
            (r.trust >= 50 ? 0.12 : 0) +
            (r.aggressiveness <= 0.7 ? 0.14 : 0),
          0.2,
          0.85,
        );
        prResponse =
          random(s.seed, `direct:pr:${r.id}:${s.month}:${s.history.length}`) <
          apologyProb
            ? 'apologize'
            : 'deny';
        prTrustDelta = prResponse === 'apologize' ? 6 : -4;
        prHypeDelta = prResponse === 'apologize' ? 10 : 4;
        r.trust = clamp(r.trust + prTrustDelta, 5, 100);
        r.hype = clamp(r.hype + prHypeDelta, 5, 100);
      }

      // 4. Hacker Collective self cost & reward + long cooldown
      const selfTrustDrop = DIRECT_ACTION_SUCCESS_TRUST_DROP;
      const selfHypeGain = 16;
      s.resources.trust = round(clamp(s.resources.trust - selfTrustDrop));
      s.resources.hype = round(clamp(s.resources.hype + selfHypeGain));
      o.skillReadyMonth = s.month + PACES[s.pace].directActionCooldown;
      shiftIdeology(s.ideology, { openness: -1, governance: -1, pacing: 1 });

      s.directActionReport = {
        month: s.month,
        outcome: 'success',
        targetId: r.id,
        targetName: r.name,
        targetNameZh: targetLabel,
        securityTechCount,
        failChance,
        stolenCash: stolen,
        targetBankrupted: bankrupts,
        releasedStaffCount,
        leakedTechId,
        leakedTechName,
        leakedTechNameEn,
        recipientsCount,
        targetTrustDrop,
        prResponse,
        prTrustDelta,
        prHypeDelta,
        selfTrustDrop,
        selfHypeGain,
        arrestedTalentName: null,
        arrestedTalentNameEn: null,
        arrestedTalentRole: null,
        arrestedTalentLevel: null,
      };

      // Broadcast global event to ALL companies
      s.news.unshift({
        month: s.month,
        kind: 'warning',
        rivalId: r.id,
        text: `⚡ 直接行动！【${targetLabel}】遭入侵提取 $${stolen}M${bankrupts ? '（现金不足 $20M，直接破产出局！）' : ''}${leakedTechName ? `，核心科技【${leakedTechName}】被强制向全行业公开（${recipientsCount} 家公司同步获得）` : '（对方暂无可公开科技）'}！我方信任 -${selfTrustDrop}、热度 +${selfHypeGain}。`,
      });
      if (bankrupts) {
        s.news.unshift({
          month: s.month,
          kind: 'warning',
          text: `💀 ${targetLabel} 资金链彻底断裂，宣布破产清算并永久退出 AI 竞速！${releasedStaffCount > 0 ? `旗下 ${releasedStaffCount} 名员工已重返公共人才池。` : ''}`,
        });
      } else {
        s.news.unshift({
          month: s.month,
          kind: 'rival',
          rivalId: r.id,
          text:
            prResponse === 'apologize'
              ? `${r.name} 触发公关危机事件：选择正面应对并向客户真诚道歉，信任回升 +${prTrustDelta}、热度 +${prHypeDelta}！`
              : `${r.name} 触发公关危机事件：强硬否认并发布律师函，信任再降 ${prTrustDelta}、热度 +${prHypeDelta}。`,
        });
      }

      // Surface the global hack-disclosure broadcast event modal immediately (preserving prior non-synth event!)
      if (s.eventId !== SYNTH_PROPOSAL_EVENT_ID) {
        if (!s.eventResolved && s.eventId && s.eventId !== DIRECT_ACTION_EVENT_ID) {
          s.queuedEventId = s.queuedEventId ?? s.eventId;
        }
        s.eventId = DIRECT_ACTION_EVENT_ID;
        s.eventResolved = false;
      }
      break;
    }
    case 'rogue': {
      need(isOrigin(s, 'hacker'), '当前起源无法使用这个技能。');
      need(
        o.formalized,
        '正式正规化后才解锁「邪道优化」；当前可使用「直接行动」。',
      );
      need(p, '先立项一个模型。');
      need(o.skillGeneration !== generation, '这一代已经使用过起源技能。');
      spend(0, 0);
      s.resources.cash += round(p!.setupCost * 0.25);
      p!.trainingMultiplier = 0.45;
      o.skillGeneration = generation;
      shiftIdeology(s.ideology, { pacing: 1 });
      const effect = Math.floor(random(s.seed, `rogue:${generation}`) * 4);
      if (effect === 0) p!.safety = clamp(p!.safety - 18);
      if (effect === 1) p!.stability = 0.7;
      if (effect === 2) s.resources.trust -= 12;
      if (effect === 3) {
        p!.weird = true;
        p!.potential.reasoning = clamp(
          p!.potential.reasoning + 4,
          0,
          dimCeiling(s, 'reasoning'),
        );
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
            dimCeiling(s, d),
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
            p.potential[d] = clamp(p.potential[d] + 3, 0, dimCeiling(s, d));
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
      shiftIdeology(s.ideology, { mission: 1 });
      news(
        s,
        '我们终于雇了产品经理：产品 +15，大学起源的收入和消费者惩罚解除。',
      );
      break;
    case 'incorporate':
      need(isOrigin(s, 'hacker') && !o.formalized, '无需重复完成公司化。');
      spend(28);
      o.formalized = true;
      o.skillReadyMonth = s.month;
      s.resources.trust += 15;
      shiftIdeology(s.ideology, { pacing: -1, governance: 1 });
      news(
        s,
        '正式正规化完成：信任 +15，已解锁「融资续命」，主动技能由「直接行动」变更为「邪道优化」，暗网审查与监管惩罚解除；信任达到 60 后开放企业市场。',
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
  if (isOrigin(s, 'chipmaker')) {
    const shortage = s.environment.gpu > 1.05;
    const dividend = shortage ? 20 : 10;
    s.resources.cash += dividend;
    if (shortage) {
      news(s, `自研晶圆厂卖卡暴赚：GPU 紧缺红利 +$${dividend}M。`);
    }
  }
  if (isOrigin(s, 'quant')) {
    const drawdown = random(s.seed, `quant:alpha:${s.month}`) < 0.15;
    const delta = drawdown ? -5 : 7;
    s.resources.cash += delta;
    if (drawdown) {
      s.news.unshift({
        month: s.month,
        kind: 'warning',
        text: '量化策略小幅回撤：自营盘亏损 -$5M。',
      });
    }
  }
  if (
    isOrigin(s, 'hacker') &&
    !s.originState.formalized &&
    s.month % 5 === 0
  ) {
    s.resources.trust = clamp(s.resources.trust - 2);
    s.news.unshift({
      month: s.month,
      kind: 'warning',
      text: '暗网风控排查：因尚未正式公司化，外界疑虑加深（信任 -2）。',
    });
  }
  if (
    isOrigin(s, 'garage') &&
    random(s.seed, `attrition:${s.month}`) < (founderMode(s) ? 0.06 : 0.05)
  ) {
    const staff = playerStaff(s);
    if (staff.length > 0) {
      const tired =
        staff[Math.floor(random(s.seed, `attrition:who:${s.month}`) * staff.length)];
      tired.satisfaction = clamp(tired.satisfaction - 6);
      syncTalentMetrics(s);
      news(s, `连续加班让 ${tired.name} 有点疲惫：满意度 -6。`);
    }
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
      : s.origin === 'chipmaker'
        ? s.resources.compute >= 120 &&
          s.models.some((m) => average(m.scores) >= 80)
        : s.origin === 'university'
          ? PUBLIC_TECHS.every((t) => s.technologies.includes(t.id)) &&
            s.rivals.every((r) => r.coreTechs < PUBLIC_TECHS.length)
          : s.origin === 'quant'
            ? s.models.some(
                (m) =>
                  (m.policy.open || m.policy.price === 'low') &&
                  average(m.scores) >= 78 &&
                  m.scores.efficiency >= 80,
              )
            : s.origin === 'garage'
              ? s.ending === 'agi' ||
                s.ending === 'synth_utopia' ||
                s.ending === 'synth_mixed' ||
                s.ending === 'synth_dystopia'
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
