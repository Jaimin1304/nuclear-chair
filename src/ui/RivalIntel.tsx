import type { CSSProperties } from 'react';
import { Handshake, Crosshair, UserPlus, AlertTriangle, Shield, Terminal } from 'lucide-react';
import { useI18n } from '../i18n/react';
import {
  SEGMENTS,
  type Action,
  type GameState,
} from '../game/state';
import { disabledReason } from '../game/engine';
import { isOpenGrassroots, sectCodeFor } from '../game/content/ideology';
import { agiClaimChance } from '../game/systems/research';
import { diplomacyCost, isAllied } from '../game/systems/rivals';
import { rivalStaff } from '../game/systems/talents';
import {
  PUBLIC_TECHS,
  SECURITY_TECH_IDS,
  countAgiTechs,
  countRivalAgiTechs,
  countSecurityTechs,
  hackFailureChance,
  techById,
} from '../game/content/techs';
import { directActionCashPreview } from '../game/systems/origins';
import { duration, turnUnit } from '../game/presentation';
import {
  describeRival,
  rivalDisplayName,
  rivalNewsText,
  recentRivalNews,
} from '../game/content/rival-profiles';
import { CeoPortrait } from './NuclearChair/NuclearChairCanvas';

export function RivalIntel({
  game: s,
  act,
  locked = false,
  onPoachRival,
}: {
  game: GameState;
  act?: (action: Action) => unknown;
  locked?: boolean;
  onPoachRival?: (rivalId: string) => void;
}) {
  const { locale, tr } = useI18n();
  const isZh = locale === 'zh';
  const unit = turnUnit(s.pace, locale);
  const myAgi = countAgiTechs(s);
  const myOddsPct = Math.round(agiClaimChance(s).total * 100);
  const raceLeader = [...s.rivals].sort(
    (a, b) =>
      countRivalAgiTechs(b.technologies) - countRivalAgiTechs(a.technologies) ||
      (b.agiProgress ?? 0) - (a.agiProgress ?? 0),
  )[0];
  const leaderAgiCount = raceLeader
    ? countRivalAgiTechs(raceLeader.technologies)
    : 0;
  const maxRivalAgi = Math.round(raceLeader?.agiProgress ?? 0);

  return (
    <section className="rival-intel" aria-labelledby="rival-intel-title">
      <div className="section-intro">
        <div>
          <h2 id="rival-intel-title">{tr('死对头档案')}</h2>
          <p>
            {isZh
              ? '每家对手都拥有独立现金、真实科技树与在职人才团队；途中还会有跨界巨头入局或员工出走创业！'
              : 'Every rival tracks live cash, unlocked tech, and real employees. New entrants & employee spin-offs can emerge mid-race!'}
          </p>
        </div>
        <span className="intel-count">
          {s.rivals.length} {isZh ? '家活跃对手' : 'active rivals'}
        </span>
      </div>

      {/* AGI Race Summary Strip */}
      <div className={`agi-race-strip ${leaderAgiCount >= 2 || maxRivalAgi >= 60 ? 'hot' : ''}`}>
        <div className="agi-race-head">
          <span>
            <AlertTriangle size={15} />
            <b>{isZh ? '⚡ 全球 AGI 竞速榜' : '⚡ GLOBAL AGI RACE'}</b>
          </span>
          <small>
            {isZh
              ? `我方 ★AGI ${myAgi}/4${myAgi > 0 ? ` (${myOddsPct}%)` : ''} · 领跑对手 ${raceLeader ? rivalDisplayName(raceLeader, locale) : '—'} ★${leaderAgiCount}/4`
              : `Your ★AGI ${myAgi}/4${myAgi > 0 ? ` (${myOddsPct}%)` : ''} · Leader ${raceLeader ? rivalDisplayName(raceLeader, locale) : '—'} ★${leaderAgiCount}/4`}
          </small>
        </div>
        <div className="agi-race-bars">
          <div className="race-row player-row">
            <span>{s.company}</span>
            <div className="race-track">
              <i style={{ width: `${(myAgi / 4) * 100}%` }} />
            </div>
            <b>★{myAgi}/4</b>
          </div>
          {[...s.rivals]
            .sort(
              (a, b) =>
                countRivalAgiTechs(b.technologies) -
                  countRivalAgiTechs(a.technologies) ||
                (b.agiProgress ?? 0) - (a.agiProgress ?? 0),
            )
            .slice(0, 4)
            .map((r) => {
              const rAgi = countRivalAgiTechs(r.technologies);
              const pct = Math.max(rAgi * 25, Math.round(r.agiProgress ?? 0));
              return (
                <div
                  className={`race-row ${rAgi >= 2 ? 'danger' : ''}`}
                  key={r.id}
                >
                  <span>{rivalDisplayName(r, locale)}</span>
                  <div className="race-track">
                    <i style={{ width: `${pct}%`, background: r.color }} />
                  </div>
                  <b>★{rAgi}/4</b>
                </div>
              );
            })}
        </div>
      </div>

      <div className="intel-grid">
        {s.rivals.map((r) => {
          const desc = describeRival(r, locale, tr);
          const news = recentRivalNews(s, r);
          const staff = rivalStaff(s, r.id);
          const shakyCount = staff.filter((t) => t.satisfaction < 55).length;
          const uniqueTechs = r.technologies.filter(
            (tid) => !s.technologies.includes(tid),
          );
          const push =
            r.marketPush && s.month < r.marketPush.untilMonth
              ? r.marketPush
              : null;
          const allied = isAllied(s, r);
          const cdLeft = Math.max(0, (r.diplomacyCooldown ?? 0) - s.month);
          const left = Math.max(0, r.nextRelease - s.month);
          const forecast =
            s.ending || r.nextRelease > duration(s)
              ? tr('本局暂无后续发布传闻')
              : left <= 1
                ? tr('传闻：新模型发布在即')
                : isZh
                  ? `传闻：约 ${left} 个${unit}后发布`
                  : `Rumor: launch in ~${left} ${unit}`;
          const snipeReason = disabledReason(s, {
            type: 'diplomacy',
            rivalId: r.id,
            kind: 'snipe',
          });
          const allyReason = disabledReason(s, {
            type: 'diplomacy',
            rivalId: r.id,
            kind: 'ally',
          });
          const canShowDirect = s.origin === 'hacker' && !s.originState.formalized;
          const ogProtected = isOpenGrassroots(r.ideology);
          const rivalCode = sectCodeFor(r.ideology);
          const secCnt = countSecurityTechs(r.technologies);
          const failPct = Math.round(hackFailureChance(r.technologies) * 100);
          const daEst = directActionCashPreview(r.cash);
          const directReason = canShowDirect
            ? disabledReason(s, {
                type: 'origin',
                skill: 'directAction',
                rivalId: r.id,
              })
            : null;

          return (
            <article
              className={`intel-card ${r.originKind && r.originKind !== 'original' ? `dynamic-${r.originKind}` : ''}`}
              key={r.id}
              style={{ '--rival-color': r.color } as CSSProperties}
            >
              <header className="intel-header">
                <span
                  className="intel-avatar portrait-frame"
                  aria-hidden="true"
                >
                  <CeoPortrait
                    actorId={r.id}
                    avatar={r.founderAvatar}
                    size={44}
                  />
                </span>
                <div>
                  <h3>
                    {desc.title}
                    {desc.originTag && (
                      <em className={`rival-origin-tag ${r.originKind}`}>
                        {desc.originTag}
                      </em>
                    )}
                  </h3>
                  <small lang={isZh ? 'en' : 'zh-CN'}>{desc.subtitle}</small>
                </div>
                <span className="intel-generation">
                  {tr('第 {0} 代', [r.generation])}
                </span>
              </header>
              <div className="intel-body">
                <div className="intel-chips">
                  <span>💵 ${Math.round(r.cash)}M</span>
                  <span>
                    {r.policy.open ? tr('开放权重') : tr('闭源 API')}
                  </span>
                  <span>
                    👥 {staff.length}
                    {shakyCount > 0
                      ? isZh
                        ? ` (${shakyCount}动摇)`
                        : ` (${shakyCount}!)`
                      : ''}
                  </span>
                  <span>
                    🧪 {r.technologies.length}/{PUBLIC_TECHS.length}
                  </span>
                  {(secCnt > 0 || canShowDirect) && (
                    <span className={secCnt >= 3 ? 'chip-danger' : 'chip-sec'}>
                      🛡️ {secCnt}/{SECURITY_TECH_IDS.length} ({failPct}%)
                    </span>
                  )}
                  <span
                    className={
                      countRivalAgiTechs(r.technologies) >= 2
                        ? 'chip-danger'
                        : ''
                    }
                  >
                    ★AGI {countRivalAgiTechs(r.technologies)}/4
                  </span>
                  {(r.agiClaimCooldownUntil ?? 0) > s.month && (
                    <span>
                      🤡 {isZh ? `打假冷却 ${r.agiClaimCooldownUntil! - s.month}${unit}` : `CD ${r.agiClaimCooldownUntil! - s.month}t`}
                    </span>
                  )}
                  {allied && (
                    <span className="chip-ally">
                      🤝{' '}
                      {isZh
                        ? `合作剩 ${r.allyUntil! - s.month} 回合`
                        : `Ally ${r.allyUntil! - s.month}t`}
                    </span>
                  )}
                </div>
                <p className="intel-personality">{desc.personality}</p>
                <p>{desc.background}</p>
                <div className="intel-quirk">
                  <strong>{desc.quirk}</strong>
                  <p>{desc.rule}</p>
                </div>
                {r.technologies.length > 0 && (
                  <p className="intel-tech-peek">
                    <b>{isZh ? '已掌握科技：' : 'Techs:'}</b>{' '}
                    {r.technologies
                      .slice(-4)
                      .map((id) => {
                        const t = techById(id);
                        return t ? (isZh ? t.name : t.nameEn) : id;
                      })
                      .join(' · ')}
                    {r.technologies.length > 4 &&
                      ` (+${r.technologies.length - 4})`}
                    {uniqueTechs.length > 0 && (
                      <em className="stealable-tag">
                        {' '}
                        ·{' '}
                        {isZh
                          ? `含 ${uniqueTechs.length} 项可挖角获取`
                          : `${uniqueTechs.length} stealable`}
                      </em>
                    )}
                  </p>
                )}
                <p className="intel-forecast">{forecast}</p>
                {r.benchmarkPending && (
                  <p className="intel-active">
                    {tr('已观察：榜首反击准备中，下次推理额外 +2。')}
                  </p>
                )}
                {push && (
                  <p className="intel-active">
                    {isZh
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

                {act && (
                  <div className="diplomacy-block">
                    <div className="diplomacy-head">
                      <span>
                        {isZh ? '外交与挖角 (1 AP)' : 'Diplomacy & Poach (1 AP)'}
                      </span>
                      <span className="intel-ideo-badge">
                        {ogProtected && <Shield size={10} />}
                        {rivalCode}
                        {ogProtected ? (isZh ? ' · 开源+草根' : ' · O+G') : ''}
                      </span>
                      {cdLeft > 0 && (
                        <small>
                          {isZh ? `冷却 ${cdLeft} 回合` : `CD ${cdLeft}t`}
                        </small>
                      )}
                    </div>
                    <div className="diplomacy-row">
                      <button
                        type="button"
                        className="diplo-btn diplo-snipe"
                        disabled={locked || !!snipeReason}
                        title={snipeReason ? tr(snipeReason) : undefined}
                        onClick={() =>
                          act({
                            type: 'diplomacy',
                            rivalId: r.id,
                            kind: 'snipe',
                          })
                        }
                      >
                        <Crosshair size={13} />
                        <b>{isZh ? '狙击' : 'Snipe'}</b>
                        <small>${diplomacyCost(s, 'snipe')}M</small>
                      </button>
                      <button
                        type="button"
                        className="diplo-btn diplo-poach"
                        disabled={!onPoachRival || staff.length === 0}
                        title={
                          isZh
                            ? '前往人才中心精准挑选并挖角该公司的在职人才'
                            : 'Open Talent Hub filtered to this rival’s team'
                        }
                        onClick={() => onPoachRival?.(r.id)}
                      >
                        <UserPlus size={13} />
                        <b>{isZh ? '挖角' : 'Poach'}</b>
                        <small>{staff.length}{isZh ? '人' : ''}</small>
                      </button>
                      <button
                        type="button"
                        className="diplo-btn diplo-ally"
                        disabled={locked || !!allyReason}
                        title={allyReason ? tr(allyReason) : undefined}
                        onClick={() =>
                          act({
                            type: 'diplomacy',
                            rivalId: r.id,
                            kind: 'ally',
                          })
                        }
                      >
                        <Handshake size={13} />
                        <b>{isZh ? '合作' : 'Ally'}</b>
                        <small>${diplomacyCost(s, 'ally')}M</small>
                      </button>
                    </div>
                    {canShowDirect && (
                      <button
                        type="button"
                        className="diplo-btn diplo-hack"
                        disabled={locked || !!directReason}
                        title={directReason ? tr(directReason) : undefined}
                        onClick={() =>
                          act({
                            type: 'origin',
                            skill: 'directAction',
                            rivalId: r.id,
                          })
                        }
                      >
                        <Terminal size={13} />
                        <b>
                          {ogProtected
                            ? isZh
                              ? '直接行动（开源+草根禁攻）'
                              : 'Direct Action (O+G Protected)'
                            : daEst.bankrupts
                              ? isZh
                                ? `💀 击穿破产出局 · +$${daEst.stolen}M · ${failPct}%败 (1 AP)`
                                : `💀 Bankrupt KO · +$${daEst.stolen}M · ${failPct}% fail (1 AP)`
                              : isZh
                                ? `⚡ 直接行动 · +$${daEst.stolen}M (15%) · ${failPct}%败 (1 AP)`
                                : `⚡ Direct Action · +$${daEst.stolen}M (15%) · ${failPct}% fail (1 AP)`}
                        </b>
                      </button>
                    )}
                  </div>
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
