import {
  PACES,
  type GameState,
  type OriginId,
  type Pace,
} from '../game/state';
import { ORIGINS } from '../game/content/origins';
import { tntYield } from '../game/presentation';
import { loadGame } from './save';

export interface ChallengeInvite {
  seed: string;
  origin: OriginId;
  pace: Pace;
  targetIndex: number;
  targetTons: number;
  challenger: string;
  modelName: string;
}

export interface StartupSession {
  saved: GameState | null;
  game: GameState | null;
  challenge: ChallengeInvite | null;
  warnings: string[];
}

export function parseChallengeInvite(
  search: string,
  hash = '',
): ChallengeInvite | null {
  const raw = search.startsWith('?')
    ? search.slice(1)
    : hash.startsWith('#c=')
      ? hash.slice(3)
      : '';
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  const seed = params.get('s')?.trim();
  if (!seed || seed.length > 100) return null;
  const o = params.get('o');
  const origin: OriginId = ORIGINS.some((x) => x.id === o)
    ? (o as OriginId)
    : 'garage';
  const p = params.get('p');
  const pace: Pace = p && Object.hasOwn(PACES, p) ? (p as Pace) : 'standard';
  const idxNum = Number(params.get('b') ?? '');
  const targetIndex = Number.isFinite(idxNum)
    ? Math.max(0, Math.min(100, Math.round(idxNum)))
    : 0;
  const tonsNum = Number(params.get('t') ?? '');
  const targetTons =
    Number.isFinite(tonsNum) && tonsNum > 0
      ? Math.round(tonsNum)
      : targetIndex > 0
        ? tntYield(targetIndex)
        : 0;
  return {
    seed,
    origin,
    pace,
    targetIndex,
    targetTons,
    challenger: (params.get('by') ?? '').trim().slice(0, 20),
    modelName: (params.get('m') ?? '').trim().slice(0, 32),
  };
}

/** Reading a session never writes to storage, including when opening a challenge link. */
export function loadStartupSession(
  search = '',
  hash = '',
): StartupSession {
  const session: StartupSession = {
    saved: null,
    game: null,
    challenge: null,
    warnings: [],
  };
  try {
    session.saved = loadGame();
    if (session.saved && !session.saved.ending) session.game = session.saved;
  } catch {
    session.warnings.push(
      '本地旧存档已过期或损坏，已准备开启新局（也可从标题页导入 JSON 备份）。',
    );
  }
  const invite = parseChallengeInvite(search, hash);
  if (invite) {
    session.challenge = invite;
    // Let the player see the challenge invite on the title screen without overwriting saved progress.
    session.game = null;
  }
  return session;
}
