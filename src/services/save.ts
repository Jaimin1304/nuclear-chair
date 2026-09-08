import { replay } from '../game/engine';
import { VERSION, type Action, type GameState } from '../game/state';
export interface Recording {
  version: number;
  seed: string;
  company: string;
  series: string;
  mode: GameState['mode'];
  actions: Action[];
}
export const recording = (s: GameState): Recording => ({
  version: VERSION,
  seed: s.seed,
  company: s.company,
  series: s.series,
  mode: s.mode,
  actions: s.history,
});
export function restore(value: unknown): GameState {
  if (!value || typeof value !== 'object') throw new Error('存档格式不正确。');
  const v = value as Recording;
  if (v.version !== VERSION) throw new Error('这个存档来自不兼容的游戏版本。');
  if (
    typeof v.seed !== 'string' ||
    typeof v.company !== 'string' ||
    typeof v.series !== 'string' ||
    !['daily', 'free', 'challenge'].includes(v.mode) ||
    !Array.isArray(v.actions)
  )
    throw new Error('存档内容不完整。');
  return replay(v.seed, v.company, v.series, v.mode, v.actions);
}
export function saveGame(s: GameState) {
  localStorage.setItem('nuclear-chair-save-v1', JSON.stringify(recording(s)));
}
export function loadGame(): GameState | null {
  const raw = localStorage.getItem('nuclear-chair-save-v1');
  return raw ? restore(JSON.parse(raw)) : null;
}
export interface ScoreEntry {
  key: string;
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
  const key = `${s.seed}:${s.company}:${s.history.length}:${s.maxTons}`;
  if (!entries.some((e) => e.key === key))
    entries.push({
      key,
      company: s.company,
      seed: s.seed,
      mode: s.mode,
      tons: s.maxTons,
      ending: s.ending,
      month: s.month,
    });
  localStorage.setItem(
    'nuclear-chair-scores-v1',
    JSON.stringify(entries.sort((a, b) => b.tons - a.tons).slice(0, 50)),
  );
  const unlocked = new Set(loadUnlocks());
  unlocked.add(s.ending);
  if (s.maxTons >= 80) unlocked.add('blast');
  localStorage.setItem(
    'nuclear-chair-unlocks-v1',
    JSON.stringify([...unlocked]),
  );
}
export function loadScores(): ScoreEntry[] {
  try {
    const list = JSON.parse(
      localStorage.getItem('nuclear-chair-scores-v1') ?? '[]',
    );
    return Array.isArray(list)
      ? list.filter(
          (e) =>
            typeof e.company === 'string' &&
            typeof e.tons === 'number' &&
            typeof e.seed === 'string',
        )
      : [];
  } catch {
    return [];
  }
}
export function loadUnlocks(): string[] {
  try {
    const list = JSON.parse(
      localStorage.getItem('nuclear-chair-unlocks-v1') ?? '[]',
    );
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
