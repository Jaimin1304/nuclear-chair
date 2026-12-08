import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step } from '../src/game/engine';
import { MAX_ACTIONS } from '../src/game/state';
import { recording, restore } from '../src/services/save';
import { isInAppBrowser, shareURL, victimActorId } from '../src/services/share';
import { parseChallengeInvite } from '../src/services/startup';
import { encodeGif } from '../src/services/gif';
import { generateQr, qrFormatBits, qrVersionBits } from '../src/services/qr';
import { ORIGINS } from '../src/game/content/origins';
import { ORIGIN_CEO_STYLES, ceoStyleFor } from '../src/ui/NuclearChair/animator';
import { registerGameTools } from '../src/services/webmcp';

void test('Unicode company names round-trip in v10 saves and produce compact challenge URLs', () => {
  const s = step(
    createGame('run-2026abc', '椅子智能', 'CHAIR', 'free', 'garage', 'standard'),
    { type: 'act', action: 'marketing' },
  );
  assert.deepEqual(restore(recording(s)), s);
  const url = shareURL(s, undefined, 'https://demo.github.io/nuclear-chair/');
  assert(url.startsWith('https://demo.github.io/nuclear-chair/?'));
  assert(url.length < 160, `Expected compact URL, got ${url.length}: ${url}`);
  const parsed = new URL(url);
  const invite = parseChallengeInvite(parsed.search);
  assert(invite);
  assert.equal(invite.seed, 'run-2026abc');
  assert.equal(invite.origin, 'garage');
  assert.equal(invite.pace, 'standard');
  assert.equal(invite.challenger, '椅子智能');
});

void test('legacy, corrupt and excessive recordings are cleanly rejected', () => {
  assert.throws(() => restore(null));
  assert.throws(() => restore({ version: 1 }));
  assert.throws(() => restore({ version: 2 }));
  assert.throws(() => restore({ version: 3 }));
  assert.throws(() => restore({ version: 6 }));
  assert.throws(() => restore({ version: 7 }));
  assert.throws(() => restore({ version: 8 }));
  assert.throws(() => restore({ version: 9 }));
  assert.throws(() => restore({ version: 999 }));
  const record = recording(createGame('a'));
  record.actions = [{ type: 'endMonth' }, { type: 'endMonth' }];
  assert.throws(() => restore(record), /剧情事件/);
  assert.throws(
    () =>
      restore({
        ...record,
        actions: Array(MAX_ACTIONS + 1).fill({ type: 'endMonth' }),
      }),
    /过长/,
  );
});

void test('GIF89a encoder outputs valid looping GIF for both exact pixel palettes and >256 colors', () => {
  const w = 16;
  const h = 12;
  const frameA = new Uint8ClampedArray(w * h * 4);
  const frameB = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    frameA[i * 4] = i % 2 ? 255 : 36;
    frameA[i * 4 + 1] = i % 2 ? 228 : 20;
    frameA[i * 4 + 2] = i % 2 ? 86 : 61;
    frameA[i * 4 + 3] = 255;
    frameB[i * 4] = 224;
    frameB[i * 4 + 1] = 47;
    frameB[i * 4 + 2] = 79;
    frameB[i * 4 + 3] = 255;
  }
  const gif = encodeGif(w, h, [
    { rgba: frameA, delayMs: 80 },
    { rgba: frameB, delayMs: 120 },
  ]);
  const header = new TextDecoder().decode(gif.subarray(0, 6));
  assert.equal(header, 'GIF89a');
  assert.equal(gif[gif.length - 1], 0x3b);
  assert(new TextDecoder('latin1').decode(gif).includes('NETSCAPE2.0'));

  // >256 unique colors triggers RGB555 popularity quantization path cleanly.
  const w2 = 24;
  const h2 = 24;
  const rich = new Uint8ClampedArray(w2 * h2 * 4);
  for (let i = 0; i < w2 * h2; i++) {
    rich[i * 4] = (i * 7) & 255;
    rich[i * 4 + 1] = (i * 13) & 255;
    rich[i * 4 + 2] = (i * 29) & 255;
    rich[i * 4 + 3] = 255;
  }
  const richGif = encodeGif(w2, h2, [{ rgba: rich, delayMs: 100 }]);
  assert.equal(new TextDecoder().decode(richGif.subarray(0, 6)), 'GIF89a');
  assert.equal(richGif[richGif.length - 1], 0x3b);
});

