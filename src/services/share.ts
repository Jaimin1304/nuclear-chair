import { translator, type Locale } from '../i18n';
import {
  rivalCompanyName,
  rivalProfile,
} from '../game/content/rival-profiles';
import { DIMS, LABELS, PACES, share, type GameState, type Report } from '../game/state';
import { originById } from '../game/content/origins';
import {
  IDEOLOGY_AXES,
  IDEOLOGY_STEPS,
  diagnoseSect,
  snapIdeologyStep,
  stepLabelFor,
} from '../game/content/ideology';
import {
  endingFor,
  isExtinctionEnding,
  isMundaneEnding,
} from '../game/content/endings';
import { rankCompanies } from '../game/systems/research';
import {
  GAME_TITLE,
  blastTierLabel,
  dateLabel,
  duration,
  formatYield,
  gameDateLabel,
  generateComments,
  stickerCaption,
  turnTag,
  yieldAnalogy,
  yieldParts,
} from '../game/presentation';
import {
  SCENE_H,
  SCENE_W,
  renderSceneFrame,
} from '../ui/NuclearChair/animator';
import { encodeGif, type GifFrame } from './gif';
import { drawQr, generateQr } from './qr';

const FONT = '"Fusion Pixel", "Courier New", monospace';
const INK = '#24143d';

/** Detects WeChat / Xiaohongshu / QQ / Weibo in-app WebViews where file downloads are often blocked. */
export function isInAppBrowser(ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): boolean {
  return /MicroMessenger|xhs|Weibo|QQ\/|BytedanceWebview|DingTalk/i.test(ua);
}

/**
 * Generates a short (~70-110 char) challenge URL safe for WeChat, Xiaohongshu, X, and QR codes.
 * Preserves GitHub Pages subpath (e.g. /nuclear-chair/).
 */
export function shareURL(
  s: GameState,
  r?: Report,
  baseUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}`
    : 'https://example.github.io/nuclear-chair/',
): string {
  const params = new URLSearchParams();
  params.set('s', s.seed);
  params.set('o', s.origin);
  params.set('p', s.pace);
  const idx = r ? r.index : Math.max(0, ...s.reports.filter((x) => !x.rival).map((x) => x.index));
  const tons = r ? r.tons : s.maxTons;
  if (idx > 0) params.set('b', String(idx));
  if (tons > 0) params.set('t', String(tons));
  if (s.company) params.set('by', s.company.slice(0, 12));
  if (r?.name) params.set('m', r.name.slice(0, 18));
  return `${baseUrl}?${params.toString()}`;
}

export function victimActorId(r: Report): string {
  if (r.rival) return 'player';
  return r.victimIds[0] ?? 'crown';
}

export function victimExtraIds(r: Report): string[] {
  if (r.rival) return [];
  return r.victimIds.slice(1, 3);
}

export function victimDisplayName(r: Report, s: GameState, locale: Locale): string {
  if (r.rival || r.victimIds[0] === 'player') return s.company;
  const id = r.victimIds[0];
  const prof = id ? rivalProfile(id) : undefined;
  if (!prof) return locale === 'zh' ? '竞品' : 'Rival';
  return locale === 'zh' ? prof.nameZh : prof.name;
}

export function reportText(s: GameState, r?: Report, locale: Locale = 'zh'): string {
  const tr = translator(locale);
  const paceName = tr(PACES[s.pace].name);
  const originName = tr(originById(s.origin).name);
  if (r) {
    const publisher = r.rival ? rivalCompanyName(r.company, locale) : r.company;
    const victim = victimDisplayName(r, s, locale);
    const yieldStr = formatYield(r.tons, locale);
    const analogy = yieldAnalogy(r.index, r.tons, locale);
    if (locale === 'zh') {
      return `💥《核椅畏》${publisher} 发布 ${r.name}：${yieldStr}（核爆指数 ${r.index}/100）！\n🪑 ${victim} CEO 现场体验 · ${analogy}\n“${r.quote}”\n📅 ${dateLabel(r.month, s.pace)} · ${paceName} · ${originName} · 种子 ${s.seed}\n你能把它炸得更响吗？ #核椅畏 #AI大亨模拟器`;
    }
    return `💥 NUCLEAR CHAIR: ${publisher} shipped ${r.name} — ${yieldStr} (Blast ${r.index}/100)!\n🪑 ${victim} CEO posture check · ${analogy}\n"${tr(r.quote)}"\n📅 ${dateLabel(r.month, s.pace)} · ${paceName} · ${originName} · seed ${s.seed}\nCan you blast harder? #NuclearChair #AGI`;
  }
  const best = formatYield(s.maxTons, locale);
  const end = endingFor(s);
  if (end) {
    const culprit =
      isExtinctionEnding(s.ending) && s.doomTriggerCompany
        ? locale === 'zh'
          ? `\n☢️ 事故源头：${s.doomTriggerCompany} 解锁【${s.doomTriggerTech ?? 'AGI'}】`
          : `\n☢️ Triggered by: ${s.doomTriggerCompany} unlocking ${tr(s.doomTriggerTech ?? 'AGI')}`
        : '';
    if (locale === 'zh') {
      return `🪑《核椅畏》结局达成：【${end.title}】(${end.badge})！\n“${end.quote}”${culprit}\n🏢 ${s.company} · ${gameDateLabel(s)} · 最高当量 ${best} · 种子 ${s.seed} #核椅畏 #AI大亨模拟器`;
    }
    return `🪑 NUCLEAR CHAIR Ending: [${tr(end.title)}]!\n"${tr(end.quote)}"${culprit}\n🏢 ${s.company} · ${gameDateLabel(s)} · Peak ${best} · seed ${s.seed} #NuclearChair #AGI`;
  }
  if (locale === 'zh') {
    return `💥《核椅畏》${s.company} 征战 ${gameDateLabel(s)}，最高炸出 ${best}！\n${paceName} · ${originName} · 种子 ${s.seed} #核椅畏`;
  }
  return `💥 NUCLEAR CHAIR: ${s.company} reached ${gameDateLabel(s)} with a peak blast of ${best}!\n${paceName} · ${originName} · seed ${s.seed} #NuclearChair`;
}

