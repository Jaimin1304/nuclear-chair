import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step } from '../src/game/engine';
import { SAVE_KEY, recording, saveGame } from '../src/services/save';
import { loadStartupSession, parseChallengeInvite } from '../src/services/startup';
import { play } from './strategy';

function withStorage(run: (values: Map<string, string>) => void) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const values = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
    },
  });
  try {
    run(values);
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
}

function underway() {
  let s = createGame(
    'resume-progress',
    'Saved Company',
    'MODEL',
    'free',
    'corporate',
    'standard',
  );
  s = step(s, {
    type: 'start',
    name: 'MODEL-1',
    scale: 'small',
    focus: ['reasoning', 'coding'],
  });
  s = step(s, { type: 'tech', id: 'data_clean' });
  return step(s, { type: 'endMonth' });
}

void test('reopening automatically restores an unfinished v10 campaign', () => {
  withStorage((values) => {
    const game = underway();
    saveGame(game);
    const raw = values.get(SAVE_KEY);
    const session = loadStartupSession('');
    assert.deepEqual(session.game, game);
    assert.deepEqual(session.saved, game);
    assert.equal(session.challenge, null);
    assert.deepEqual(session.warnings, []);
    assert.equal(values.get(SAVE_KEY), raw);
  });
});

void test('completed saves return to title screen while preserving saved record', () => {
  withStorage((values) => {
    const completed = play('done-seed', 'balanced', 'garage', 'standard');
    assert(completed.ending);
    saveGame(completed);
    const raw = values.get(SAVE_KEY);
    const session = loadStartupSession('');
    assert.equal(session.game, null);
    assert.deepEqual(session.saved, completed);
    assert.equal(values.get(SAVE_KEY), raw);
  });
});

void test('short challenge links surface an invite without overwriting local autosave', () => {
  withStorage((values) => {
    const own = underway();
    saveGame(own);
    const before = values.get(SAVE_KEY);
    const session = loadStartupSession(
      '?s=daily-2026-12-07&o=hacker&p=epic&b=92&t=12340000&by=FriendLab&m=NUKE-4',
    );
    assert.equal(session.game, null);
    assert.deepEqual(session.saved, own);
    assert(session.challenge);
    assert.equal(session.challenge.seed, 'daily-2026-12-07');
    assert.equal(session.challenge.origin, 'hacker');
    assert.equal(session.challenge.pace, 'epic');
    assert.equal(session.challenge.targetIndex, 92);
    assert.equal(session.challenge.targetTons, 12340000);
    assert.equal(session.challenge.challenger, 'FriendLab');
    assert.equal(session.challenge.modelName, 'NUKE-4');
    assert.equal(values.get(SAVE_KEY), before);
    assert.equal(parseChallengeInvite('?o=garage'), null);
  });
});

void test('incompatible or corrupt v10 autosaves show warning and leave storage untouched', () => {
  withStorage((values) => {
    for (const raw of [
      '{broken',
      JSON.stringify({ version: 9 }),
      JSON.stringify({ ...recording(underway()), actions: [{ type: 'invalid' }] }),
    ]) {
      values.set(SAVE_KEY, raw);
      const session = loadStartupSession('');
      assert.equal(session.game, null);
      assert.equal(session.saved, null);
      assert.equal(session.warnings.length, 1);
      assert.equal(values.get(SAVE_KEY), raw);
    }
  });
});

void test('blocked browser storage does not break startup or challenge links', () => {
  withStorage(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('Storage blocked');
      },
    });
    const session = loadStartupSession('?s=abc&o=garage&p=standard');
    assert.equal(session.game, null);
    assert.equal(session.challenge?.seed, 'abc');
    assert.equal(session.warnings.length, 1);
  });
});
