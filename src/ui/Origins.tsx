import { useRef, useState } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  GitFork,
  GraduationCap,
  Rocket,
  Shield,
  Terminal,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { useI18n } from '../i18n/react';
import { localizeContent } from '../i18n';
import { ORIGINS, originById } from '../game/content/origins';
import {
  ORIGIN_IDEOLOGY,
  diagnoseSect,
  isOpenGrassroots,
  sectCodeFor,
} from '../game/content/ideology';
import {
  countSecurityTechs,
  hackFailureChance,
} from '../game/content/techs';
import { rivalDisplayName } from '../game/content/rival-profiles';
import {
  PACES,
  type Action,
  type GameState,
  type OriginId,
  type OriginSkill,
  type Resource,
} from '../game/state';
import { disabledReason } from '../game/engine';
import {
  DIRECT_ACTION_FAIL_TRUST_DROP,
  DIRECT_ACTION_SUCCESS_TRUST_DROP,
  directActionCashPreview,
  founderMode,
} from '../game/systems/origins';
import { eraCostMultiplier } from '../game/systems/research';
import { IdeologySpectrumPanel } from './StoryEventModal';
import {
  CeoPortrait,
  NuclearChairCanvas,
} from './NuclearChair/NuclearChairCanvas';

const avatars: Record<OriginId, typeof Building2> = {
  corporate: Building2,
  chipmaker: Cpu,
  university: GraduationCap,
  quant: TrendingUp,
  garage: Rocket,
  opensource: GitFork,
  hacker: Terminal,
};

const resourceLabels: Record<Resource, string> = {
  cash: '现金',
  compute: '算力',
  talent: '人才',
  hype: '热度',
  trust: '信任',
};

const shortNames: Record<OriginId, [string, string]> = {
  corporate: ['巨头', 'Giant'],
  chipmaker: ['芯片', 'Chip'],
  university: ['大学', 'Lab'],
  quant: ['量化', 'Quant'],
  garage: ['车库', 'Garage'],
  opensource: ['开源', 'OSS'],
  hacker: ['黑客', 'Hacker'],
};

export const skillNames: Record<OriginSkill, string> = {
  priority: '算力优先级',
  tapeout: '流片特供',
  paper: '论文爆了',
  alpha: '量化套利',
  allIn: 'ALL IN',
  directAction: '直接行动',
  rogue: '邪道优化',
  insightReroll: '重抽研发波动',
  insightDiscount: '下代立项折扣',
  insightTech: '跨域理论',
  productManager: '雇用产品经理',
  incorporate: '正式公司化',
};

