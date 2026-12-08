import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveLocale,
  translator,
  localizeContent,
  english,
} from '../src/i18n';
import { EVENTS } from '../src/game/content/events';
import { TECHS, TECH_TAGS } from '../src/game/content/techs';
import { ENDINGS } from '../src/game/content/endings';
import { ORIGINS } from '../src/game/content/origins';
import { ORIGIN_EVENTS } from '../src/game/content/origin-events';
import { RIVAL_PROFILES } from '../src/game/content/rival-profiles';
import { PACES } from '../src/game/state';
import { createGame, step } from '../src/game/engine';
import { reportText } from '../src/services/share';
import { play } from './strategy';

void test('browser preference and explicit overrides select language predictably', () => {
  for (const language of ['zh', 'zh-CN', 'zh-TW', 'zh-Hant-HK', 'ZH-hans'])
    assert.equal(resolveLocale([language, 'en']), 'zh');
  for (const languages of [['en-US', 'zh-CN'], ['fr-FR'], []])
    assert.equal(resolveLocale(languages), 'en');
  assert.equal(resolveLocale(['en'], 'zh'), 'zh');
  assert.equal(resolveLocale(['zh'], 'en'), 'en');
  assert.equal(resolveLocale(['zh'], 'corrupt'), 'zh');
});

void test('English dictionary placeholders match canonical keys', () => {
  for (const [key, value] of Object.entries(english)) {
    assert.deepEqual(
      [...key.matchAll(/\{\d+\}/g)].map((x) => x[0]).sort(),
      [...value.matchAll(/\{\d+\}/g)].map((x) => x[0]).sort(),
      `Placeholder mismatch: ${key}`,
    );
  }
});

void test('all core content catalogs localize cleanly to English without mutating source', () => {
  const paceCopy = Object.values(PACES).map((p) => ({
    name: p.name,
    shortName: p.shortName,
    description: p.description,
  }));
  const original = JSON.stringify({ EVENTS, ORIGIN_EVENTS, TECHS, TECH_TAGS, ENDINGS, ORIGINS, paceCopy });
  const tr = translator('en');
  const translated = localizeContent({ EVENTS, ORIGIN_EVENTS, TECHS, TECH_TAGS, ENDINGS, ORIGINS, paceCopy }, tr);
  assert(!/\p{Script=Han}/u.test(JSON.stringify(translated)), JSON.stringify(translated));
  assert.equal(JSON.stringify({ EVENTS, ORIGIN_EVENTS, TECHS, TECH_TAGS, ENDINGS, ORIGINS, paceCopy }), original);
  for (const p of RIVAL_PROFILES) {
    assert(!/\p{Script=Han}/u.test(tr(p.personality)), p.personality);
    assert(!/\p{Script=Han}/u.test(tr(p.background)), p.background);
    assert(!/\p{Script=Han}/u.test(tr(p.quirk)), p.quirk);
  }
});

void test('localization preserves player company/model names and translates generated reports', () => {
  const s = step(createGame('seed', '核椅', '现金'), {
    type: 'start',
    name: '现金',
    scale: 'small',
    focus: ['reasoning', 'coding'],
  });
  assert.equal(
    translator('en')(s.news[0].text),
    '现金 started training. The researchers say this one has promise.',
  );
  assert(reportText(s, undefined, 'en').includes('核椅'));
  assert(reportText(s, undefined, 'zh').includes('核椅畏'));
});

void test('full campaigns translate generated reports and quotes in both languages', () => {
  const tr = translator('en');
  for (const strategy of ['balanced', 'open', 'agi', 'profit'] as const) {
    const s = play(`i18n-${strategy}`, strategy, 'garage', 'standard');
    for (const report of s.reports) {
      const en = reportText(s, report, 'en').replaceAll(s.company, 'PLAYER');
      assert(!/\p{Script=Han}/u.test(en), en);
      assert(!/\p{Script=Han}/u.test(tr(report.quote)), report.quote);
      assert(reportText(s, report, 'zh').includes('《核椅畏》'));
    }
  }
});
