import {
  Building2,
  GraduationCap,
  Rocket,
  GitFork,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react';
import { useI18n } from '../i18n/react';
import { localizeContent } from '../i18n';
import { ORIGINS, originById } from '../game/content/origins';
import {
  PACES,
  type Action,
  type GameState,
  type OriginId,
  type OriginSkill,
  type Resource,
} from '../game/state';
import { disabledReason } from '../game/engine';
import { founderMode } from '../game/systems/origins';

const avatars = {
  corporate: Building2,
  university: GraduationCap,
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

export const skillNames: Record<OriginSkill, string> = {
  priority: '算力优先级',
  paper: '论文爆了',
  allIn: 'ALL IN',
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
  const { tr } = useI18n();
  const selected = localizeContent(originById(value), tr);
  return (
    <section className="origin-picker" aria-labelledby="origin-title">
      <div className="origin-heading">
        <h3 id="origin-title">{tr('公司起源')}</h3>
        <span className="origin-swipe-hint">{tr('← 左右滑动选择 →')}</span>
      </div>
      <fieldset className="origin-cards">
        <legend className="sr-only">{tr('玩家起源')}</legend>
        {ORIGINS.map((origin) => {
          const Icon = avatars[origin.id];
          return (
            <label
              key={origin.id}
              className={`origin-card origin-${origin.id} ${value === origin.id ? 'selected' : ''}`}
            >
              <input
                type="radio"
                name="origin"
                value={origin.id}
                checked={value === origin.id}
                onChange={() => onChange(origin.id)}
                aria-label={tr(origin.name)}
              />
              <div className="origin-avatar">
                <Icon size={28} strokeWidth={2.5} />
                <span>{`0${origin.difficulty}`}</span>
              </div>
              <h4>{tr(origin.name)}</h4>
              <div
                className="origin-stars"
                aria-label={tr('难度 {0} 星', [origin.difficulty])}
              >
                <span className="origin-star-icons" aria-hidden="true">
                  {'★'.repeat(origin.difficulty)}
                  {'☆'.repeat(5 - origin.difficulty)}
                </span>
              </div>
              <div className="origin-attributes">
                {(Object.keys(origin.ratings) as Resource[]).map((key) => (
                  <div key={key}>
                    <span>{tr(resourceLabels[key])}</span>
                    <span
                      className="attribute-blocks"
                      aria-label={`${origin.ratings[key]}/5`}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <i
                          key={n}
                          className={n <= origin.ratings[key] ? 'filled' : ''}
                        />
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </label>
          );
        })}
      </fieldset>
      <div className={`origin-detail origin-${value}`} aria-live="polite">
        <blockquote>“{selected.quote}”</blockquote>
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
              <Zap size={16} />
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
            <Trophy size={15} />
            {selected.achievement} · {selected.achievementHint}
          </span>
        </div>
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
  const o = localizeContent(originById(s.origin), tr);
  const state = s.originState;
  const Icon = avatars[s.origin];
  const cfg = PACES[s.pace];
  const silentTurns = s.month - (s.models.at(-1)?.month ?? 0);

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

  return (
    <section
      className={`origin-panel origin-${s.origin} ${compact ? 'origin-compact' : ''}`}
    >
      <div className="section-title">
        <h2>
          <Icon size={20} />
          {o.name}
        </h2>
        <span>{'★'.repeat(o.difficulty)}</span>
      </div>
      <div className="origin-status">
        <strong>{o.trait}</strong>
        <span>
          {s.origin === 'garage'
            ? founderMode(s)
              ? tr('Founder Mode 已激活 · 研发与营销 +20%')
              : locale === 'zh'
                ? `Founder Mode 待命 · 跑道不足 ${s.pace === 'standard' ? 3 : 6} ${cfg.unitZh}触发`
                : `Founder Mode ready · triggers below ${s.pace === 'standard' ? 3 : 6} turns runway`
            : s.origin === 'corporate'
              ? state.bailoutUsed
                ? tr('集团救援已用完')
                : tr('集团救援待命 · 现金 ≤30M 触发')
              : s.origin === 'university'
                ? tr('研究洞见：{0}', [state.insights])
                : s.origin === 'opensource'
                  ? tr('永久贡献者：{0}', [state.contributors])
                  : locale === 'zh'
                    ? `影子研发 · 沉默 ${silentTurns}/${cfg.hackerSilentTurns} ${cfg.unitZh}${silentTurns >= cfg.hackerSilentTurns ? '（下次发布 ×1.3！）' : ''}`
                    : `Stealth R&D · silent ${silentTurns}/${cfg.hackerSilentTurns} turns${silentTurns >= cfg.hackerSilentTurns ? ' (next blast ×1.3!)' : ''}`}
        </span>
      </div>
      <div className="origin-skill-grid">
        {o.skill.id && button(o.skill.id, o.skill.description)}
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
          button('incorporate', '$18M · 1 AP · 信任 +15')}
        {s.origin === 'opensource' && (
          <p className="origin-open-note">
            <b>OPEN THE WEIGHTS</b> · {tr('发布时选「开放权重」自动触发社区飞轮')}
          </p>
        )}
      </div>
      {(s.origin === 'corporate' || s.origin === 'university') &&
        state.skillReadyMonth > s.month && (
          <p className="origin-cooldown">
            {locale === 'zh'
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