export function OriginPicker({
  value,
  onChange,
}: {
  value: OriginId;
  onChange: (value: OriginId) => void;
}) {
  const { tr, locale } = useI18n();
  const isZh = locale === 'zh';
  const touchStartX = useRef<number | null>(null);

  const currentIdx = Math.max(
    0,
    ORIGINS.findIndex((o) => o.id === value),
  );
  const raw = ORIGINS[currentIdx] ?? originById(value);
  const selected = localizeContent(raw, tr);
  const Icon = avatars[raw.id];
  const defaultIdeo = ORIGIN_IDEOLOGY[raw.id];
  const defaultSect = diagnoseSect(
    { ideology: defaultIdeo, ending: null, agiClaimFailures: 0 },
    locale,
  );

  const go = (delta: number) => {
    const nextIdx = (currentIdx + delta + ORIGINS.length) % ORIGINS.length;
    onChange(ORIGINS[nextIdx].id);
  };

  const prevOrigin =
    ORIGINS[(currentIdx - 1 + ORIGINS.length) % ORIGINS.length];
  const nextOrigin = ORIGINS[(currentIdx + 1) % ORIGINS.length];

  const handleArrowKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    }
  };

  return (
    <section
      className="origin-picker"
      aria-labelledby="origin-title"
    >
      <div className="origin-heading">
        <h3 id="origin-title">{tr('公司起源')}</h3>
        <span className="origin-counter-pill">
          {currentIdx + 1} / {ORIGINS.length} ·{' '}
          {isZh ? '难度从左到右升序' : 'Easiest → Hardest'}
        </span>
      </div>

      {/* Quick clickable step indicators sorted ascending by difficulty */}
      <fieldset className="origin-step-bar">
        <legend className="sr-only">{tr('玩家起源')}</legend>
        {ORIGINS.map((o, idx) => {
          const active = o.id === raw.id;
          const StepIcon = avatars[o.id];
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={active}
              className={`origin-step-btn origin-${o.id} ${active ? 'active' : ''}`}
              title={`${idx + 1}. ${tr(o.name)} · ${tr('难度:')} ${'★'.repeat(o.difficulty)}`}
              onKeyDown={handleArrowKey}
              onClick={() => onChange(o.id)}
            >
              <StepIcon size={13} strokeWidth={2.5} aria-hidden="true" />
              <span className="osb-name">
                {isZh ? shortNames[o.id][0] : shortNames[o.id][1]}
              </span>
              <small className="osb-star">{o.difficulty}★</small>
            </button>
          );
        })}
      </fieldset>

      {/* Left / Right Switcher Stage */}
      <div className="origin-switcher">
        <button
          type="button"
          className="origin-nav-btn prev"
          aria-label={
            isZh
              ? `上一个起源：${prevOrigin.name}`
              : `Previous origin: ${tr(prevOrigin.name)}`
          }
          title={tr(prevOrigin.name)}
          onKeyDown={handleArrowKey}
          onClick={() => go(-1)}
        >
          <ChevronLeft size={24} />
        </button>

        <article
          className={`origin-stage-card origin-${raw.id}`}
          aria-live="polite"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchStartX.current;
            touchStartX.current = null;
            if (start === null) return;
            const end = e.changedTouches[0]?.clientX ?? start;
            const dx = end - start;
            if (dx >= 44) go(-1);
            else if (dx <= -44) go(1);
          }}
        >
          <header className="osc-hero">
            <div className="osc-title-row">
              <div className="osc-identity">
                <span className="osc-ceo-avatar portrait-frame" aria-hidden="true">
                  <CeoPortrait actorId="player" origin={raw.id} size={48} />
                </span>
                <div>
                  <div className="osc-name-line">
                    <Icon size={16} strokeWidth={2.4} aria-hidden="true" />
                    <h4>{selected.name}</h4>
                    {raw.id === 'hacker' && (
                      <span className="osc-dark-badge">
                        <Terminal size={11} aria-hidden="true" />
                        {isZh ? '荧光绿终端' : 'NEON TERMINAL'}
                      </span>
                    )}
                  </div>
                  <div
                    className="origin-stars"
                    aria-label={tr('难度 {0} 星', [raw.difficulty])}
                  >
                    <span className="origin-difficulty-label">
                      {tr('难度:')}
                    </span>
                    <span className="origin-star-icons" aria-hidden="true">
                      {'★'.repeat(raw.difficulty)}
                      {'☆'.repeat(5 - raw.difficulty)}
                    </span>
                  </div>
                </div>
              </div>
              <span className="osc-index-tag">
                {String(currentIdx + 1).padStart(2, '0')} /{' '}
                {String(ORIGINS.length).padStart(2, '0')}
              </span>
            </div>
            <blockquote>“{selected.quote}”</blockquote>
            <div className="osc-office-preview">
              <NuclearChairCanvas
                still
                intensity={0}
                actorId="player"
                origin={raw.id}
                training
                trainingPct={72}
                ariaLabel={`${selected.name} ${isZh ? '专属办公室与 CEO 像素形象' : 'signature office & CEO'}`}
              />
              <span className="osc-preview-tag">
                {isZh ? '专属办公室 · CEO 形象' : 'UNIQUE OFFICE · CEO'}
              </span>
            </div>
          </header>

          {/* Two-column snapshot: Starting Resources + Default 4-Axis Ideology Coordinates */}
          <div className="osc-overview-grid">
            <div className="osc-stats-box">
              <div className="osc-box-head">
                <b>{tr('初始资源')}</b>
                <small>
                  {isZh
                    ? `产品 ${raw.product} · 耐心 ${raw.patience}`
                    : `Prod ${raw.product} · Patience ${raw.patience}`}
                </small>
              </div>
              <div className="origin-attributes">
                {(Object.keys(raw.ratings) as Resource[]).map((key) => {
                  const val = raw.resources[key];
                  const valText = key === 'cash' ? `$${val}M` : String(val);
                  return (
                    <div key={key} className="osc-attr-row">
                      <span className="osc-attr-label">
                        {tr(resourceLabels[key])}
                      </span>
                      <span
                        className="attribute-blocks"
                        aria-label={`${raw.ratings[key]}/5`}
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <i
                            key={n}
                            className={n <= raw.ratings[key] ? 'filled' : ''}
                          />
                        ))}
                      </span>
                      <em className="osc-attr-val">{valText}</em>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="osc-ideology-box">
              <div className="osc-box-head">
                <b>
                  <Compass size={14} aria-hidden="true" />
                  {isZh ? '默认理念坐标' : 'Default Ideology'}
                </b>
                <span className="osc-sect-pill">
                  {defaultSect.code} · {defaultSect.title}
                </span>
              </div>
              <IdeologySpectrumPanel ideology={defaultIdeo} compact />
            </div>
          </div>

          <div className="origin-rules">
            <div>
              <b>
                <span className="origin-rule-label">{tr('被动增益：')}</span>
                <span>{selected.trait}</span>
              </b>
              <p>{selected.description}</p>
            </div>
            <div>
              <b>
                <span className="origin-rule-label">{tr('主动技能：')}</span>
                <Zap size={16} aria-hidden="true" />
                <span>{selected.skill.name}</span>
              </b>
              <p>{selected.skill.description}</p>
            </div>
            <div>
              <b>
                <span className="origin-rule-label">{tr('负面效果：')}</span>
                <span>{selected.weakness}</span>
              </b>
              <p>{selected.risk}</p>
            </div>
          </div>

          <div className="origin-bottom">
            <strong>{selected.recommended}</strong>
            <span>
              <Trophy size={15} aria-hidden="true" />
              {selected.achievement} · {selected.achievementHint}
            </span>
          </div>
        </article>

        <button
          type="button"
          className="origin-nav-btn next"
          aria-label={
            isZh
              ? `下一个起源：${nextOrigin.name}`
              : `Next origin: ${tr(nextOrigin.name)}`
          }
          title={tr(nextOrigin.name)}
          onKeyDown={handleArrowKey}
          onClick={() => go(1)}
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* Dedicated mobile bottom prev/next controls for comfortable 1-hand switching */}
      <div className="origin-mobile-nav">
        <button
          type="button"
          className="secondary origin-mobile-btn"
          onClick={() => go(-1)}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span>{tr(prevOrigin.name)}</span>
        </button>
        <button
          type="button"
          className="secondary origin-mobile-btn"
          onClick={() => go(1)}
        >
          <span>{tr(nextOrigin.name)}</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

