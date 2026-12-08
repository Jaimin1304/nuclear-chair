import {
  END_DATE,
  PACES,
  START_DATE,
  clamp,
  type GameState,
  type Pace,
  type Report,
} from './state';
import { hash } from './rng';
import type { Locale } from '../i18n';

export const GAME_TITLE = {
  zh: '核椅畏：AI大亨模拟器',
  en: 'NUCLEAR CHAIR: An AGI Odyssey',
};

export const MIN_TNT = 10;
export const MAX_TNT = 50_000_000;

/** Logarithmic yield: index 0 = 10 t TNT, index 100 = 50 Mt TNT. */
export const tntYield = (index: number) =>
  Math.min(
    MAX_TNT,
    Math.max(
      MIN_TNT,
      Math.round(
        MIN_TNT *
          (MAX_TNT / MIN_TNT) **
            (clamp(Number.isFinite(index) ? index : 0) / 100),
      ),
    ),
  );

export function yieldParts(tons: number, locale: Locale) {
  const value = Math.max(0, tons);
  const divisor =
    locale === 'zh'
      ? value >= 10_000
        ? 10_000
        : 1
      : value >= 1_000_000
        ? 1_000_000
        : value >= 1000
          ? 1000
          : 1;
  return {
    value: new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : 'en', {
      maximumFractionDigits: divisor === 1 ? 0 : 2,
    }).format(value / divisor),
    unit:
      locale === 'zh'
        ? divisor === 10_000
          ? '万吨 TNT'
          : '吨 TNT'
        : divisor === 1_000_000
          ? 'Mt TNT'
          : divisor === 1000
            ? 'kt TNT'
            : 't TNT',
  };
}

export const formatYield = (tons: number, locale: Locale) => {
  const p = yieldParts(tons, locale);
  return `${p.value} ${p.unit}`;
};

export function yieldAnalogy(index: number, tons: number, locale: Locale): string {
  const chairs = Math.max(1, Math.round(tons / 12));
  const chairsText = new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : 'en').format(
    chairs,
  );
  if (index < 20)
    return locale === 'zh'
      ? '≈ 1 枚受潮小摔炮 · 椅子稳如泰山'
      : '≈ 1 damp party popper · chairs unbothered';
  if (index < 40)
    return locale === 'zh'
      ? '≈ 隔壁装修电钻 · 咖啡微微起皱'
      : '≈ mild desk rattle · coffee slightly rippled';
  if (index < 60)
    return locale === 'zh'
      ? `≈ 震歪 ${chairsText} 把人体工学椅`
      : `≈ tilted ${chairsText} ergonomic chairs`;
  if (index < 75)
    return locale === 'zh'
      ? `≈ 震翻 ${chairsText} 把办公椅 · 投资人连夜改群名`
      : `≈ flipped ${chairsText} office chairs · VCs rewriting decks`;
  if (index < 90)
    return locale === 'zh'
      ? `≈ ${Math.round(index * 1.2)} 椅吨 · 竞品连夜加开发电厂`
      : `≈ ${Math.round(index * 1.2)} chair-tons · rivals firing up backup plants`;
  return locale === 'zh'
    ? `≈ 沙皇级核椅 · 震碎 ${chairsText} 把椅子`
    : `≈ Tsar Chair · shattered ${chairsText} chairs worldwide`;
}

export function blastTierLabel(index: number, locale: Locale): string {
  if (index < 20) return locale === 'zh' ? '哑弹快讯' : 'DUD ALERT';
  if (index < 40) return locale === 'zh' ? '微风拂椅' : 'MILD SIGNAL';
  if (index < 60) return locale === 'zh' ? '咖啡起浪' : 'COFFEE SHAKEN';
  if (index < 75) return locale === 'zh' ? '坐姿不稳' : 'POSTURE WARNING';
  if (index < 90) return locale === 'zh' ? '核椅危急' : 'CRITICAL CHAIR EVENT';
  if (index < 100) return locale === 'zh' ? '三家连翻' : 'TRIPLE CHAIR FLIP';
  return locale === 'zh' ? '沙皇核椅' : 'TSAR CHAIR · 50MT';
}

