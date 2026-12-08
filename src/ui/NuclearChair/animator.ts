import type { EndingId, OriginId, TalentAvatar } from '../../game/state';
import {
  AVATAR_ACCENTS,
  AVATAR_BGS,
  AVATAR_HAIRS,
  AVATAR_SHIRTS,
  AVATAR_SKINS,
} from '../../game/content/talents';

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
  visorColor?: string;
  hat?: 'cap' | 'hood';
  hatColor?: string;
  hatTrim?: string;
  mask?: string;
  beard?: string;
  coat?: 'suit' | 'leather' | 'lab' | 'vest' | 'hoodie' | 'flannel';
  tie?: string;
  headphones?: boolean;
  headphoneColor?: string;
  eyeBags?: boolean;
  wallTint: string;
  wallAccent: string;
  badgeColor?: string;
}

/** 7 bespoke signature CEO looks — one instantly recognizable character per origin! */
export const ORIGIN_CEO_STYLES: Record<OriginId, CeoStyle> = {
  corporate: {
    id: 'player-corporate',
    shirt: '#1e3a5f',
    shirtShade: '#0f223b',
    accent: '#facc15',
    pants: '#172554',
    skin: '#ffdbb5',
    skinShade: '#e3b286',
    hair: '#64748b',
    hairStyle: 'slick',
    glasses: 'gold',
    coat: 'suit',
    tie: '#e11d48',
    wallTint: '#e3eeff',
    wallAccent: '#b4ccf2',
    badgeColor: '#2563eb',
  },
  chipmaker: {
    id: 'player-chipmaker',
    shirt: '#1f242d',
    shirtShade: '#0d1016',
    accent: '#10b981',
    pants: '#18181b',
    skin: '#ffdbb2',
    skinShade: '#e6b182',
    hair: '#d1d5db',
    hairStyle: 'swept',
    glasses: 'visor',
    visorColor: '#22d3ee',
    coat: 'leather',
    wallTint: '#dcfaf6',
    wallAccent: '#99e6dc',
    badgeColor: '#0d9488',
  },
  university: {
    id: 'player-university',
    shirt: '#f8fafc',
    shirtShade: '#cbd5e1',
    accent: '#d97706',
    pants: '#44403c',
    skin: '#ffe0c4',
    skinShade: '#e2b58e',
    hair: '#6b4423',
    hairStyle: 'curly',
    glasses: 'round',
    coat: 'lab',
    beard: '#52341b',
    eyeBags: true,
    wallTint: '#fdf3dc',
    wallAccent: '#e6cfa1',
    badgeColor: '#b45309',
  },
  quant: {
    id: 'player-quant',
    shirt: '#334155',
    shirtShade: '#1e293b',
    accent: '#7dd3fc',
    pants: '#1e293b',
    skin: '#fce0c0',
    skinShade: '#deb48a',
    hair: '#1e293b',
    hairStyle: 'swept',
    glasses: 'gold',
    coat: 'vest',
    headphones: true,
    headphoneColor: '#facc15',
    wallTint: '#f5ecd8',
    wallAccent: '#d9c38f',
    badgeColor: '#a16207',
  },
  garage: {
    id: 'player-garage',
    shirt: '#f97316',
    shirtShade: '#c2410c',
    accent: '#fde047',
    pants: '#2563eb',
    skin: '#ffd4a6',
    skinShade: '#e8ad7e',
    hair: '#8c4223',
    hairStyle: 'messy',
    glasses: 'none',
    hat: 'cap',
    hatColor: '#2563eb',
    hatTrim: '#fde047',
    coat: 'hoodie',
    eyeBags: true,
    wallTint: '#fff0cf',
    wallAccent: '#f2c985',
    badgeColor: '#ea580c',
  },
  opensource: {
    id: 'player-opensource',
    shirt: '#16a34a',
    shirtShade: '#14532d',
    accent: '#bbf7d0',
    pants: '#2c4252',
    skin: '#ffd6a8',
    skinShade: '#e5ab7d',
    hair: '#1e3a4c',
    hairStyle: 'bangs',
    glasses: 'round',
    coat: 'flannel',
    headphones: true,
    headphoneColor: '#f0fdf4',
    wallTint: '#dffae8',
    wallAccent: '#a2e8bc',
    badgeColor: '#16a34a',
  },
  hacker: {
    id: 'player-hacker',
    shirt: '#0c1c11',
    shirtShade: '#040b06',
    accent: '#39ff14',
    pants: '#07120a',
    skin: '#d2f5d8',
    skinShade: '#94cf9f',
    hair: '#061209',
    hairStyle: 'short',
    glasses: 'visor',
    visorColor: '#39ff14',
    hat: 'hood',
    hatColor: '#0c1c11',
    hatTrim: '#39ff14',
    mask: '#07120a',
    coat: 'hoodie',
    wallTint: '#050d07',
    wallAccent: '#0f2b16',
    badgeColor: '#39ff14',
  },
};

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

export function styleFromAvatar(av: TalentAvatar, id = 'talent'): CeoStyle {
  const skin = AVATAR_SKINS[av.skin % AVATAR_SKINS.length];
  const shirt = AVATAR_SHIRTS[av.shirt % AVATAR_SHIRTS.length];
  const bg = AVATAR_BGS[av.bg % AVATAR_BGS.length];
  const hair = AVATAR_HAIRS[av.hair % AVATAR_HAIRS.length];
  const accent = AVATAR_ACCENTS[av.accent % AVATAR_ACCENTS.length];
  return {
    id,
    shirt: shirt[0],
    shirtShade: shirt[1],
    accent,
    pants: '#2e2948',
    skin: skin[0],
    skinShade: skin[1],
    hair,
    hairStyle: av.hairStyle,
    glasses: av.glasses,
    tie: av.tie ? accent : undefined,
    headphones: av.headphones,
    eyeBags: av.eyeBags,
    wallTint: bg[0],
    wallAccent: bg[1],
  };
}