export function OriginPanel({
  game: s,
  act,
  locked,
  compact = false,
}: {
  game: GameState;
  act: (action: Action) => unknown;
  locked: boolean;
  compact?: boolean;
}) {
  const { tr, locale } = useI18n();
  const isZh = locale === 'zh';
  const o = localizeContent(originById(s.origin), tr);
  const state = s.originState;
  const Icon = avatars[s.origin];
  const cfg = PACES[s.pace];
  const silentTurns = s.month - (s.models.at(-1)?.month ?? 0);
  const alphaEst = Math.round(42 * (0.72 + eraCostMultiplier(s) * 0.35));
  const gpuShortage = s.environment.gpu > 1.05;
  const eligibleTargets = s.rivals.filter((r) => !isOpenGrassroots(r.ideology));
  const [selectedTarget, setSelectedTarget] = useState<string>('');
  const activeTargetId = eligibleTargets.some((r) => r.id === selectedTarget)
    ? selectedTarget
    : (eligibleTargets[0]?.id ?? '');
  const activeTarget = s.rivals.find((r) => r.id === activeTargetId);
  const activePreview = activeTarget
    ? directActionCashPreview(activeTarget.cash)
    : null;
  const activeFailPct = activeTarget
    ? Math.round(hackFailureChance(activeTarget.technologies) * 100)
    : 0;
  const daAction: Action = {
    type: 'origin',
    skill: 'directAction',
    rivalId: activeTargetId,
  };
  const daReason =
    s.origin === 'hacker' && !state.formalized
      ? disabledReason(s, daAction)
      : null;

  const button = (skill: OriginSkill, hint: string) => {
    const action: Action = { type: 'origin', skill };
    const reason = disabledReason(s, action);
    return (
      <button
        key={skill}
        type="button"
        className="origin-skill"
        disabled={locked || !!reason}
        title={reason ? tr(reason) : tr(hint)}
        onClick={() => act(action)}
      >
        <b>{tr(skillNames[skill])}</b>
        <small>{tr(hint)}</small>
        {reason && <small className="skill-reason">{tr(reason)}</small>}
      </button>
    );
  };

  const hasCooldownSkill =
    s.origin === 'corporate' ||
    s.origin === 'chipmaker' ||
    s.origin === 'university' ||
    s.origin === 'quant' ||
    (s.origin === 'hacker' && !state.formalized);

  return (
    <section
      className={`origin-panel origin-${s.origin} ${compact ? 'origin-compact' : ''}`}
    >
      <div className="section-title">
        <h2>
          <Icon size={20} />
          {o.name}
        </h2>
        <span className="origin-panel-diff">
          {tr('难度:')} {'★'.repeat(o.difficulty)}
          {'☆'.repeat(5 - o.difficulty)}
        </span>
      </div>
      <div className="origin-status">
        <strong>{o.trait}</strong>
        <span>
          {s.origin === 'garage'
            ? founderMode(s)
              ? tr('Founder Mode 已激活 · 研发与营销 +20%')
              : isZh
                ? `Founder Mode 待命 · 跑道不足 ${s.pace === 'standard' ? 3 : 6} ${cfg.unitZh}触发`
                : `Founder Mode ready · triggers below ${s.pace === 'standard' ? 3 : 6} turns runway`
            : s.origin === 'corporate'
              ? state.bailoutUsed
                ? tr('集团救援已用完')
                : tr('集团救援待命 · 现金 ≤30M 触发')
              : s.origin === 'chipmaker'
                ? isZh
                  ? `自研晶圆厂 · 本${cfg.unitZh}卖卡分红 +$${gpuShortage ? 20 : 10}M${gpuShortage ? '（GPU 紧缺翻倍！）' : ''}`
                  : `In-house fab · +$${gpuShortage ? 20 : 10}M chip dividend this turn${gpuShortage ? ' (shortage 2×!)' : ''}`
                : s.origin === 'quant'
                  ? isZh
                    ? `高频极客 · 立项 -15%、推理 -22% · 量化套利预计 +$${alphaEst}M`
                    : `Quant desk · -15% setup, -22% inference · Alpha yields ~$${alphaEst}M`
                  : s.origin === 'university'
                    ? tr('研究洞见：{0}', [state.insights])
                    : s.origin === 'opensource'
                      ? tr('永久贡献者：{0}', [state.contributors])
                      : isZh
                        ? `影子研发 · 沉默 ${silentTurns}/${cfg.hackerSilentTurns} ${cfg.unitZh}${silentTurns >= cfg.hackerSilentTurns ? '（下次发布 ×1.35！）' : ''}`
                        : `Stealth R&D · silent ${silentTurns}/${cfg.hackerSilentTurns} turns${silentTurns >= cfg.hackerSilentTurns ? ' (next blast ×1.35!)' : ''}`}
        </span>
      </div>
      <div className="origin-skill-grid">
        {o.skill.id &&
          s.origin !== 'hacker' &&
          button(
            o.skill.id,
            o.skill.id === 'alpha'
              ? isZh
                ? `1 AP · 立即入账 +$${alphaEst}M，热度 -4，在研进度 -10%`
                : `1 AP · Gain +$${alphaEst}M now, hype -4, active progress -10%`
              : o.skill.description,
          )}
        {s.origin === 'hacker' && !state.formalized && (
          <div className="da-panel">
            <div className="da-head">
              <b>⚡ {tr('直接行动')}</b>
              <small>
                {isZh
                  ? `1 AP · 冷却 ${cfg.directActionCooldown}${cfg.unitZh} · 正规化前专属（禁融资）`
                  : `1 AP · CD ${cfg.directActionCooldown}t · Underground only (no fundraising)`}
              </small>
            </div>
            <p className="da-desc">
              {isZh
                ? `提取目标 15% 现金（下限 $20M，现金 < $20M 直接破产出局！）并随机强制向全行业公开其 1 项科技。成功：信任 -${DIRECT_ACTION_SUCCESS_TRUST_DROP}、热度 +16；对方每项安全科技令失败率 +20%（满 4 项 80%），失败零收益、信任 -${DIRECT_ACTION_FAIL_TRUST_DROP} 且随机 1 名人才被捕！不可攻击「开源 (O) + 草根 (G)」公司。`
                : `Siphon 15% cash ($20M floor; < $20M bankrupts target!) & forcibly open-source 1 tech to ALL. Success: trust -${DIRECT_ACTION_SUCCESS_TRUST_DROP}, hype +16. Each enemy security tech adds +20% fail chance (max 80%): failure yields $0, trust -${DIRECT_ACTION_FAIL_TRUST_DROP}, & 1 random staff arrested! Cannot target O+G companies.`}
            </p>
            <div className="da-targets">
              {s.rivals.map((r) => {
                const blocked = isOpenGrassroots(r.ideology);
                const code = sectCodeFor(r.ideology);
                const isSel = r.id === activeTargetId && !blocked;
                const est = directActionCashPreview(r.cash);
                const secCnt = countSecurityTechs(r.technologies);
                const failPct = Math.round(hackFailureChance(r.technologies) * 100);
                return (
                  <button
                    key={r.id}
                    type="button"
                    className={`da-target-btn ${isSel ? 'active' : ''} ${blocked ? 'protected' : ''}`}
                    disabled={blocked}
                    onClick={() => setSelectedTarget(r.id)}
                    title={
                      blocked
                        ? isZh
                          ? '黑客守则保护：同时具备开源普惠与草根平权理念'
                          : 'Protected by hacker code: Open + Grassroots'
                        : isZh
                          ? `安全科技 ${secCnt}/4（失败率 ${failPct}%）· ${est.bankrupts ? `清空 $${est.stolen}M 并击穿破产` : `预计提取 $${est.stolen}M`}`
                          : `Security ${secCnt}/4 (${failPct}% fail) · ${est.bankrupts ? `Wipes $${est.stolen}M & bankrupts` : `Steals ~$${est.stolen}M`}`
                    }
                  >
                    <b>{rivalDisplayName(r, locale)}</b>
                    <small>
                      {blocked ? (
                        <>
                          <Shield size={10} style={{ display: 'inline' }} />{' '}
                          {isZh ? `${code} · 开源+草根禁攻` : `${code} · O+G Protected`}
                        </>
                      ) : isZh ? (
                        `${code} · $${Math.round(r.cash)}M · ${est.bankrupts ? '💀击穿破产' : `+$${est.stolen}M`} · 🛡️${secCnt}/4(${failPct}%败)`
                      ) : (
                        `${code} · $${Math.round(r.cash)}M · ${est.bankrupts ? '💀KO' : `+$${est.stolen}M`} · 🛡️${failPct}%`
                      )}
                    </small>
                  </button>
                );
              })}
            </div>
            {s.resources.trust <= DIRECT_ACTION_SUCCESS_TRUST_DROP ? (
              <p className="da-warn">
                {isZh
                  ? `⚠️ 危险：当前信任 ≤ ${DIRECT_ACTION_SUCCESS_TRUST_DROP}，无论成败发动直接行动都将导致信任归零出局！建议先做安全测试。`
                  : `⚠️ Danger: trust ≤ ${DIRECT_ACTION_SUCCESS_TRUST_DROP}! Direct Action will drop trust to 0 and end the run.`}
              </p>
            ) : (
              activeFailPct > 0 &&
              s.resources.trust <= DIRECT_ACTION_FAIL_TRUST_DROP && (
                <p className="da-warn">
                  {isZh
                    ? `⚠️ 风险提示：目标有 ${activeFailPct}% 拦截失败率，若行动失败信任 -${DIRECT_ACTION_FAIL_TRUST_DROP} 将直接归零出局并损失 1 名员工！`
                    : `⚠️ Warning: ${activeFailPct}% fail rate—a failed breach (-${DIRECT_ACTION_FAIL_TRUST_DROP} trust) will zero out trust & arrest 1 employee!`}
                </p>
              )
            )}
            <button
              type="button"
              className="primary compact"
              disabled={locked || !!daReason || !activeTarget}
              title={daReason ? tr(daReason) : undefined}
              onClick={() => act(daAction)}
            >
              <Zap size={15} />
              {activeTarget && activePreview
                ? activePreview.bankrupts
                  ? isZh
                    ? `💀 击穿 ${rivalDisplayName(activeTarget, locale)} 破产（+$${activePreview.stolen}M · ${activeFailPct}%败）`
                    : `💀 Bankrupt ${rivalDisplayName(activeTarget, locale)} (+$${activePreview.stolen}M · ${activeFailPct}% fail)`
                  : isZh
                    ? `突袭 ${rivalDisplayName(activeTarget, locale)}（+$${activePreview.stolen}M · ${activeFailPct}%败）`
                    : `Hit ${rivalDisplayName(activeTarget, locale)} (+$${activePreview.stolen}M · ${activeFailPct}% fail)`
                : isZh
                  ? '暂无可攻击目标'
                  : 'No eligible targets'}
            </button>
            {daReason && <small className="da-warn">{tr(daReason)}</small>}
          </div>
        )}
        {s.origin === 'hacker' &&
          state.formalized &&
          button(
            'rogue',
            '每代一次，不耗行动：返还 25% 立项费，后续训练费 -55%；固定种子抽取安全、稳定性、信任或异常行为副作用。',
          )}
        {s.origin === 'university' && (
          <>
            {button('insightReroll', '1 洞见 · 0 AP · 重抽本代波动')}
            {button('insightDiscount', '1 洞见 · 0 AP · 下次立项 -25%')}
            {button('insightTech', '2 洞见 · 1 AP · 永久潜力 +3')}
            {!state.productGapClosed &&
              button('productManager', '$18M · 1 AP · 解除产品化鸿沟')}
          </>
        )}
        {s.origin === 'hacker' &&
          !state.formalized &&
          button(
            'incorporate',
            '$28M · 1 AP · 信任 +15，解锁融资并切换为「邪道优化」',
          )}
        {s.origin === 'opensource' && (
          <p className="origin-open-note">
            <b>OPEN THE WEIGHTS</b> ·{' '}
            {tr('发布时选「开放权重」自动触发社区飞轮')}
          </p>
        )}
      </div>
      {hasCooldownSkill && state.skillReadyMonth > s.month && (
        <p className="origin-cooldown">
          {isZh
            ? `主技能冷却：剩余 ${state.skillReadyMonth - s.month} 回合`
            : `Skill cooldown: ${state.skillReadyMonth - s.month} turns left`}
        </p>
      )}
      {state.achievements.length > 0 && (
        <p className="origin-achievement">
          <Trophy size={16} />
          {o.achievement}
        </p>
      )}
      <details>
        <summary>{tr('查看起源说明与成就')}</summary>
        <p>{o.description}</p>
        <p>{o.risk}</p>
        <p>🏆 {o.achievementHint}</p>
      </details>
    </section>
  );
}
