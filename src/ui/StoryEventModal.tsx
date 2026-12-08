import { AlertTriangle, ArrowUpRight, Newspaper, ScrollText, ShieldCheck, Skull, Sparkles, Terminal, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useI18n } from '../i18n/react';
import type { Action, GameState } from '../game/state';
import type { StoryEvent } from '../game/content/story-events';
import {
  IDEOLOGY_AXES,
  IDEOLOGY_STEPS,
  describeAxisActiveModifiers,
  formatIdeologyDelta,
  snapIdeologyStep,
  stepLabelFor,
} from '../game/content/ideology';
import {
  TALENT_ROLES,
  TALENT_TRAITS,
  effectivePacingStance,
} from '../game/content/talents';
import { disabledReason } from '../game/engine';
import { gameDateLabel } from '../game/presentation';
import { TalentPortrait } from './NuclearChair/NuclearChairCanvas';

/**
 * Lightweight Paradox-style (HOI4 / Victoria 3 inspired) Story Event Dispatch Modal.
 * Serves ALL random public news, origin crises, 4 ideology manifestos, and the Artificial Consciousness proposal!
 */
export function StoryEventModal({
  open,
  onClose,
  game: s,
  event,
  act,
  locked = false,
}: {
  open: boolean;
  onClose: () => void;
  game: GameState;
  event: StoryEvent | null;
  act: (action: Action) => unknown;
  locked?: boolean;
}) {
  const { locale, tr } = useI18n();
  const isZh = locale === 'zh';

  if (!event) return null;

  const title = isZh ? event.title : (event.titleEn ?? tr(event.title));
  const category = isZh
    ? event.category
    : (event.categoryEn ?? tr(event.category));
  const subtitle = isZh
    ? event.subtitle
    : (event.subtitleEn ?? (event.subtitle ? tr(event.subtitle) : undefined));
  const body = isZh ? event.body : (event.bodyEn ?? tr(event.body));
  const quote = isZh
    ? event.quote
    : (event.quoteEn ?? (event.quote ? tr(event.quote) : undefined));

  const kindMeta = {
    public: {
      icon: Newspaper,
      stamp: isZh ? '行业快讯' : 'DISPATCH',
      emblem: '📰',
    },
    origin: {
      icon: Sparkles,
      stamp: isZh ? '内部专线' : 'ORIGIN BRIEF',
      emblem: '🏛️',
    },
    manifesto: {
      icon: ScrollText,
      stamp: isZh ? '理念宣言' : 'MANIFESTO',
      emblem: '📜',
    },
    synth: {
      icon: Skull,
      stamp: isZh ? '绝密危急 · 03:14 AM' : 'TOP SECRET · 03:14 AM',
      emblem: '☣️',
    },
    hack: {
      icon: Terminal,
      stamp: isZh ? '全网黑客警报 · 02:13 AM' : 'GLOBAL BREACH · 02:13 AM',
      emblem: '⚡',
    },
  }[event.kind];
  const KindIcon = kindMeta.icon;
  const speaker = event.speaker;
  const speakerPacing = speaker ? effectivePacingStance(speaker) : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent
        className={`game-modal pdx-event-modal kind-${event.kind}`}
        showCloseButton={false}
      >
        {/* Top Heraldic Ribbon (HOI4 / Vic3 Dispatch Header) */}
        <div className="pdx-ribbon">
          <span className="pdx-stamp">
            <KindIcon size={13} />
            {kindMeta.stamp}
          </span>
          <span className="pdx-date">
            {gameDateLabel(s)} · {category} · {isZh ? '0 AP' : '0 AP'}
          </span>
          <button
            type="button"
            className="pdx-close"
            aria-label={tr('暂存并查看公司')}
            title={isZh ? '先收起查看公司数据（稍后仍需裁决）' : 'Minimize to inspect HQ'}
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        {/* Title Header */}
        <header className="pdx-header">
          <DialogTitle className="pdx-title">{title}</DialogTitle>
          <DialogDescription className="pdx-sub">
            {subtitle ??
              (isZh
                ? `${s.company} 总裁办公室 · 请做出你的裁决`
                : `${s.company} CEO Desk · Decision required`)}
          </DialogDescription>
        </header>

        {/* Illustrated Atmospheric Plate / Speaking Talent Card */}
        <div className={`pdx-plate kind-${event.kind}`}>
          {speaker ? (
            <div className="pdx-speaker">
              <span className="portrait-frame pdx-portrait">
                <TalentPortrait
                  avatar={speaker.avatar}
                  mood={speaker.satisfaction}
                  size={64}
                />
              </span>
              <div className="pdx-speaker-info">
                <div className="pdx-speaker-name">
                  <strong>{isZh ? speaker.name : speaker.nameEn}</strong>
                  <span className="pdx-lv">Lv.{speaker.level}</span>
                </div>
                <small>
                  {isZh
                    ? `${TALENT_ROLES[speaker.role].name} · ${TALENT_TRAITS[speaker.trait].emoji} ${TALENT_TRAITS[speaker.trait].name}`
                    : `${TALENT_ROLES[speaker.role].nameEn} · ${TALENT_TRAITS[speaker.trait].emoji} ${TALENT_TRAITS[speaker.trait].nameEn}`}
                </small>
                {speakerPacing !== null && (
                  <span className="pdx-speaker-stance">
                    ⚡{' '}
                    {isZh
                      ? `全司最支持加速 · 风险观 ${speakerPacing > 0 ? `+${speakerPacing}` : speakerPacing}`
                      : `Top e/acc voice · Pacing ${speakerPacing > 0 ? `+${speakerPacing}` : speakerPacing}`}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="pdx-emblem-bar">
              <span className="pdx-emblem">{kindMeta.emblem}</span>
              <div>
                <b>{category}</b>
                <small>
                  {isZh
                    ? '先点右上角 × 可随时收起偷看现金、科技与员工'
                    : 'Click × anytime to inspect cash, tech, or staff first'}
                </small>
              </div>
            </div>
          )}
        </div>

        {/* Dispatch Body & Pull-Quote */}
        <div className="pdx-body">
          <p>{body}</p>
          {quote && <blockquote className="pdx-quote">{quote}</blockquote>}
        </div>

        {/* Paradox-Style Wide Reply Choice Buttons */}
        <div className="pdx-choices">
          {event.choices.map((c, idx) => {
            const cText = isZh ? c.text : (c.textEn ?? tr(c.text));
            const cDetail = isZh ? c.detail : (c.detailEn ?? tr(c.detail));
            const cWarn = isZh
              ? c.warning
              : (c.warningEn ?? (c.warning ? tr(c.warning) : undefined));
            const ideoPills = formatIdeologyDelta(c.ideology, locale);
            const reason = disabledReason(s, { type: 'event', choice: idx });
            const tone = c.tone ?? 'normal';

            return (
              <button
                key={`${event.id}-${idx}`}
                type="button"
                className={`pdx-choice-btn tone-${tone}`}
                disabled={locked || !!reason}
                title={reason ? tr(reason) : undefined}
                onClick={() => {
                  if (act({ type: 'event', choice: idx })) {
                    onClose();
                  }
                }}
              >
                <div className="pdx-choice-top">
                  <span className="pdx-choice-label">
                    {tone === 'danger' ? (
                      <AlertTriangle size={15} />
                    ) : tone === 'safe' ? (
                      <ShieldCheck size={15} />
                    ) : (
                      <b>{String.fromCharCode(65 + idx)}.</b>
                    )}{' '}
                    {cText}
                  </span>
                  <ArrowUpRight size={16} />
                </div>
                <small className="pdx-choice-detail">{cDetail}</small>
                {ideoPills.length > 0 && (
                  <div className="pdx-ideo-pills">
                    {ideoPills.map((pill) => (
                      <span key={pill}>{pill}</span>
                    ))}
                  </div>
                )}
                {cWarn && <em className="pdx-choice-warning">{cWarn}</em>}
                {reason && (
                  <em className="pdx-choice-reason">⛔ {tr(reason)}</em>
                )}
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Shared 4-axis 5-step DISCRETE ideology spectrum (-2 | -1 | 0 | +1 | +2). OSGR left ↔ CEAB right. */
export function IdeologySpectrumPanel({
  ideology,
  compact = false,
}: {
  ideology: GameState['ideology'];
  compact?: boolean;
}) {
  const { locale } = useI18n();
  const isZh = locale === 'zh';
  return (
    <div className={`ideo-spectrum-list ${compact ? 'compact' : ''}`}>
      {!compact && (
        <p className="ideo-deadzone-note">
          {isZh
            ? '⚖️ 每条理念轴分为 5 档（左 O/S/G/R ↔ 中庸 0 ↔ 右 C/E/A/B）：中庸无修正（0%），偏左/偏右 50%，极左/极右 100%，两端均为双刃修正。'
            : '⚖️ 5 discrete slots per axis (Left O/S/G/R ↔ Neutral 0 ↔ Right C/E/A/B): 0 = no modifier, ±1 = 50%, ±2 = 100% double-edged pros & cons.'}
        </p>
      )}
      {IDEOLOGY_AXES.map((ax) => {
        const step = snapIdeologyStep(ideology[ax.id]);
        const summary = describeAxisActiveModifiers(ax.id, step, locale);
        const slotLabels = isZh ? ax.stepLabels : ax.stepLabelsEn;
        return (
          <div
            key={ax.id}
            className={`ideo-axis-row pole-${summary.pole}`}
          >
            <div className="ideo-axis-head">
              <span
                className={`ideo-pole neg ${summary.pole === 'neg' ? 'active' : ''}`}
              >
                <b>{ax.negCode}</b> {isZh ? ax.negLabel : ax.negLabelEn}
              </span>
              <span className="ideo-axis-title">
                {ax.icon} {isZh ? ax.name : ax.nameEn}
                <em>
                  {stepLabelFor(ax.id, step, locale)} ({step > 0 ? `+${step}` : step})
                </em>
                <span className={`ideo-strength-tag pole-${summary.pole}`}>
                  {summary.pole === 'neutral'
                    ? '0%'
                    : `${summary.intensityPct}%`}
                </span>
              </span>
              <span
                className={`ideo-pole pos ${summary.pole === 'pos' ? 'active' : ''}`}
              >
                {isZh ? ax.posLabel : ax.posLabelEn} <b>{ax.posCode}</b>
              </span>
            </div>
            <div
              className="ideo-slots"
              aria-label={`${isZh ? ax.name : ax.nameEn}: ${stepLabelFor(ax.id, step, locale)}`}
            >
              {IDEOLOGY_STEPS.map((slot, idx) => {
                const isActive = slot === step;
                const isCenter = slot === 0;
                const activeBg = isCenter
                  ? undefined
                  : slot < 0
                    ? ax.negColor
                    : ax.posColor;
                return (
                  <span
                    key={slot}
                    className={`ideo-slot ${isCenter ? 'center-slot' : ''} ${isActive ? 'active' : ''}`}
                    style={isActive && activeBg ? { background: activeBg } : undefined}
                    title={`${slotLabels[idx]} (${slot > 0 ? `+${slot}` : slot})`}
                  >
                    {compact
                      ? slot === 0
                        ? '0'
                        : slot > 0
                          ? `+${slot}`
                          : String(slot)
                      : slotLabels[idx]}
                  </span>
                );
              })}
            </div>
            {summary.pole !== 'neutral' && (
              <div className="ideo-active-chips">
                {summary.pros.slice(0, compact ? 2 : 4).map((p) => (
                  <span key={p} className="ideo-chip pro">
                    ▲ {p}
                  </span>
                ))}
                {summary.cons.slice(0, compact ? 2 : 4).map((c) => (
                  <span key={c} className="ideo-chip con">
                    ▼ {c}
                  </span>
                ))}
              </div>
            )}
            {compact && summary.pole === 'neutral' && (
              <div className="ideo-active-chips neutral-line">
                <span className="ideo-chip neutral">
                  {isZh
                    ? '中庸档位 (0)：无增益也无副作用'
                    : 'Neutral slot (0): no pros or cons'}
                </span>
              </div>
            )}
            {!compact && (
              <div className="ideo-axis-hints">
                <div className="ideo-hint-col">
                  <small className="hint-pro">
                    {isZh ? ax.negEffect : ax.negEffectEn}
                  </small>
                  <small className="hint-con">
                    {isZh ? ax.negDownside : ax.negDownsideEn}
                  </small>
                </div>
                <div className="ideo-hint-col right">
                  <small className="hint-pro">
                    {isZh ? ax.posEffect : ax.posEffectEn}
                  </small>
                  <small className="hint-con">
                    {isZh ? ax.posDownside : ax.posDownsideEn}
                  </small>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
