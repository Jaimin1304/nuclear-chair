import type { OriginId } from '../../game/state';

export const SCENE_W = 240;
export const SCENE_H = 160;

export interface CeoStyle {
  id: string;
  shirt: string;
  shirtShade: string;
  accent: string;
  pants: string;
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: 'short' | 'messy' | 'curly' | 'slick' | 'swept' | 'bangs';
  glasses: 'none' | 'gold' | 'round' | 'shades' | 'visor';
  tie?: string;
  headphones?: boolean;
  eyeBags?: boolean;
  wallTint: string;
  wallAccent: string;
  badgeColor?: string;
}

const PLAYER_OUTFITS: CeoStyle[] = [
  {
    id: 'player',
    shirt: '#6d66e8',
    shirtShade: '#4a43b8',
    accent: '#ffe456',
    pants: '#3a3566',
    skin: '#ffd4a6',
    skinShade: '#e8ad7e',
    hair: '#3b2454',
    hairStyle: 'short',
    glasses: 'none',
    wallTint: '#f5e8ff',
    wallAccent: '#d9c0f5',
  },
  {
    id: 'player',
    shirt: '#ff6e91',
    shirtShade: '#c9476a',
    accent: '#fff6cf',
    pants: '#3b325c',
    skin: '#ffd4a6',
    skinShade: '#e8ad7e',
    hair: '#c97834',
    hairStyle: 'messy',
    glasses: 'none',
    wallTint: '#ffe8ee',
    wallAccent: '#f5c0cf',
  },
  {
    id: 'player',
    shirt: '#48a9f8',
    shirtShade: '#2c7ac2',
    accent: '#e0f4ff',
    pants: '#2f3d63',
    skin: '#ffdbb2',
    skinShade: '#e6b182',
    hair: '#22284d',
    hairStyle: 'swept',
    glasses: 'gold',
    wallTint: '#e6f5ff',
    wallAccent: '#b8e0fa',
  },
  {
    id: 'player',
    shirt: '#ff9c3d',
    shirtShade: '#c96f1d',
    accent: '#fff0ad',
    pants: '#40385e',
    skin: '#ffd2a1',
    skinShade: '#e3a574',
    hair: '#8a3e2c',
    hairStyle: 'curly',
    glasses: 'round',
    wallTint: '#fff1df',
    wallAccent: '#fad5aa',
  },
  {
    id: 'player',
    shirt: '#3ec786',
    shirtShade: '#23915d',
    accent: '#d8ffea',
    pants: '#2c4252',
    skin: '#ffd6a8',
    skinShade: '#e5ab7d',
    hair: '#4f5d7a',
    hairStyle: 'bangs',
    glasses: 'round',
    headphones: true,
    wallTint: '#e3faee',
    wallAccent: '#b0ebcc',
  },
];

const RIVAL_STYLES: Record<string, CeoStyle> = {
  crown: {
    id: 'crown',
    shirt: '#2e2b3d',
    shirtShade: '#1c1929',
    accent: '#b7a6e8',
    pants: '#252236',
    skin: '#ffdbb5',
    skinShade: '#e3b286',
    hair: '#8a684a',
    hairStyle: 'short',
    glasses: 'gold',
    wallTint: '#eee6ff',
    wallAccent: '#c8b3ed',
    badgeColor: '#8e72b2',
  },
  deep: {
    id: 'deep',
    shirt: '#335d9e',
    shirtShade: '#1f3e6e',
    accent: '#7cd4ff',
    pants: '#253147',
    skin: '#fce0c0',
    skinShade: '#deb48a',
    hair: '#1e2438',
    hairStyle: 'messy',
    glasses: 'round',
    eyeBags: true,
    wallTint: '#e3f0ff',
    wallAccent: '#adcdf2',
    badgeColor: '#6085b9',
  },
  common: {
    id: 'common',
    shirt: '#b8763e',
    shirtShade: '#854e21',
    accent: '#ffe3b3',
    pants: '#3a3447',
    skin: '#ffd5ab',
    skinShade: '#e0ab7d',
    hair: '#5c3c24',
    hairStyle: 'curly',
    glasses: 'shades',
    wallTint: '#fff0dc',
    wallAccent: '#f0cfa3',
    badgeColor: '#ca9257',
  },
  titan: {
    id: 'titan',
    shirt: '#4f6e5c',
    shirtShade: '#324a3c',
    accent: '#ffffff',
    pants: '#2c3d35',
    skin: '#f7cfa5',
    skinShade: '#d9a477',
    hair: '#5d6770',
    hairStyle: 'slick',
    glasses: 'none',
    tie: '#e03e4d',
    wallTint: '#e4f2e6',
    wallAccent: '#b4d4b8',
    badgeColor: '#789577',
  },
  rocket: {
    id: 'rocket',
    shirt: '#292730',
    shirtShade: '#15141a',
    accent: '#ff684a',
    pants: '#22212b',
    skin: '#ffe0bd',
    skinShade: '#e0b387',
    hair: '#3a2b24',
    hairStyle: 'swept',
    glasses: 'visor',
    wallTint: '#ffe8e0',
    wallAccent: '#ffbda8',
    badgeColor: '#ff684a',
  },
  moonlake: {
    id: 'moonlake',
    shirt: '#009fb0',
    shirtShade: '#006c7a',
    accent: '#bdfaff',
    pants: '#273a4a',
    skin: '#ffe0c4',
    skinShade: '#e2b58e',
    hair: '#222645',
    hairStyle: 'bangs',
    glasses: 'round',
    headphones: true,
    wallTint: '#dff9fc',
    wallAccent: '#9ce3ed',
    badgeColor: '#00b8c7',
  },
};

export function ceoStyleFor(actorId: string, variant = 0): CeoStyle {
  if (actorId in RIVAL_STYLES) return RIVAL_STYLES[actorId];
  const idx = ((Math.floor(variant) % PLAYER_OUTFITS.length) + PLAYER_OUTFITS.length) % PLAYER_OUTFITS.length;
  return PLAYER_OUTFITS[idx];
}

const ORIGIN_WALLS: Record<OriginId, { wall: string; trim: string; floorA: string; floorB: string }> = {
  corporate: { wall: '#e8f1ff', trim: '#9dbde8', floorA: '#c2cde0', floorB: '#adb9cf' },
  university: { wall: '#fdf4e1', trim: '#c9a679', floorA: '#d9b98c', floorB: '#c9a677' },
  garage: { wall: '#fff3d6', trim: '#d6a45c', floorA: '#c9bfae', floorB: '#b5aa98' },
  opensource: { wall: '#e4faeb', trim: '#7fd19e', floorA: '#b9d6c8', floorB: '#a4c4b5' },
  hacker: { wall: '#2f244d', trim: '#533d87', floorA: '#3d2f63', floorB: '#332554' },
};

const INK = '#24143d';

// Crisp 3x5 bitmap glyphs for pixel flip-board & mini monitors.
const GLYPHS: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  A: ['010', '101', '111', '101', '101'],
  G: ['111', '100', '101', '101', '111'],
  I: ['111', '010', '010', '010', '111'],
  B: ['110', '101', '110', '101', '110'],
  L: ['100', '100', '100', '100', '111'],
  '$': ['010', '111', '110', '011', '111'],
  '!': ['010', '010', '010', '000', '010'],
  '?': ['110', '001', '010', '000', '010'],
  '.': ['000', '000', '000', '000', '010'],
};

function drawBitmapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  scale = 1,
) {
  ctx.fillStyle = color;
  let cx = Math.round(x);
  for (const ch of text) {
    const g = GLYPHS[ch];
    if (g) {
      for (let r = 0; r < g.length; r++) {
        for (let c = 0; c < g[r].length; c++) {
          if (g[r][c] === '1') {
            ctx.fillRect(cx + c * scale, Math.round(y) + r * scale, scale, scale);
          }
        }
      }
    }
    cx += 4 * scale;
  }
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
) {
  ctx.fillStyle = fill;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function box(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke = INK,
  border = 1,
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  ctx.fillStyle = stroke;
  ctx.fillRect(rx, ry, rw, rh);
  ctx.fillStyle = fill;
  ctx.fillRect(rx + border, ry + border, Math.max(0, rw - border * 2), Math.max(0, rh - border * 2));
}

function pixelCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
) {
  if (r <= 0) return;
  ctx.fillStyle = fill;
  const ir = Math.ceil(r);
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const r2 = r * r;
  for (let dy = -ir; dy <= ir; dy++) {
    const dx = Math.floor(Math.sqrt(Math.max(0, r2 - dy * dy)));
    ctx.fillRect(icx - dx, icy + dy, dx * 2 + 1, 1);
  }
}