export function stickerCaption(r: Report, locale: Locale): string {
  if (r.index < 20)
    return locale === 'zh' ? '就这？我椅子都没动' : 'THAT IT? STILL SITTING';
  if (r.index < 45)
    return locale === 'zh' ? '咖啡晃了一下' : 'MY COFFEE SHOOK';
  if (r.index < 65)
    return locale === 'zh' ? '有点东西，扶稳扶手' : 'HOLDING THE ARMRESTS';
  if (r.index < 85)
    return locale === 'zh' ? '仿佛看见核弹爆炸' : 'I SAW A NUKE OUTSIDE';
  return locale === 'zh' ? '我彻底失去坐姿了' : 'POSTURE: OBLITERATED';
}

export interface FakeComment {
  handle: string;
  tag: 'X' | 'HN' | 'WB';
  text: string;
}

export function generateComments(
  r: Report,
  locale: Locale,
  victimName?: string,
): FakeComment[] {
  const pick = <T,>(items: T[], salt: string): T =>
    items[hash(`${r.id}:${salt}`) % items.length];

  const pool: FakeComment[] = [];
  const target = victimName ?? (locale === 'zh' ? '友商' : 'rivals');

  if (r.index < 25) {
    pool.push(
      locale === 'zh'
        ? { handle: '@bench_bro', tag: 'X', text: '发布会 PPT 的含金量超过了模型权重本身。' }
        : { handle: '@bench_bro', tag: 'X', text: 'The keynote slides scored higher than the actual weights.' },
      locale === 'zh'
        ? { handle: '@财务老张', tag: 'WB', text: '看完了，谢谢，我的血压比核爆当量高。' }
        : { handle: '@cfo_watching', tag: 'HN', text: 'We burned GPU hours for a polite breeze.' },
    );
  } else if (r.index >= 85) {
    pool.push(
      locale === 'zh'
        ? { handle: '@深夜训卡人', tag: 'WB', text: `刚打开跑分表，我瘫坐在椅子上仿佛看见核弹爆炸，${target} 今晚别睡了。` }
        : { handle: '@late_night_ml', tag: 'X', text: `Slumped right into my chair. Someone check on ${target} tonight.` },
      locale === 'zh'
        ? { handle: '@agi_in_6mo', tag: 'HN', text: '距离 AGI 还是六个月，但这次我真的把简历更新了。' }
        : { handle: '@agi_in_6mo', tag: 'HN', text: 'Still 6 months from AGI, yet I just updated my resume anyway.' },
    );
  }

  if (r.open && r.price === 'low') {
    pool.push(
      locale === 'zh'
        ? { handle: '@gpu_poor', tag: 'X', text: '凌晨三点爬起来 git clone，我的 4090 正在尖叫着感谢你！' }
        : { handle: '@gpu_poor', tag: 'X', text: 'Woke up at 3am to git clone. My consumer GPU is weeping tears of joy.' },
    );
  } else if (r.open) {
    pool.push(
      locale === 'zh'
        ? { handle: '@开源布道者', tag: 'HN', text: '居然真把权重放出来了？闭源厂商连夜改名为“战略开放”。' }
        : { handle: '@weights_free', tag: 'HN', text: 'Actual weights dropped. Closed labs scrambling to redefine "open".' },
    );
  } else if (r.price === 'premium') {
    pool.push(
      locale === 'zh'
        ? { handle: '@indie_dev', tag: 'X', text: '确实很聪明，看了一眼 API 价格后我决定自己写代码。' }
        : { handle: '@indie_dev', tag: 'X', text: 'Brilliant model. Saw the API pricing and decided to code by hand.' },
    );
  } else if (r.price === 'low') {
    pool.push(
      locale === 'zh'
        ? { handle: '@套壳大王', tag: 'WB', text: '这价格小数点是不是放错地方了？我先把缓存全关了！' }
        : { handle: '@wrapper_ceo', tag: 'X', text: 'Did they misplace a decimal on token pricing? Deleting my cache rn.' },
    );
  }

  if (r.safety < 50) {
    pool.push(
      locale === 'zh'
        ? { handle: '@vibe_ops', tag: 'X', text: '它三秒帮我修好了 Bug，顺便把生产数据库优化成了空的。' }
        : { handle: '@vibe_ops', tag: 'X', text: 'Fixed my bug in 3 seconds and kindly optimized prod DB to zero bytes.' },
    );
  }

  if (r.earlyRelease) {
    pool.push(
      locale === 'zh'
        ? { handle: '@红队打工人', tag: 'WB', text: '闻到了提前抢跑的糊味，模型回答完还顺便问我今天周几。' }
        : { handle: '@redteam_dan', tag: 'HN', text: 'You can smell the 65% checkpoint. Bold of them to ship mid-epoch.' },
    );
  }

  if (r.scores.coding >= 72) {
    pool.push(
      locale === 'zh'
        ? { handle: '@全栈摸鱼侠', tag: 'HN', text: '它一把写完了我一周的 PR，现在我在帮它泡咖啡。' }
        : { handle: '@ship_fast', tag: 'HN', text: 'It one-shotted my entire sprint. I am now its junior reviewer.' },
    );
  }
  if (r.scores.agent >= 72) {
    pool.push(
      locale === 'zh'
        ? { handle: '@行政小王', tag: 'WB', text: '给 Agent 开了权限，它刚替全公司团购了防震人体工学椅。' }
        : { handle: '@ops_lead', tag: 'X', text: 'Gave the agent tool access and it immediately ordered shockproof chairs.' },
    );
  }
  if (r.scores.multimodal >= 72) {
    pool.push(
      locale === 'zh'
        ? { handle: '@设计师阿强', tag: 'X', text: '它终于分清了猫、烤面包机和我们老板的发型。' }
        : { handle: '@pixel_maya', tag: 'X', text: 'It can finally tell apart a cat, a toaster, and our CEO.' },
    );
  }

  const fallbacks: FakeComment[] =
    locale === 'zh'
      ? [
          { handle: '@科技吃瓜bot', tag: 'WB', text: `${r.name} 刚发完，朋友圈一半人已经在转发椅子表情包了。` },
          { handle: '@vc_intern', tag: 'X', text: '刚问合伙人怎么看，他说“再投一轮吧，椅子还没烂”。' },
          { handle: '@strawberry_r', tag: 'HN', text: '实测能解奥数，但请先让我数一下草莓里有几个 r。' },
        ]
      : [
          { handle: '@ai_news_bot', tag: 'X', text: `${r.name} dropped and half my timeline is already chair memes.` },
          { handle: '@vc_intern', tag: 'X', text: 'Asked our partner for thoughts. He sighed and wired another check.' },
          { handle: '@strawberry_r', tag: 'HN', text: 'Solves Olympiad math, still checking how many r’s in strawberry.' },
        ];

  while (pool.length < 2) {
    const candidate = pick(fallbacks, `fb-${pool.length}`);
    if (!pool.some((c) => c.handle === candidate.handle)) pool.push(candidate);
    else pool.push(fallbacks[pool.length % fallbacks.length]);
  }

  const first = pool[0];
  const rest = pool.slice(1);
  const second = pick(rest, 'second');
  return [first, second];
}