function hashActor(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function ceoStyleFor(
  actorId: string,
  variant = 0,
  origin?: OriginId,
): CeoStyle {
  if (actorId in RIVAL_STYLES) return RIVAL_STYLES[actorId];
  if (actorId !== 'player') {
    const h = hashActor(actorId);
    const styles: CeoStyle['hairStyle'][] = ['short', 'messy', 'curly', 'slick', 'swept', 'bangs'];
    const gl: CeoStyle['glasses'][] = ['none', 'gold', 'round', 'shades', 'visor'];
    return styleFromAvatar(
      {
        skin: h % AVATAR_SKINS.length,
        hair: (h >>> 3) % AVATAR_HAIRS.length,
        hairStyle: styles[(h >>> 7) % styles.length],
        shirt: (h >>> 10) % AVATAR_SHIRTS.length,
        accent: (h >>> 14) % AVATAR_ACCENTS.length,
        glasses: gl[(h >>> 17) % gl.length],
        bg: (h >>> 20) % AVATAR_BGS.length,
        headphones: ((h >>> 23) & 3) === 0,
        tie: ((h >>> 25) & 1) === 1,
        eyeBags: ((h >>> 26) & 3) === 0,
      },
      actorId,
    );
  }
  const idx =
    ((Math.floor(variant) % PLAYER_OUTFITS.length) + PLAYER_OUTFITS.length) %
    PLAYER_OUTFITS.length;
  if (origin && origin in ORIGIN_CEO_STYLES) {
    const sig = ORIGIN_CEO_STYLES[origin];
    if (idx === 0) return sig;
    const alt = PLAYER_OUTFITS[idx];
    return {
      ...sig,
      shirt: alt.shirt,
      shirtShade: alt.shirtShade,
      accent: alt.accent,
      pants: alt.pants,
    };
  }
  return PLAYER_OUTFITS[idx];
}

interface OriginRoomTheme {
  wall: string;
  trim: string;
  baseboard: string;
  floorA: string;
  floorB: string;
  windowFrame: string;
  skyTop: string;
  skyBot: string;
  sunCol: string;
  chairPad: string;
  chairHi: string;
  chairMetal: string;
  deskTop: string;
  deskHi: string;
  deskLeg: string;
  rackBg: string;
  monBezel: string;
  monScreen: string;
  monInk: string;
  boardBg: string;
  boardHdr: string;
  boardCode: string;
}

const ORIGIN_WALLS: Record<OriginId, OriginRoomTheme> = {
  corporate: {
    wall: '#e4efff',
    trim: '#7da6de',
    baseboard: '#1e3a5f',
    floorA: '#c4d2e6',
    floorB: '#aebfd9',
    windowFrame: '#cbd5e1',
    skyTop: '#38bdf8',
    skyBot: '#bae6fd',
    sunCol: '#fff394',
    chairPad: '#1e293b',
    chairHi: '#475569',
    chairMetal: '#94a3b8',
    deskTop: '#5c3a21',
    deskHi: '#855533',
    deskLeg: '#334155',
    rackBg: '#1e293b',
    monBezel: '#0f172a',
    monScreen: '#0c2340',
    monInk: '#60a5fa',
    boardBg: '#f8fafc',
    boardHdr: '#1e3a5f',
    boardCode: 'AGI',
  },
  chipmaker: {
    wall: '#e6fcf8',
    trim: '#2dd4bf',
    baseboard: '#0f766e',
    floorA: '#c5e2de',
    floorB: '#b0d1cd',
    windowFrame: '#99f6e4',
    skyTop: '#06b6d4',
    skyBot: '#cffafe',
    sunCol: '#fef9c3',
    chairPad: '#0f766e',
    chairHi: '#2dd4bf',
    chairMetal: '#475569',
    deskTop: '#cbd5e1',
    deskHi: '#f1f5f9',
    deskLeg: '#475569',
    rackBg: '#0f2f36',
    monBezel: '#1e293b',
    monScreen: '#062c30',
    monInk: '#22d3ee',
    boardBg: '#ecfeff',
    boardHdr: '#0f766e',
    boardCode: 'FAB',
  },
  university: {
    wall: '#fcf2dc',
    trim: '#b88958',
    baseboard: '#6b4226',
    floorA: '#d9b584',
    floorB: '#c29963',
    windowFrame: '#8c5a32',
    skyTop: '#60a5fa',
    skyBot: '#dbeafe',
    sunCol: '#fde68a',
    chairPad: '#78350f',
    chairHi: '#b45309',
    chairMetal: '#451a03',
    deskTop: '#a16207',
    deskHi: '#ca8a04',
    deskLeg: '#713f12',
    rackBg: '#44403c',
    monBezel: '#57534e',
    monScreen: '#1a2e22',
    monInk: '#86efac',
    boardBg: '#fefce8',
    boardHdr: '#14532d',
    boardCode: 'LAB',
  },
  quant: {
    wall: '#ede5d2',
    trim: '#b59042',
    baseboard: '#292524',
    floorA: '#3f3f46',
    floorB: '#27272a',
    windowFrame: '#d4af37',
    skyTop: '#4c1d95',
    skyBot: '#fb923c',
    sunCol: '#fde047',
    chairPad: '#1c1917',
    chairHi: '#ca8a04',
    chairMetal: '#d4af37',
    deskTop: '#292524',
    deskHi: '#57534e',
    deskLeg: '#78350f',
    rackBg: '#18181b',
    monBezel: '#09090b',
    monScreen: '#0b141a',
    monInk: '#4ade80',
    boardBg: '#1c1917',
    boardHdr: '#854d0e',
    boardCode: 'ALP',
  },
  garage: {
    wall: '#fff1d0',
    trim: '#c28d4e',
    baseboard: '#6e5c4f',
    floorA: '#b8b2a6',
    floorB: '#9e978b',
    windowFrame: '#e7d4b5',
    skyTop: '#38bdf8',
    skyBot: '#e0f2fe',
    sunCol: '#fde047',
    chairPad: '#6c4ca6',
    chairHi: '#9c82d4',
    chairMetal: '#33224f',
    deskTop: '#e0a958',
    deskHi: '#f5ce87',
    deskLeg: '#64748b',
    rackBg: '#334155',
    monBezel: '#475569',
    monScreen: '#1e3a3a',
    monInk: '#6ef7a3',
    boardBg: '#fff8cf',
    boardHdr: '#4c2f7d',
    boardCode: 'AGI',
  },
  opensource: {
    wall: '#e6fbed',
    trim: '#52c47d',
    baseboard: '#166534',
    floorA: '#cde6cf',
    floorB: '#b4d6b8',
    windowFrame: '#f0fdf4',
    skyTop: '#22b8cf',
    skyBot: '#d3f9d8',
    sunCol: '#fff394',
    chairPad: '#059669',
    chairHi: '#34d399',
    chairMetal: '#1f2937',
    deskTop: '#d4a373',
    deskHi: '#faedcd',
    deskLeg: '#166534',
    rackBg: '#1f3a2e',
    monBezel: '#2d3748',
    monScreen: '#0d261a',
    monInk: '#4ade80',
    boardBg: '#f0fdf4',
    boardHdr: '#15803d',
    boardCode: 'OSS',
  },
  hacker: {
    wall: '#050b07',
    trim: '#11331a',
    baseboard: '#1f6b30',
    floorA: '#0b1910',
    floorB: '#050c07',
    windowFrame: '#1f8a34',
    skyTop: '#020804',
    skyBot: '#0c2e16',
    sunCol: '#54ff42',
    chairPad: '#0c1f12',
    chairHi: '#39ff14',
    chairMetal: '#1d6b2d',
    deskTop: '#0d1f12',
    deskHi: '#24a836',
    deskLeg: '#144720',
    rackBg: '#040a06',
    monBezel: '#154d23',
    monScreen: '#020904',
    monInk: '#39ff14',
    boardBg: '#040c06',
    boardHdr: '#0f381a',
    boardCode: 'ROT',
  },
};

const INK = '#24143d';

// Crisp 3x5 bitmap glyphs for pixel flip-board & mini monitors.
const GLYPHS: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['111', '100', '100', '100', '111'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['111', '100', '101', '101', '111'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  K: ['101', '101', '110', '101', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  N: ['101', '111', '111', '111', '101'],
  O: ['111', '101', '101', '101', '111'],
  P: ['111', '101', '111', '100', '100'],
  R: ['110', '101', '110', '101', '101'],
  S: ['111', '100', '111', '001', '111'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'],
  W: ['101', '101', '111', '111', '101'],
  X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'],
  Z: ['111', '001', '010', '100', '111'],
  '$': ['010', '111', '110', '011', '111'],
  '!': ['010', '010', '010', '000', '010'],
  '?': ['110', '001', '010', '000', '010'],
  '.': ['000', '000', '000', '000', '010'],
  '+': ['000', '010', '111', '010', '000'],
  '-': ['000', '000', '111', '000', '000'],
  ':': ['000', '010', '000', '010', '000'],
  '/': ['001', '001', '010', '100', '100'],
  ' ': ['000', '000', '000', '000', '000'],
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

export interface OfficeStaffSprite {
  id: string;
  avatar: TalentAvatar;
  satisfaction: number;
  level: number;
}

export interface SceneRenderOptions {
  /** 0 = idle office; 1..100 = blast intensity (1..24 renders comedic dud). */
  intensity: number;
  /** Normalized animation progress 0..1 (for blast playback & GIF sampling). */
  progress?: number;
  /** Looping idle/aftershock phase 0..1. */
  loopPhase?: number;
  /** Who is sitting in the chair ('player' or rival ID: crown/deep/common/titan/rocket/moonlake or dynamic). */
  actorId?: string;
  /** Optional avatar override (e.g., spin-off founder CEO). */
  actorAvatar?: TalentAvatar;
  /** Player unlockable cosmetic outfit index 0..4. */
  variant?: number;
  /** Origin room theme when actorId === 'player'. */
  origin?: OriginId;
  /** Additional rival victims shown in triple-slump mini cams when intensity >= 85. */
  extraVictims?: string[];
  /** Whether a model is actively training in idle office mode. */
  training?: boolean;
  /** Training percent 0..100 shown as mini pixel bar on monitor in idle mode. */
  /** Concrete player staff entities rendered as animated Kairosoft pixel chibis! */
  staff?: OfficeStaffSprite[];
  trainingPct?: number;
  /** Number of live researcher mini sprites in idle mode (0..3). */
  crowd?: number;
  /** Optional core ending ID to render bespoke looping pixel-art finale animation! */
  endingId?: EndingId;
}

function drawHair(
  ctx: CanvasRenderingContext2D,
  style: CeoStyle,
  hx: number,
  hy: number,
  wind: number,
  silhouette: boolean,
) {
  const w = Math.round(wind * 6);
  if (style.hat === 'hood') {
    const hCol = silhouette ? '#0e071c' : (style.hatColor ?? '#0c1c11');
    const hTrim = silhouette ? '#0e071c' : (style.hatTrim ?? '#39ff14');
    // Stealth cyber hood enveloping back & top of head!
    px(ctx, hx - 4 - Math.round(w * 0.5), hy - 5, 19, 6, hCol);
    px(ctx, hx - 5 - Math.round(w * 0.6), hy, 10, 16, hCol);
    if (!silhouette) {
      // Glowing neon phosphor edge tracing hood opening
      px(ctx, hx + 12, hy - 4, 2, 6, hTrim);
      px(ctx, hx - 4, hy - 5, 17, 1, hTrim);
      px(ctx, hx - 5, hy - 4, 1, 18, hTrim);
      px(ctx, hx + 3, hy, 2, 14, '#030804'); // hood shadow recess
    }
    return;
  }
  const col = silhouette ? '#0e071c' : style.hair;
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
    if (!silhouette) px(ctx, hx - 1, hy + 4, 2, 3, '#e2e8f0'); // executive temple silver
  } else if (style.hairStyle === 'swept') {
    px(ctx, hx - 2 - w, hy - 4, 12, 3, col);
    px(ctx, hx + 9, hy - 2, 4, 2, col);
  } else if (style.hairStyle === 'bangs') {
    px(ctx, hx + 4, hy, 9, 3, col);
    px(ctx, hx + 9, hy + 2, 4, 2, col);
  } else {
    px(ctx, hx + 9, hy, 4, 2, col);
  }
  if (style.hat === 'cap') {
    const capCol = silhouette ? '#0e071c' : (style.hatColor ?? '#2563eb');
    const brimCol = silhouette ? '#0e071c' : (style.hatTrim ?? '#fde047');
    const lift = Math.round(wind * 4);
    box(ctx, hx - 2 - lift, hy - 6 - Math.round(lift * 0.4), 15, 5, capCol, INK, 1);
    // Backwards cap brim pointing left!
    px(ctx, hx - 7 - lift, hy - 2 - Math.round(lift * 0.4), 7, 2, brimCol);
    if (!silhouette) px(ctx, hx + 7 - lift, hy - 5, 3, 2, brimCol);
  }
  if (style.headphones && !silhouette) {
    const hpCol = style.headphoneColor ?? '#e2f7ff';
    px(ctx, hx + 1, hy - 4, 8, 2, '#2d2445');
    box(ctx, hx + 2, hy + 4, 5, 6, hpCol, INK, 1);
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
    const vCol = style.visorColor ?? '#ff8e53';
    px(ctx, gx - 1, gy, 9, 5, '#090d12');
    px(ctx, gx, gy + 1, 7, 2, vCol);
    px(ctx, gx + 1, gy + 1, 2, 1, '#f0fff4');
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
  if (
    opts.endingId === 'agi' ||
    opts.endingId === 'synth_utopia' ||
    opts.endingId === 'synth_mixed' ||
    opts.endingId === 'synth_dystopia' ||
    opts.endingId === 'doom_bio' ||
    opts.endingId === 'doom_nuke' ||
    opts.endingId === 'doom_paperclip' ||
    opts.endingId === 'mundane_win' ||
    opts.endingId === 'mundane_loss'
  ) {
    renderEndingSceneFrame(ctx, opts.endingId, opts);
    return;
  }
  const intensity = Math.max(0, Math.min(100, opts.intensity));
  const progress = Math.max(0, Math.min(1, opts.progress ?? 1));
  const loopPhase = ((opts.loopPhase ?? 0) % 1 + 1) % 1;
  const actorId = opts.actorId ?? 'player';
  const originId: OriginId = opts.origin ?? 'garage';
  const style = opts.actorAvatar
    ? styleFromAvatar(opts.actorAvatar, actorId)
    : ceoStyleFor(actorId, opts.variant ?? 0, actorId === 'player' ? originId : undefined);
  const isBlast = intensity >= 25;
  const isDud = intensity > 0 && intensity < 25;
  const isPlayerRoom = actorId === 'player';
  const originTheme = ORIGIN_WALLS[originId];
  const isDarkRoom = isPlayerRoom && originId === 'hacker';

  const power = isBlast ? (intensity - 25) / 75 : 0; // 0..1 across blast range
  const wave = Math.sin(loopPhase * Math.PI * 2);

  // Stage envelopes
  const preHeat = isBlast ? Math.min(1, progress / 0.14) : 0;
  const isFlashFrame = isBlast && progress >= 0.13 && progress < 0.21;
  const isSilhouette = isBlast && intensity >= 55 && progress >= 0.145 && progress < 0.185;
  const roomInk = isDarkRoom && !isSilhouette ? '#24a836' : INK;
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
  // Subtle Kairosoft wallpaper stripes / BESPOKE origin room architecture!
  if (!isSilhouette) {
    if (isPlayerRoom && originId === 'chipmaker') {
      // Cleanroom ESD white-teal tile grid + overhead cool white tube lights
      for (let sx = 0; sx < SCENE_W; sx += 14) {
        px(ctx, sx, 0, 1, 114, hexMix(wallColor, trimColor, 0.32));
      }
      for (let sy = 14; sy < 114; sy += 14) {
        px(ctx, 0, sy, SCENE_W, 1, hexMix(wallColor, trimColor, 0.24));
      }
    } else if (isPlayerRoom && originId === 'university') {
      // Historic brick upper wall + warm oak wainscoting below y=78
      for (let sy = 8; sy < 78; sy += 7) {
        px(ctx, 0, sy, SCENE_W, 1, hexMix(wallColor, '#c99b72', 0.22));
        const boff = ((sy / 7) % 2) * 8;
        for (let bx = boff; bx < SCENE_W; bx += 16) {
          px(ctx, bx, sy, 1, 7, hexMix(wallColor, '#c99b72', 0.18));
        }
      }
      px(ctx, -8, 78, SCENE_W + 16, 36, hexMix('#c99a67', glowColor, warmGlow * 0.35));
      px(ctx, -8, 78, SCENE_W + 16, 2, '#6b4226');
      for (let wxp = 0; wxp < SCENE_W; wxp += 12) {
        px(ctx, wxp, 80, 1, 34, '#9c6e42');
      }
    } else if (isPlayerRoom && originId === 'quant') {
      // Wall Street executive brass-trimmed paneling + live scrolling LED stock ticker at ceiling!
      for (let sx = 0; sx < SCENE_W; sx += 24) {
        px(ctx, sx, 16, 2, 98, hexMix(wallColor, '#a16207', 0.25));
      }
      px(ctx, -8, 6, SCENE_W + 16, 8, '#111827');
      const tickOff = Math.round(loopPhase * 96);
      const ticker = 'NVDA +9  GPU +4  ALP +12  AGI +99  ';
      drawBitmapText(ctx, ticker, 4 - (tickOff % 96), 8, '#4ade80', 1);
      drawBitmapText(ctx, ticker, 144 - (tickOff % 96), 8, '#fde047', 1);
    } else if (isPlayerRoom && originId === 'garage') {
      // Corrugated metal roll-up garage door panels along left & upper wall!
      for (let sy = 8; sy < 114; sy += 10) {
        px(ctx, 0, sy, 98, 2, hexMix(wallColor, '#b08b57', 0.28));
      }
      // Overhead metal garage door track rail
      px(ctx, 0, 7, 102, 3, '#64748b');
      px(ctx, 0, 10, 102, 1, '#94a3b8');
    } else if (isPlayerRoom && originId === 'opensource') {
      // Airy community co-op with warm vertical timber slats
      for (let sx = 0; sx < SCENE_W; sx += 20) {
        px(ctx, sx, 0, 3, 114, hexMix(wallColor, '#86efac', 0.35));
      }
      // Hanging colorful community pennant banner across top left
      const pCols = ['#22c55e', '#38bdf8', '#facc15', '#fb7185', '#a78bfa'];
      for (let i = 0; i < 6; i++) {
        const px0 = 8 + i * 16;
        px(ctx, px0, 7, 10, 3, pCols[i % pCols.length]);
        px(ctx, px0 + 2, 10, 6, 2, pCols[i % pCols.length]);
        px(ctx, px0 + 4, 12, 2, 2, pCols[i % pCols.length]);
      }
    } else if (isDarkRoom) {
      // Neon phosphor green underground cyber-grid wall!
      for (let sx = 0; sx < SCENE_W; sx += 12) {
        px(ctx, sx, 0, 1, 114, 'rgba(57,255,20,0.09)');
      }
      for (let sy = 12; sy < 114; sy += 12) {
        px(ctx, 0, sy, SCENE_W, 1, 'rgba(57,255,20,0.09)');
      }
    } else {
      // Corporate marble executive pillars / default rival wallpaper stripes
      for (let sx = 0; sx < SCENE_W; sx += 16) {
        px(ctx, sx, 0, isPlayerRoom ? 4 : 2, 114, hexMix(wallColor, trimColor, 0.28));
      }
    }
    // Ceiling crown + baseboard
    px(ctx, -8, 0, SCENE_W + 16, 6, trimColor);
    px(ctx, -8, 6, SCENE_W + 16, 1, roomInk);
    if (isPlayerRoom && originId === 'chipmaker') {
      // Cleanroom fluorescent light bars
      px(ctx, 18, 2, 34, 2, '#ffffff');
      px(ctx, 116, 2, 48, 2, '#ffffff');
      px(ctx, 182, 2, 34, 2, '#ffffff');
    } else if (isDarkRoom) {
      // Hacker CRT neon phosphor green LED strip!
      px(ctx, 0, 7, SCENE_W, 2, '#39ff14');
      px(ctx, 0, 9, SCENE_W, 1, '#146b24');
    }
  }
  px(
    ctx,
    -8,
    114,
    SCENE_W + 16,
    4,
    isSilhouette ? '#0e071c' : isPlayerRoom ? originTheme.baseboard : '#573c82',
  );
  // Cleanroom yellow-black ESD hazard stripe right above floor!
  if (isPlayerRoom && originId === 'chipmaker' && !isSilhouette) {
    for (let hx = 0; hx < SCENE_W; hx += 10) {
      px(ctx, hx, 115, 5, 2, '#facc15');
      px(ctx, hx + 5, 115, 5, 2, '#1e293b');
    }
  }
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
  if (isDarkRoom && !isSilhouette) {
    // Glowing green server floor grid lines
    for (let fy = 118; fy < SCENE_H; fy += 11) {
      px(ctx, 0, fy, SCENE_W, 1, 'rgba(57,255,20,0.16)');
    }
  }

  // ── 2. BIG PANORAMIC OFFICE WINDOW (right half: x=106..228, y=14..98) ──
  const wx = 108;
  const wy = 16;
  const ww = 118;
  const wh = 82;
  box(
    ctx,
    wx - 4,
    wy - 4,
    ww + 8,
    wh + 8,
    isSilhouette ? '#0e071c' : isPlayerRoom ? originTheme.windowFrame : '#fff5d6',
    roomInk,
    2,
  );

  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, wy, ww, wh);
  ctx.clip();

  // Dynamic sky color per origin!
  let skyTop = isPlayerRoom ? originTheme.skyTop : '#5ac7f5';
  let skyBot = isPlayerRoom ? originTheme.skyBot : '#bceeff';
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

  // Sun / crescent moon
  if (!isSilhouette) {
    const sunX = wx + 92;
    const sunY = isPlayerRoom && originId === 'quant' ? wy + 34 : wy + 17;
    const sunCol = isPlayerRoom ? originTheme.sunCol : '#fff394';
    pixelCircle(ctx, sunX, sunY, isDarkRoom ? 6 : 8, sunCol);
    if (isDarkRoom) pixelCircle(ctx, sunX + 3, sunY - 1, 5, skyTop);
  }

  // Drifting pixel clouds (or distant stars / matrix rain in hacker midnight sky)
  if (!isSilhouette) {
    if (isDarkRoom) {
      // Midnight cyber rain + tiny phosphor stars
      for (let i = 0; i < 12; i++) {
        const rx = wx + ((i * 19 + Math.round(loopPhase * 22)) % ww);
        const ry = wy + ((i * 13 + Math.round(loopPhase * 76)) % wh);
        px(ctx, rx, ry, 1, 5, 'rgba(57,255,20,0.42)');
      }
    } else {
      const drift = Math.round(loopPhase * ww);
      const drawCloud = (cx: number, cy: number, cw: number) => {
        const rx = wx + (((cx + drift) % (ww + 30)) - 15);
        const col = isBlast
          ? hexMix('#ffffff', '#ffd09c', warmGlow * 0.8)
          : isPlayerRoom && originId === 'quant'
            ? '#fed7aa'
            : '#f7fbff';
        px(ctx, rx, cy + 3, cw, 5, col);
        px(ctx, rx + 4, cy, cw - 8, 4, col);
      };
      drawCloud(12, wy + 12, 24);
      drawCloud(66, wy + 22, 18);
    }
  }

  // Distant exterior world view — bespoke for each of the 7 origins!
  if (isPlayerRoom && originId === 'chipmaker') {
    // Semiconductor Fab campus + cooling towers + cleanroom ducts!
    const fabCol = isSilhouette ? '#1a0b2e' : hexMix('#4b6b73', '#3c1e4a', warmGlow * 0.72);
    px(ctx, wx, wy + wh - 18, ww, 18, fabCol);
    px(ctx, wx + 8, wy + wh - 32, 34, 32, fabCol);
    px(ctx, wx + 62, wy + wh - 28, 48, 28, fabCol);
    // Twin hyperbolic cooling stacks + white steam puffs
    px(ctx, wx + 46, wy + wh - 40, 10, 40, isSilhouette ? '#1a0b2e' : '#64748b');
    px(ctx, wx + 92, wy + wh - 38, 10, 38, isSilhouette ? '#1a0b2e' : '#64748b');
    if (!isSilhouette) {
      px(ctx, wx + 12, wy + wh - 24, 24, 3, '#22d3ee');
      px(ctx, wx + 68, wy + wh - 20, 36, 3, '#2dd4bf');
      const puff = Math.round(wave * 2);
      pixelCircle(ctx, wx + 51 + puff, wy + wh - 44, 4, '#f0fdfa');
      pixelCircle(ctx, wx + 97 - puff, wy + wh - 42, 4, '#f0fdfa');
    }
  } else if (isPlayerRoom && originId === 'university') {
    // Historic brick campus clocktower + blooming sakura & oak trees!
    const brick = isSilhouette ? '#1a0b2e' : hexMix('#9a4a3a', '#3c1e4a', warmGlow * 0.7);
    px(ctx, wx, wy + wh - 10, ww, 10, isSilhouette ? '#1a0b2e' : '#4ade80');
    // Clocktower spire
    px(ctx, wx + 46, wy + wh - 46, 18, 46, brick);
    px(ctx, wx + 50, wy + wh - 55, 10, 9, isSilhouette ? '#1a0b2e' : '#334155');
    px(ctx, wx + 54, wy + wh - 61, 2, 6, isSilhouette ? '#1a0b2e' : '#334155');
    if (!isSilhouette) {
      pixelCircle(ctx, wx + 55, wy + wh - 36, 4, '#fef9c3');
      px(ctx, wx + 55, wy + wh - 38, 1, 3, INK);
      px(ctx, wx + 55, wy + wh - 36, 2, 1, INK);
    }
    // Flanking campus hall + library wings
    px(ctx, wx + 14, wy + wh - 24, 32, 24, brick);
    px(ctx, wx + 64, wy + wh - 26, 30, 26, brick);
    if (!isSilhouette) {
      // Blooming cherry blossom & green campus trees
      pixelCircle(ctx, wx + 12, wy + wh - 16, 9, '#f9a8d4');
      pixelCircle(ctx, wx + 102, wy + wh - 18, 10, '#22c55e');
      pixelCircle(ctx, wx + 112, wy + wh - 14, 7, '#fbcfe8');
    }
  } else if (isPlayerRoom && originId === 'garage') {
    // Sunny Silicon Valley suburbia: green lawn, picket fence, gable house, big oak tree!
    px(ctx, wx, wy + wh - 14, ww, 14, isSilhouette ? '#1a0b2e' : '#4ade80');
    // Neighbor suburban house
    const hCol = isSilhouette ? '#1a0b2e' : '#fef3c7';
    const roof = isSilhouette ? '#1a0b2e' : '#b45309';
    px(ctx, wx + 18, wy + wh - 30, 32, 20, hCol);
    for (let r = 0; r < 9; r++) {
      px(ctx, wx + 14 + r * 2, wy + wh - 30 - r, 40 - r * 4, 2, roof);
    }
    if (!isSilhouette) {
      px(ctx, wx + 24, wy + wh - 24, 6, 6, '#38bdf8');
      px(ctx, wx + 38, wy + wh - 24, 6, 6, '#38bdf8');
      // White picket fence
      for (let fx = 0; fx < ww; fx += 6) {
        px(ctx, wx + fx, wy + wh - 11, 3, 8, '#ffffff');
      }
      // Big backyard tree
      px(ctx, wx + 90, wy + wh - 26, 6, 16, '#78350f');
      pixelCircle(ctx, wx + 93, wy + wh - 32, 13, '#16a34a');
      pixelCircle(ctx, wx + 87, wy + wh - 35, 8, '#4ade80');
    }
  } else if (isPlayerRoom && originId === 'opensource') {
    // Rolling emerald eco-hills + spinning pixel wind turbines!
    pixelCircle(ctx, wx + 26, wy + wh + 6, 30, isSilhouette ? '#1a0b2e' : '#22c55e');
    pixelCircle(ctx, wx + 92, wy + wh + 10, 38, isSilhouette ? '#1a0b2e' : '#16a34a');
    if (!isSilhouette) {
      const drawTurbine = (tx: number, ty: number, h: number, phaseOff: number) => {
        px(ctx, tx, ty, 2, h, '#f8fafc');
        const ang = loopPhase * Math.PI * 2 + phaseOff;
        for (let b = 0; b < 3; b++) {
          const a = ang + (b * Math.PI * 2) / 3;
          for (let r = 2; r <= 10; r += 2) {
            px(ctx, tx + Math.cos(a) * r, ty + Math.sin(a) * r, 2, 2, '#ffffff');
          }
        }
      };
      drawTurbine(wx + 28, wy + wh - 36, 24, 0);
      drawTurbine(wx + 86, wy + wh - 42, 28, 1.1);
    }
  } else {
    // City skyline (tailored for corporate mega-towers, quant golden dusk, hacker neon-green midnight, & rivals)
    const buildings =
      isPlayerRoom && originId === 'corporate'
        ? [28, 42, 34, 52, 30, 46, 36, 56, 38, 44, 26, 48]
        : isPlayerRoom && originId === 'quant'
          ? [22, 38, 48, 30, 44, 54, 28, 42, 36, 50, 26, 38]
          : [14, 24, 18, 32, 20, 28, 16, 36, 22, 26, 15, 29];
    const cityColor = isSilhouette
      ? '#1a0b2e'
      : isBlast
        ? hexMix('#607cb8', '#3c1e4a', warmGlow * 0.78)
        : isDarkRoom
          ? '#071a0d'
          : isPlayerRoom && originId === 'quant'
            ? '#2e1f3d'
            : isPlayerRoom && originId === 'corporate'
              ? '#476ca8'
              : '#6e8ec9';
    const cityHi = isBlast
      ? '#ffcf70'
      : isDarkRoom
        ? '#39ff14'
        : isPlayerRoom && originId === 'quant'
          ? '#fde047'
          : '#fff0a6';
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
    // Corporate executive cruising helicopter silhouette!
    if (isPlayerRoom && originId === 'corporate' && !isSilhouette && !isBlast) {
      const hx0 = wx + ((Math.round(loopPhase * (ww + 24))) % (ww + 16)) - 8;
      const hy0 = wy + 16 + Math.round(wave * 1.5);
      px(ctx, hx0, hy0, 7, 3, '#1e293b');
      px(ctx, hx0 - 3, hy0 + 1, 3, 1, '#1e293b');
      px(ctx, hx0 - 1, hy0 - 2, 9, 1, '#334155');
    }
  }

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

  // Window mullions (plus underground iron security bars for Hacker basement!)
  px(ctx, wx + Math.floor(ww / 2) - 1, wy, 3, wh, roomInk);
  px(ctx, wx, wy + Math.floor(wh * 0.68), ww, 3, roomInk);
  if (isDarkRoom && !isSilhouette) {
    for (let bx = wx + 18; bx < wx + ww; bx += 20) {
      px(ctx, bx, wy, 2, wh, '#14381d');
    }
  }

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
  // Bespoke wall signature decor for EVERY ONE of the 7 origins!
  if (isPlayerRoom && !isSilhouette) {
    if (originId === 'corporate') {
      // Framed gold market-cap plaque + glass trophy shelf!
      box(ctx, boardX - 2, boardY + 34, 34, 22, '#0f223b', '#d4af37', 2);
      drawBitmapText(ctx, 'CAP', boardX + 3, boardY + 38, '#fde047', 1);
      px(ctx, boardX + 3, boardY + 46, 5, 6, '#38bdf8');
      px(ctx, boardX + 10, boardY + 43, 5, 9, '#60a5fa');
      px(ctx, boardX + 17, boardY + 40, 5, 12, '#facc15');
      // Gold trophy shelf beside it
      box(ctx, boardX + 36, boardY + 49, 28, 4, '#64748b', INK, 1);
      px(ctx, boardX + 41, boardY + 41, 6, 8, '#facc15');
      px(ctx, boardX + 52, boardY + 43, 6, 6, '#e2e8f0');
    } else if (originId === 'chipmaker') {
      // Gleaming 12-inch circular silicon WAFER mounted on cleanroom wall + lithography die map!
      box(ctx, boardX - 2, boardY + 33, 30, 30, '#0f2f36', '#0f766e', 2);
      pixelCircle(ctx, boardX + 13, boardY + 48, 11, '#facc15');
      pixelCircle(ctx, boardX + 13, boardY + 48, 9, '#38bdf8');
      for (let gx = -6; gx <= 6; gx += 3) {
        px(ctx, boardX + 13 + gx, boardY + 41, 1, 14, '#0f766e');
        px(ctx, boardX + 6, boardY + 48 + gx, 14, 1, '#0f766e');
      }
      px(ctx, boardX + 9, boardY + 43, 3, 2, '#ffffff');
      // Mini cleanroom HEPA pressure gauge
      box(ctx, boardX + 33, boardY + 36, 26, 22, '#062c30', '#2dd4bf', 1);
      drawBitmapText(ctx, '2NM', boardX + 37, boardY + 40, '#22d3ee', 1);
      px(ctx, boardX + 37, boardY + 50, 18, 3, '#10b981');
    } else if (originId === 'university') {
      // Classic green chalkboard with chalk formulas + mini filled bookshelf!
      box(ctx, boardX - 4, boardY + 33, 48, 25, '#1d523a', '#8c5a32', 2);
      px(ctx, boardX + 1, boardY + 39, 14, 1, '#e6f5ec');
      px(ctx, boardX + 1, boardY + 43, 24, 1, '#e6f5ec');
      px(ctx, boardX + 1, boardY + 47, 10, 1, '#ffe456');
      px(ctx, boardX + 18, boardY + 46, 16, 2, '#91f2c2');
      px(ctx, boardX + 4, boardY + 52, 20, 1, '#fca5a5');
      // Wooden bookcase packed with colorful theses
      box(ctx, boardX + 47, boardY + 33, 24, 38, '#78350f', INK, 1);
      const bCols = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#a855f7'];
      for (let sr = 0; sr < 3; sr++) {
        px(ctx, boardX + 48, boardY + 44 + sr * 11, 22, 2, '#451a03');
        for (let bi = 0; bi < 5; bi++) {
          px(ctx, boardX + 49 + bi * 4, boardY + 36 + sr * 11, 3, 8, bCols[(bi + sr * 2) % 5]);
        }
      }
    } else if (originId === 'quant') {
      // Live red/green candlestick K-line chart wall screen!
      box(ctx, boardX - 2, boardY + 33, 66, 28, '#0b141a', '#d4af37', 2);
      const bars = [
        { h: 8, y: 14, up: true },
        { h: 6, y: 16, up: false },
        { h: 11, y: 10, up: true },
        { h: 5, y: 12, up: false },
        { h: 14, y: 6, up: true },
        { h: 16, y: 4, up: true },
        { h: 9, y: 8, up: false },
        { h: 18, y: 3, up: true },
      ];
      bars.forEach((b, i) => {
        const col = b.up ? '#22c55e' : '#ef4444';
        const bx0 = boardX + 4 + i * 7;
        const bob = Math.round(Math.sin(loopPhase * Math.PI * 2 + i) * 1);
        px(ctx, bx0 + 2, boardY + 35 + b.y + bob, 1, b.h + 4, col);
        px(ctx, bx0, boardY + 37 + b.y + bob, 5, b.h, col);
      });
    } else if (originId === 'opensource') {
      // Oversized GitHub green commit contribution graph!
      box(ctx, boardX - 2, boardY + 35, 56, 22, '#ffffff', '#15803d', 2);
      const greens = ['#ebedf0', '#9be9a8', '#40c463', '#216e39'];
      for (let gy = 0; gy < 4; gy++) {
        for (let gx = 0; gx < 12; gx++) {
          px(ctx, boardX + 2 + gx * 4, boardY + 39 + gy * 4, 3, 3, greens[(gx * 3 + gy * 5 + 1) % 4]);
        }
      }
      // Cute star badge
      box(ctx, boardX + 58, boardY + 38, 16, 14, '#fef9c3', '#15803d', 1);
      px(ctx, boardX + 64, boardY + 42, 4, 4, '#eab308');
    } else if (originId === 'garage') {
      // Sticky notes + pegboard tool rack (wrench & screwdriver)!
      px(ctx, boardX + 1, boardY + 36, 9, 9, '#ffe456');
      px(ctx, boardX + 12, boardY + 38, 9, 9, '#ff9eb5');
      px(ctx, boardX + 23, boardY + 35, 9, 9, '#8be9fd');
      // Red yarn connecting notes
      px(ctx, boardX + 8, boardY + 40, 18, 1, '#ef4444');
      // Garage tool pegboard
      box(ctx, boardX + 38, boardY + 34, 28, 22, '#78716c', INK, 1);
      px(ctx, boardX + 43, boardY + 38, 3, 13, '#e2e8f0'); // wrench
      px(ctx, boardX + 41, boardY + 37, 7, 3, '#e2e8f0');
      px(ctx, boardX + 55, boardY + 38, 3, 7, '#ef4444'); // screwdriver handle
      px(ctx, boardX + 56, boardY + 45, 1, 7, '#e2e8f0');
    } else if (originId === 'hacker') {
      // Cascading CRT Matrix green code-rain wall display!
      box(ctx, boardX - 2, boardY + 33, 66, 28, '#020804', '#39ff14', 1);
      for (let col = 0; col < 10; col++) {
        const drop = Math.round((loopPhase * 22 + col * 5) % 22);
        px(ctx, boardX + 3 + col * 6, boardY + 35 + (drop % 18), 2, 6, '#15803d');
        px(ctx, boardX + 3 + col * 6, boardY + 35 + ((drop + 5) % 20), 2, 2, '#39ff14');
      }
      // Coiled neon fiber cable running down to floor
      px(ctx, boardX + 6, boardY + 61, 2, 53, '#1f8a34');
      px(ctx, boardX + 9, boardY + 61, 1, 53, '#39ff14');
    }
  }

  ctx.save();
  ctx.translate(boardX + 34, boardY + 14);
  ctx.rotate(boardTilt * 0.045);
  box(
    ctx,
    -34,
    -14,
    68,
    28,
    isSilhouette ? '#0e071c' : isPlayerRoom ? originTheme.boardBg : '#fff8cf',
    roomInk,
    2,
  );
  if (!isSilhouette) {
    px(ctx, -32, -12, 64, 9, isPlayerRoom ? originTheme.boardHdr : '#4c2f7d');
    drawBitmapText(
      ctx,
      isPlayerRoom ? originTheme.boardCode : 'AGI',
      -28,
      -10,
      isDarkRoom ? '#39ff14' : '#ffe456',
      1,
    );
    // Mini sparkline chart in header
    px(ctx, -4, -6, 6, 1, isDarkRoom ? '#39ff14' : '#7cf7a4');
    px(ctx, 2, -8, 6, 1, isDarkRoom ? '#39ff14' : '#7cf7a4');
    px(ctx, 8, -10, 10, 1, isDarkRoom ? '#7eff6b' : '#ffe456');
    // Flip-card digits: at Tsar Chair (100), flips briefly 06 -> 05 -> back to 06!
    const digit = intensity >= 98 && progress >= 0.46 && progress < 0.76 ? '05' : '06';
    const cardBg = isDarkRoom ? '#020804' : '#24143d';
    const cardStroke = isDarkRoom ? '#2be03b' : '#5c418a';
    box(ctx, -27, -1, 14, 12, cardBg, cardStroke, 1);
    box(ctx, -10, -1, 14, 12, cardBg, cardStroke, 1);
    drawBitmapText(ctx, digit[0], -23, 2, isDarkRoom ? '#39ff14' : '#fff8cf', 1);
    drawBitmapText(
      ctx,
      digit[1],
      -6,
      2,
      isDarkRoom ? '#7eff6b' : digit === '05' ? '#7cf7a4' : '#ffe456',
      1,
    );
    // Horizontal flip split line
    px(ctx, -26, 4, 12, 1, '#00000055');
    px(ctx, -9, 4, 12, 1, '#00000055');
    // Small upward trend icon
    px(ctx, 10, 8, 4, 2, isDarkRoom ? '#15803d' : '#ff6b6b');
    px(ctx, 15, 5, 4, 5, isDarkRoom ? '#22c55e' : '#ffb83d');
    px(ctx, 20, 1, 4, 9, isDarkRoom ? '#39ff14' : '#3ec786');
  }
  ctx.restore();

  // ── 4. LEFT CORNER PROP & OFFICE COMPANION (unique per origin!) ──
  const plantX = 14;
  const plantY = 104;
  const lean = Math.round(wind * 9 + (isBlast ? power * 4 : 0));
  if (isPlayerRoom && originId === 'hacker' && !isSilhouette) {
    // Stacked dark server tower + glowing neon-green energy drink crates!
    box(ctx, plantX - 2, plantY - 12, 22, 40, '#07140b', '#39ff14', 1);
    for (let sy = 0; sy < 5; sy++) {
      px(ctx, plantX + 1, plantY - 8 + sy * 7, 16, 4, '#0c2413');
      const blink = (Math.floor(loopPhase * 8) + sy) % 2 === 0;
      px(ctx, plantX + 3, plantY - 7 + sy * 7, 2, 2, blink ? '#39ff14' : '#14532d');
      px(ctx, plantX + 12, plantY - 7 + sy * 7, 3, 1, '#22c55e');
    }
  } else if (isPlayerRoom && originId === 'chipmaker' && !isSilhouette) {
    // Cleanroom nitrogen canister + yellow ESD supply cabinet
    box(ctx, plantX, plantY + 2, 18, 26, '#e2e8f0', '#0f766e', 1);
    px(ctx, plantX + 2, plantY + 6, 14, 4, '#22d3ee');
    px(ctx, plantX + 4, plantY + 14, 10, 2, '#0f766e');
    box(ctx, plantX + 5, plantY - 6, 8, 8, '#facc15', INK, 1);
  } else if (isPlayerRoom && originId === 'garage' && !isSilhouette) {
    // Red mechanic toolbox + cardboard moving stack
    box(ctx, plantX, plantY + 13, 20, 15, '#b45309', INK, 1);
    px(ctx, plantX + 2, plantY + 19, 16, 2, '#78350f');
    box(ctx, plantX + 1, plantY + 3, 18, 10, '#dc2626', INK, 1);
    px(ctx, plantX + 6, plantY + 1, 8, 2, '#94a3b8');
    px(ctx, plantX + 8, plantY + 7, 4, 2, '#fde047');
  } else {
    const potFill =
      isPlayerRoom && originId === 'quant'
        ? '#b59042'
        : isPlayerRoom && originId === 'corporate'
          ? '#334155'
          : isPlayerRoom && originId === 'opensource'
            ? '#16a34a'
            : '#e87e64';
    const potRim =
      isPlayerRoom && originId === 'quant'
        ? '#facc15'
        : isPlayerRoom && originId === 'corporate'
          ? '#64748b'
          : isPlayerRoom && originId === 'opensource'
            ? '#4ade80'
            : '#ffa77a';
    box(ctx, plantX + 2, plantY + 14, 15, 14, isSilhouette ? '#0e071c' : potFill, INK, 1);
    box(ctx, plantX, plantY + 11, 19, 4, isSilhouette ? '#0e071c' : potRim, INK, 1);
    const stemCol = isSilhouette ? '#0e071c' : '#2e856e';
    const leafCol = isSilhouette ? '#0e071c' : '#45c48e';
    const leafHi = isSilhouette ? '#0e071c' : '#7ef2a8';
    for (let sy = 0; sy < 20; sy += 2) {
      const lx = plantX + 8 - Math.round((lean * sy) / 20);
      px(ctx, lx, plantY + 11 - sy, 3, 2, stemCol);
    }
    if (intensity < 85 || progress < 0.45) {
      px(ctx, plantX + 1 - lean, plantY - 5, 9, 5, leafCol);
      px(ctx, plantX - 2 - lean, plantY - 8, 6, 4, leafHi);
    }
    if (intensity < 65 || progress < 0.42) {
      px(ctx, plantX + 10 - Math.round(lean * 0.7), plantY - 1, 8, 5, leafCol);
      px(ctx, plantX + 12 - Math.round(lean * 0.5), plantY - 4, 6, 4, leafHi);
    }
    px(ctx, plantX + 3 - Math.round(lean * 0.5), plantY + 3, 7, 4, stemCol);
  }

  // Unique idle office companion / pet per origin!
  if (!isBlast && !isSilhouette) {
    const catX = 36;
    const catY = 123;
    const tailY = catY + 2 + (wave > 0 ? -2 : 0);
    if (isPlayerRoom && originId === 'chipmaker') {
      // Cute silver semiconductor robo-dog with cyan LED eye!
      box(ctx, catX, catY - 1, 13, 6, '#e2e8f0', '#0f766e', 1);
      px(ctx, catX + 1, catY + 5, 2, 3, '#475569');
      px(ctx, catX + 9, catY + 5, 2, 3, '#475569');
      px(ctx, catX + 2, catY + 1, 4, 2, '#22d3ee');
      px(ctx, catX + 12, tailY - 2, 2, 4, '#2dd4bf'); // antenna tail
    } else if (isPlayerRoom && originId === 'hacker') {
      // Midnight black cat with GLOWING neon-green eyes!
      px(ctx, catX, catY, 12, 6, '#050c07');
      px(ctx, catX + 1, catY - 2, 2, 2, '#050c07');
      px(ctx, catX + 5, catY - 2, 2, 2, '#050c07');
      px(ctx, catX, catY, 12, 1, '#1f8a34');
      px(ctx, catX + 2, catY + 2, 2, 2, '#39ff14');
      px(ctx, catX + 6, catY + 2, 2, 2, '#39ff14');
      px(ctx, catX + 12, tailY, 4, 2, '#15803d');
    } else if (isPlayerRoom && originId === 'corporate') {
      // Sleek grey British Shorthair cat with tiny red collar
      px(ctx, catX, catY, 12, 6, '#94a3b8');
      px(ctx, catX + 1, catY - 2, 2, 2, '#94a3b8');
      px(ctx, catX + 5, catY - 2, 2, 2, '#94a3b8');
      px(ctx, catX + 2, catY + 2, 1, 1, '#facc15');
      px(ctx, catX + 5, catY + 2, 1, 1, '#facc15');
      px(ctx, catX + 6, catY + 4, 3, 2, '#e11d48');
      px(ctx, catX + 12, tailY, 4, 2, '#64748b');
    } else if (isPlayerRoom && originId === 'opensource') {
      // Tuxedo community cat wearing a green scarf!
      px(ctx, catX, catY, 12, 6, '#1e293b');
      px(ctx, catX + 3, catY + 2, 5, 4, '#ffffff');
      px(ctx, catX + 1, catY - 2, 2, 2, '#1e293b');
      px(ctx, catX + 5, catY - 2, 2, 2, '#1e293b');
      px(ctx, catX + 2, catY + 2, 1, 1, '#22c55e');
      px(ctx, catX + 5, catY + 2, 1, 1, '#22c55e');
      px(ctx, catX + 6, catY + 3, 4, 2, '#22c55e');
      px(ctx, catX + 12, tailY, 4, 2, '#1e293b');
    } else if (isPlayerRoom && originId === 'quant') {
      // Golden Wall Street desk-floor charging bull figurine? Even cuter: cream Persian cat with gold collar!
      px(ctx, catX, catY, 12, 6, '#fef3c7');
      px(ctx, catX + 1, catY - 2, 2, 2, '#fef3c7');
      px(ctx, catX + 5, catY - 2, 2, 2, '#fef3c7');
      px(ctx, catX + 2, catY + 2, 1, 1, INK);
      px(ctx, catX + 5, catY + 2, 1, 1, INK);
      px(ctx, catX + 6, catY + 4, 3, 2, '#eab308');
      px(ctx, catX + 12, tailY, 4, 2, '#fde68a');
    } else {
      // Classic beloved orange tabby office cat (university / garage / rivals)
      px(ctx, catX, catY, 12, 6, '#ffb969');
      px(ctx, catX + 1, catY - 2, 2, 2, '#ffb969');
      px(ctx, catX + 5, catY - 2, 2, 2, '#ffb969');
      px(ctx, catX + 2, catY + 2, 1, 1, INK);
      px(ctx, catX + 5, catY + 2, 1, 1, INK);
      px(ctx, catX + 12, tailY, 4, 2, '#e09142');
    }
  }

  // Idle background Kairosoft pixel staff (actual hired employees with mood bubbles!)
  if (intensity === 0 && opts.staff && opts.staff.length > 0) {
    const shown = opts.staff.slice(0, 6);
    const spots = [
      { x: 48, y: 97 },
      { x: 66, y: 93 },
      { x: 204, y: 99 },
      { x: 218, y: 94 },
      { x: 84, y: 91 },
      { x: 188, y: 93 },
    ];
    for (let i = 0; i < shown.length; i++) {
      const emp = shown[i];
      const sp = spots[i];
      const st = styleFromAvatar(emp.avatar, emp.id);
      const rx = sp.x + Math.round(Math.sin(loopPhase * Math.PI * 2 + i * 1.9) * 3);
      const ry = sp.y;
      const bob = Math.floor(loopPhase * 8 + i * 2) % 2;
      // Mini shadow
      px(ctx, rx - 1, ry + 15, 10, 2, 'rgba(36,20,61,0.22)');
      // Body & head with crisp dark outline feel
      box(ctx, rx, ry + 7, 8, 8, st.shirt, INK, 1);
      box(ctx, rx, ry + bob, 8, 7, st.skin, INK, 1);
      // Hair cap
      px(ctx, rx, ry - 1 + bob, 8, 3, st.hair);
      // Tiny eyes
      px(ctx, rx + 2, ry + 3 + bob, 1, 1, INK);
      px(ctx, rx + 5, ry + 3 + bob, 1, 1, INK);
      if (emp.level >= 4) {
        // Golden star pixel above senior principal staff!
        px(ctx, rx + 3, ry - 4 + bob, 2, 2, '#ffe456');
      }
      // Floating Kairosoft mood / spark bubble
      if (emp.satisfaction < 45 && (Math.floor(loopPhase * 4) + i) % 2 === 0) {
        box(ctx, rx, ry - 11 - bob, 8, 7, '#ffe4e6', '#be123c', 1);
        px(ctx, rx + 3, ry - 9 - bob, 2, 2, '#e11d48');
        px(ctx, rx + 3, ry - 6 - bob, 2, 1, '#e11d48');
      } else if (opts.training && (Math.floor(loopPhase * 6) + i) % 3 === 0) {
        box(ctx, rx, ry - 11 - bob, 8, 7, '#fff9db', INK, 1);
        px(ctx, rx + 2, ry - 9 - bob, 4, 3, emp.satisfaction >= 72 ? '#22c55e' : '#6d66e8');
      }
    }
  } else if (intensity === 0 && (opts.crowd ?? 0) > 0) {
    const count = Math.min(3, opts.crowd ?? 0);
    for (let i = 0; i < count; i++) {
      const rx = 50 + i * 24 + Math.round(Math.sin(loopPhase * Math.PI * 2 + i * 2.1) * 4);
      const ry = 95;
      const bob = Math.floor(loopPhase * 8 + i) % 2;
      px(ctx, rx, ry + 7, 6, 8, ['#ff829e', '#53cc92', '#5fb8fa'][i]);
      px(ctx, rx, ry + bob, 6, 6, '#ffd6a8');
      px(ctx, rx, ry - 1 + bob, 6, 2, ['#3b2454', '#223355', '#7a3f28'][i]);
      if (opts.training && (Math.floor(loopPhase * 6) + i) % 3 === 0) {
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
  const chairMetal = isSilhouette
    ? '#0e071c'
    : isPlayerRoom
      ? originTheme.chairMetal
      : '#33224f';
  const chairPad = isSilhouette
    ? '#0e071c'
    : isVaporized
      ? '#2b2533'
      : isPlayerRoom
        ? originTheme.chairPad
        : '#6c4ca6';
  const chairHi = isSilhouette
    ? '#0e071c'
    : isVaporized
      ? '#4a4154'
      : isPlayerRoom
        ? originTheme.chairHi
        : '#9c82d4';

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

    // Torso with bespoke origin coat styling!
    box(ctx, -4, -30, 19, 26, shirt, roomInk, 2);
    if (!isSilhouette) {
      px(ctx, -2, -28, 5, 22, shade);
      // Warm rim-light on front edge facing window!
      if (warmGlow > 0.25) px(ctx, 12, -28, 2, 22, '#fff0ad');
      if (style.coat === 'suit') {
        // White dress shirt V-neck + double-breasted gold buttons + lapel pin
        px(ctx, 8, -28, 5, 10, '#ffffff');
        px(ctx, 5, -24, 2, 2, style.accent);
        px(ctx, 5, -16, 2, 2, '#cbd5e1');
        px(ctx, 5, -11, 2, 2, '#cbd5e1');
      } else if (style.coat === 'leather') {
        // Iconic black moto leather jacket: diagonal silver zipper + collar snaps + emerald silicon pin!
        px(ctx, 9, -28, 2, 22, '#94a3b8');
        px(ctx, 7, -26, 2, 2, '#e2e8f0');
        px(ctx, 3, -24, 4, 4, style.accent);
        px(ctx, 4, -23, 2, 2, '#a7f3d0');
      } else if (style.coat === 'lab') {
        // White academic lab coat over warm amber knit vest + red & blue pocket pens!
        px(ctx, 9, -28, 4, 22, style.accent);
        px(ctx, 2, -21, 5, 6, '#e2e8f0');
        px(ctx, 3, -23, 1, 3, '#ef4444');
        px(ctx, 5, -23, 1, 3, '#2563eb');
      } else if (style.coat === 'vest') {
        // Wall Street fleece vest over pale-blue Oxford shirt collar!
        px(ctx, 8, -28, 5, 6, style.accent);
        px(ctx, 10, -22, 1, 16, '#94a3b8');
        px(ctx, 4, -23, 4, 2, '#facc15');
      } else if (style.coat === 'flannel') {
        // Open-source plaid shirt cross-stripes!
        for (let py = -26; py < -6; py += 5) {
          px(ctx, -2, py, 15, 1, '#14532d');
        }
        px(ctx, 4, -28, 2, 22, '#4ade80');
        px(ctx, 9, -24, 4, 3, style.accent);
      } else if (style.coat === 'hoodie') {
        // Hoodie drawstrings + emblem (>_ for hacker, rocket/bolt for garage!)
        px(ctx, 10, -28, 1, 7, style.accent);
        px(ctx, 12, -28, 1, 6, style.accent);
        px(ctx, 4, -22, 4, 4, style.accent);
        px(ctx, 2, -13, 10, 6, shade);
      } else {
        px(ctx, 5, -24, 5, 3, style.accent);
      }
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

      // Expressive mouth (or stealth face mask / professor beard)!
      if (style.mask) {
        px(ctx, hx + 6, hy + 10, 10, 5, style.mask);
        px(ctx, hx + 7, hy + 11, 8, 1, style.accent);
      } else {
        if (style.beard) {
          px(ctx, hx + 6, hy + 11, 9, 4, style.beard);
        }
        if (isBlast && intensity >= 70 && shockT > 0.25) {
          box(ctx, hx + 8, hy + 11, 5, 4, '#b8324c', INK, 1); // screaming mouth!
        } else if (isBlast && shockT > 0.15) {
          px(ctx, hx + 10, hy + 12, 3, 2, '#9e384b'); // "o"
        } else if (isDud && progress > 0.35) {
          px(ctx, hx + 8, hy + 12, 5, 1, '#8c4c5b'); // flat awkward line
        } else {
          px(ctx, hx + 9, hy + 12, 4, 1, style.beard ? '#ffe4c4' : '#a85766');
          px(ctx, hx + 12, hy + 11, 1, 1, style.beard ? '#ffe4c4' : '#a85766'); // slight confident smirk
        }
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
    const armCol =
      isSilhouette
        ? '#0e071c'
        : style.coat === 'vest'
          ? '#bae6fd' // crisp blue Oxford shirt sleeve peeking from Patagonia fleece vest!
          : shirt;
    const typeBob = intensity === 0 ? Math.floor(loopPhase * 12) % 2 : 0;
    if (isBlast && shockT > 0.2 && intensity >= 60) {
      // Arm flung up/back in terror!
      ctx.save();
      ctx.translate(6, -22);
      ctx.rotate(-0.65 - slumpNorm * 0.6);
      box(ctx, 0, -3, 18, 6, armCol, roomInk, 1);
      box(ctx, 16, -3, 5, 6, skin, roomInk, 1);
      ctx.restore();
    } else {
      box(ctx, 5, -21, 18, 6, armCol, roomInk, 1);
      if (!isSilhouette && style.coat === 'vest') {
        px(ctx, 19, -20, 2, 4, '#facc15'); // quant gold watch!
      }
      box(ctx, 21, -21 - typeBob, 6, 5, skin, roomInk, 1);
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

  // ── 7. OFFICE DESK, MONITOR, SERVER RACK & ORIGIN DESK PROPS ──
  const deskX = 122;
  const deskY = 108;
  const rackBg = isSilhouette
    ? '#0e071c'
    : isPlayerRoom
      ? originTheme.rackBg
      : '#4a356e';
  // Server rack / under-desk hardware tailored per origin
  box(ctx, deskX + 16, deskY + 8, 56, 22, rackBg, roomInk, 2);
  if (!isSilhouette) {
    const ledOn = Math.floor(loopPhase * 6) % 2 === 0;
    if (isPlayerRoom && originId === 'chipmaker') {
      // Glowing cyan liquid-cooled GPU pipes
      px(ctx, deskX + 20, deskY + 13, 48, 3, '#22d3ee');
      px(ctx, deskX + 20, deskY + 21, 48, 3, '#2dd4bf');
      px(ctx, deskX + 26 + (ledOn ? 6 : 0), deskY + 13, 6, 3, '#ffffff');
    } else if (isPlayerRoom && originId === 'garage') {
      // Dual-fan exposed DIY GPU crate
      pixelCircle(ctx, deskX + 30, deskY + 19, 6, '#1e293b');
      pixelCircle(ctx, deskX + 56, deskY + 19, 6, '#1e293b');
      px(ctx, deskX + 29, deskY + 15, 2, 8, ledOn ? '#fde047' : '#94a3b8');
      px(ctx, deskX + 55, deskY + 15, 2, 8, ledOn ? '#38bdf8' : '#94a3b8');
    } else if (isDarkRoom) {
      // Open-frame multi-GPU green hacker rig
      for (let g = 0; g < 6; g++) {
        px(ctx, deskX + 20 + g * 8, deskY + 12, 6, 14, '#0c2614');
        px(ctx, deskX + 22 + g * 8, deskY + 14, 2, 2, (g + (ledOn ? 1 : 0)) % 2 === 0 ? '#39ff14' : '#14532d');
      }
    } else {
      px(ctx, deskX + 22, deskY + 14, 4, 4, isBlast && intensity >= 80 ? '#ff3b5c' : ledOn ? '#6ef7a3' : '#2a8f57');
      px(ctx, deskX + 29, deskY + 14, 4, 4, ledOn ? '#ffe456' : '#f29f3d');
      px(ctx, deskX + 36, deskY + 14, 4, 4, '#5fd4ff');
      px(ctx, deskX + 46, deskY + 13, 20, 2, '#9e84c9');
      px(ctx, deskX + 46, deskY + 18, 20, 2, '#9e84c9');
      px(ctx, deskX + 46, deskY + 23, 14, 2, '#9e84c9');
    }
  }
  // Desk legs & tabletop
  const deskLeg = isSilhouette ? '#0e071c' : isPlayerRoom ? originTheme.deskLeg : '#9c638c';
  const deskTop = isSilhouette ? '#0e071c' : isPlayerRoom ? originTheme.deskTop : '#f5be64';
  const deskHi = isSilhouette ? '#0e071c' : isPlayerRoom ? originTheme.deskHi : '#ffe59c';
  box(ctx, deskX + 4, deskY + 7, 7, 32, deskLeg, roomInk, 2);
  box(ctx, deskX + 86, deskY + 7, 7, 32, deskLeg, roomInk, 2);
  box(ctx, deskX, deskY, 98, 9, deskTop, roomInk, 2);
  if (!isSilhouette) px(ctx, deskX + 2, deskY + 2, 94, 2, deskHi);

  // Keyboard on desk
  box(
    ctx,
    deskX + 10,
    deskY - 3,
    22,
    4,
    isSilhouette ? '#0e071c' : isDarkRoom ? '#091f10' : '#dcd3f0',
    roomInk,
    1,
  );
  if (isDarkRoom && !isSilhouette) {
    px(ctx, deskX + 12, deskY - 2, 18, 1, '#39ff14'); // backlit green keyboard!
  }

  // Secondary side monitors for multi-screen origins (quant triple K-line, hacker triple CRT, corporate ultrawide!)
  const monBezel = isSilhouette ? '#0e071c' : isPlayerRoom ? originTheme.monBezel : '#402c66';
  const baseScreen = isPlayerRoom ? originTheme.monScreen : '#1e3a3a';
  const baseMonInk = isPlayerRoom ? originTheme.monInk : '#6ef7a3';
  if (isPlayerRoom && (originId === 'quant' || originId === 'hacker') && !isSilhouette) {
    // Left vertical wing monitor
    box(ctx, deskX + 6, deskY - 29, 17, 23, monBezel, roomInk, 1);
    px(ctx, deskX + 8, deskY - 27, 13, 19, baseScreen);
    px(ctx, deskX + 10, deskY - 22, 3, 10, originId === 'quant' ? '#22c55e' : '#39ff14');
    px(ctx, deskX + 15, deskY - 18, 3, 6, originId === 'quant' ? '#ef4444' : '#22c55e');
    // Right wing monitor
    box(ctx, deskX + 67, deskY - 29, 17, 23, monBezel, roomInk, 1);
    px(ctx, deskX + 69, deskY - 27, 13, 19, baseScreen);
    px(ctx, deskX + 71, deskY - 24, 9, 2, baseMonInk);
    px(ctx, deskX + 71, deskY - 19, 6, 2, originId === 'quant' ? '#fde047' : '#39ff14');
  }

  // Primary Monitor (wider executive ultrawide for corporate!)
  const isWide = isPlayerRoom && originId === 'corporate';
  const mx = isWide ? deskX + 18 : deskX + 24;
  const mw = isWide ? 52 : 42;
  const my = deskY - 31;
  px(ctx, mx + Math.floor(mw / 2) - 3, deskY - 5, 6, 5, roomInk);
  px(ctx, mx + Math.floor(mw / 2) - 11, deskY - 2, 22, 3, roomInk);
  const monScreen = isSilhouette
    ? '#0e071c'
    : isBlast && intensity >= 70 && progress > 0.36
      ? '#2563eb' // classic BSOD!
      : isBlast && intensity >= 40 && progress > 0.32
        ? '#1f2937' // benchmark bar chart!
        : baseScreen;
  box(ctx, mx, my, mw, 27, monBezel, roomInk, 2);
  px(ctx, mx + 3, my + 3, mw - 6, 21, monScreen);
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
      // Crisp origin-tinted terminal + optional training progress bar
      px(ctx, mx + 6, my + 7, 8, 2, baseMonInk);
      px(ctx, mx + 6, my + 11, mw - 22, 2, isDarkRoom ? '#7eff6b' : '#e0f2fe');
      if (isPlayerRoom && originId === 'opensource') {
        // Colorful open-source laptop/monitor bezel stickers!
        px(ctx, mx + 2, my + 1, 4, 2, '#facc15');
        px(ctx, mx + 9, my + 1, 4, 2, '#fb7185');
        px(ctx, mx + 16, my + 1, 4, 2, '#38bdf8');
      }
      if (opts.training) {
        const pct = Math.max(0, Math.min(100, opts.trainingPct ?? 50));
        box(ctx, mx + 6, my + 16, mw - 14, 5, '#091414', baseMonInk, 1);
        px(
          ctx,
          mx + 7,
          my + 17,
          Math.round(((mw - 16) * pct) / 100),
          3,
          isDarkRoom ? '#39ff14' : '#ffe456',
        );
      } else if (Math.floor(loopPhase * 4) % 2 === 0) {
        px(ctx, mx + 6, my + 16, 4, 3, baseMonInk);
      }
    }
    // Monitor sparks during huge blast
    if (isBlast && intensity >= 85 && progress > 0.42 && Math.sin(loopPhase * Math.PI * 8) > 0.2) {
      px(ctx, mx + 3, my - 3, 2, 2, '#ffe456');
      px(ctx, mx + 7, my - 5, 2, 2, '#ff6b4a');
    }
  }

  // Unique small tabletop accent per origin (calm mode)!
  if (isPlayerRoom && !isBlast && !isSilhouette) {
    if (originId === 'garage') {
      // Half-open startup pizza box on right corner!
      box(ctx, deskX + 2, deskY - 6, 16, 6, '#fed7aa', INK, 1);
      px(ctx, deskX + 4, deskY - 4, 8, 2, '#f97316');
      px(ctx, deskX + 6, deskY - 4, 2, 1, '#dc2626');
    } else if (originId === 'university') {
      // Tall stack of printed arXiv papers
      box(ctx, deskX + 2, deskY - 10, 14, 10, '#f8fafc', INK, 1);
      px(ctx, deskX + 4, deskY - 7, 10, 1, '#94a3b8');
      px(ctx, deskX + 4, deskY - 4, 8, 1, '#94a3b8');
    } else if (originId === 'chipmaker') {
      // Miniature flagship GPU box standing on left of desk!
      box(ctx, deskX + 2, deskY - 11, 13, 11, '#0f172a', '#10b981', 1);
      px(ctx, deskX + 4, deskY - 8, 9, 4, '#10b981');
    } else if (originId === 'quant') {
      // Shiny mini golden Wall Street bull statue!
      px(ctx, deskX + 86, deskY - 6, 9, 5, '#facc15');
      px(ctx, deskX + 84, deskY - 8, 3, 2, '#fde047');
      px(ctx, deskX + 87, deskY - 1, 2, 1, '#ca8a04');
      px(ctx, deskX + 92, deskY - 1, 2, 1, '#ca8a04');
    } else if (originId === 'opensource') {
      // Tiny desk succulent
      box(ctx, deskX + 4, deskY - 5, 8, 5, '#e87e64', INK, 1);
      px(ctx, deskX + 5, deskY - 9, 6, 4, '#22c55e');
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

function drawStylePortrait(
  ctx: CanvasRenderingContext2D,
  st: CeoStyle,
  size: number,
  mood?: number,
): void {
  const scale = Math.max(1, Math.floor(size / 24));
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.scale(scale, scale);
  px(ctx, 0, 0, 24, 24, st.wallTint);
  px(ctx, 0, 16, 24, 8, st.wallAccent);
  const pInk = st.id === 'player-hacker' ? '#39ff14' : INK;
  // Shoulders with origin coat accents
  box(ctx, 4, 16, 16, 9, st.shirt, pInk, 1);
  px(ctx, 5, 17, 4, 7, st.shirtShade);
  if (st.coat === 'suit') {
    px(ctx, 10, 17, 4, 5, '#ffffff');
    px(ctx, 7, 19, 2, 2, st.accent);
  } else if (st.coat === 'leather') {
    px(ctx, 11, 17, 2, 7, '#94a3b8');
    px(ctx, 7, 19, 3, 2, st.accent);
  } else if (st.coat === 'lab') {
    px(ctx, 10, 17, 4, 7, st.accent);
    px(ctx, 7, 19, 1, 2, '#ef4444');
    px(ctx, 8, 19, 1, 2, '#2563eb');
  } else if (st.coat === 'vest') {
    px(ctx, 10, 17, 4, 3, st.accent);
    px(ctx, 5, 17, 2, 7, '#bae6fd');
    px(ctx, 17, 17, 2, 7, '#bae6fd');
  } else if (st.coat === 'flannel') {
    px(ctx, 5, 20, 14, 1, '#14532d');
    px(ctx, 9, 17, 2, 7, '#4ade80');
    px(ctx, 14, 17, 2, 7, '#4ade80');
  } else {
    px(ctx, 10, 18, 4, 3, st.accent);
  }
  if (st.tie) px(ctx, 11, 17, 2, 7, st.tie);
  // Head
  box(ctx, 6, 6, 12, 11, st.skin, pInk, 1);
  // Eyes
  px(ctx, 9, 10, 2, 2, INK);
  px(ctx, 14, 10, 2, 2, INK);
  if (st.eyeBags) {
    px(ctx, 9, 12, 2, 1, '#7a6894');
    px(ctx, 14, 12, 2, 1, '#7a6894');
  }
  // Mouth (or stealth mask / beard)
  if (st.mask) {
    px(ctx, 7, 13, 10, 3, st.mask);
    px(ctx, 8, 14, 8, 1, st.accent);
  } else {
    if (st.beard) px(ctx, 8, 13, 8, 3, st.beard);
    if (mood !== undefined && mood >= 78) {
      px(ctx, 10, 14, 5, 1, '#a85766');
      px(ctx, 9, 13, 1, 1, '#a85766');
      px(ctx, 15, 13, 1, 1, '#a85766');
    } else if (mood !== undefined && mood < 45) {
      px(ctx, 10, 14, 5, 1, '#9f1239');
      px(ctx, 9, 15, 1, 1, '#9f1239');
      px(ctx, 15, 15, 1, 1, '#9f1239');
    } else {
      px(ctx, 10, 14, 4, 1, st.beard ? '#ffe4c4' : '#a85766');
    }
  }
  // Hair or stealth hood / cap
  if (st.hat === 'hood') {
    const hCol = st.hatColor ?? '#0c1c11';
    const hTrim = st.hatTrim ?? '#39ff14';
    px(ctx, 4, 2, 16, 5, hCol);
    px(ctx, 4, 6, 3, 10, hCol);
    px(ctx, 17, 6, 3, 10, hCol);
    px(ctx, 4, 2, 16, 1, hTrim);
    px(ctx, 4, 2, 1, 14, hTrim);
    px(ctx, 19, 2, 1, 14, hTrim);
  } else {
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
    } else if (st.hairStyle === 'swept') {
      px(ctx, 13, 3, 6, 2, st.hair);
    } else if (st.hairStyle === 'slick') {
      px(ctx, 6, 3, 12, 2, st.hair);
    }
    if (st.hat === 'cap') {
      px(ctx, 5, 2, 14, 4, st.hatColor ?? '#2563eb');
      px(ctx, 2, 5, 5, 2, st.hatTrim ?? '#fde047');
      px(ctx, 10, 3, 4, 2, st.hatTrim ?? '#fde047');
    }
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
    px(ctx, 7, 9, 10, 3, '#090d12');
    px(ctx, 8, 10, 8, 1, st.visorColor ?? '#ff8e53');
  }
  if (st.headphones) {
    const hpCol = st.headphoneColor ?? '#e2f7ff';
    px(ctx, 6, 3, 12, 1, '#2d2445');
    px(ctx, 4, 8, 2, 5, hpCol);
    px(ctx, 18, 8, 2, 5, hpCol);
  }
  ctx.restore();
}

/** Draws a single gleaming pixel paperclip (used by the Paperclip Maximizer extinction ending!). */
function drawPaperclip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  rot = 0,
) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(rot);
  const s = scale;
  // Outer silver loop
  px(ctx, -4 * s, -9 * s, 8 * s, 2 * s, '#94a3b8');
  px(ctx, -5 * s, -7 * s, 2 * s, 14 * s, '#e2e8f0');
  px(ctx, 3 * s, -7 * s, 2 * s, 13 * s, '#64748b');
  px(ctx, -4 * s, 7 * s, 7 * s, 2 * s, '#94a3b8');
  // Inner loop
  px(ctx, -2 * s, -5 * s, 2 * s, 10 * s, '#f8fafc');
  px(ctx, 1 * s, -5 * s, 2 * s, 9 * s, '#94a3b8');
  px(ctx, -1 * s, -6 * s, 3 * s, 1.5 * s, '#ffffff');
  ctx.restore();
}

/**
 * Bespoke 240 × 160 looping pixel-art animations for the 7 core tech/AGI endings.
 * Meme-ready, crisp Kairosoft style, designed to export cleanly as PNG cards & GIF89a!
 */
function renderEndingSceneFrame(
  ctx: CanvasRenderingContext2D,
  endingId:
    | 'agi'
    | 'synth_utopia'
    | 'synth_mixed'
    | 'synth_dystopia'
    | 'doom_bio'
    | 'doom_nuke'
    | 'doom_paperclip'
    | 'mundane_win'
    | 'mundane_loss',
  opts: SceneRenderOptions,
): void {
  const loopPhase = (((opts.loopPhase ?? 0) % 1) + 1) % 1;
  const wave = Math.sin(loopPhase * Math.PI * 2);
  const waveFast = Math.sin(loopPhase * Math.PI * 4);
  const style = ceoStyleFor('player', opts.variant ?? 0, opts.origin);

  ctx.imageSmoothingEnabled = false;
  ctx.save();

  // Slight apocalyptic rumble on nuclear extinction!
  if (endingId === 'doom_nuke') {
    ctx.translate(
      Math.round(Math.sin(loopPhase * Math.PI * 16) * 1.1),
      Math.round(Math.cos(loopPhase * Math.PI * 12) * 0.8),
    );
  }

  // Room palette per ending
  const themes: Record<
    typeof endingId,
    { wall: string; trim: string; floorA: string; floorB: string }
  > = {
    agi: { wall: '#fff6d1', trim: '#f5be4f', floorA: '#ead7a8', floorB: '#d9c089' },
    synth_utopia: { wall: '#e4fcef', trim: '#4ade80', floorA: '#c6ebd3', floorB: '#a9dbb9' },
    synth_mixed: { wall: '#e5e7eb', trim: '#64748b', floorA: '#cbd5e1', floorB: '#94a3b8' },
    synth_dystopia: { wall: '#1f1233', trim: '#7e22ce', floorA: '#2a1647', floorB: '#190b2e' },
    doom_bio: { wall: '#1b2619', trim: '#4d7c0f', floorA: '#243321', floorB: '#182416' },
    doom_nuke: { wall: '#3b1219', trim: '#991b1b', floorA: '#4a1b20', floorB: '#331116' },
    doom_paperclip: { wall: '#dbe3ec', trim: '#64748b', floorA: '#cbd5e1', floorB: '#b0becf' },
    mundane_win: { wall: '#f3f4f6', trim: '#9ca3af', floorA: '#d1d5db', floorB: '#c2c7d0' },
    mundane_loss: { wall: '#e5e7eb', trim: '#94a3b8', floorA: '#cbd5e1', floorB: '#b8c0cc' },
  };
  const th = themes[endingId];

  px(ctx, -4, -4, SCENE_W + 8, SCENE_H + 8, INK);
  px(ctx, -4, -4, SCENE_W + 8, 120, th.wall);
  for (let sx = 0; sx < SCENE_W; sx += 16) {
    px(ctx, sx, 0, 2, 114, hexMix(th.wall, th.trim, 0.25));
  }
  px(ctx, -4, 0, SCENE_W + 8, 6, th.trim);
  px(ctx, -4, 6, SCENE_W + 8, 1, INK);
  px(ctx, -4, 114, SCENE_W + 8, 4, INK);
  px(ctx, -4, 118, SCENE_W + 8, 48, th.floorB);
  for (let row = 0; row < 4; row++) {
    const ty = 118 + row * 11;
    const off = (row % 2) * 14;
    for (let col = -1; col < 10; col++) {
      if ((col + row) % 2 === 0) px(ctx, col * 28 - off, ty, 27, 10, th.floorA);
    }
  }

  // ── PANORAMIC WINDOW (x=96..228, y=14..98) ──
  const wx = 96;
  const wy = 16;
  const ww = 132;
  const wh = 82;
  box(
    ctx,
    wx - 4,
    wy - 4,
    ww + 8,
    wh + 8,
    endingId === 'synth_dystopia' ? '#f472b6' : endingId === 'doom_bio' ? '#a3e635' : '#fff5d6',
    INK,
    2,
  );
  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, wy, ww, wh);
  ctx.clip();

  if (endingId === 'agi') {
    // Golden celebratory sunrise + rocket + confetti!
    for (let b = 0; b < 4; b++) {
      px(ctx, wx, wy + b * 21, ww, 22, hexMix('#38bdf8', '#fef08a', b / 3));
    }
    pixelCircle(ctx, wx + 98, wy + 22, 12, '#fff7a8');
    pixelCircle(ctx, wx + 98, wy + 22, 8, '#ffffff');
    // Skyline
    const hs = [18, 28, 22, 36, 26, 32, 20, 38, 25, 30, 18, 28, 22];
    hs.forEach((h, i) => {
      px(ctx, wx + i * 10, wy + wh - h, 9, h, '#4f46e5');
      px(ctx, wx + i * 10 + 2, wy + wh - h + 4, 2, 2, '#fef08a');
      px(ctx, wx + i * 10 + 5, wy + wh - h + 9, 2, 2, '#fef08a');
    });
    // Rising golden rocket
    const ry = wy + wh - 10 - Math.round(loopPhase * 86);
    const rx = wx + 54;
    px(ctx, rx, ry, 6, 12, '#ffffff');
    px(ctx, rx + 1, ry - 3, 4, 3, '#ef4444');
    px(ctx, rx - 2, ry + 8, 2, 4, '#ef4444');
    px(ctx, rx + 6, ry + 8, 2, 4, '#ef4444');
    px(ctx, rx + 1, ry + 12, 4, 5 + (waveFast > 0 ? 3 : 0), '#f97316');
    px(ctx, rx + 2, ry + 12, 2, 3, '#fef08a');
    // Fireworks bursts
    const fwColors = ['#f43f5e', '#facc15', '#34d399', '#a78bfa'];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + loopPhase * 2;
      const r = 6 + (loopPhase * 12) % 10;
      px(ctx, wx + 28 + Math.cos(a) * r, wy + 24 + Math.sin(a) * r, 2, 2, fwColors[i % 4]);
    }
  } else if (endingId === 'synth_utopia') {
    // Lush Solarpunk glass-dome city + rainbow + Saturn + gentle starships!
    for (let b = 0; b < 4; b++) {
      px(ctx, wx, wy + b * 21, ww, 22, hexMix('#0ea5e9', '#bbf7d0', b / 3));
    }
    // Soft rainbow arc
    const rb = ['#fda4af', '#fde047', '#86efac', '#7dd3fc'];
    rb.forEach((col, i) => {
      for (let t = 0; t <= 24; t++) {
        const ang = Math.PI + (t / 24) * Math.PI;
        px(ctx, wx + 66 + Math.cos(ang) * (54 - i * 3), wy + 64 + Math.sin(ang) * (42 - i * 3), 3, 2, col);
      }
    });
    // Distant cosmic planet (cosmic era!)
    pixelCircle(ctx, wx + 24, wy + 18, 9, '#fef08a');
    px(ctx, wx + 10, wy + 18, 28, 2, '#ffffffcc');
    // Rolling emerald hills + glass biodomes
    pixelCircle(ctx, wx + 26, wy + wh + 6, 30, '#22c55e');
    pixelCircle(ctx, wx + 92, wy + wh + 8, 36, '#16a34a');
    // White eco-spires wrapped in green vines
    [16, 48, 86, 110].forEach((bx, i) => {
      const bh = [32, 42, 36, 28][i];
      box(ctx, wx + bx, wy + wh - bh, 14, bh, '#f0fdf4', '#166534', 1);
      px(ctx, wx + bx + 3, wy + wh - bh + 5, 8, 3, '#38bdf8');
      px(ctx, wx + bx + 2, wy + wh - bh + 12, 10, 2, '#22c55e');
      px(ctx, wx + bx + 2, wy + wh - bh + 20, 10, 2, '#4ade80');
      // Solar roof dome
      pixelCircle(ctx, wx + bx + 7, wy + wh - bh, 6, '#bae6fd');
    });
    // Cruising friendly starships
    const sx1 = wx + Math.round((loopPhase * (ww + 28)) - 14);
    px(ctx, sx1, wy + 28 + Math.round(wave * 2), 11, 3, '#ffffff');
    px(ctx, sx1 + 3, wy + 26 + Math.round(wave * 2), 5, 2, '#38bdf8');
    px(ctx, sx1 - 4, wy + 29 + Math.round(wave * 2), 4, 1, '#fef08a');
  } else if (endingId === 'synth_mixed') {
    // Split skyline: Left = glossy bright utopia, Right = smoggy neon chaos!
    const half = Math.floor(ww / 2);
    for (let b = 0; b < 4; b++) {
      px(ctx, wx, wy + b * 21, half, 22, hexMix('#38bdf8', '#d9f99d', b / 3));
      px(ctx, wx + half, wy + b * 21, ww - half, 22, hexMix('#475569', '#f59e0b', b / 3));
    }
    pixelCircle(ctx, wx + 22, wy + 18, 7, '#fef08a');
    // Left bright towers
    px(ctx, wx + 8, wy + wh - 34, 14, 34, '#f8fafc');
    px(ctx, wx + 26, wy + wh - 46, 16, 46, '#e0f2fe');
    px(ctx, wx + 46, wy + wh - 28, 14, 28, '#dcfce7');
    px(ctx, wx + 12, wy + wh - 24, 6, 4, '#22c55e');
    // Right congested smoky towers + flickering protest signs
    px(ctx, wx + 70, wy + wh - 42, 15, 42, '#334155');
    px(ctx, wx + 88, wy + wh - 32, 16, 32, '#1e293b');
    px(ctx, wx + 108, wy + wh - 48, 18, 48, '#3f3f46');
    px(ctx, wx + 74, wy + wh - 36, 8, 3, waveFast > 0 ? '#ef4444' : '#fbbf24');
    px(ctx, wx + 111, wy + wh - 40, 10, 3, wave > 0 ? '#f43f5e' : '#38bdf8');
    // Floating smoke puff on right
    pixelCircle(ctx, wx + 98 + Math.round(wave * 4), wy + 22, 8, '#64748b');
    pixelCircle(ctx, wx + 108 + Math.round(wave * 3), wy + 18, 6, '#94a3b8');
    // Split lightning/ticker line in center
    px(ctx, wx + half - 1, wy, 2, wh, INK);
    drawBitmapText(ctx, '+400', wx + 6, wy + 6, '#15803d', 1);
    drawBitmapText(ctx, 'RENT', wx + half + 6, wy + 6, '#fef08a', 1);
    drawBitmapText(ctx, '+400', wx + half + 6, wy + 13, '#fecaca', 1);
  } else if (endingId === 'synth_dystopia') {
    // Rainy neon cyberpunk techno-feudalism with glowing surveillance eye spire!
    for (let b = 0; b < 4; b++) {
      px(ctx, wx, wy + b * 21, ww, 22, hexMix('#0f0720', '#701a75', b / 3));
    }
    // Giant dark obsidian megacorp spire
    px(ctx, wx + 46, wy + 8, 40, wh - 8, '#120821');
    px(ctx, wx + 54, wy + 2, 24, 10, '#120821');
    // Flanking dark towers with magenta/cyan neon strips
    [4, 24, 92, 112].forEach((bx, i) => {
      const h = [42, 54, 50, 38][i];
      px(ctx, wx + bx, wy + wh - h, 16, h, '#1b0f30');
      px(ctx, wx + bx + 2, wy + wh - h + 4, 2, h - 8, i % 2 === 0 ? '#e879f9' : '#22d3ee');
    });
    // Glowing golden-red crown + scanning surveillance eye on spire!
    px(ctx, wx + 58, wy + 12, 16, 3, '#facc15');
    px(ctx, wx + 58, wy + 9, 3, 3, '#facc15');
    px(ctx, wx + 65, wy + 8, 3, 4, '#facc15');
    px(ctx, wx + 71, wy + 9, 3, 3, '#facc15');
    pixelCircle(ctx, wx + 66, wy + 27, 9, '#f43f5e');
    pixelCircle(ctx, wx + 66, wy + 27, 6, '#fff1f2');
    const pupilX = wx + 66 + Math.round(wave * 3);
    pixelCircle(ctx, pupilX, wy + 27, 3, '#0f0720');
    px(ctx, pupilX - 1, wy + 26, 1, 1, '#f43f5e');
    // Falling neon rain streaks
    for (let i = 0; i < 18; i++) {
      const rx = wx + ((i * 19 + Math.round(loopPhase * 30)) % ww);
      const ry = wy + ((i * 13 + Math.round(loopPhase * 90)) % wh);
      px(ctx, rx, ry, 1, 6, i % 2 === 0 ? '#f0abfc' : '#67e8f9');
    }
  } else if (endingId === 'doom_bio') {
    // Radioactive lime-green mist + pixel biohazard icon!
    for (let b = 0; b < 4; b++) {
      px(ctx, wx, wy + b * 21, ww, 22, hexMix('#14532d', '#a3e635', b / 3));
    }
    // Dark abandoned skyline
    [22, 34, 18, 40, 28, 32, 20, 36, 24, 30, 18, 26].forEach((h, i) => {
      px(ctx, wx + i * 11, wy + wh - h, 10, h, '#0f1d12');
    });
    // Rising toxic bubbles
    for (let i = 0; i < 10; i++) {
      const bx = wx + 8 + ((i * 13) % (ww - 16)) + Math.round(Math.sin(loopPhase * 6 + i) * 3);
      const by = wy + wh - ((Math.round(loopPhase * 75) + i * 11) % (wh + 10));
      pixelCircle(ctx, bx, by, 3 + (i % 3), i % 2 === 0 ? '#bef264' : '#4ade80');
      px(ctx, bx - 1, by - 1, 1, 1, '#ffffff');
    }
    // Stylized pixel biohazard trefoil hovering in sky!
    const bcx = wx + 66;
    const bcy = wy + 31 + Math.round(wave * 2);
    pixelCircle(ctx, bcx, bcy - 9, 9, '#ecfccb');
    pixelCircle(ctx, bcx - 8, bcy + 6, 9, '#ecfccb');
    pixelCircle(ctx, bcx + 8, bcy + 6, 9, '#ecfccb');
    pixelCircle(ctx, bcx, bcy - 10, 5, '#365314');
    pixelCircle(ctx, bcx - 9, bcy + 7, 5, '#365314');
    pixelCircle(ctx, bcx + 9, bcy + 7, 5, '#365314');
    pixelCircle(ctx, bcx, bcy, 4, '#365314');
  } else if (endingId === 'doom_nuke') {
    // Triple overlapping apocalyptic mushroom clouds + glowing crimson sky!
    for (let b = 0; b < 4; b++) {
      px(ctx, wx, wy + b * 21, ww, 22, hexMix('#450a0a', '#fb923c', b / 3));
    }
    const drawMiniCloud = (cx: number, h: number, r: number) => {
      const p = wave * 1.5;
      px(ctx, cx - Math.round(r * 0.35), wy + wh - h, Math.round(r * 0.7), h, '#dc2626');
      px(ctx, cx - Math.round(r * 0.16), wy + wh - h, Math.max(2, Math.round(r * 0.32)), h, '#fef08a');
      pixelCircle(ctx, cx, wy + wh - h, r + p, '#b91c1c');
      pixelCircle(ctx, cx - r * 0.7, wy + wh - h + 3, r * 0.72, '#f97316');
      pixelCircle(ctx, cx + r * 0.7, wy + wh - h + 3, r * 0.72, '#f97316');
      pixelCircle(ctx, cx, wy + wh - h - 2, r * 0.65, '#fde047');
      pixelCircle(ctx, cx, wy + wh - h - 3, r * 0.35, '#fffbeb');
    };
    drawMiniCloud(wx + 26, 40, 14);
    drawMiniCloud(wx + 106, 44, 15);
    drawMiniCloud(wx + 66, 56, 21);
    // Falling glowing embers
    for (let i = 0; i < 14; i++) {
      const ex = wx + ((i * 17 + Math.round(loopPhase * 42)) % ww);
      const ey = wy + ((i * 11 + Math.round(loopPhase * 68)) % wh);
      px(ctx, ex, ey, 2, 2, i % 2 === 0 ? '#fef08a' : '#ef4444');
    }
  } else if (endingId === 'mundane_win' || endingId === 'mundane_loss') {
    // Perfectly ordinary, slightly boring 2036 commute sky + regular clouds + regular traffic!
    for (let b = 0; b < 4; b++) {
      px(ctx, wx, wy + b * 21, ww, 22, hexMix('#93c5fd', '#e2e8f0', b / 3));
    }
    const cd = Math.round(loopPhase * (ww + 30));
    const c1 = wx + (cd % (ww + 24)) - 14;
    px(ctx, c1, wy + 18, 26, 6, '#f8fafc');
    px(ctx, c1 + 5, wy + 14, 16, 5, '#ffffff');
    const c2 = wx + ((cd + 68) % (ww + 24)) - 14;
    px(ctx, c2, wy + 28, 22, 5, '#f1f5f9');
    // Ordinary beige/grey office buildings
    [22, 30, 26, 36, 24, 32, 28, 34, 22, 29, 25, 31, 20].forEach((h, i) => {
      px(ctx, wx + i * 10, wy + wh - h, 9, h, '#94a3b8');
      px(ctx, wx + i * 10 + 2, wy + wh - h + 4, 2, 2, '#e2e8f0');
      px(ctx, wx + i * 10 + 5, wy + wh - h + 10, 2, 2, '#e2e8f0');
    });
    // Slow Monday morning traffic dots at bottom
    const carOffset = Math.round(loopPhase * ww);
    px(ctx, wx + (carOffset % (ww - 6)), wy + wh - 4, 6, 3, '#ef4444');
    px(ctx, wx + ((carOffset + 44) % (ww - 6)), wy + wh - 4, 6, 3, '#facc15');
    drawBitmapText(ctx, '2036', wx + 6, wy + 6, '#475569', 1);
  } else {
    // doom_paperclip: ENTIRE SKYLINE MADE OF GIANT SILVER PAPERCLIPS!
    for (let b = 0; b < 4; b++) {
      px(ctx, wx, wy + b * 21, ww, 22, hexMix('#64748b', '#e2e8f0', b / 3));
    }
    // Giant paperclip skyscrapers!
    drawPaperclip(ctx, wx + 22, wy + wh - 24, 3.2, 0);
    drawPaperclip(ctx, wx + 56, wy + wh - 34, 4.2, 0.04);
    drawPaperclip(ctx, wx + 94, wy + wh - 28, 3.6, -0.05);
    drawPaperclip(ctx, wx + 120, wy + wh - 18, 2.5, 0.1);
    // Raining paperclips outside!
    for (let i = 0; i < 9; i++) {
      const cx = wx + ((i * 19 + 8) % (ww - 10));
      const cy = wy + ((Math.round(loopPhase * 92) + i * 17) % (wh + 12)) - 6;
      drawPaperclip(ctx, cx, cy, 0.85, i + loopPhase * 4);
    }
  }

  ctx.restore(); // end window clip
  px(ctx, wx + Math.floor(ww / 2) - 1, wy, 3, wh, INK);
  px(ctx, wx, wy + Math.floor(wh * 0.68), ww, 3, INK);

  // ── WALL FLIP-BOARD WITH ENDING MEME CODE ──
  const boardCode: Record<typeof endingId, [string, string, string]> = {
    agi: ['AGI', '00', '#4ade80'],
    synth_utopia: ['SOL', 'OK', '#86efac'],
    synth_mixed: ['BUG', '50', '#fde047'],
    synth_dystopia: ['PAY', '$$', '#f0abfc'],
    doom_bio: ['BIO', '!!', '#a3e635'],
    doom_nuke: ['DEF', '00', '#ef4444'],
    doom_paperclip: ['CLP', '99', '#e2e8f0'],
    mundane_win: ['AGI', '06', '#fde047'],
    mundane_loss: ['AGI', '06', '#cbd5e1'],
  };
  const [bHead, bVal, bCol] = boardCode[endingId];
  box(ctx, 14, 18, 68, 28, endingId.startsWith('doom') ? '#1c1917' : '#fff8cf', INK, 2);
  px(ctx, 16, 20, 64, 9, endingId.startsWith('doom') ? '#7f1d1d' : '#4c2f7d');
  drawBitmapText(ctx, bHead, 20, 22, '#ffe456', 1);
  box(ctx, 21, 31, 14, 12, '#24143d', '#5c418a', 1);
  box(ctx, 38, 31, 14, 12, '#24143d', '#5c418a', 1);
  drawBitmapText(ctx, bVal[0], 25, 34, bCol, 1);
  drawBitmapText(ctx, bVal[1], 42, 34, bCol, 1);
  if (endingId.startsWith('doom') && waveFast > 0) {
    // Flashing red emergency siren light!
    pixelCircle(ctx, 68, 37, 5, '#ef4444');
    pixelCircle(ctx, 68, 37, 2, '#ffffff');
  } else {
    px(ctx, 58, 39, 4, 3, bCol);
    px(ctx, 64, 35, 4, 7, bCol);
    px(ctx, 70, 32, 4, 10, bCol);
  }

  // Solarpunk hanging vines on wall
  if (endingId === 'synth_utopia') {
    for (let vx = 8; vx < 90; vx += 14) {
      px(ctx, vx, 7, 3, 10 + (vx % 5), '#22c55e');
      px(ctx, vx + 3, 12, 2, 2, vx % 28 === 8 ? '#fb7185' : '#fde047');
    }
  }

  // ── CHAIR & CEO POSE PER ENDING ──
  const chairX = 68;
  const chairY = 126;
  // Base wheels
  px(ctx, chairX - 2, 125, 4, 15, '#33224f');
  px(ctx, chairX - 16, 138, 32, 3, '#33224f');
  px(ctx, chairX - 17, 141, 5, 4, INK);
  px(ctx, chairX - 2, 142, 5, 4, INK);
  px(ctx, chairX + 13, 141, 5, 4, INK);

  if (endingId === 'doom_bio' || endingId === 'doom_nuke') {
    // Tipped empty/smoking chair + cute pixel ghost floating upward!
    ctx.save();
    ctx.translate(chairX - 2, chairY - 4);
    ctx.rotate(-1.12);
    box(ctx, -14, -36, 10, 38, '#2b2533', INK, 2);
    box(ctx, -12, -4, 30, 8, '#2b2533', INK, 2);
    if (endingId === 'doom_nuke') {
      // Smoking cartoon shoes sticking up
      box(ctx, 4, -22, 10, 22, '#1f2937', INK, 1);
      box(ctx, 13, -25, 10, 20, '#1f2937', INK, 1);
      box(ctx, 4, -28, 12, 7, '#0f172a', INK, 1);
      box(ctx, 14, -30, 12, 7, '#0f172a', INK, 1);
    }
    ctx.restore();
    // Floating pixel ghost CEO
    const gy = 68 - Math.round(wave * 6);
    const gx = chairX - 14;
    px(ctx, gx, gy, 13, 14, 'rgba(255,255,255,0.88)');
    px(ctx, gx + 2, gy - 3, 9, 3, 'rgba(255,255,255,0.88)');
    px(ctx, gx + 3, gy + 4, 2, 2, INK);
    px(ctx, gx + 8, gy + 4, 2, 2, INK);
    px(ctx, gx + 5, gy + 9, 3, 2, INK);
    // Tiny halo
    px(ctx, gx + 2, gy - 7, 9, 2, '#fde047');
  } else {
    // Seated CEO with ending-appropriate chair & expression
    const padCol =
      endingId === 'synth_dystopia'
        ? '#581c87'
        : endingId === 'synth_utopia'
          ? '#16a34a'
          : endingId === 'agi'
            ? '#d97706'
            : '#6c4ca6';
    const recline = endingId === 'agi' || endingId === 'synth_utopia' ? -0.22 : endingId === 'synth_dystopia' ? -0.08 : 0;
    ctx.save();
    ctx.translate(chairX - 2, chairY - 4);
    ctx.rotate(recline);
    if (endingId === 'synth_dystopia') {
      // Tall gilded villain throne backrest!
      box(ctx, -18, -56, 15, 56, padCol, '#facc15', 2);
    } else {
      box(ctx, -14, -38, 11, 38, padCol, INK, 2);
      box(ctx, -15, -45, 11, 8, padCol, INK, 1);
    }
    box(ctx, -10, -4, 30, 8, padCol, INK, 2);
    // Legs
    box(ctx, -2, -8, 24, 9, style.pants, INK, 1);
    box(ctx, 12, 0, 8, 14, style.pants, INK, 1);
    box(ctx, 12, 13, 11, 5, '#1b142e', INK, 1);
    // Torso
    const breath = Math.round(Math.max(0, wave));
    box(ctx, -4, -30 + breath, 19, 26, style.shirt, INK, 2);
    px(ctx, 5, -24 + breath, 5, 3, style.accent);
    // Head
    const hx = -2;
    const hy = -51 + breath;
    box(ctx, hx, hy, 17, 16, style.skin, INK, 2);
    if (endingId === 'agi' || endingId === 'synth_utopia') {
      // Happy smug/peaceful ^_^ eyes & big smile!
      px(ctx, hx + 9, hy + 7, 4, 1, INK);
      px(ctx, hx + 10, hy + 6, 2, 1, INK);
      px(ctx, hx + 8, hy + 11, 6, 2, '#be123c');
    } else if (endingId === 'synth_dystopia') {
      // Cool villain shades + tiny golden crown!
      px(ctx, hx + 7, hy + 6, 9, 4, '#0f0720');
      px(ctx, hx + 9, hy + 7, 3, 1, '#f43f5e');
      px(ctx, hx + 8, hy + 12, 5, 1, '#a85766');
      px(ctx, hx + 1, hy - 6, 13, 3, '#facc15');
      px(ctx, hx + 1, hy - 9, 3, 3, '#facc15');
      px(ctx, hx + 6, hy - 10, 3, 4, '#facc15');
      px(ctx, hx + 11, hy - 9, 3, 3, '#facc15');
    } else {
      // Mixed / paperclip deadpan blink
      px(ctx, hx + 10, loopPhase > 0.9 ? hy + 8 : hy + 6, 2, loopPhase > 0.9 ? 1 : 3, INK);
      px(ctx, hx + 8, hy + 12, 5, 1, '#64748b');
    }
    drawHair(ctx, style, hx + 1, hy, 0, false);
    if (endingId === 'agi') {
      // Celebratory raised coffee mug arm!
      box(ctx, 8, -28 + breath, 14, 5, style.shirt, INK, 1);
      box(ctx, 20, -37 + breath, 9, 9, '#fff7db', INK, 1);
    } else if (endingId === 'synth_mixed') {
      // Shrugging arms ¯\_(ツ)_/¯
      box(ctx, 8, -25 + breath, 14, 5, style.shirt, INK, 1);
      box(ctx, 20, -30 + breath, 5, 5, style.skin, INK, 1);
    } else {
      box(ctx, 5, -21 + breath, 16, 6, style.shirt, INK, 1);
      box(ctx, 19, -21 + breath, 5, 5, style.skin, INK, 1);
    }
    ctx.restore();
  }

  // Solarpunk cute glowing pixel AI orb buddy floating next to CEO!
  if (endingId === 'synth_utopia') {
    const ox = 104;
    const oy = 84 + Math.round(wave * 4);
    pixelCircle(ctx, ox, oy, 12, 'rgba(125,211,252,0.35)');
    pixelCircle(ctx, ox, oy, 8, '#38bdf8');
    pixelCircle(ctx, ox, oy - 1, 5, '#e0f2fe');
    // Happy ^ ^ AI eyes
    px(ctx, ox - 4, oy, 2, 1, INK);
    px(ctx, ox + 2, oy, 2, 1, INK);
    px(ctx, ox - 1, oy + 2, 2, 1, '#f43f5e');
    // Floating mini heart
    if (waveFast > 0) {
      px(ctx, ox - 2, oy - 14, 2, 2, '#fb7185');
      px(ctx, ox + 1, oy - 14, 2, 2, '#fb7185');
      px(ctx, ox - 1, oy - 12, 3, 2, '#fb7185');
    }
  }

  // ── DESK, MONITOR & ENDING PROP GAGS ──
  const deskX = 122;
  const deskY = 108;
  box(ctx, deskX + 4, deskY + 7, 7, 32, endingId === 'synth_dystopia' ? '#3b0764' : '#9c638c', INK, 2);
  box(ctx, deskX + 86, deskY + 7, 7, 32, endingId === 'synth_dystopia' ? '#3b0764' : '#9c638c', INK, 2);
  box(ctx, deskX, deskY, 98, 9, endingId === 'synth_dystopia' ? '#581c87' : '#f5be64', INK, 2);

  // Monitor with bespoke meme screen!
  const mx = deskX + 26;
  const my = deskY - 31;
  px(ctx, mx + 18, deskY - 5, 6, 5, INK);
  px(ctx, mx + 10, deskY - 2, 22, 3, INK);
  box(ctx, mx, my, 46, 27, '#402c66', INK, 2);
  const monMap: Record<typeof endingId, [string, string, string, string]> = {
    agi: ['#14532d', '#fde047', 'IM ON', 'PTO!'],
    synth_utopia: ['#0c4a6e', '#86efac', 'HI', 'FREN'],
    synth_mixed: ['#1e293b', '#fde047', 'GDP++', 'ERR!'],
    synth_dystopia: ['#2e1065', '#f472b6', 'TIER0', 'PAY $'],
    doom_bio: ['#1a2e05', '#bef264', 'OOPS', 'BIO!'],
    doom_nuke: ['#450a0a', '#fca5a5', 'MY', 'BAD!'],
    doom_paperclip: ['#0f172a', '#e2e8f0', 'CLIP', '9E99'],
    mundane_win: ['#14532d', '#bbf7d0', 'Q1', 'XLS'],
    mundane_loss: ['#1e293b', '#cbd5e1', 'PPT', '2036'],
  };
  const [mBg, mFg, mL1, mL2] = monMap[endingId];
  px(ctx, mx + 3, my + 3, 40, 21, mBg);
  drawBitmapText(ctx, mL1, mx + 7, my + 7, mFg, 1);
  drawBitmapText(ctx, mL2, mx + 7, my + 15, '#ffffff', 1);

  if (endingId === 'doom_bio') {
    // Tipped glowing petri dish + dripping green ooze on desk + hazmat ducky!
    box(ctx, deskX + 6, deskY - 5, 14, 5, '#bef264', INK, 1);
    px(ctx, deskX + 12, deskY + 1, 14, 3, '#84cc16');
    px(ctx, deskX + 18, deskY + 4, 3, 8 + Math.round(Math.abs(wave) * 5), '#a3e635');
    // Tiny hazmat rubber ducky
    px(ctx, deskX + 78, deskY - 7, 10, 7, '#facc15');
    px(ctx, deskX + 82, deskY - 12, 7, 6, '#facc15');
    px(ctx, deskX + 88, deskY - 10, 3, 2, '#f97316');
    box(ctx, deskX + 81, deskY - 11, 5, 4, '#38bdf8', INK, 1);
  } else if (endingId === 'doom_nuke') {
    // GIANT RED LAUNCH BUTTON on desk + ORANGE OFFICE CAT PAW PRESSING IT!!
    box(ctx, deskX + 4, deskY - 5, 18, 6, '#475569', INK, 1);
    const pressed = waveFast > 0 ? 2 : 0;
    box(ctx, deskX + 7, deskY - 10 + pressed, 12, 6 - pressed, '#ef4444', INK, 1);
    px(ctx, deskX + 9, deskY - 9 + pressed, 3, 1, '#fecaca');
    // Cheeky orange cat sitting on left edge of desk tapping the button!
    px(ctx, deskX - 8, deskY - 16, 12, 16, '#fb923c');
    px(ctx, deskX - 8, deskY - 20, 4, 4, '#fb923c');
    px(ctx, deskX, deskY - 20, 4, 4, '#fb923c');
    px(ctx, deskX - 5, deskY - 13, 2, 2, INK);
    px(ctx, deskX + 1, deskY - 13, 2, 2, INK);
    // Outstretched paw booping the red button!
    px(ctx, deskX + 3, deskY - 11 + pressed, 9, 4, '#fdba74');
  } else if (endingId === 'doom_paperclip') {
    // MOUNTAIN OF SHINY SILVER PAPERCLIPS burying the floor, chair & desk!
    for (let i = 0; i < 24; i++) {
      const pxX = 10 + ((i * 23) % (SCENE_W - 20));
      const pxY = 148 - (i % 4) * 11 - (pxX < 95 ? 12 : 0);
      drawPaperclip(ctx, pxX, pxY, 1.15, (i * 0.7) % Math.PI);
    }
    // Falling indoor paperclips
    for (let i = 0; i < 6; i++) {
      const fx = 22 + i * 38;
      const fy = ((Math.round(loopPhase * 160) + i * 29) % 150);
      drawPaperclip(ctx, fx, fy, 0.9, loopPhase * 6 + i);
    }
  } else if (endingId === 'agi') {
    // Indoor drifting celebration confetti
    const cols = ['#ef4444', '#facc15', '#34d399', '#38bdf8', '#f472b6'];
    for (let i = 0; i < 16; i++) {
      const cx = (i * 17 + Math.round(Math.sin(loopPhase * 6 + i) * 6)) % SCENE_W;
      const cy = (Math.round(loopPhase * 160) + i * 19) % SCENE_H;
      px(ctx, cx, cy, 3, 2, cols[i % cols.length]);
    }
  } else if (endingId === 'mundane_win') {
    // Small polite golden trophy + lukewarm coffee on desk (no fireworks!)
    px(ctx, deskX + 8, deskY - 2, 10, 2, '#78350f');
    px(ctx, deskX + 11, deskY - 5, 4, 3, '#eab308');
    box(ctx, deskX + 7, deskY - 12, 12, 7, '#facc15', INK, 1);
    box(ctx, deskX + 78, deskY - 9, 10, 9, '#fff7db', INK, 1);
    // Tiny cobweb on dusty "AGI 06" flip-board
    px(ctx, 14, 18, 6, 1, '#ffffffaa');
    px(ctx, 14, 19, 3, 2, '#ffffff88');
  } else if (endingId === 'mundane_loss') {
    // Plain stack of budget paperwork + "zzZ" sleepy bubble
    box(ctx, deskX + 6, deskY - 8, 15, 8, '#f8fafc', INK, 1);
    px(ctx, deskX + 8, deskY - 6, 10, 1, '#94a3b8');
    px(ctx, deskX + 8, deskY - 3, 10, 1, '#94a3b8');
    box(ctx, deskX + 78, deskY - 9, 10, 9, '#e2e8f0', INK, 1);
    if (wave > 0) drawBitmapText(ctx, 'Z', 76, 62, '#64748b', 1);
  } else if (endingId === 'synth_mixed') {
    // Tiny pixel green bug scuttling along tabletop
    const bx = deskX + 8 + Math.round(Math.abs(wave) * 14);
    px(ctx, bx, deskY - 4, 5, 3, '#ef4444');
    px(ctx, bx + 1, deskY - 5, 1, 1, INK);
    px(ctx, bx + 3, deskY - 5, 1, 1, INK);
  }

  ctx.restore();
}

/** Draws a crisp 24 × 24 pixel CEO avatar portrait onto a canvas. */
export function renderPortrait(
  ctx: CanvasRenderingContext2D,
  actorId: string,
  variant = 0,
  size = 48,
  avatar?: TalentAvatar,
  origin?: OriginId,
): void {
  const st = avatar
    ? styleFromAvatar(avatar, actorId)
    : ceoStyleFor(actorId, variant, origin);
  drawStylePortrait(ctx, st, size);
}

/** Draws a crisp 24 × 24 procedural Kairosoft-style pixel talent portrait with mood expression. */
export function renderTalentPortrait(
  ctx: CanvasRenderingContext2D,
  avatar: TalentAvatar,
  mood?: number,
  size = 48,
): void {
  drawStylePortrait(ctx, styleFromAvatar(avatar), size, mood);
}