export async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      /* Fallback below. */
    }
  }
  const el = document.createElement('textarea');
  el.value = text;
  el.style.position = 'fixed';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.select();
  // oxlint-disable-next-line typescript/no-deprecated
  const ok = document.execCommand('copy');
  el.remove();
  if (!ok) throw new Error('浏览器不允许复制，请手动复制或保存图片。');
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3,
): string[] {
  const lines: string[] = [];
  let row = '';
  for (const ch of text) {
    if (ch === '\n') {
      lines.push(row);
      row = '';
      continue;
    }
    if (ctx.measureText(row + ch).width > maxWidth && row.length > 0) {
      lines.push(row);
      row = ch;
      if (lines.length === maxLines) {
        const last = lines[maxLines - 1];
        lines[maxLines - 1] = last.slice(0, Math.max(1, last.length - 1)) + '…';
        return lines;
      }
    } else {
      row += ch;
    }
  }
  if (row) lines.push(row);
  return lines.slice(0, maxLines);
}

function drawWrapped(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3,
) {
  const lines = wrapLines(ctx, text, maxWidth, maxLines);
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  return lines.length;
}

function makeSceneCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = SCENE_W;
  c.height = SCENE_H;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('无法创建像素画布。');
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function canvasToPngBlob(canvas: HTMLCanvasElement, errText: string): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error(errText))),
      'image/png',
    ),
  );
}

function drawPixelBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  shadow = 0,
  border = 5,
) {
  if (shadow > 0) {
    ctx.fillStyle = INK;
    ctx.fillRect(x + shadow, y + shadow, w, h);
  }
  ctx.fillStyle = INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + border, y + border, w - border * 2, h - border * 2);
}

/**
 * 1) Full animated looping GIF89a (480 × 416) for X, WeChat, Discord, Weibo.
 * Contains LIVE breaking-news top bar + 24-frame 6-stage blast scene + bottom yield bar.
 */
export async function reportGif(
  s: GameState,
  r: Report,
  locale: Locale = 'zh',
  variant = 0,
): Promise<Blob> {
  await document.fonts.ready;
  const tr = translator(locale);
  const W = 480;
  const H = 416;
  const headerH = 40;
  const sceneY = headerH;
  const sceneH = 320; // exact 2× of 240×160!
  const footerY = sceneY + sceneH;
  const footerH = H - footerY;

  const [sceneC, sceneCtx] = makeSceneCanvas();
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const c = out.getContext('2d', { willReadFrequently: true });
  if (!c) throw new Error(tr('浏览器无法生成动图。'));
  c.imageSmoothingEnabled = false;

  const actorId = victimActorId(r);
  const extras = victimExtraIds(r);
  const yieldStr = formatYield(r.tons, locale);
  const tier = blastTierLabel(r.index, locale);
  const victim = victimDisplayName(r, s, locale);

  // 24 hand-timed frames capturing all 6 dramatic stages + smooth aftershock loop!
  const timeline: { p: number; loop: number; delayMs: number }[] = [
    { p: 0.02, loop: 0.0, delayMs: 110 },
    { p: 0.08, loop: 0.1, delayMs: 110 },
    { p: 0.135, loop: 0.15, delayMs: 70 },
    { p: 0.16, loop: 0.18, delayMs: 85 }, // silhouette impact frame!
    { p: 0.195, loop: 0.22, delayMs: 70 },
    { p: 0.25, loop: 0.28, delayMs: 75 },
    { p: 0.31, loop: 0.34, delayMs: 75 },
    { p: 0.36, loop: 0.40, delayMs: 75 },
    { p: 0.42, loop: 0.46, delayMs: 80 },
    { p: 0.48, loop: 0.52, delayMs: 80 },
    { p: 0.54, loop: 0.58, delayMs: 85 },
    { p: 0.60, loop: 0.64, delayMs: 90 },
    { p: 0.67, loop: 0.72, delayMs: 95 },
    { p: 0.74, loop: 0.80, delayMs: 110 },
    { p: 0.80, loop: 0.0, delayMs: 130 },
    { p: 0.84, loop: 0.2, delayMs: 130 },
    { p: 0.88, loop: 0.4, delayMs: 130 },
    { p: 0.92, loop: 0.6, delayMs: 130 },
    { p: 0.96, loop: 0.8, delayMs: 130 },
    { p: 1.0, loop: 0.0, delayMs: 160 },
    { p: 1.0, loop: 0.25, delayMs: 160 },
    { p: 1.0, loop: 0.5, delayMs: 160 },
    { p: 1.0, loop: 0.75, delayMs: 160 },
    { p: 1.0, loop: 0.0, delayMs: 380 }, // punchline hold before loop
  ];

  const frames: GifFrame[] = timeline.map((step, idx) => {
    renderSceneFrame(sceneCtx, {
      intensity: r.index,
      progress: step.p,
      loopPhase: step.loop,
      actorId,
      variant,
      origin: s.origin,
      extraVictims: extras,
    });

    // Top LIVE breaking-news bar
    c.fillStyle = INK;
    c.fillRect(0, 0, W, headerH);
    const blink = idx % 4 < 3;
    c.fillStyle = r.index < 25 ? '#64748b' : '#e02f4f';
    c.fillRect(8, 8, 56, 24);
    if (blink) {
      c.fillStyle = '#ffffff';
      c.fillRect(14, 16, 7, 7);
    }
    c.fillStyle = '#ffffff';
    c.font = `14px ${FONT}`;
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillText('LIVE', 26, 20);

    c.fillStyle = '#ffe456';
    c.font = `16px ${FONT}`;
    const titleStr = `${r.name} · ${tier}`;
    c.fillText(titleStr.slice(0, 26), 74, 20);

    c.fillStyle = '#dfd1ff';
    c.font = `13px ${FONT}`;
    c.textAlign = 'right';
    c.fillText(dateLabel(r.month, s.pace), W - 10, 20);

    // 2× crisp scene
    c.drawImage(sceneC, 0, sceneY, W, sceneH);

    // Subtle stamp slam overlay once impact hits (idx >= 11)
    if (idx >= 11) {
      const slamY = idx === 11 ? sceneY + 14 : sceneY + 10;
      c.fillStyle = INK;
      c.fillRect(W - 154, slamY + 2, 144, 30);
      c.fillStyle = r.index < 25 ? '#e2e8f0' : '#ffe456';
      c.fillRect(W - 156, slamY, 144, 30);
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.strokeRect(W - 155, slamY + 1, 142, 28);
      c.fillStyle = r.index < 25 ? INK : '#b81d3d';
      c.font = `15px ${FONT}`;
      c.textAlign = 'center';
      c.fillText(
        locale === 'zh' ? `核爆指数 ${r.index}` : `BLAST ${r.index}/100`,
        W - 84,
        slamY + 15,
      );
    }

    // Bottom ticker strip
    c.fillStyle = INK;
    c.fillRect(0, footerY, W, 3);
    c.fillStyle = r.index < 25 ? '#eef2ff' : '#ffe456';
    c.fillRect(0, footerY + 3, W, footerH - 3);

    c.textAlign = 'left';
    c.fillStyle = INK;
    c.font = `20px ${FONT}`;
    c.fillText(yieldStr, 12, footerY + 23);

    c.font = `12px ${FONT}`;
    c.fillStyle = '#4e2f78';
    const sub =
      locale === 'zh'
        ? `🪑 ${victim} CEO · ${r.quote}`
        : `🪑 ${victim} CEO · ${tr(r.quote)}`;
    c.fillText(sub.slice(0, 38), 12, footerY + 44);

    c.textAlign = 'right';
    c.fillStyle = '#62369a';
    c.font = `12px ${FONT}`;
    c.fillText(locale === 'zh' ? '核椅畏' : 'NUCLEAR CHAIR', W - 10, footerY + 22);

    const img = c.getImageData(0, 0, W, H);
    return { rgba: img.data, delayMs: step.delayMs };
  });

  const bytes = encodeGif(W, H, frames, 0);
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' });
}