export const paceConfig = (pace: Pace = 'standard') => PACES[pace];

export const duration = (s: Pick<GameState, 'pace' | 'campaign'>) =>
  s.campaign?.durationTurns ?? PACES[s.pace].turns;

export function dateAtTurn(
  turn: number,
  pace: Pace = 'standard',
  startDate = START_DATE,
) {
  const stepMonths = PACES[pace].monthsPerTurn;
  const date = new Date(`${startDate}T00:00:00.000Z`);
  date.setUTCMonth(date.getUTCMonth() + (turn - 1) * stepMonths);
  return date.toISOString().slice(0, 10);
}

export function dateLabel(
  turn: number,
  pace: Pace = 'standard',
  startDate = START_DATE,
) {
  const iso = dateAtTurn(turn, pace, startDate);
  if (pace === 'epic') return iso.slice(0, 7);
  const year = iso.slice(0, 4);
  const month = Number(iso.slice(5, 7));
  const q = Math.floor((month - 1) / 3) + 1;
  return `${year} Q${q}`;
}

export function turnTag(turn: number, pace: Pace = 'standard') {
  return `${PACES[pace].unitEn}${String(turn).padStart(2, '0')}`;
}

export function turnUnit(pace: Pace, locale: Locale) {
  if (locale === 'zh') return pace === 'standard' ? '季度' : '个月';
  return pace === 'standard' ? 'quarters' : 'months';
}

export function gameDate(s: GameState) {
  const finished =
    s.month === duration(s) && s.ending && s.ledger.at(-1)?.month === s.month;
  if (finished) return s.campaign.endDate ?? END_DATE;
  return dateAtTurn(s.month, s.pace, s.campaign.startDate);
}

export function gameDateLabel(s: GameState) {
  const finished =
    s.month === duration(s) && s.ending && s.ledger.at(-1)?.month === s.month;
  if (finished) return s.pace === 'standard' ? '2036 Q1' : '2036-01';
  return dateLabel(s.month, s.pace, s.campaign.startDate);
}
