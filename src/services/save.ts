import { replay } from '../game/engine';
import {
  PACES,
  VERSION,
  type Action,
  type GameState,
  type OriginId,
  type Pace,
} from '../game/state';
import { ORIGINS } from '../game/content/origins';

export const SAVE_KEY = 'nuclear-chair-save-v3';
export const SCORES_KEY = 'nuclear-chair-scores-v3';
export const UNLOCKS_KEY = 'nuclear-chair-unlocks-v3';

export interface Recording {
  version: number;
  pace: Pace;
  origin: OriginId;
  seed: string;
  company: string;
  series: string;
  mode: GameState['mode'];
  actions: Action[];
}

export const recording = (s: GameState): Recording => ({
  version: s.version,
  pace: s.pace,
  origin: s.origin,
  seed: s.seed,
  company: s.company,
  series: s.series,
  mode: s.mode,
  actions: s.history,
});

export function restore(value: unknown): GameState {
  if (!value || typeof value !== 'object') throw new Error('存档格式不正确。');
  const v = value as Recording;
  if (v.version !== VERSION)
    throw new Error('这个存档来自不兼容的游戏版本。');
  if (!ORIGINS.some((o) => o.id === v.origin))
    throw new Error('存档缺少有效的玩家起源。');
  if (!Object.hasOwn(PACES, v.pace))
    throw new Error('存档缺少有效的游戏节奏。');
  if (
    typeof v.seed !== 'string' ||
    typeof v.company !== 'string' ||
    typeof v.series !== 'string' ||
    !['daily', 'free', 'challenge'].includes(v.mode) ||
    !Array.isArray(v.actions)
  )
    throw new Error('存档内容不完整。');
  return replay(
    v.seed,
    v.company,
    v.series,
    v.mode,
    v.actions,
    v.origin,
    v.pace,
  );
}

export function saveGame(s: GameState) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(recording(s)));
}

export function loadGame(): GameState | null {
  const raw = localStorage.getItem(SAVE_KEY);
  return raw ? restore(JSON.parse(raw)) : null;
}

export interface ScoreEntry {
  key: string;
  pace: Pace;
  origin: OriginId;
  company: string;
  seed: string;
  mode: string;
  tons: number;
  ending: string;
  month: number;
}

export function recordScore(s: GameState) {
  if (!s.ending) return;
  const entries = loadScores();
  const key = `${s.version}:${s.pace}:${s.origin}:${s.seed}:${s.company}:${s.history.length}:${s.maxTons}`;
  if (!entries.some((e) => e.key === key))
    entries.push({
      key,
      pace: s.pace,
      origin: s.origin,
      company: s.company,
      seed: s.seed,
      mode: s.mode,
      tons: s.maxTons,
      ending: s.ending,
      month: s.month,
    });
  localStorage.setItem(
    SCORES_KEY,
    JSON.stringify(entries.sort((a, b) => b.tons - a.tons).slice(0, 50)),
  );
  const unlocked = new Set(loadUnlocks());
  unlocked.add(s.ending);
  if (s.maxTons >= 10_000_000) unlocked.add('blast');
  for (const achievement of s.originState.achievements)
    unlocked.add(`origin:${achievement}`);
  localStorage.setItem(UNLOCKS_KEY, JSON.stringify([...unlocked]));
}

export function loadScores(): ScoreEntry[] {
  try {
    const list = JSON.parse(localStorage.getItem(SCORES_KEY) ?? '[]');
    return Array.isArray(list)
      ? list.filter(
          (e) =>
            typeof e.company === 'string' &&
            typeof e.tons === 'number' &&
            typeof e.seed === 'string' &&
            Object.hasOwn(PACES, e.pace),
        )
      : [];
  } catch {
    return [];
  }
}

export function loadUnlocks(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(UNLOCKS_KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
