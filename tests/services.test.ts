import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step } from '../src/game/engine';
import { recording, restore } from '../src/services/save';
import { decodeRecord, encodeRecord, shareURL } from '../src/services/share';
import { sceneSvg } from '../src/ui/NuclearChair/scene';
import { registerGameTools } from '../src/services/webmcp';
import { play } from './strategy';
void test('Unicode company names round-trip in save files and challenge URLs', () => {
  const s = step(createGame('种子🌱', '椅子 & <智能>', '模型✨'), {
    type: 'act',
    action: 'recruit',
  });
  assert.deepEqual(restore(recording(s)), s);
  assert.deepEqual(decodeRecord(encodeRecord(s)), s);
  assert(
    shareURL(s, 'https://example.com').startsWith(
      'https://example.com/#report=',
    ),
  );
});
void test('corrupt, excessive and incompatible recordings fail deliberately', () => {
  assert.throws(() => restore(null));
  assert.throws(() => restore({ version: 999 }));
  assert.throws(() => decodeRecord('bad%%%'));
  assert.throws(() => decodeRecord('a'.repeat(180001)));
  const record = recording(createGame('a'));
  record.actions = [{ type: 'endMonth' }, { type: 'endMonth' }];
  assert.throws(() => restore(record), /新闻/);
  assert.throws(
    () =>
      restore({ ...record, actions: Array(501).fill({ type: 'endMonth' }) }),
    /过长/,
  );
});
void test('full 24-month reports fit in the supported round-trip budget', () => {
  const s = play('share-long', 'open');
  const link = encodeRecord(s);
  assert(link.length < 180000);
  assert.deepEqual(decodeRecord(link), s);
});
void test('scene composition has no external requests, scripts or user markup', () => {
  for (const level of [0, 20, 40, 60, 80, 100]) {
    const svg = sceneSvg(level, 2);
    assert(svg.startsWith('<svg'));
    assert(svg.includes('CEO') === false);
    assert(
      !/<script|https?:\/\/(?!www.w3.org)|<foreignObject|onload=/i.test(svg),
    );
    assert(svg.endsWith('</svg>'));
  }
});
void test('WebMCP registration, valid action, invalid input and cleanup use the engine contract', async () => {
  let s = createGame('tool-test');
  const registered: {
    name: string;
    annotations: { readOnlyHint: boolean };
    execute: (input: unknown) =>
      | {
          resources: { talent: number };
          actions: number;
        }
      | Promise<{ resources: { talent: number }; actions: number }>;
  }[] = [];
  let signal: AbortSignal | undefined;
  Object.defineProperty(globalThis, 'document', {
    value: {
      modelContext: {
        registerTool: (tool: unknown, options: { signal: AbortSignal }) => {
          registered.push(tool as (typeof registered)[number]);
          signal = options.signal;
        },
      },
    },
    configurable: true,
  });
  const cleanup = registerGameTools(
    () => s,
    (a) => (s = step(s, a)),
  );
  assert.equal(registered.length, 2);
  assert.equal(registered[0].name, 'read_company_state');
  assert(registered[0].annotations.readOnlyHint);
  assert(!registered[1].annotations.readOnlyHint);
  const result = await registered[1].execute({
    action: { type: 'act', action: 'recruit' },
  });
  assert.equal(result.resources.talent, 17);
  assert.equal((await registered[0].execute({})).actions, 1);
  await assert.rejects(async () => registered[1].execute({ oops: true }));
  await assert.rejects(async () =>
    registered[1].execute({ action: { type: 'unknown' } }),
  );
  assert.equal(s.history.length, 1);
  cleanup?.();
  assert(signal?.aborted);
  Reflect.deleteProperty(globalThis, 'document');
});