/**
 * 2) Square 1:1 WeChat / chat meme sticker GIF (360 × 360, 18 snappy frames).
 * Designed to be saved directly as a reusable group-chat reaction sticker!
 */
export async function reportStickerGif(
  s: GameState,
  r: Report,
  locale: Locale = 'zh',
  variant = 0,
): Promise<Blob> {
  await document.fonts.ready;
  const W = 360;
  const H = 360;
  const [sceneC, sceneCtx] = makeSceneCanvas();
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const c = out.getContext('2d', { willReadFrequently: true });
  if (!c) throw new Error('无法生成表情包。');
  c.imageSmoothingEnabled = false;

  const actorId = victimActorId(r);
  const extras = victimExtraIds(r);
  const caption = stickerCaption(r, locale);
  const yieldStr = formatYield(r.tons, locale);

  const steps = [
    { p: 0.05, loop: 0.0, d: 95 },
    { p: 0.14, loop: 0.1, d: 65 },
    { p: 0.165, loop: 0.15, d: 80 },
    { p: 0.24, loop: 0.22, d: 70 },
    { p: 0.32, loop: 0.3, d: 70 },
    { p: 0.40, loop: 0.38, d: 75 },
    { p: 0.48, loop: 0.46, d: 75 },
    { p: 0.56, loop: 0.54, d: 85 },
    { p: 0.65, loop: 0.62, d: 90 },
    { p: 0.74, loop: 0.72, d: 100 },
    { p: 0.82, loop: 0.0, d: 120 },
    { p: 0.88, loop: 0.25, d: 120 },
    { p: 0.94, loop: 0.5, d: 120 },
    { p: 1.0, loop: 0.75, d: 130 },
    { p: 1.0, loop: 0.0, d: 150 },
    { p: 1.0, loop: 0.33, d: 150 },
    { p: 1.0, loop: 0.66, d: 150 },
    { p: 1.0, loop: 0.0, d: 340 },
  ];

  const frames: GifFrame[] = steps.map((st) => {
    renderSceneFrame(sceneCtx, {
      intensity: r.index,
      progress: st.p,
      loopPhase: st.loop,
      actorId,
      variant,
      origin: s.origin,
      extraVictims: extras,
    });

    // Top bar
    c.fillStyle = INK;
    c.fillRect(0, 0, W, 44);
    c.fillStyle = '#ffe456';
    c.font = `18px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(`${r.name} · ${yieldStr}`.slice(0, 24), W / 2, 22);

    // Tight crop of CEO + Chair + Window explosion (180×132 -> 360×264 exact 2×!)
    c.drawImage(sceneC, 42, 12, 180, 128, 0, 44, W, 256);

    // Bottom chunky meme caption
    c.fillStyle = r.index < 25 ? '#e2e8f0' : '#ffe456';
    c.fillRect(0, 300, W, 60);
    c.fillStyle = INK;
    c.fillRect(0, 300, W, 4);
    c.font = `24px ${FONT}`;
    c.fillStyle = INK;
    let fs = 24;
    while (c.measureText(caption).width > W - 24 && fs > 14) {
      fs--;
      c.font = `${fs}px ${FONT}`;
    }
    c.fillText(caption, W / 2, 333);

    return { rgba: c.getImageData(0, 0, W, H).data, delayMs: st.d };
  });

  const bytes = encodeGif(W, H, frames, 0);
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' });
}

/**
 * 3) Xiaohongshu / WeChat Moments 3:4 Portrait Cover PNG (1080 × 1440, full-bleed pixel frame!).
 */
export async function reportPortraitPNG(
  s: GameState,
  r: Report,
  locale: Locale = 'zh',
  variant = 0,
): Promise<Blob> {
  await document.fonts.ready;
  const tr = translator(locale);
  const W = 1080;
  const H = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  if (!c) throw new Error(tr('浏览器无法生成图片。'));
  c.imageSmoothingEnabled = false;

  // Background paper with subtle pixel grid
  c.fillStyle = '#fff5d1';
  c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(138, 98, 207, 0.08)';
  for (let gx = 0; gx < W; gx += 24) c.fillRect(gx, 0, 2, H);
  for (let gy = 0; gy < H; gy += 24) c.fillRect(0, gy, W, 2);

  // Outer pixel frame
  c.strokeStyle = INK;
  c.lineWidth = 10;
  c.strokeRect(5, 5, W - 10, H - 10);

  // Breaking News Header Bar
  c.fillStyle = INK;
  c.fillRect(0, 0, W, 112);
  c.fillStyle = r.index < 25 ? '#64748b' : '#e02f4f';
  c.fillRect(44, 28, 128, 56);
  c.fillStyle = '#ffffff';
  c.fillRect(60, 48, 14, 14);
  c.font = `26px ${FONT}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('LIVE', 84, 56);

  c.fillStyle = '#ffe456';
  c.font = `30px ${FONT}`;
  c.fillText(
    locale === 'zh' ? '核椅监测台 · 突发快讯' : 'NUCLEAR CHAIR · BREAKING',
    196,
    44,
  );
  c.fillStyle = '#e5d8ff';
  c.font = `20px ${FONT}`;
  c.fillText(
    `${dateLabel(r.month, s.pace)} · ${turnTag(r.month, s.pace)}/${duration(s)} · ${tr(PACES[s.pace].name)} · ${tr(originById(s.origin).name)}`,
    196,
    80,
  );

  // Release headline + victim callout
  const publisher = r.rival ? rivalCompanyName(r.company, locale) : r.company;
  const victim = victimDisplayName(r, s, locale);
  c.fillStyle = INK;
  c.font = `46px ${FONT}`;
  c.textBaseline = 'top';
  c.fillText(
    (locale === 'zh' ? `${r.name} 震撼发布` : `${r.name} LAUNCHED`).slice(0, 22),
    48,
    134,
  );
  c.fillStyle = '#62369a';
  c.font = `22px ${FONT}`;
  const tagLine = r.rival
    ? locale === 'zh'
      ? `发布方：${publisher}  |  🪑 受害者：${victim}（你）`
      : `By ${publisher}  |  🪑 Hit: ${victim} (You)`
    : locale === 'zh'
      ? `发布方：${publisher}  |  🪑 重点波及：${victim} CEO`
      : `By ${publisher}  |  🪑 Hardest hit: ${victim} CEO`;
  c.fillText(tagLine, 48, 192);

  // Full-bleed exact 4× scene (240×160 -> 960×640, ZERO side pillarbox!)
  const [sceneC, sceneCtx] = makeSceneCanvas();
  renderSceneFrame(sceneCtx, {
    intensity: r.index,
    progress: r.index < 25 ? 0.68 : 0.72,
    loopPhase: 0.25,
    actorId: victimActorId(r),
    variant,
    origin: s.origin,
    extraVictims: victimExtraIds(r),
  });
  drawPixelBox(c, 52, 232, 976, 656, INK, 10, 8);
  c.drawImage(sceneC, 60, 240, 960, 640);

  // Corner tier stamp inside scene
  drawPixelBox(c, 80, 260, 220, 48, r.index < 25 ? '#e2e8f0' : '#ffe456', 4, 3);
  c.fillStyle = r.index < 25 ? INK : '#b81d3d';
  c.font = `22px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(blastTierLabel(r.index, locale), 190, 284);

  // Yield Hero Box
  drawPixelBox(c, 52, 910, 976, 152, r.index < 25 ? '#e6ecff' : '#ffe456', 8, 5);
  const yp = yieldParts(r.tons, locale);
  c.textAlign = 'left';
  c.fillStyle = INK;
  let ySize = 78;
  c.font = `${ySize}px ${FONT}`;
  while (c.measureText(yp.value).width > 390 && ySize > 38) {
    ySize -= 2;
    c.font = `${ySize}px ${FONT}`;
  }
  c.fillText(yp.value, 82, 968);
  const valW = c.measureText(yp.value).width;
  c.font = `28px ${FONT}`;
  c.fillText(yp.unit, 98 + valW, 980);

  // Index stamp on right of hero box
  c.fillStyle = INK;
  c.fillRect(790, 932, 212, 108);
  c.fillStyle = '#fff9e8';
  c.fillRect(795, 937, 202, 98);
  c.textAlign = 'center';
  c.fillStyle = '#62369a';
  c.font = `18px ${FONT}`;
  c.fillText(locale === 'zh' ? '核爆指数' : 'BLAST INDEX', 896, 960);
  c.fillStyle = r.index >= 75 ? '#c41e3a' : INK;
  c.font = `48px ${FONT}`;
  c.fillText(`${r.index}`, 884, 1005);
  c.fillStyle = '#62507f';
  c.font = `18px ${FONT}`;
  c.fillText('/100', 954, 1012);

  // Analogy line inside bottom of hero box
  c.textAlign = 'left';
  c.fillStyle = '#4e2f78';
  c.font = `21px ${FONT}`;
  c.fillText(yieldAnalogy(r.index, r.tons, locale), 82, 1030);

  // 5-Dim Benchmark Bars
  drawPixelBox(c, 52, 1082, 976, 102, '#efe5ff', 5, 4);
  const colW = 190;
  DIMS.forEach((d, i) => {
    const bx = 70 + i * colW;
    const score = r.scores[d];
    const delta = score - r.previous[d];
    c.textAlign = 'left';
    c.fillStyle = '#5c418a';
    c.font = `18px ${FONT}`;
    c.fillText(tr(LABELS[d]), bx, 1106);
    c.fillStyle = INK;
    c.font = `28px ${FONT}`;
    c.fillText(String(score), bx, 1136);
    if (delta !== 0) {
      c.fillStyle = delta > 0 ? '#187843' : '#bc2545';
      c.font = `16px ${FONT}`;
      c.fillText(`${delta > 0 ? '+' : ''}${Math.round(delta)}`, bx + 52, 1138);
    }
    // Mini pixel bar
    c.fillStyle = '#d3c2f0';
    c.fillRect(bx, 1158, 160, 12);
    c.fillStyle = score >= 80 ? '#32ba72' : '#7b52c9';
    c.fillRect(bx, 1158, Math.round((160 * score) / 100), 12);
  });

  // 2 Auto-Generated Fake AI-Community Comments + QR Code on right!
  const comments = generateComments(r, locale, victim);
  const url = shareURL(s, r);
  const qr = generateQr(url);
  const commentW = qr ? 748 : 976;

  drawPixelBox(c, 52, 1204, commentW, 184, '#fffdf4', 5, 4);
  c.fillStyle = '#62369a';
  c.font = `18px ${FONT}`;
  c.textAlign = 'left';
  c.textBaseline = 'top';
  c.fillText(
    locale === 'zh' ? '💬 AI 圈实时热评' : '💬 LIVE COMMUNITY REACTIONS',
    74,
    1220,
  );
  comments.forEach((cm, idx) => {
    const cy = 1254 + idx * 62;
    c.fillStyle = cm.tag === 'X' ? '#1e1b2e' : cm.tag === 'HN' ? '#d95f18' : '#d9384a';
    c.fillRect(74, cy, 42, 24);
    c.fillStyle = '#ffffff';
    c.font = `14px ${FONT}`;
    c.textAlign = 'center';
    c.fillText(cm.tag, 95, cy + 5);
    c.textAlign = 'left';
    c.fillStyle = '#5c3c94';
    c.font = `17px ${FONT}`;
    c.fillText(cm.handle, 126, cy + 3);
    c.fillStyle = INK;
    c.font = `18px ${FONT}`;
    drawWrapped(c, cm.text, 74, cy + 29, commentW - 44, 22, 1);
  });

  if (qr) {
    drawPixelBox(c, 822, 1204, 206, 184, '#fffdf4', 5, 4);
    drawQr(c, qr, 855, 1212, 140, INK, '#fffdf4');
    c.fillStyle = INK;
    c.font = `14px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'top';
    c.fillText(
      locale === 'zh' ? '扫码挑战同种子' : 'SCAN TO CHALLENGE',
      925,
      1358,
    );
  }

  // Bottom signature line
  c.textAlign = 'left';
  c.fillStyle = '#5c487a';
  c.font = `17px ${FONT}`;
  c.fillText(
    `${GAME_TITLE[locale]} · ${r.open ? tr('开放权重') : tr('闭源 API')} · ${tr('份额')} ${r.shareDelta >= 0 ? '+' : ''}${r.shareDelta}% · ${tr('种子')} ${s.seed}`,
    52,
    1404,
  );

  return canvasToPngBlob(canvas, tr('PNG 导出失败。'));
}

/**
 * 4) X (Twitter) 16:9 Landscape Card PNG (1200 × 675, no timeline cropping!).
 */
export async function reportLandscapePNG(
  s: GameState,
  r: Report,
  locale: Locale = 'zh',
  variant = 0,
): Promise<Blob> {
  await document.fonts.ready;
  const tr = translator(locale);
  const W = 1200;
  const H = 675;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  if (!c) throw new Error(tr('浏览器无法生成图片。'));
  c.imageSmoothingEnabled = false;

  c.fillStyle = '#fff5d1';
  c.fillRect(0, 0, W, H);
  c.fillStyle = INK;
  c.fillRect(0, 0, W, 68);

  c.fillStyle = r.index < 25 ? '#64748b' : '#e02f4f';
  c.fillRect(28, 16, 86, 36);
  c.fillStyle = '#ffffff';
  c.fillRect(38, 29, 10, 10);
  c.font = `18px ${FONT}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('LIVE', 55, 34);

  c.fillStyle = '#ffe456';
  c.font = `24px ${FONT}`;
  c.fillText(`${GAME_TITLE[locale]}  ·  ${r.name}`, 132, 34);
  c.textAlign = 'right';
  c.fillStyle = '#e5d8ff';
  c.font = `17px ${FONT}`;
  c.fillText(`${dateLabel(r.month, s.pace)} · ${tr(originById(s.origin).name)}`, W - 28, 34);

  // Left: exact 3× pixel scene (240×160 -> 720×480!)
  const [sceneC, sceneCtx] = makeSceneCanvas();
  renderSceneFrame(sceneCtx, {
    intensity: r.index,
    progress: r.index < 25 ? 0.68 : 0.72,
    loopPhase: 0.25,
    actorId: victimActorId(r),
    variant,
    origin: s.origin,
    extraVictims: victimExtraIds(r),
  });
  drawPixelBox(c, 28, 92, 732, 492, INK, 8, 6);
  c.drawImage(sceneC, 34, 98, 720, 480);

  // Quote strip below scene
  c.textAlign = 'left';
  c.fillStyle = INK;
  c.font = `22px ${FONT}`;
  const victim = victimDisplayName(r, s, locale);
  c.fillText(`🪑 ${victim} CEO · “${tr(r.quote)}”`.slice(0, 42), 28, 628);

  // Right column: Yield + 5 dims + comment + QR
  const rx = 786;
  const rw = 386;
  drawPixelBox(c, rx, 92, rw, 152, r.index < 25 ? '#e6ecff' : '#ffe456', 6, 4);
  const yp = yieldParts(r.tons, locale);
  c.fillStyle = '#62369a';
  c.font = `16px ${FONT}`;
  c.fillText(`${blastTierLabel(r.index, locale)} · ${r.index}/100`, rx + 18, 120);
  let ySize = 54;
  c.font = `${ySize}px ${FONT}`;
  while (c.measureText(yp.value).width > 220 && ySize > 30) {
    ySize -= 2;
    c.font = `${ySize}px ${FONT}`;
  }
  c.fillStyle = INK;
  c.fillText(yp.value, rx + 18, 168);
  c.font = `20px ${FONT}`;
  c.fillText(yp.unit, rx + 26 + c.measureText(yp.value).width, 174);
  c.fillStyle = '#4e2f78';
  c.font = `15px ${FONT}`;
  c.textBaseline = 'top';
  drawWrapped(c, yieldAnalogy(r.index, r.tons, locale), rx + 18, 206, rw - 36, 18, 1);

  // 5 dims compact
  drawPixelBox(c, rx, 260, rw, 156, '#efe5ff', 5, 4);
  DIMS.forEach((d, i) => {
    const rowY = 278 + i * 26;
    c.fillStyle = INK;
    c.font = `16px ${FONT}`;
    c.textAlign = 'left';
    c.fillText(tr(LABELS[d]), rx + 16, rowY);
    c.fillStyle = '#d3c2f0';
    c.fillRect(rx + 126, rowY + 3, 184, 12);
    c.fillStyle = r.scores[d] >= 80 ? '#32ba72' : '#7b52c9';
    c.fillRect(rx + 126, rowY + 3, Math.round((184 * r.scores[d]) / 100), 12);
    c.textAlign = 'right';
    c.fillStyle = INK;
    c.fillText(String(r.scores[d]), rx + rw - 16, rowY);
  });

  // Top fake comment + QR
  const topComment = generateComments(r, locale, victim)[0];
  const qr = generateQr(shareURL(s, r));
  drawPixelBox(c, rx, 432, rw, 152, '#fffdf4', 5, 4);
  const textMaxW = qr ? rw - 150 : rw - 32;
  c.textAlign = 'left';
  c.fillStyle = '#5c3c94';
  c.font = `15px ${FONT}`;
  c.fillText(`${topComment.tag} · ${topComment.handle}`, rx + 16, 448);
  c.fillStyle = INK;
  c.font = `16px ${FONT}`;
  drawWrapped(c, topComment.text, rx + 16, 474, textMaxW, 22, 4);
  if (qr) {
    drawQr(c, qr, rx + rw - 126, 444, 112, INK, '#fffdf4');
    c.font = `11px ${FONT}`;
    c.textAlign = 'center';
    c.fillStyle = '#5c487a';
    c.fillText(locale === 'zh' ? '扫码挑战' : 'SCAN', rx + rw - 70, 560);
  }

  c.textAlign = 'right';
  c.fillStyle = '#5c487a';
  c.font = `15px ${FONT}`;
  c.fillText(`seed: ${s.seed}`, W - 28, 622);

  return canvasToPngBlob(canvas, tr('PNG 导出失败。'));
}

/**
 * 5) Ending Finale Card PNG (1080 × 1440) for sharing completed 10-year runs.
 */
export async function endingCardPNG(
  s: GameState,
  locale: Locale = 'zh',
  variant = 0,
): Promise<Blob> {
  await document.fonts.ready;
  const tr = translator(locale);
  const end = endingFor(s);
  const bestReport = [...s.reports].filter((x) => !x.rival).sort((a, b) => b.index - a.index)[0];
  const W = 1080;
  const H = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  if (!c) throw new Error(tr('浏览器无法生成图片。'));
  c.imageSmoothingEnabled = false;

  const isDoom = isExtinctionEnding(s.ending);
  const isDystopia = s.ending === 'synth_dystopia';
  const paperBg = isDoom
    ? '#2b1419'
    : isDystopia
      ? '#211138'
      : s.ending === 'synth_utopia'
        ? '#dcfce7'
        : '#e8dcff';
  const textMain = isDoom || isDystopia ? '#fff8eb' : INK;
  const textSub = isDoom ? '#fca5a5' : isDystopia ? '#f0abfc' : '#7c2d96';

  c.fillStyle = paperBg;
  c.fillRect(0, 0, W, H);
  c.fillStyle = isDoom ? '#7f1d1d' : INK;
  c.fillRect(0, 0, W, 120);
  c.fillStyle = end?.accent ?? '#ffe456';
  c.font = `32px ${FONT}`;
  c.textBaseline = 'middle';
  c.fillText(GAME_TITLE[locale], 52, 48);
  c.fillStyle = '#f3e8ff';
  c.font = `20px ${FONT}`;
  c.fillText(
    `2022–2036 · ${tr(PACES[s.pace].name)} · ${tr(originById(s.origin).name)} · ${s.company}`,
    52,
    88,
  );

  c.textBaseline = 'top';
  c.fillStyle = textSub;
  c.font = `23px ${FONT}`;
  c.fillText(`${tr(end?.badge ?? '')}  ·  ${end?.tag ?? 'ODYSSEY COMPLETE'}`, 52, 144);
  c.fillStyle = textMain;
  c.font = `50px ${FONT}`;
  drawWrapped(c, tr(end?.title ?? '创业落幕'), 52, 180, 976, 58, 2);

  const [sceneC, sceneCtx] = makeSceneCanvas();
  const isLoss =
    isDoom ||
    s.ending === 'bankrupt' ||
    s.ending === 'fired' ||
    s.ending === 'rival_agi';
  renderSceneFrame(sceneCtx, {
    intensity:
      s.ending === 'rival_agi'
        ? 100
        : isLoss
          ? 82
          : (bestReport?.index ?? 15),
    progress: 0.74,
    loopPhase: 0.22,
    actorId: isLoss ? 'player' : bestReport ? victimActorId(bestReport) : 'player',
    variant,
    origin: s.origin,
    extraVictims: !isLoss && bestReport ? victimExtraIds(bestReport) : undefined,
    endingId: s.ending ?? undefined,
  });
  drawPixelBox(c, 52, 266, 976, 560, INK, 10, 8);
  // Crisp 3.4x centered cover fit inside frame
  c.drawImage(sceneC, 120, 274, 840, 544);

  if (isDoom && s.doomTriggerCompany) {
    drawPixelBox(c, 134, 766, 812, 46, '#fef08a', 0, 3);
    c.fillStyle = '#7f1d1d';
    c.font = `19px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(
      locale === 'zh'
        ? `☢️ 事故责任方：${s.doomTriggerCompany}（解锁【${s.doomTriggerTech ?? 'AGI'}】）`
        : `☢️ Triggered by: ${s.doomTriggerCompany} (${tr(s.doomTriggerTech ?? 'AGI')})`,
      540,
      789,
    );
    c.textAlign = 'left';
    c.textBaseline = 'top';
  } else if (isMundaneEnding(s.ending)) {
    const top = rankCompanies(s)[0];
    if (top) {
      const wName = top.isPlayer
        ? s.company
        : locale === 'zh'
          ? (top.nameZh ?? top.name)
          : top.name;
      drawPixelBox(c, 134, 766, 812, 46, '#f8fafc', 0, 3);
      c.fillStyle = INK;
      c.font = `19px ${FONT}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(
        locale === 'zh'
          ? `📊 2036 综合实力第一：${wName}（${top.score} 分 · 份额 ${top.sharePct}%）`
          : `📊 2036 Score Champion: ${wName} (${top.score} pts · ${top.sharePct}% share)`,
        540,
        789,
      );
      c.textAlign = 'left';
      c.textBaseline = 'top';
    }
  }

  // MBTI-style AI Sect Diagnosis Banner!
  const sect = diagnoseSect(s, locale);
  drawPixelBox(c, 52, 848, 976, 154, end?.accent ?? '#ffe456', 8, 5);
  c.fillStyle = INK;
  c.fillRect(76, 870, 178, 40);
  c.fillStyle = '#ffe456';
  c.font = `22px ${FONT}`;
  c.textAlign = 'center';
  c.fillText(sect.code, 165, 878);
  c.textAlign = 'left';
  c.fillStyle = '#62369a';
  c.font = `18px ${FONT}`;
  c.fillText(
    locale === 'zh' ? '📜 AI 宗派诊断书' : '📜 AI SECT DIAGNOSIS',
    272,
    880,
  );
  c.fillStyle = INK;
  c.font = `36px ${FONT}`;
  c.fillText(sect.title, 76, 922);
  c.fillStyle = '#4e2f78';
  c.font = `20px ${FONT}`;
  drawWrapped(c, sect.subtitle, 76, 966, 926, 24, 1);

  // Compact 4-axis 5-step discrete ideology spectrum row (OSGR left <-> CEAB right)
  const chipW = 232;
  IDEOLOGY_AXES.forEach((ax, idx) => {
    const step = snapIdeologyStep(s.ideology[ax.id]);
    const slotText = stepLabelFor(ax.id, step, locale);
    const cx = 52 + idx * (chipW + 16);
    drawPixelBox(c, cx, 1020, chipW, 56, '#fffdf4', 2, 3);
    c.textAlign = 'center';
    c.fillStyle = INK;
    c.font = `14px ${FONT}`;
    c.fillText(
      `${ax.negCode} ${ax.icon} ${slotText} ${ax.posCode}`,
      cx + chipW / 2,
      1030,
    );
    // 5 discrete pixel slots
    const bx = cx + 16;
    const gap = 4;
    const cellW = Math.floor((chipW - 32 - gap * 4) / 5);
    IDEOLOGY_STEPS.forEach((slot, si) => {
      const sx = bx + si * (cellW + gap);
      const isCur = slot === step;
      c.fillStyle = isCur
        ? slot === 0
          ? '#64748b'
          : slot < 0
            ? ax.negColor
            : ax.posColor
        : slot === 0
          ? '#d8d0e8'
          : '#ebe5f5';
      c.fillRect(sx, 1052, cellW, 12);
      if (isCur) {
        c.strokeStyle = INK;
        c.lineWidth = 2;
        c.strokeRect(sx, 1052, cellW, 12);
      }
    });
  });
  c.textAlign = 'left';

  const stats = [
    [tr('最高核爆当量'), formatYield(s.maxTons, locale)],
    [tr('综合市场份额'), `${share(s).toFixed(1)}%`],
    [tr('发布模型数'), String(s.models.length)],
    [tr('累计经营利润'), `$${s.totalProfit.toFixed(0)}M`],
  ];
  stats.forEach(([label, val], i) => {
    const sx = 52 + (i % 2) * 498;
    const sy = 1094 + Math.floor(i / 2) * 96;
    drawPixelBox(c, sx, sy, 478, 82, '#fffdf4', 4, 4);
    c.fillStyle = '#62507f';
    c.font = `18px ${FONT}`;
    c.fillText(label, sx + 22, sy + 13);
    c.fillStyle = INK;
    c.font = `30px ${FONT}`;
    c.fillText(val, sx + 22, sy + 40);
  });

  const qr = generateQr(shareURL(s, bestReport));
  if (qr) {
    drawQr(c, qr, 898, 1300, 120, INK, '#fffdf4');
  }
  c.fillStyle = textMain;
  c.font = `20px ${FONT}`;
  drawWrapped(c, `“${tr(end?.quote ?? '')}”`, 52, 1306, 820, 26, 2);
  c.fillStyle = textSub;
  c.font = `16px ${FONT}`;
  c.fillText(
    locale === 'zh'
      ? `结算：${gameDateLabel(s)} · 种子：${s.seed} · 扫码挑战同种子 →`
      : `Finished: ${gameDateLabel(s)} · Seed: ${s.seed} · Scan to challenge →`,
    52,
    1378,
  );

  return canvasToPngBlob(canvas, tr('PNG 导出失败。'));
}

/**
 * 6) Looping Ending Meme GIF89a (480 × 416, 16 frames) for viral sharing of the 7 core endings!
 */
export async function endingGif(
  s: GameState,
  locale: Locale = 'zh',
  variant = 0,
): Promise<Blob> {
  await document.fonts.ready;
  const tr = translator(locale);
  const end = endingFor(s);
  const W = 480;
  const H = 416;
  const headerH = 40;
  const sceneH = 320;
  const footerY = headerH + sceneH;
  const [sceneC, sceneCtx] = makeSceneCanvas();
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const c = out.getContext('2d', { willReadFrequently: true });
  if (!c) throw new Error(tr('浏览器无法生成动图。'));
  c.imageSmoothingEnabled = false;

  const isDoom = isExtinctionEnding(s.ending);
  const bestReport = [...s.reports].filter((x) => !x.rival).sort((a, b) => b.index - a.index)[0];
  const frameCount = 16;
  const frames: GifFrame[] = Array.from({ length: frameCount }, (_, i) => {
    const loopPhase = i / frameCount;
    renderSceneFrame(sceneCtx, {
      intensity: s.ending === 'rival_agi' ? 100 : (bestReport?.index ?? 50),
      progress: 0.74,
      loopPhase,
      actorId: 'player',
      variant,
      origin: s.origin,
      endingId: s.ending ?? undefined,
    });

    c.fillStyle = isDoom ? '#7f1d1d' : INK;
    c.fillRect(0, 0, W, headerH);
    c.fillStyle = end?.accent ?? '#ffe456';
    c.font = `16px ${FONT}`;
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillText(tr(end?.title ?? '创业落幕').slice(0, 22), 12, 20);
    c.textAlign = 'right';
    c.fillStyle = '#f3e8ff';
    c.font = `12px ${FONT}`;
    c.fillText(gameDateLabel(s), W - 10, 20);

    c.drawImage(sceneC, 0, headerH, W, sceneH);

    c.fillStyle = INK;
    c.fillRect(0, footerY, W, 3);
    c.fillStyle = end?.accent ?? '#ffe456';
    c.fillRect(0, footerY + 3, W, H - footerY - 3);
    c.textAlign = 'left';
    c.fillStyle = INK;
    c.font = `14px ${FONT}`;
    const line1 =
      isDoom && s.doomTriggerCompany
        ? locale === 'zh'
          ? `☢️ ${s.doomTriggerCompany} 解锁【${s.doomTriggerTech ?? 'AGI'}】`
          : `☢️ ${s.doomTriggerCompany} · ${tr(s.doomTriggerTech ?? 'AGI')}`
        : `${s.company} · ${tr(end?.badge ?? '')}`;
    c.fillText(line1.slice(0, 34), 12, footerY + 21);
    c.font = `11px ${FONT}`;
    c.fillStyle = '#3b2454';
    c.fillText(`“${tr(end?.quote ?? '')}”`.slice(0, 39), 12, footerY + 42);

    return { rgba: c.getImageData(0, 0, W, H).data, delayMs: 115 };
  });

  const bytes = encodeGif(W, H, frames, 0);
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' });
}

export async function nativeShareBlob(
  blob: Blob,
  filename: string,
  text: string,
  title: string,
): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share) return false;
  const file = new File([blob], filename, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text, title });
      return true;
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') throw e;
    }
  }
  return false;
}
