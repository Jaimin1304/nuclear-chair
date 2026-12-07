import type { CSSProperties } from 'react';
import { useI18n } from '../i18n/react';
import { SEGMENTS, type GameState } from '../game/state';
import { duration, turnUnit } from '../game/presentation';
import {
  rivalProfile,
  rivalDisplayName,
  rivalNewsText,
  recentRivalNews,
} from '../game/content/rival-profiles';
import { CeoPortrait } from './NuclearChair/NuclearChairCanvas';

export function RivalIntel({ game: s }: { game: GameState }) {
  const { locale, tr } = useI18n();
  const unit = turnUnit(s.pace, locale);
  return (
    <section className="rival-intel" aria-labelledby="rival-intel-title">
      <div className="section-intro">
        <div>
          <h2 id="rival-intel-title">{tr('死对头档案')}</h2>
          <p>{tr('每家公司都有自己的野心。看看隔壁最近在忙什么。')}</p>
        </div>
        <span className="intel-count">
          {s.rivals.length} / {tr('已知对手')}
        </span>
      </div>
      <div className="intel-grid">
        {s.rivals.map((r) => {
          const p = rivalProfile(r.id);
          if (!p) return null;
          const news = recentRivalNews(s, r);
          const push =
            r.marketPush && s.month < r.marketPush.untilMonth
              ? r.marketPush
              : null;
          const left = Math.max(0, r.nextRelease - s.month);
          const forecast =
            s.ending || r.nextRelease > duration(s)
              ? tr('本局暂无后续发布传闻')
              : left <= 1
                ? tr('传闻：新模型发布在即')
                : locale === 'zh'
                  ? `传闻：约 ${left} 个${unit}后发布`
                  : `Rumor: launch in ~${left} ${unit}`;
          return (
            <article
              className="intel-card"
              key={r.id}
              style={{ '--rival-color': r.color } as CSSProperties}
            >
              <header className="intel-header">
                <span className="intel-avatar portrait-frame" aria-hidden="true">
                  <CeoPortrait actorId={r.id} size={44} />
                </span>
                <div>
                  <h3>{rivalDisplayName(r, locale)}</h3>
                  <small lang={locale === 'zh' ? 'en' : 'zh-CN'}>
                    {locale === 'zh' ? r.name : p.nameZh}
                  </small>
                </div>
                <span className="intel-generation">
                  {tr('第 {0} 代', [r.generation])}
                </span>
              </header>
              <div className="intel-body">
                <p className="intel-personality">{tr(r.personality)}</p>
                <p>{tr(p.background)}</p>
                <div className="intel-quirk">
                  <strong>{tr(p.quirk)}</strong>
                  <p>{tr(p.rule)}</p>
                </div>
                <p className="intel-forecast">{forecast}</p>
                {r.benchmarkPending && (
                  <p className="intel-active">
                    {tr('已观察：榜首反击准备中，下次推理额外 +2。')}
                  </p>
                )}
                {push && (
                  <p className="intel-active">
                    {locale === 'zh'
                      ? `生效中：${tr(SEGMENTS[push.segment])}吸引力 +${Math.round((push.multiplier - 1) * 100)}%，剩余 ${push.untilMonth - s.month} 回合。`
                      : `Active: ${tr(SEGMENTS[push.segment])} appeal +${Math.round((push.multiplier - 1) * 100)}% (${push.untilMonth - s.month} turns left).`}
                  </p>
                )}
                {r.id === 'common' && (
                  <p className="intel-active">
                    {tr('社区积累：开发者吸引力系数 {0} 倍。', [
                      (r.segments?.developers ?? 1).toFixed(2),
                    ])}
                  </p>
                )}
                <p className="intel-latest">
                  <strong>{tr('最新动向')}</strong>{' '}
                  {news[0]
                    ? tr(rivalNewsText(news[0], locale))
                    : tr('尚无本局新动向，首代模型已在市场销售。')}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