void test('QR generator matches ISO/IEC 18004 format/version BCH vectors and encodes challenge URLs', () => {
  // Known ISO/IEC 18004 reference values:
  assert.equal(qrFormatBits(0), 0x77c4); // EC Level L (01), mask 0
  assert.equal(qrFormatBits(1), 0x72f3); // EC Level L (01), mask 1
  assert.equal(qrVersionBits(7), 0x07c94); // Version 7 BCH(18,6)

  const qr = generateQr('https://demo.github.io/nuclear-chair/?s=daily-2026-12-07&o=garage&p=standard&b=88');
  assert(qr);
  assert(qr.size >= 29 && qr.size <= 49);
  // Top-left finder core (2..4, 2..4) must be dark, fixed dark module (n-8, 8) must be dark.
  assert.equal(qr.modules[2 * qr.size + 2], 1);
  assert.equal(qr.modules[0], 1);
  assert.equal(qr.modules[qr.size + 1], 0);
  assert.equal(qr.modules[(qr.size - 8) * qr.size + 8], 1);
  // Horizontal timing strip alternates dark/light starting at (6, 8) = 1.
  assert.equal(qr.modules[6 * qr.size + 8], 1);
  assert.equal(qr.modules[6 * qr.size + 9], 0);
  // Overlong string (>192 bytes) cleanly returns null.
  assert.equal(generateQr('x'.repeat(210)), null);
});

void test('all 6 rival CEOs and all 7 origin CEOs have distinct styles and victim alignment matches publisher', () => {
  const ids = ['crown', 'deep', 'common', 'titan', 'rocket', 'moonlake'];
  const shirts = new Set(ids.map((id) => ceoStyleFor(id).shirt));
  assert.equal(shirts.size, 6);
  // Every origin has its own signature CEO style (unique shirt & visual silhouette!)
  assert.equal(Object.keys(ORIGIN_CEO_STYLES).length, ORIGINS.length);
  const originShirts = new Set(
    ORIGINS.map((o) => ceoStyleFor('player', 0, o.id).shirt),
  );
  assert.equal(originShirts.size, ORIGINS.length);
  const originFingerprints = new Set(
    ORIGINS.map((o) => {
      const st = ceoStyleFor('player', 0, o.id);
      return `${st.shirt}|${st.hairStyle}|${st.glasses}|${st.coat ?? ''}|${st.hat ?? ''}`;
    }),
  );
  assert.equal(originFingerprints.size, ORIGINS.length);
  // Alternate cosmetic jacket preserves origin's signature headgear/glasses
  const altHacker = ceoStyleFor('player', 2, 'hacker');
  assert.equal(altHacker.hat, 'hood');
  assert.equal(altHacker.visorColor, '#39ff14');
  let s = step(createGame('victim-check'), {
    type: 'start',
    name: 'CHAIR-1',
    scale: 'small',
    focus: ['reasoning', 'coding'],
  });
  s.project!.work = s.project!.required;
  s = step(s, {
    type: 'release',
    policy: { open: true, price: 'low', free: 25 },
  });
  const playerRep = s.reports.find((r) => !r.rival)!;
  assert.equal(playerRep.victimIds.length, 3);
  assert(ids.includes(victimActorId(playerRep)));
  assert.equal(
    victimActorId({ ...playerRep, rival: true, victimIds: ['player'] }),
    'player',
  );
  assert(isInAppBrowser('Mozilla/5.0 MicroMessenger/8.0'));
  assert(!isInAppBrowser('Mozilla/5.0 Chrome/128.0'));
});

void test('WebMCP registration, valid action, invalid input and cleanup use the engine contract', async () => {
  let s = createGame('tool-test');
  const registered: {
    name: string;
    annotations: { readOnlyHint: boolean };
    execute: (input: unknown) =>
      | { resources: { hype: number }; actions: number }
      | Promise<{ resources: { hype: number }; actions: number }>;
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
  const result = await registered[1].execute({
    action: { type: 'act', action: 'marketing' },
  });
  // Garage starts inside the ±18 neutral deadzone, so marketing gives exact +16 hype (48 -> 64).
  assert.equal(result.resources.hype, 64);
  await assert.rejects(async () => registered[1].execute({ oops: true }));
  cleanup?.();
  assert(signal?.aborted);
  Reflect.deleteProperty(globalThis, 'document');
});