function easeOutCubic(t: number) {
  return 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;
}

function easeOutBack(t: number) {
  const x = Math.max(0, Math.min(1, t));
  const c1 = 1.6;
  const c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function hexMix(a: string, b: string, t: number): string {
  const k = Math.max(0, Math.min(1, t));
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k);
  const g = Math.round(((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k);
  const bl = Math.round((pa & 255) * (1 - k) + (pb & 255) * k);
  return `rgb(${r},${g},${bl})`;
}

export interface SceneRenderOptions {
  /** 0 = idle office; 1..100 = blast intensity (1..24 renders comedic dud). */
  intensity: number;
  /** Normalized animation progress 0..1 (for blast playback & GIF sampling). */
  progress?: number;
  /** Looping idle/aftershock phase 0..1. */
  loopPhase?: number;
  /** Who is sitting in the chair ('player' or rival ID: crown/deep/common/titan/rocket/moonlake). */
  actorId?: string;
  /** Player unlockable cosmetic outfit index 0..4. */
  variant?: number;
  /** Origin room theme when actorId === 'player'. */
  origin?: OriginId;
  /** Additional rival victims shown in triple-slump mini cams when intensity >= 85. */
  extraVictims?: string[];
  /** Whether a model is actively training in idle office mode. */
  training?: boolean;
  /** Training percent 0..100 shown as mini pixel bar on monitor in idle mode. */
  trainingPct?: number;
  /** Number of live researcher mini sprites in idle mode (0..3). */
  crowd?: number;
}

function drawHair(
  ctx: CanvasRenderingContext2D,
  style: CeoStyle,
  hx: number,
  hy: number,
  wind: number,
  silhouette: boolean,
) {
  const col = silhouette ? '#0e071c' : style.hair;
  const w = Math.round(wind * 6);
  // Top crown
  px(ctx, hx - 1 - w, hy - 3, 14 + Math.min(3, w), 4, col);
  // Back hair sweeping left in blast wind
  px(ctx, hx - 2 - w, hy, 4 + w, 9, col);
  if (style.hairStyle === 'curly') {
    px(ctx, hx - 3 - w, hy - 2, 4, 4, col);
    px(ctx, hx + 2 - w, hy - 5, 5, 3, col);
    px(ctx, hx + 7 - Math.round(w * 0.5), hy - 4, 5, 3, col);
  } else if (style.hairStyle === 'messy') {
    px(ctx, hx - 4 - w, hy - 1, 3, 2, col);
    px(ctx, hx + 1 - w, hy - 5, 3, 2, col);
    px(ctx, hx + 8 - Math.round(w * 0.5), hy - 4, 4, 2, col);
    px(ctx, hx + 11, hy - 1, 3, 2, col);
  } else if (style.hairStyle === 'slick') {
    px(ctx, hx - 3 - w, hy - 2, 13, 3, col);
    if (!silhouette) px(ctx, hx - 1, hy + 4, 2, 3, '#c9d1d9'); // executive temple grey
  } else if (style.hairStyle === 'swept') {
    px(ctx, hx - 2 - w, hy - 4, 12, 3, col);
    px(ctx, hx + 9, hy - 2, 4, 2, col);
  } else if (style.hairStyle === 'bangs') {
    px(ctx, hx + 4, hy, 9, 3, col);
    px(ctx, hx + 9, hy + 2, 4, 2, col);
  } else {
    px(ctx, hx + 9, hy, 4, 2, col);
  }
  if (style.headphones && !silhouette) {
    px(ctx, hx + 1, hy - 4, 8, 2, '#2d2445');
    box(ctx, hx + 2, hy + 4, 5, 6, '#e2f7ff', INK, 1);
  }
}

function drawGlasses(
  ctx: CanvasRenderingContext2D,
  style: CeoStyle,
  gx: number,
  gy: number,
  silhouette: boolean,
) {
  if (style.glasses === 'none' || silhouette) return;
  if (style.glasses === 'gold') {
    box(ctx, gx, gy, 7, 5, '#ffffff44', '#d49d2a', 1);
    px(ctx, gx - 2, gy + 2, 2, 1, '#d49d2a');
  } else if (style.glasses === 'round') {
    box(ctx, gx, gy, 7, 6, '#ffffff55', INK, 1);
    px(ctx, gx - 2, gy + 2, 2, 1, INK);
  } else if (style.glasses === 'shades') {
    px(ctx, gx - 1, gy, 8, 5, '#191426');
    px(ctx, gx + 1, gy + 1, 2, 1, '#ffffff88');
    px(ctx, gx - 3, gy + 1, 2, 1, '#191426');
  } else if (style.glasses === 'visor') {
    px(ctx, gx - 1, gy, 9, 5, '#1c1829');
    px(ctx, gx, gy + 1, 7, 2, '#ff8e53');
    px(ctx, gx + 1, gy + 1, 2, 1, '#fff3b0');
  }
}

function drawMiniCamVictim(
  ctx: CanvasRenderingContext2D,
  actorId: string,
  x: number,
  y: number,
  w: number,
  h: number,
  slumpAmt: number,
  glowPhase: number,
) {
  const st = ceoStyleFor(actorId);
  box(ctx, x, y, w, h, hexMix('#ffb066', '#ff5e6c', 0.4 + 0.3 * Math.sin(glowPhase * Math.PI * 2)), INK, 1);
  // Mini mushroom silhouette in background
  pixelCircle(ctx, x + w - 12, y + 11, 7, '#ffe885');
  px(ctx, x + w - 14, y + 14, 4, h - 16, '#ff875e');
  // Tipped tiny chair + victim leaning hard left
  const ox = x + 6 + Math.round((1 - slumpAmt) * 5);
  const oy = y + h - 8;
  ctx.save();
  ctx.translate(ox + 7, oy);
  ctx.rotate(-slumpAmt * 0.95);
  px(ctx, -6, -15, 3, 13, '#4f3a7d'); // backrest
  px(ctx, -3, -10, 9, 9, st.shirt); // torso
  px(ctx, -3, -20, 10, 10, st.skin); // head
  px(ctx, -5, -22, 11, 4, st.hair); // hair
  // X_X eye
  px(ctx, 2, -16, 1, 1, INK);
  px(ctx, 4, -16, 1, 1, INK);
  px(ctx, 3, -15, 1, 1, INK);
  px(ctx, 2, -14, 1, 1, INK);
  px(ctx, 4, -14, 1, 1, INK);
  ctx.restore();
  // Red LIVE dot
  if (Math.sin(glowPhase * Math.PI * 4) > -0.3) {
    px(ctx, x + 3, y + 3, 2, 2, '#ff2647');
  }
}

/**
 * Renders one crisp 240 × 160 pixel frame of the Nuclear Chair scene.
 * Caller supplies a canvas/context sized 240 × 160 (or scaled by integer factor).
 */
export function renderSceneFrame(
  ctx: CanvasRenderingContext2D,
  opts: SceneRenderOptions,
): void {
  const intensity = Math.max(0, Math.min(100, opts.intensity));
  const progress = Math.max(0, Math.min(1, opts.progress ?? 1));
  const loopPhase = ((opts.loopPhase ?? 0) % 1 + 1) % 1;
  const actorId = opts.actorId ?? 'player';
  const style = ceoStyleFor(actorId, opts.variant ?? 0);
  const isBlast = intensity >= 25;
  const isDud = intensity > 0 && intensity < 25;
  const isPlayerRoom = actorId === 'player';
  const originTheme = ORIGIN_WALLS[opts.origin ?? 'garage'];
  const isDarkRoom = isPlayerRoom && opts.origin === 'hacker';

  const power = isBlast ? (intensity - 25) / 75 : 0; // 0..1 across blast range
  const wave = Math.sin(loopPhase * Math.PI * 2);

  // Stage envelopes
  const preHeat = isBlast ? Math.min(1, progress / 0.14) : 0;
  const isFlashFrame = isBlast && progress >= 0.13 && progress < 0.21;
  const isSilhouette = isBlast && intensity >= 55 && progress >= 0.145 && progress < 0.185;
  const cloudGrow = isBlast ? easeOutCubic((progress - 0.17) / 0.28) : 0;
  const shockT = isBlast ? Math.max(0, Math.min(1, (progress - 0.30) / 0.30)) : 0;
  const slumpCurve = isBlast ? easeOutBack(shockT) : 0;
  const aftershock = isBlast && progress > 0.65 ? Math.sin(loopPhase * Math.PI * 2) * (0.04 + power * 0.05) : 0;
  const slumpNorm = isBlast ? Math.max(0, (0.28 + power * 0.72) * Math.min(1.12, slumpCurve) + aftershock) : 0;
  const wind = isBlast && progress >= 0.28 && progress < 0.72
    ? (1 - (progress - 0.28) / 0.44) * (0.4 + power * 0.9)
    : isBlast && progress >= 0.72
      ? (0.08 + power * 0.15) * (0.7 + 0.3 * wave)
      : 0;
  const warmGlow = isBlast
    ? Math.min(1, cloudGrow * (0.25 + power * 0.75) * (0.92 + 0.08 * wave))
    : 0;

  // Damped pixel camera shake
  let shakeX = 0;
  let shakeY = 0;
  if (isBlast && progress >= 0.14 && progress < 0.74) {
    const decay = 1 - (progress - 0.14) / 0.60;
    const amp = (1.5 + power * 5.5) * decay * decay;
    shakeX = Math.round(Math.sin(progress * 115) * amp);
    shakeY = Math.round(Math.cos(progress * 97) * amp * 0.65);
  } else if (isBlast && intensity >= 85 && progress >= 0.74) {
    shakeX = Math.round(Math.sin(loopPhase * Math.PI * 8) * 0.8);
  } else if (isDud && progress >= 0.28 && progress < 0.36) {
    shakeX = progress < 0.32 ? -1 : 1;
  }

  ctx.imageSmoothingEnabled = false;
  ctx.save();
  // Base void behind shake bounds
  px(ctx, 0, 0, SCENE_W, SCENE_H, INK);
  ctx.translate(shakeX, shakeY);

  // ── 1. ROOM WALL & FLOOR ──
  const baseWall = isPlayerRoom ? originTheme.wall : style.wallTint;
  const baseTrim = isPlayerRoom ? originTheme.trim : style.wallAccent;
  const glowColor = intensity >= 90 ? '#ff7c5c' : '#ffbe73';
  const wallColor = isSilhouette ? '#fff8d4' : hexMix(baseWall, glowColor, warmGlow * 0.52);
  const trimColor = isSilhouette ? '#ffd97a' : hexMix(baseTrim, '#e06d53', warmGlow * 0.45);
  const floorA = isSilhouette ? '#ffeaa3' : hexMix(isPlayerRoom ? originTheme.floorA : '#c9b3e8', '#d98a5b', warmGlow * 0.38);
  const floorB = isSilhouette ? '#ffd878' : hexMix(isPlayerRoom ? originTheme.floorB : '#b49cd6', '#bd6f48', warmGlow * 0.38);

  px(ctx, -8, -8, SCENE_W + 16, 124, wallColor);
  // Subtle Kairosoft wallpaper stripes / origin accents
  if (!isSilhouette) {
    for (let sx = 0; sx < SCENE_W; sx += 16) {
      px(ctx, sx, 0, 2, 114, hexMix(wallColor, trimColor, 0.28));
    }
    // Ceiling crown + baseboard
    px(ctx, -8, 0, SCENE_W + 16, 6, trimColor);
    px(ctx, -8, 6, SCENE_W + 16, 1, INK);
    if (isDarkRoom) {
      // Hacker LED strip glow
      px(ctx, 0, 7, SCENE_W, 2, '#00f0ff');
      px(ctx, 0, 9, SCENE_W, 1, '#ff4fd8');
    }
  }
  px(ctx, -8, 114, SCENE_W + 16, 4, isSilhouette ? '#0e071c' : '#573c82');
  px(ctx, -8, 118, SCENE_W + 16, 50, floorB);
  // Checkered isometric-feeling floor tiles
  for (let row = 0; row < 4; row++) {
    const ty = 118 + row * 11;
    const offset = (row % 2) * 14;
    for (let col = -1; col < 10; col++) {
      if ((col + row) % 2 === 0) {
        px(ctx, col * 28 - offset, ty, 27, 10, floorA);
      }
    }
  }

  // ── 2. BIG PANORAMIC OFFICE WINDOW (right half: x=106..228, y=14..98) ──
  const wx = 108;
  const wy = 16;
  const ww = 118;
  const wh = 82;
  box(ctx, wx - 4, wy - 4, ww + 8, wh + 8, isSilhouette ? '#0e071c' : '#fff5d6', INK, 2);

  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, wy, ww, wh);
  ctx.clip();

  // Dynamic sky color
  let skyTop = isDarkRoom ? '#1e2554' : '#5ac7f5';
  let skyBot = isDarkRoom ? '#41357a' : '#bceeff';
  if (isBlast) {
    const targetTop =
      intensity >= 95 ? '#5c1452' : intensity >= 80 ? '#9c2647' : intensity >= 60 ? '#d95848' : '#e69458';
    const targetBot =
      intensity >= 95 ? '#fff29c' : intensity >= 80 ? '#ffbc5e' : '#ffe394';
    const skyMix = Math.min(1, preHeat * 0.25 + cloudGrow * (0.45 + power * 0.55));
    skyTop = isSilhouette ? '#ffffff' : hexMix(skyTop, targetTop, skyMix);
    skyBot = isSilhouette ? '#ffffff' : hexMix(skyBot, targetBot, skyMix);
  }
  // 4-band pixel sky gradient
  for (let band = 0; band < 4; band++) {
    px(ctx, wx, wy + band * 21, ww, 22, hexMix(skyTop, skyBot, band / 3));
  }

  // Sun / moon
  if (!isSilhouette) {
    const sunX = wx + 92;
    const sunY = wy + 17;
    pixelCircle(ctx, sunX, sunY, isDarkRoom ? 6 : 8, isDarkRoom ? '#fff6bd' : '#fff394');
    if (isDarkRoom) pixelCircle(ctx, sunX + 3, sunY - 1, 5, skyTop);
  }

  // Drifting pixel clouds
  if (!isSilhouette) {
    const drift = Math.round(loopPhase * ww);
    const drawCloud = (cx: number, cy: number, cw: number) => {
      const rx = wx + (((cx + drift) % (ww + 30)) - 15);
      const col = isBlast ? hexMix('#ffffff', '#ffd09c', warmGlow * 0.8) : '#f7fbff';
      px(ctx, rx, cy + 3, cw, 5, col);
      px(ctx, rx + 4, cy, cw - 8, 4, col);
    };
    drawCloud(12, wy + 12, 24);
    drawCloud(66, wy + 22, 18);
  }

  // Distant pixel city skyline
  const buildings = [14, 24, 18, 32, 20, 28, 16, 36, 22, 26, 15, 29];
  const cityColor = isSilhouette
    ? '#1a0b2e'
    : isBlast
      ? hexMix('#607cb8', '#3c1e4a', warmGlow * 0.78)
      : isDarkRoom
        ? '#1a1f47'
        : '#6e8ec9';
  const cityHi = isBlast ? '#ffcf70' : '#fff0a6';
  buildings.forEach((bh, i) => {
    const bx = wx + i * 10 - 1;
    const by = wy + wh - bh;
    px(ctx, bx, by, 9, bh, cityColor);
    if (!isSilhouette) {
      for (let wyi = by + 3; wyi < wy + wh - 3; wyi += 6) {
        if ((i + wyi) % 3 !== 0) px(ctx, bx + 2, wyi, 2, 2, cityHi);
        if ((i * 3 + wyi) % 4 === 0) px(ctx, bx + 5, wyi, 2, 2, cityHi);
      }
    }
  });

  // ── DUD: Tiny Firecracker + Flying Pixel Crow ──
  if (isDud) {
    const fx = wx + 62;
    const fy = wy + wh - 24;
    if (progress >= 0.16 && progress < 0.29) {
      const rise = (progress - 0.16) / 0.13;
      px(ctx, fx, fy + Math.round((1 - rise) * 20), 2, 4, '#ff4d6d');
    } else if (progress >= 0.29 && progress < 0.75) {
      const puff = (progress - 0.29) / 0.46;
      const pr = Math.max(1, Math.round((1 - puff * 0.5) * (4 + intensity * 0.15)));
      pixelCircle(ctx, fx, fy - Math.round(puff * 8), pr, '#e4e8f0');
      if (puff < 0.35) {
        px(ctx, fx - 6, fy - 3, 2, 2, '#ffe456');
        px(ctx, fx + 5, fy - 4, 2, 2, '#ff6b6b');
        px(ctx, fx - 2, fy - 7, 2, 2, '#ffe456');
      }
    }
    // Comedic pixel crow flapping right -> left!
    if (progress >= 0.38) {
      const crowT = ((progress - 0.38) / 0.62 + loopPhase * 0.35) % 1.15;
      const cx = wx + ww + 8 - Math.round(crowT * (ww + 28));
      const cy = wy + 24 + Math.round(Math.sin(crowT * Math.PI * 8) * 3);
      const wingUp = Math.floor(crowT * 14) % 2 === 0;
      px(ctx, cx, cy, 7, 4, '#1b1429'); // body
      px(ctx, cx - 2, cy + 1, 2, 1, '#ffb703'); // beak
      px(ctx, cx + 1, cy + 1, 1, 1, '#ffffff'); // eye
      px(ctx, cx + 7, cy - 1, 3, 2, '#1b1429'); // tail
      px(ctx, cx + 2, wingUp ? cy - 3 : cy + 3, 4, 3, '#1b1429'); // flapping wing
      // "..." trailing behind crow
      if (cx + 14 < wx + ww) {
        px(ctx, cx + 13, cy - 2, 2, 2, '#24143d');
        px(ctx, cx + 17, cy - 2, 2, 2, '#24143d');
        px(ctx, cx + 21, cy - 2, 2, 2, '#24143d');
      }
    }
  }

  // ── BLAST: Layered Pixel Mushroom Cloud ──
  if (isBlast && progress >= 0.14) {
    const cx = wx + 64;
    const groundY = wy + wh;
    const grow = Math.max(0.15, cloudGrow);
    const pulse = progress > 0.45 ? Math.sin(loopPhase * Math.PI * 2) * 1.5 : 0;

    // 100-index Tsar Chair orbital white-gold beam
    if (intensity >= 98) {
      const bw = Math.round((10 + pulse) * grow);
      px(ctx, cx - bw, wy, bw * 2, wh, '#ffdf7888');
      px(ctx, cx - Math.round(bw * 0.55), wy, Math.round(bw * 1.1), wh, '#fffde0');
    }

    // Horizon flash dome
    const baseR = (12 + power * 34) * grow;
    pixelCircle(ctx, cx, groundY, baseR, intensity >= 90 ? '#ff85a2' : '#ff914d');
    pixelCircle(ctx, cx, groundY, baseR * 0.65, '#fff5b8');

    // Stem
    const stemH = Math.round((24 + power * 42) * grow);
    const stemW = Math.round((8 + power * 18) * grow);
    const capY = groundY - stemH;
    const outerCol = intensity >= 90 ? '#b8256f' : '#d94158';
    const midCol = intensity >= 90 ? '#ff6f61' : '#ff8c38';
    const hotCol = intensity >= 90 ? '#ffe07d' : '#ffd859';
    const coreCol = '#fffbe0';

    px(ctx, cx - Math.round(stemW / 2), capY, stemW, stemH, outerCol);
    px(ctx, cx - Math.round(stemW * 0.34), capY, Math.max(2, Math.round(stemW * 0.68)), stemH, midCol);
    px(ctx, cx - Math.round(stemW * 0.16), capY + 2, Math.max(2, Math.round(stemW * 0.32)), stemH, coreCol);

    // Mid-stem condensation collar ring
    const ringW = Math.round((stemW * 1.9 + pulse * 2) * grow);
    px(ctx, cx - Math.round(ringW / 2), capY + Math.round(stemH * 0.42), ringW, 3, '#fff6d6');

    // Expanding horizontal shockwave ring across skyline
    if (progress >= 0.22 && progress < 0.62) {
      const st = (progress - 0.22) / 0.40;
      const rw = Math.round(lerp(14, ww * 1.25, easeOutCubic(st)));
      const ry = groundY - Math.round(14 + power * 20);
      px(ctx, cx - Math.round(rw / 2), ry, rw, st < 0.5 ? 3 : 2, '#fffbe8');
    }

    // Mushroom cap lobes (multi-layer crisp pixel circles)
    const capRx = (15 + power * 36) * grow + pulse;
    const capRy = (10 + power * 20) * grow + pulse * 0.6;
    const drawCap = (col: string, scale: number, oy: number) => {
      const rx = capRx * scale;
      const ry = capRy * scale;
      pixelCircle(ctx, cx, capY + oy, ry, col);
      pixelCircle(ctx, cx - rx * 0.55, capY + oy + ry * 0.15, ry * 0.78, col);
      pixelCircle(ctx, cx + rx * 0.55, capY + oy + ry * 0.15, ry * 0.78, col);
      pixelCircle(ctx, cx - rx * 0.9, capY + oy + ry * 0.36, ry * 0.48, col);
      pixelCircle(ctx, cx + rx * 0.9, capY + oy + ry * 0.36, ry * 0.48, col);
    };
    drawCap(outerCol, 1.07, 1);
    drawCap(midCol, 0.98, 0);
    drawCap(hotCol, 0.84, -2);
    drawCap(coreCol, 0.52, -4);

    // Pixel underside shadow of cap
    px(ctx, cx - Math.round(capRx * 0.72), capY + Math.round(capRy * 0.48), Math.round(capRx * 1.44), 3, outerCol);

    // Lightning crackles for >= 88 intensity
    if (intensity >= 88 && Math.sin(loopPhase * Math.PI * 6 + progress * 20) > 0.35) {
      px(ctx, cx - 18, capY + 6, 2, 7, '#fff9c4');
      px(ctx, cx - 16, capY + 12, 2, 6, '#e0c3ff');
      px(ctx, cx + 15, capY + 4, 2, 8, '#fff9c4');
      px(ctx, cx + 13, capY + 11, 2, 6, '#e0c3ff');
    }

    // Ground dust billow
    for (let i = -3; i <= 3; i++) {
      const dr = Math.max(3, Math.round((5 + power * 6 - Math.abs(i)) * grow));
      pixelCircle(ctx, cx + i * Math.round(6 + power * 6), groundY - 1, dr, i % 2 === 0 ? '#ffe7a3' : '#ffb86c');
    }
  }

  // Diagonal warm window sheen in calm mode
  if (!isBlast && !isSilhouette) {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(wx + 8 + i * 10, wy, 4, wh);
    }
  }

  ctx.restore(); // end window clip

  // Orbital beam breaks ABOVE window frame at index >= 98!
  if (isBlast && intensity >= 98 && cloudGrow > 0.4) {
    px(ctx, wx + 56, 0, 16, wy, '#fff3b0aa');
    px(ctx, wx + 60, 0, 8, wy, '#ffffff');
  }

  // Window mullions
  px(ctx, wx + Math.floor(ww / 2) - 1, wy, 3, wh, INK);
  px(ctx, wx, wy + Math.floor(wh * 0.68), ww, 3, INK);

  // Cracked glass pixels for heavy blasts (>= 72)
  if (isBlast && intensity >= 72 && progress >= 0.25) {
    const gx = wx + 58;
    const gy = wy + 34;
    ctx.fillStyle = '#fffce8';
    for (let k = 0; k < 14; k++) {
      ctx.fillRect(gx - k * 2, gy - Math.round(k * 0.9), 2, 1);
      ctx.fillRect(gx + k * 2, gy - Math.round(k * 0.6), 2, 1);
      ctx.fillRect(gx - k * 1.5, gy + Math.round(k * 1.3), 1, 2);
      if (intensity >= 88) {
        ctx.fillRect(gx + k * 1.8, gy + Math.round(k * 1.1), 2, 1);
      }
    }
  }

  // Spillover harsh warm rim-light across wall & floor during heavy blast
  if (warmGlow > 0.25 && !isSilhouette) {
    ctx.fillStyle = `rgba(255, 224, 128, ${(warmGlow * 0.22).toFixed(2)})`;
    ctx.fillRect(0, 14, SCENE_W, 102);
    ctx.fillStyle = `rgba(255, 196, 92, ${(warmGlow * 0.16).toFixed(2)})`;
    ctx.fillRect(42, 118, 175, 42);
  }

  // ── 3. WALL POSTER: "AGI 06" FLIP-BOARD (readable!) ──
  const boardTilt = isBlast && progress > 0.35 ? (intensity >= 75 ? -2 : -1) : 0;
  const boardX = 16;
  const boardY = 18 + (isBlast && progress < 0.15 ? Math.round(Math.sin(progress * 90)) : 0);
  // Show origin flair next to or inside wall board
  if (isPlayerRoom && opts.origin === 'university' && !isSilhouette) {
    box(ctx, boardX - 2, boardY + 34, 48, 22, '#215740', '#8c5a32', 2);
    px(ctx, boardX + 3, boardY + 40, 14, 1, '#e6f5ec');
    px(ctx, boardX + 3, boardY + 44, 24, 1, '#e6f5ec');
    px(ctx, boardX + 3, boardY + 48, 10, 1, '#ffe456');
    px(ctx, boardX + 20, boardY + 47, 16, 2, '#91f2c2');
  } else if (isPlayerRoom && opts.origin === 'opensource' && !isSilhouette) {
    box(ctx, boardX, boardY + 36, 44, 18, '#ffffff', INK, 1);
    const greens = ['#ebedf0', '#9be9a8', '#40c463', '#216e39'];
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 10; gx++) {
        px(ctx, boardX + 3 + gx * 4, boardY + 39 + gy * 3, 3, 2, greens[(gx * 3 + gy * 5) % 4]);
      }
    }
  } else if (isPlayerRoom && opts.origin === 'garage' && !isSilhouette) {
    // Sticky notes
    px(ctx, boardX + 4, boardY + 36, 8, 8, '#ffe456');
    px(ctx, boardX + 14, boardY + 38, 8, 8, '#ff9eb5');
    px(ctx, boardX + 24, boardY + 35, 8, 8, '#8be9fd');
  }

  ctx.save();
  ctx.translate(boardX + 34, boardY + 14);
  ctx.rotate(boardTilt * 0.045);
  box(ctx, -34, -14, 68, 28, isSilhouette ? '#0e071c' : '#fff8cf', INK, 2);
  if (!isSilhouette) {
    px(ctx, -32, -12, 64, 9, '#4c2f7d');
    drawBitmapText(ctx, 'AGI', -28, -10, '#ffe456', 1);
    // Mini sparkline chart in header
    px(ctx, -4, -6, 6, 1, '#7cf7a4');
    px(ctx, 2, -8, 6, 1, '#7cf7a4');
    px(ctx, 8, -10, 10, 1, '#ffe456');
    // Flip-card digits: at Tsar Chair (100), flips briefly 06 -> 05 -> back to 06!
    const digit = intensity >= 98 && progress >= 0.46 && progress < 0.76 ? '05' : '06';
    box(ctx, -27, -1, 14, 12, '#24143d', '#5c418a', 1);
    box(ctx, -10, -1, 14, 12, '#24143d', '#5c418a', 1);
    drawBitmapText(ctx, digit[0], -23, 2, '#fff8cf', 1);
    drawBitmapText(ctx, digit[1], -6, 2, digit === '05' ? '#7cf7a4' : '#ffe456', 1);
    // Horizontal flip split line
    px(ctx, -26, 4, 12, 1, '#00000055');
    px(ctx, -9, 4, 12, 1, '#00000055');
    // Small upward trend icon
    px(ctx, 10, 8, 4, 2, '#ff6b6b');
    px(ctx, 15, 5, 4, 5, '#ffb83d');
    px(ctx, 20, 1, 4, 9, '#3ec786');
  }
  ctx.restore();

  // ── 4. POTTED PLANT (far left, blows left & sheds leaves!) ──
  const plantX = 14;
  const plantY = 104;
  box(ctx, plantX + 2, plantY + 14, 15, 14, isSilhouette ? '#0e071c' : '#e87e64', INK, 1);
  box(ctx, plantX, plantY + 11, 19, 4, isSilhouette ? '#0e071c' : '#ffa77a', INK, 1);
  const lean = Math.round(wind * 9 + (isBlast ? power * 4 : 0));
  const stemCol = isSilhouette ? '#0e071c' : '#2e856e';
  const leafCol = isSilhouette ? '#0e071c' : '#45c48e';
  const leafHi = isSilhouette ? '#0e071c' : '#7ef2a8';
  for (let sy = 0; sy < 20; sy += 2) {
    const lx = plantX + 8 - Math.round((lean * sy) / 20);
    px(ctx, lx, plantY + 11 - sy, 3, 2, stemCol);
  }
  // Lose leaves at high intensity
  if (intensity < 85 || progress < 0.45) {
    px(ctx, plantX + 1 - lean, plantY - 5, 9, 5, leafCol);
    px(ctx, plantX - 2 - lean, plantY - 8, 6, 4, leafHi);
  }
  if (intensity < 65 || progress < 0.42) {
    px(ctx, plantX + 10 - Math.round(lean * 0.7), plantY - 1, 8, 5, leafCol);
    px(ctx, plantX + 12 - Math.round(lean * 0.5), plantY - 4, 6, 4, leafHi);
  }
  px(ctx, plantX + 3 - Math.round(lean * 0.5), plantY + 3, 7, 4, stemCol);

  // Cute idle office cat napping by the plant (only when calm / dud!)
  if (!isBlast && !isSilhouette) {
    const catX = 36;
    const catY = 123;
    px(ctx, catX, catY, 12, 6, '#ffb969');
    px(ctx, catX + 1, catY - 2, 2, 2, '#ffb969');
    px(ctx, catX + 5, catY - 2, 2, 2, '#ffb969');
    px(ctx, catX + 2, catY + 2, 1, 1, INK);
    px(ctx, catX + 5, catY + 2, 1, 1, INK);
    const tailY = catY + 2 + (wave > 0 ? -2 : 0);
    px(ctx, catX + 12, tailY, 4, 2, '#e09142');
  }

  // Idle background mini researchers walking/typing for Kairosoft vibe
  if (intensity === 0 && (opts.crowd ?? 0) > 0) {
    const count = Math.min(3, opts.crowd ?? 0);
    for (let i = 0; i < count; i++) {
      const rx = 50 + i * 24 + Math.round(Math.sin(loopPhase * Math.PI * 2 + i * 2.1) * 4);
      const ry = 95;
      const bob = Math.floor(loopPhase * 8 + i) % 2;
      px(ctx, rx, ry + 7, 6, 8, ['#ff829e', '#53cc92', '#5fb8fa'][i]);
      px(ctx, rx, ry + bob, 6, 6, '#ffd6a8');
      px(ctx, rx, ry - 1 + bob, 6, 2, ['#3b2454', '#223355', '#7a3f28'][i]);
      if (opts.training && (Math.floor(loopPhase * 6) + i) % 3 === 0) {
        // Floating Kairosoft pixel spark bubble
        box(ctx, rx - 1, ry - 10 - bob, 8, 7, '#fff9db', INK, 1);
        px(ctx, rx + 2, ry - 8 - bob, 2, 3, ['#ff6b6b', '#41c97e', '#6d66e8'][i]);
      }
    }
  }

  // ── 5. SKID MARKS ON FLOOR (from chair sliding LEFT!) ──
  const slideDist = isBlast ? Math.round(Math.min(30, slumpNorm * (10 + power * 20))) : 0;
  const chairBaseX = 94 - slideDist;
  const chairBaseY = 126;
  if (slideDist > 3 && !isSilhouette) {
    px(ctx, chairBaseX + 4, 141, slideDist + 10, 2, '#3d285988');
    px(ctx, chairBaseX + 12, 145, slideDist + 6, 2, '#3d285966');
    // Tiny orange wheel friction sparks during sliding!
    if (progress >= 0.30 && progress < 0.56) {
      px(ctx, chairBaseX + 18, 139, 3, 2, '#ffe456');
      px(ctx, chairBaseX + 24, 143, 2, 2, '#ff6b4a');
    }
  }

  // Harsh floor shadow stretching left under chair
  px(
    ctx,
    chairBaseX - 18 - Math.round(warmGlow * 12),
    140,
    46 + Math.round(warmGlow * 12),
    5,
    isSilhouette ? '#ffd878' : 'rgba(36,20,61,0.28)',
  );

  // ── 6. THE CEO + ERGONOMIC CHAIR (TRUE BACKWARDS SLUMP!) ──
  const isVaporized = isBlast && intensity === 100 && progress >= 0.55;
  const reclineAngle = isBlast
    ? -Math.min(1.22, slumpNorm * (0.28 + power * 0.92)) // negative = lean BACKWARD (left!)
    : 0;
  const idleBreath = intensity === 0 ? Math.round(Math.max(0, wave)) : 0;
  const chairMetal = isSilhouette ? '#0e071c' : '#33224f';
  const chairPad = isSilhouette ? '#0e071c' : isVaporized ? '#2b2533' : '#6c4ca6';
  const chairHi = isSilhouette ? '#0e071c' : isVaporized ? '#4a4154' : '#9c82d4';

  // Wheel base (lifts front caster at extreme blast!)
  ctx.save();
  ctx.translate(chairBaseX, 141);
  if (isBlast && intensity >= 82 && slumpNorm > 0.7) {
    ctx.rotate(-Math.min(0.45, (slumpNorm - 0.7) * 0.9));
  }
  px(ctx, -2, -16, 4, 15, chairMetal); // piston
  px(ctx, -16, -3, 32, 3, chairMetal); // wheel bar
  px(ctx, -17, 0, 5, 4, INK); // left wheel
  px(ctx, -2, 1, 5, 4, INK); // mid wheel
  px(ctx, 13, 0, 5, 4, INK); // right wheel
  ctx.restore();

  // Seat + reclining backrest + CEO body
  ctx.save();
  ctx.translate(chairBaseX - 2, chairBaseY - 4);
  if (isVaporized) {
    // Index 100 Tsar Chair special gag: tipped smoking chair frame + shoes sticking up!
    ctx.rotate(-1.18);
    box(ctx, -14, -36, 10, 38, chairPad, INK, 2);
    box(ctx, -12, -4, 30, 8, chairPad, INK, 2);
    // Kicked-up legs & smoking shoes
    box(ctx, 4, -22, 10, 24, '#241e2e', INK, 1);
    box(ctx, 12, -26, 10, 22, '#241e2e', INK, 1);
    box(ctx, 4, -28, 11, 7, '#1a1524', INK, 1);
    box(ctx, 14, -31, 11, 7, '#1a1524', INK, 1);
    ctx.restore();
    // Rising scorched smoke & tiny pixel soul ghost!
    if (!isSilhouette) {
      for (let s = 0; s < 3; s++) {
        const sy = 106 - Math.round(((loopPhase * 32 + s * 11) % 32));
        const sx = chairBaseX - 8 + s * 7 + Math.round(Math.sin(loopPhase * Math.PI * 2 + s) * 3);
        pixelCircle(ctx, sx, sy, 3, '#6e657d');
      }
      const ghostY = 74 - Math.round(wave * 5);
      const gx = chairBaseX - 18;
      px(ctx, gx, ghostY, 9, 10, 'rgba(255,255,255,0.85)');
      px(ctx, gx + 1, ghostY - 2, 7, 2, 'rgba(255,255,255,0.85)');
      px(ctx, gx + 2, ghostY + 3, 2, 2, INK);
      px(ctx, gx + 6, ghostY + 3, 2, 2, INK);
      px(ctx, gx + 4, ghostY + 6, 2, 2, INK);
    }
  } else {
    // Rotating backrest
    ctx.save();
    ctx.rotate(reclineAngle);
    box(ctx, -14, -38, 11, 38, chairPad, INK, 2);
    if (!isSilhouette) px(ctx, -11, -35, 3, 30, chairHi);
    // Headrest cushion
    box(ctx, -15, -45, 11, 8, chairPad, INK, 1);
    ctx.restore();

    // Seat pan (tilts slightly less than backrest)
    ctx.save();
    ctx.rotate(reclineAngle * 0.35);
    box(ctx, -10, -4, 30, 8, chairPad, INK, 2);
    // Legs (slide forward & kick UP off the floor when blasted!)
    const kick = isBlast ? Math.round(slumpNorm * (6 + power * 10)) : 0;
    const pants = isSilhouette ? '#0e071c' : style.pants;
    const shoe = isSilhouette ? '#0e071c' : '#1b142e';
    // Thighs
    box(ctx, -2, -8, 26, 9, pants, INK, 1);
    // Back leg
    box(ctx, 10, 0, 8, 14 - Math.round(kick * 0.5), pants, INK, 1);
    box(ctx, 10, 13 - Math.round(kick * 0.5), 11, 5, shoe, INK, 1);
    // Front leg kicking upward!
    ctx.save();
    ctx.translate(22, -2);
    ctx.rotate(-slumpNorm * (0.25 + power * 0.95));
    box(ctx, -3, 0, 8, 16, pants, INK, 1);
    box(ctx, -2, 14, 12, 5, shoe, INK, 1);
    ctx.restore();
    ctx.restore();

    // Torso, Arms, Head reclining BACK into backrest!
    ctx.save();
    ctx.translate(0, idleBreath);
    ctx.rotate(reclineAngle * 0.92);

    const shirt = isSilhouette ? '#0e071c' : style.shirt;
    const shade = isSilhouette ? '#0e071c' : style.shirtShade;
    const skin = isSilhouette ? '#0e071c' : style.skin;

    // Torso
    box(ctx, -4, -30, 19, 26, shirt, INK, 2);
    if (!isSilhouette) {
      px(ctx, -2, -28, 5, 22, shade);
      // Warm rim-light on front edge facing window!
      if (warmGlow > 0.25) px(ctx, 12, -28, 2, 22, '#fff0ad');
      // Shirt accent / badge
      px(ctx, 5, -24, 5, 3, style.accent);
      // Tie blowing violently LEFT for suit CEOs!
      if (style.tie) {
        if (wind > 0.2) {
          px(ctx, 10 - Math.round(wind * 18), -26, Math.round(wind * 18) + 3, 3, style.tie);
        } else {
          px(ctx, 10, -26, 3, 14, style.tie);
        }
      }
    }

    // Neck
    box(ctx, 1, -35, 7, 6, isSilhouette ? '#0e071c' : style.skinShade, INK, 1);

    // Head (tilts back slightly more than torso)
    ctx.save();
    ctx.translate(4, -35);
    ctx.rotate(reclineAngle * 0.22);
    const hx = -6;
    const hy = -16;
    box(ctx, hx, hy, 17, 16, skin, INK, 2);
    if (!isSilhouette && warmGlow > 0.25) {
      px(ctx, hx + 13, hy + 2, 2, 12, '#fff5cc'); // rim light on face!
    }
    if (style.eyeBags && !isSilhouette) {
      px(ctx, hx + 9, hy + 10, 4, 1, '#7a6894');
    }

    // Expressive eyes!
    if (!isSilhouette) {
      if (isBlast && intensity >= 82 && shockT > 0.45) {
        // Knocked-out X eye
        px(ctx, hx + 9, hy + 6, 1, 1, INK);
        px(ctx, hx + 12, hy + 6, 1, 1, INK);
        px(ctx, hx + 10, hy + 7, 2, 2, INK);
        px(ctx, hx + 9, hy + 9, 1, 1, INK);
        px(ctx, hx + 12, hy + 9, 1, 1, INK);
      } else if (isBlast && intensity >= 55 && shockT > 0.2) {
        // Giant shocked white eye ⊙
        box(ctx, hx + 8, hy + 5, 6, 6, '#ffffff', INK, 1);
        px(ctx, hx + 11, hy + 7, 2, 2, INK);
      } else if (isBlast) {
        // Wide alert eye
        px(ctx, hx + 10, hy + 6, 3, 4, '#ffffff');
        px(ctx, hx + 11, hy + 7, 2, 2, INK);
      } else if (isDud && progress > 0.35) {
        // Deadpan awkward dot eye + sweat drop
        px(ctx, hx + 10, hy + 8, 2, 2, INK);
        const dropY = hy + 3 + Math.round((loopPhase * 6) % 6);
        px(ctx, hx + 4, dropY, 2, 4, '#5ec8ff');
        px(ctx, hx + 4, dropY + 1, 1, 1, '#ffffff');
      } else {
        // Calm blinking pixel eye
        const blink = loopPhase > 0.92;
        px(ctx, hx + 10, blink ? hy + 8 : hy + 6, 2, blink ? 1 : 3, INK);
      }

      // Expressive mouth!
      if (isBlast && intensity >= 70 && shockT > 0.25) {
        box(ctx, hx + 8, hy + 11, 5, 4, '#b8324c', INK, 1); // screaming mouth!
      } else if (isBlast && shockT > 0.15) {
        px(ctx, hx + 10, hy + 12, 3, 2, '#9e384b'); // "o"
      } else if (isDud && progress > 0.35) {
        px(ctx, hx + 8, hy + 12, 5, 1, '#8c4c5b'); // flat awkward line
      } else {
        px(ctx, hx + 9, hy + 12, 4, 1, '#a85766');
        px(ctx, hx + 12, hy + 11, 1, 1, '#a85766'); // slight confident smirk
      }
    }

    // Hair with blast wind!
    drawHair(ctx, style, hx + 1, hy, wind, isSilhouette);

    // Glasses (stay on face unless blown off during heavy blast!)
    const glassesBlown = isBlast && intensity >= 65 && shockT > 0.25;
    if (!glassesBlown) {
      drawGlasses(ctx, style, hx + 8, hy + 5, isSilhouette);
    }

    // Silhouette rim highlight
    if (isSilhouette) {
      px(ctx, hx + 15, hy, 2, 16, '#ffffff');
    }
    ctx.restore(); // end head

    // Arm (typing in idle, gripping armrest or flailing back in blast!)
    const typeBob = intensity === 0 ? Math.floor(loopPhase * 12) % 2 : 0;
    if (isBlast && shockT > 0.2 && intensity >= 60) {
      // Arm flung up/back in terror!
      ctx.save();
      ctx.translate(6, -22);
      ctx.rotate(-0.65 - slumpNorm * 0.6);
      box(ctx, 0, -3, 18, 6, shirt, INK, 1);
      box(ctx, 16, -3, 5, 6, skin, INK, 1);
      ctx.restore();
    } else {
      box(ctx, 5, -21, 18, 6, shirt, INK, 1);
      box(ctx, 21, -21 - typeBob, 6, 5, skin, INK, 1);
    }

    ctx.restore(); // end torso
    ctx.restore(); // end chair anchor

    // Flying detached glasses spinning LEFT across the room!
    if (isBlast && intensity >= 65 && shockT > 0.25 && style.glasses !== 'none' && !isSilhouette) {
      const gt = Math.min(1, (progress - 0.36) / 0.45);
      const fx = chairBaseX - 6 - Math.round(gt * 48);
      const fy = 72 - Math.round(Math.sin(gt * Math.PI) * 26) + Math.round(gt * 32);
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(-gt * 5.2);
      drawGlasses(ctx, style, -4, -2, false);
      ctx.restore();
    }
  }

  // White rim-outline highlight on silhouette impact frame
  if (isSilhouette) {
    px(ctx, chairBaseX + 10, 82, 2, 42, '#ffffff');
  }

  // ── 7. OFFICE DESK, MONITOR, SERVER RACK & COFFEE MUG ──
  const deskX = 122;
  const deskY = 108;
  // Server rack underneath desk
  box(ctx, deskX + 16, deskY + 8, 56, 22, isSilhouette ? '#0e071c' : '#4a356e', INK, 2);
  if (!isSilhouette) {
    const ledOn = Math.floor(loopPhase * 6) % 2 === 0;
    px(ctx, deskX + 22, deskY + 14, 4, 4, isBlast && intensity >= 80 ? '#ff3b5c' : ledOn ? '#6ef7a3' : '#2a8f57');
    px(ctx, deskX + 29, deskY + 14, 4, 4, ledOn ? '#ffe456' : '#f29f3d');
    px(ctx, deskX + 36, deskY + 14, 4, 4, '#5fd4ff');
    px(ctx, deskX + 46, deskY + 13, 20, 2, '#9e84c9');
    px(ctx, deskX + 46, deskY + 18, 20, 2, '#9e84c9');
    px(ctx, deskX + 46, deskY + 23, 14, 2, '#9e84c9');
  }
  // Desk legs & tabletop
  box(ctx, deskX + 4, deskY + 7, 7, 32, isSilhouette ? '#0e071c' : '#9c638c', INK, 2);
  box(ctx, deskX + 86, deskY + 7, 7, 32, isSilhouette ? '#0e071c' : '#9c638c', INK, 2);
  box(ctx, deskX, deskY, 98, 9, isSilhouette ? '#0e071c' : '#f5be64', INK, 2);
  if (!isSilhouette) px(ctx, deskX + 2, deskY + 2, 94, 2, '#ffe59c');

  // Keyboard on desk
  box(ctx, deskX + 12, deskY - 3, 22, 4, isSilhouette ? '#0e071c' : '#dcd3f0', INK, 1);

  // Monitor
  const mx = deskX + 24;
  const my = deskY - 31;
  px(ctx, mx + 18, deskY - 5, 6, 5, INK);
  px(ctx, mx + 10, deskY - 2, 22, 3, INK);
  const monScreen = isSilhouette
    ? '#0e071c'
    : isBlast && intensity >= 70 && progress > 0.36
      ? '#2563eb' // classic BSOD!
      : isBlast && intensity >= 40 && progress > 0.32
        ? '#1f2937' // benchmark bar chart!
        : '#1e3a3a';
  box(ctx, mx, my, 42, 27, isSilhouette ? '#0e071c' : '#402c66', INK, 2);
  px(ctx, mx + 3, my + 3, 36, 21, monScreen);
  if (!isSilhouette) {
    if (isBlast && intensity >= 70 && progress > 0.36) {
      // BSOD pixel sad face :(
      px(ctx, mx + 9, my + 8, 2, 2, '#ffffff');
      px(ctx, mx + 9, my + 13, 2, 2, '#ffffff');
      px(ctx, mx + 15, my + 8, 2, 7, '#ffffff');
      px(ctx, mx + 17, my + 7, 2, 2, '#ffffff');
      px(ctx, mx + 17, my + 14, 2, 2, '#ffffff');
      if (wave > 0) px(ctx, mx + 24, my + 18, 6, 2, '#93c5fd');
    } else if (isBlast && intensity >= 40 && progress > 0.32) {
      // Spiking benchmark bars
      px(ctx, mx + 7, my + 16, 4, 5, '#64748b');
      px(ctx, mx + 13, my + 14, 4, 7, '#64748b');
      px(ctx, mx + 19, my + 15, 4, 6, '#64748b');
      px(ctx, mx + 26, my + 5, 6, 16, '#ffe456');
      px(ctx, mx + 27, my + 5, 2, 16, '#ffffff');
    } else {
      // Crisp green terminal + optional training progress bar
      px(ctx, mx + 6, my + 7, 8, 2, '#6ef7a3');
      px(ctx, mx + 6, my + 11, 16, 2, '#a3ffd0');
      if (opts.training) {
        const pct = Math.max(0, Math.min(100, opts.trainingPct ?? 50));
        box(ctx, mx + 6, my + 16, 28, 5, '#132626', '#6ef7a3', 1);
        px(ctx, mx + 7, my + 17, Math.round((26 * pct) / 100), 3, '#ffe456');
      } else if (Math.floor(loopPhase * 4) % 2 === 0) {
        px(ctx, mx + 6, my + 16, 4, 3, '#6ef7a3');
      }
    }
    // Monitor sparks during huge blast
    if (isBlast && intensity >= 85 && progress > 0.42 && Math.sin(loopPhase * Math.PI * 8) > 0.2) {
      px(ctx, mx + 3, my - 3, 2, 2, '#ffe456');
      px(ctx, mx + 7, my - 5, 2, 2, '#ff6b4a');
    }
  }

  // Coffee Mug (steaming in idle, rattling in mild blast, airborne & spilling in big blast!)
  const mugBaseX = deskX + 74;
  const mugBaseY = deskY - 10;
  let mugX = mugBaseX;
  let mugY = mugBaseY;
  let mugRot = 0;
  if (isBlast && progress >= 0.30) {
    if (intensity >= 65) {
      const mt = Math.min(1, (progress - 0.30) / 0.38);
      mugX = mugBaseX - Math.round(mt * 12);
      mugY = mugBaseY - Math.round(Math.sin(mt * Math.PI) * (10 + power * 10));
      mugRot = -mt * 1.15;
    } else {
      mugX = mugBaseX + (progress < 0.55 ? Math.round(Math.sin(progress * 80) * 1.5) : 0);
      mugY = mugBaseY - (progress < 0.45 ? 2 : 0);
    }
  }
  ctx.save();
  ctx.translate(mugX + 5, mugY + 5);
  ctx.rotate(mugRot);
  box(ctx, -5, -5, 11, 10, isSilhouette ? '#0e071c' : '#fff7db', INK, 1);
  if (!isSilhouette) {
    px(ctx, 6, -3, 3, 6, INK);
    px(ctx, 6, -2, 2, 4, wallColor);
    if (actorId === 'common') px(ctx, -2, -2, 4, 4, '#ca9257');
  }
  ctx.restore();
  // Coffee splash droplets during big blast!
  if (isBlast && intensity >= 55 && progress >= 0.32 && progress < 0.78 && !isSilhouette) {
    const sp = (progress - 0.32) / 0.46;
    for (let d = 0; d < 5; d++) {
      const dx = mugBaseX - Math.round(sp * (14 + d * 8));
      const dy = mugBaseY - Math.round(Math.sin(sp * Math.PI) * (8 + (d % 3) * 6)) + d * 2;
      px(ctx, dx, dy, 2, 2, '#5c341d');
    }
  } else if (intensity === 0 && !isSilhouette) {
    // Rising pixel coffee steam
    const sy = Math.round(loopPhase * 6);
    px(ctx, mugBaseX + 3, mugBaseY - 4 - sy, 1, 3, 'rgba(255,255,255,0.75)');
    px(ctx, mugBaseX + 7, mugBaseY - 2 - ((sy + 3) % 6), 1, 3, 'rgba(255,255,255,0.6)');
  }

  // ── 8. FLYING PAPERS, LEAVES, SPEED LINES & REACTION SYMBOLS ──
  if (isBlast && progress >= 0.28 && !isSilhouette) {
    const paperCount = Math.floor(2 + power * 7);
    for (let i = 0; i < paperCount; i++) {
      const pt = ((progress - 0.28) * 1.45 + i * 0.14) % 1;
      const fx = SCENE_W - Math.round(pt * (SCENE_W + 24));
      const fy = 26 + ((i * 23) % 92) + Math.round(Math.sin(pt * Math.PI * 4 + i) * 9);
      if (progress < 0.78 || i < 2) {
        box(ctx, fx, fy, 7, 5, i % 3 === 0 ? '#7ef2a8' : '#fffdf0', INK, 1);
      }
    }
    // Horizontal shockwave speed lines during impact
    if (progress >= 0.30 && progress < 0.56) {
      const lineCount = Math.floor(4 + power * 8);
      for (let i = 0; i < lineCount; i++) {
        const lx = ((220 - Math.round(progress * 680) + i * 53) % SCENE_W + SCENE_W) % SCENE_W;
        const ly = 12 + ((i * 19) % 130);
        px(ctx, lx, ly, 16 + (i % 3) * 10, 1, i % 2 === 0 ? '#fffbe6' : '#ffd859');
      }
    }
  }

  // Comedic exclamation mark right before blast hits
  if (isBlast && progress >= 0.05 && progress < 0.14 && !isSilhouette) {
    box(ctx, chairBaseX + 10, 56, 9, 10, '#ffe456', INK, 1);
    drawBitmapText(ctx, '!', chairBaseX + 13, 58, '#bc2545', 1);
  }

  // DUD special gag: CFO's arm poking in from left with a red BILL!
  if (isDud && progress >= 0.52 && !isSilhouette) {
    const poke = easeOutCubic((progress - 0.52) / 0.22);
    const bx = Math.round(lerp(-36, 2, poke));
    box(ctx, bx, 64, 34, 15, '#fff5d6', '#bc2545', 1);
    drawBitmapText(ctx, '$BILL', bx + 4, 69, '#bc2545', 1);
  }

  // ── 9. TRIPLE-SLUMP LIVE CAMS (intensity >= 85 & extra victims!) ──
  if (
    isBlast &&
    intensity >= 85 &&
    progress >= 0.52 &&
    opts.extraVictims &&
    opts.extraVictims.length > 0 &&
    !isSilhouette
  ) {
    const camIn = easeOutCubic((progress - 0.52) / 0.16);
    const cams = opts.extraVictims.slice(0, 2);
    cams.forEach((vid, idx) => {
      const cy = 54 + idx * 32;
      const cx = Math.round(lerp(-52, 8, camIn));
      drawMiniCamVictim(ctx, vid, cx, cy, 46, 28, Math.min(1, camIn), loopPhase + idx * 0.35);
    });
  }

  // ── 10. BLINDING WHITE IMPACT FLASH OVERLAY ──
  if (isFlashFrame && !isSilhouette) {
    const alpha =
      progress < 0.15
        ? (progress - 0.13) / 0.02
        : 1 - (progress - 0.15) / 0.06;
    ctx.fillStyle = `rgba(255, 252, 224, ${(Math.max(0, Math.min(1, alpha)) * (0.55 + power * 0.45)).toFixed(2)})`;
    ctx.fillRect(-8, -8, SCENE_W + 16, SCENE_H + 16);
  }

  ctx.restore();
}

/**
 * Draws a crisp 24 × 24 pixel CEO avatar portrait onto a canvas (for RivalIntel & sidebars).
 */
export function renderPortrait(
  ctx: CanvasRenderingContext2D,
  actorId: string,
  variant = 0,
  size = 48,
): void {
  const st = ceoStyleFor(actorId, variant);
  const scale = Math.max(1, Math.floor(size / 24));
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.scale(scale, scale);
  px(ctx, 0, 0, 24, 24, st.wallTint);
  // Decorative pixel background band
  px(ctx, 0, 16, 24, 8, st.wallAccent);
  // Shoulders
  box(ctx, 4, 16, 16, 9, st.shirt, INK, 1);
  px(ctx, 5, 17, 4, 7, st.shirtShade);
  px(ctx, 10, 18, 4, 3, st.accent);
  if (st.tie) px(ctx, 11, 17, 2, 7, st.tie);
  // Head
  box(ctx, 6, 6, 12, 11, st.skin, INK, 1);
  // Eyes
  px(ctx, 9, 10, 2, 2, INK);
  px(ctx, 14, 10, 2, 2, INK);
  if (st.eyeBags) {
    px(ctx, 9, 12, 2, 1, '#7a6894');
    px(ctx, 14, 12, 2, 1, '#7a6894');
  }
  // Mouth
  px(ctx, 10, 14, 4, 1, '#a85766');
  // Hair
  px(ctx, 5, 4, 14, 3, st.hair);
  px(ctx, 5, 6, 2, 5, st.hair);
  px(ctx, 17, 6, 2, 3, st.hair);
  if (st.hairStyle === 'curly') {
    px(ctx, 7, 2, 4, 2, st.hair);
    px(ctx, 12, 3, 4, 2, st.hair);
  } else if (st.hairStyle === 'messy') {
    px(ctx, 4, 5, 2, 2, st.hair);
    px(ctx, 10, 2, 3, 2, st.hair);
  } else if (st.hairStyle === 'bangs') {
    px(ctx, 8, 6, 8, 2, st.hair);
  }
  // Glasses
  if (st.glasses === 'gold') {
    box(ctx, 8, 9, 4, 4, '#ffffff44', '#d49d2a', 1);
    box(ctx, 13, 9, 4, 4, '#ffffff44', '#d49d2a', 1);
  } else if (st.glasses === 'round') {
    box(ctx, 8, 9, 4, 4, '#ffffff55', INK, 1);
    box(ctx, 13, 9, 4, 4, '#ffffff55', INK, 1);
  } else if (st.glasses === 'shades') {
    px(ctx, 8, 9, 9, 3, '#191426');
    px(ctx, 9, 10, 2, 1, '#ffffff88');
  } else if (st.glasses === 'visor') {
    px(ctx, 7, 9, 10, 3, '#1c1829');
    px(ctx, 8, 10, 8, 1, '#ff8e53');
  }
  if (st.headphones) {
    px(ctx, 6, 3, 12, 1, '#2d2445');
    px(ctx, 4, 8, 2, 5, '#e2f7ff');
    px(ctx, 18, 8, 2, 5, '#e2f7ff');
  }
  ctx.restore();
}
