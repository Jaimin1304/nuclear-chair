import { useMemo, useState } from 'react';
import {
  ArrowUpCircle,
  Briefcase,
  Coins,
  Crosshair,
  Flame,
  Sparkles,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import { useI18n } from '../i18n/react';
import {
  TALENT_ROLES,
  TALENT_TRAITS,
} from '../game/content/talents';
import {
  axisMeta,
  talentIdealLabel,
} from '../game/content/ideology';
import { rivalDisplayName } from '../game/content/rival-profiles';
import {
  evaluateSatisfaction,
  fireSeverance,
  hireFee,
  idealAlignmentScore,
  playerEmployeeEquity,
  playerPayroll,
  playerStaff,
  poachChance,
  poachFee,
  poolTalents,
  talentOutput,
  teamTraitBonuses,
  techLeakChance,
  trainCost,
} from '../game/systems/talents';
import { disabledReason } from '../game/engine';
import {
  LABELS,
  round,
  type Action,
  type GameState,
  type Talent,
} from '../game/state';
import { TalentPortrait } from './NuclearChair/NuclearChairCanvas';

export type TalentSubTab = 'team' | 'pool' | 'poach';

function moodTone(sat: number): 'high' | 'mid' | 'low' {
  if (sat >= 70) return 'high';
  if (sat >= 45) return 'mid';
  return 'low';
}

function stepHalf(n: number) {
  return Math.max(0, Math.round(n * 2) / 2);
}

export function TalentHub({
  game: s,
  act,
  locked = false,
  subTab,
  onSubTabChange,
  rivalFilter,
  onRivalFilterChange,
}: {
  game: GameState;
  act: (action: Action) => unknown;
  locked?: boolean;
  subTab: TalentSubTab;
  onSubTabChange: (tab: TalentSubTab) => void;
  rivalFilter: string;
  onRivalFilterChange: (id: string) => void;
}) {
  const { locale, tr } = useI18n();
  const isZh = locale === 'zh';

  // Per-card draft offer state (salary & equity) when adjusting comp / hiring / poaching
  const [openOfferId, setOpenOfferId] = useState<string | null>(null);
  const [draftSal, setDraftSal] = useState(2);
  const [draftEq, setDraftEq] = useState(0.5);

  const staff = useMemo(
    () =>
      [...playerStaff(s)].sort(
        (a, b) => b.level - a.level || b.power - a.power,
      ),
    [s],
  );
  const pool = useMemo(
    () =>
      [...poolTalents(s)].sort(
        (a, b) =>
          b.level - a.level ||
          idealAlignmentScore(s, b, 'player').score -
            idealAlignmentScore(s, a, 'player').score,
      ),
    [s],
  );
  const rivalTargets = useMemo(() => {
    return s.talents
      .filter((t) => {
        if (t.employer === 'pool' || t.employer === 'player') return false;
        if (rivalFilter !== 'all' && t.employer !== rivalFilter) return false;
        return true;
      })
      .sort(
        (a, b) =>
          a.satisfaction - b.satisfaction ||
          b.level - a.level,
      );
  }, [s.talents, rivalFilter]);

  const payroll = playerPayroll(s);
  const empEquity = playerEmployeeEquity(s);
  const perks = teamTraitBonuses(s);
  const unhappyCount = staff.filter((t) => t.satisfaction < 48).length;
  const grassPenalty = s.ideology.governance >= 40;

  const openEditor = (t: Talent, mode: 'adjust' | 'hire' | 'poach') => {
    if (openOfferId === t.id) {
      setOpenOfferId(null);
      return;
    }
    setOpenOfferId(t.id);
    if (mode === 'adjust') {
      setDraftSal(t.salary);
      setDraftEq(t.equity);
    } else if (mode === 'hire') {
      setDraftSal(t.expectedSalary);
      setDraftEq(Math.min(s.equity, t.expectedEquity));
    } else {
      setDraftSal(round(Math.max(t.salary, t.expectedSalary) * 1.3));
      setDraftEq(Math.min(s.equity, stepHalf(Math.max(t.equity, t.expectedEquity) + 0.5)));
    }
  };

  const renderIdeals = (t: Talent) => {
    const align = idealAlignmentScore(s, t, 'player');
    return (
      <div className="tal-ideals">
        {t.ideals.map((ideal) => {
          const ax = axisMeta(ideal.axis);
          const cur = s.ideology[ideal.axis];
          const cls = align.matches.includes(ideal.axis)
            ? 'match'
            : align.conflicts.includes(ideal.axis)
              ? 'conflict'
              : 'neutral';
          const tip = isZh
            ? `${ax.name}：期望 ${ideal.target > 0 ? `+${ideal.target}` : ideal.target}（本公司当前 ${cur > 0 ? `+${cur}` : cur}）`
            : `${ax.nameEn}: wants ${ideal.target > 0 ? `+${ideal.target}` : ideal.target} (company ${cur > 0 ? `+${cur}` : cur})`;
          return (
            <span
              key={ideal.axis}
              className={`tal-ideal-pill ${cls}`}
              title={tip}
            >
              {cls === 'match' ? '✓ ' : cls === 'conflict' ? '✗ ' : ''}
              {ax.icon} {talentIdealLabel(ideal, locale)}
            </span>
          );
        })}
        {t.entrepreneurial && (
          <span
            className="tal-ideal-pill founder-flag"
            title={
              isZh
                ? '拥有自主创业野心：不满或羽翼丰满时可能辞职另立新对手公司，并拉拢不满同事！'
                : 'Entrepreneurial ambition: may leave to found a new rival startup if dissatisfied!'
            }
          >
            🚀 {isZh ? '创业野心' : 'Founder'}
          </span>
        )}
      </div>
    );
  };

  const uniqueTechCount = (rivalId?: string) => {
    if (!rivalId || rivalId === 'player' || rivalId === 'pool') return 0;
    const r = s.rivals.find((x) => x.id === rivalId);
    if (!r) return 0;
    return r.technologies.filter((id) => !s.technologies.includes(id)).length;
  };

  const rivalLabel = (id: string) => {
    const r = s.rivals.find((x) => x.id === id);
    return r ? rivalDisplayName(r, locale) : id;
  };

  return (
    <section className="talent-hub" aria-label={isZh ? '开罗人才管理中心' : 'Talent Hub'}>
      <div className="section-intro talent-intro">
        <div>
          <h2>{isZh ? '人才中心 · AI 研发物语' : 'Talent Hub & Recruitment'}</h2>
          <p>
            {isZh
              ? '每位人才都有独立特性、理念与待遇预期。满意则高效爆发；冲突或亏待则会摸鱼、被挖、带走科技甚至带队创业！'
              : 'Every hire has unique traits, ideals, and comp needs. Happy teams excel; unhappy stars leak tech or spin off rival startups!'}
          </p>
        </div>
        <div className="talent-summary-strip">
          <span>
            <Users size={13} /> {staff.length}/12
          </span>
          <span>
            ⚡ {isZh ? '等效战力' : 'Power'} <b>{Math.round(s.resources.talent)}</b>
          </span>
          <span className={moodTone(perks.avgSatisfaction) === 'low' ? 'warn' : ''}>
            😊 {isZh ? '均满意' : 'Mood'} <b>{perks.avgSatisfaction}%</b>
          </span>
          <span>
            💵 {isZh ? '薪资/回合' : 'Payroll'} <b>${payroll}M</b>
          </span>
          <span>
            📊 {isZh ? '员工股/余股' : 'Eq'} <b>{empEquity}% / {Math.round(s.equity)}%</b>
          </span>
        </div>
      </div>

      {/* Team passive perk readout */}
      <div className="talent-perks-bar">
        <b>{isZh ? '团队特性光环：' : 'Team Perks:'}</b>
        <span>📄 {isZh ? `科技 -${Math.round((1 - perks.techDiscountMult) * 100)}%` : `Tech -${Math.round((1 - perks.techDiscountMult) * 100)}%`}</span>
        <span>🔥 {isZh ? `研发 +${Math.round((perks.speedMult - 1) * 100)}%` : `Speed +${Math.round((perks.speedMult - 1) * 100)}%`}</span>
        <span>🚀 {isZh ? `产品 +${perks.productPerTurn}/回` : `Prod +${perks.productPerTurn}/t`}</span>
        <span>🛡️ {isZh ? `安全 +${perks.safetyBonus}` : `Safety +${perks.safetyBonus}`}</span>
        <span>📣 {isZh ? `热度 +${perks.hypePerTurn}/回` : `Hype +${perks.hypePerTurn}/t`}</span>
      </div>

      {/* 3 Sub-Tabs */}
      <div className="talent-subtabs">
        <button
          type="button"
          className={`tal-subtab ${subTab === 'team' ? 'active' : ''}`}
          onClick={() => {
            onSubTabChange('team');
            setOpenOfferId(null);
          }}
        >
          <Briefcase size={14} />
          <span>{isZh ? `本公司 (${staff.length})` : `My Team (${staff.length})`}</span>
          {unhappyCount > 0 && <em className="tal-alert-dot">{unhappyCount}!</em>}
        </button>
        <button
          type="button"
          className={`tal-subtab ${subTab === 'pool' ? 'active' : ''}`}
          onClick={() => {
            onSubTabChange('pool');
            setOpenOfferId(null);
          }}
        >
          <UserPlus size={14} />
          <span>{isZh ? `人才池 (${pool.length})` : `Market (${pool.length})`}</span>
        </button>
        <button
          type="button"
          className={`tal-subtab ${subTab === 'poach' ? 'active' : ''}`}
          onClick={() => {
            onSubTabChange('poach');
            setOpenOfferId(null);
          }}
        >
          <Crosshair size={14} />
          <span>{isZh ? `挖角雷达` : `Poach Radar`}</span>
        </button>
      </div>

      {/* ── SUBTAB 1: MY TEAM ── */}
      {subTab === 'team' && (
        <div className="talent-grid">
          {staff.map((t) => {
            const trait = TALENT_TRAITS[t.trait];
            const role = TALENT_ROLES[t.role];
            const out = talentOutput(t);
            const tone = moodTone(t.satisfaction);
            const tCost = trainCost(s, t);
            const trainReason = disabledReason(s, { type: 'train', talentId: t.id });
            const fireReason = disabledReason(s, { type: 'fire', talentId: t.id });
            const sev = fireSeverance(t);
            const editing = openOfferId === t.id;
            const previewEv = editing
              ? evaluateSatisfaction(s, t, 'player', draftSal, draftEq)
              : null;
            const maxEq = round(s.equity + t.equity);

            return (
              <article key={t.id} className={`talent-card mood-${tone}`}>
                <header className="tal-head">
                  <span className="portrait-frame tal-avatar">
                    <TalentPortrait avatar={t.avatar} mood={t.satisfaction} size={48} />
                  </span>
                  <div className="tal-identity">
                    <div className="tal-name-row">
                      <h3>{isZh ? t.name : t.nameEn}</h3>
                      <span className={`tal-lv lv-${t.level}`}>Lv.{t.level}</span>
                    </div>
                    <small>
                      {isZh ? role.name : role.nameEn} · {isZh ? `专长 ${LABELS[t.specialty]}` : t.specialty}
                    </small>
                    <span
                      className="tal-trait-badge"
                      style={{ background: trait.bg, color: trait.color }}
                      title={isZh ? trait.summary : trait.summaryEn}
                    >
                      {trait.emoji} {isZh ? trait.name : trait.nameEn}
                    </span>
                  </div>
                  <div className="tal-power-box">
                    <small>{isZh ? '有效产出' : 'Output'}</small>
                    <strong>{out.toFixed(1)}</strong>
                    <em>{isZh ? `基础 ${t.power}` : `base ${t.power}`}</em>
                  </div>
                </header>

                <p className="tal-trait-desc">{isZh ? trait.summary : trait.summaryEn}</p>
                {renderIdeals(t)}

                {/* Transparent dual-factor satisfaction bar */}
                <div className="tal-sat-box">
                  <div className="tal-sat-top">
                    <span>
                      {tone === 'low' ? '⚠️ ' : tone === 'high' ? '✨ ' : ''}
                      {isZh ? '满意度' : 'Mood'} <b>{t.satisfaction}%</b>
                    </span>
                    <small>
                      {isZh
                        ? `待遇 ${t.compScore} · 理念 ${t.idealScore}`
                        : `Pay ${t.compScore} · Ideal ${t.idealScore}`}
                    </small>
                  </div>
                  <div className="tal-sat-track">
                    <i
                      className={`fill-${tone}`}
                      style={{ width: `${t.satisfaction}%` }}
                    />
                  </div>
                  {t.satisfaction < 48 && (
                    <small className="tal-risk-note">
                      {t.entrepreneurial
                        ? isZh
                          ? '高危：极易跳槽、被挖或带队出走创业！建议立刻调薪/加股。'
                          : 'High risk: may jump ship or spin off a rival startup!'
                        : isZh
                          ? '警报：满意度偏低，存在自主跳槽或被对手挖角风险！'
                          : 'Warning: low morale, risk of leaving or getting poached!'}
                    </small>
                  )}
                </div>

                <div className="tal-comp-row">
                  <span>
                    💵 {isZh ? '薪资' : 'Pay'} <b>${t.salary}M</b>
                    <small> ({isZh ? '期望' : 'exp'} ${t.expectedSalary}M)</small>
                  </span>
                  <span>
                    📊 {isZh ? '占股' : 'Eq'} <b>{t.equity}%</b>
                    <small> ({isZh ? '期望' : 'exp'} {t.expectedEquity}%)</small>
                  </span>
                </div>

                <div className="tal-actions">
                  <button
                    type="button"
                    className="tal-btn train"
                    disabled={locked || !!trainReason}
                    title={trainReason ? tr(trainReason) : undefined}
                    onClick={() => act({ type: 'train', talentId: t.id })}
                  >
                    <ArrowUpCircle size={13} />
                    <span>
                      {t.level >= 5
                        ? isZh
                          ? '已满级'
                          : 'MAX'
                        : isZh
                          ? `培训 $${tCost}M`
                          : `Train $${tCost}M`}
                    </span>
                    {t.level < 5 && <small>1 AP</small>}
                  </button>
                  <button
                    type="button"
                    className={`tal-btn comp ${editing ? 'open' : ''}`}
                    disabled={locked}
                    onClick={() => openEditor(t, 'adjust')}
                  >
                    <Coins size={13} />
                    <span>{isZh ? '调薪/股' : 'Comp'}</span>
                    <small>0 AP</small>
                  </button>
                  <button
                    type="button"
                    className="tal-btn fire"
                    disabled={locked || !!fireReason}
                    title={fireReason ? tr(fireReason) : undefined}
                    onClick={() => act({ type: 'fire', talentId: t.id })}
                  >
                    <UserMinus size={13} />
                    <span>{isZh ? `解雇` : `Fire`}</span>
                    <small>${sev}M</small>
                  </button>
                </div>

                {editing && previewEv && (
                  <div className="tal-offer-drawer">
                    <div className="offer-presets">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftSal(t.expectedSalary);
                          setDraftEq(Math.min(maxEq, t.expectedEquity));
                        }}
                      >
                        {isZh ? '匹配期望' : 'Match Exp'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftSal(round(t.expectedSalary * 1.25));
                          setDraftEq(Math.min(maxEq, stepHalf(t.expectedEquity + 0.5)));
                        }}
                      >
                        {isZh ? '加薪挽留 +25%' : 'Retain +25%'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftSal(round(Math.max(0.8, t.expectedSalary * 0.8)));
                          setDraftEq(t.equity);
                        }}
                      >
                        {isZh ? '降薪节流' : 'Cut Pay'}
                      </button>
                    </div>
                    <label className="offer-slider">
                      <span>
                        {isZh ? '薪资' : 'Salary'}: <b>${draftSal}M</b>
                      </span>
                      <input
                        type="range"
                        min={0.5}
                        max={Math.max(12, Math.ceil(t.expectedSalary * 2.2))}
                        step={0.2}
                        value={draftSal}
                        onChange={(e) => setDraftSal(round(Number(e.target.value)))}
                      />
                    </label>
                    <label className="offer-slider">
                      <span>
                        {isZh ? '占股' : 'Equity'}: <b>{draftEq}%</b>
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={Math.min(15, maxEq)}
                        step={0.5}
                        value={draftEq}
                        onChange={(e) => setDraftEq(stepHalf(Number(e.target.value)))}
                      />
                    </label>
                    <div className="offer-preview-foot">
                      <span>
                        {isZh ? '目标满意' : 'Target'}:{' '}
                        <b className={`tone-${moodTone(previewEv.target)}`}>
                          {previewEv.target}%
                        </b>{' '}
                        <small>
                          ({isZh ? `待遇 ${previewEv.compScore}` : `Pay ${previewEv.compScore}`})
                        </small>
                      </span>
                      <button
                        type="button"
                        className="primary sm-btn"
                        disabled={
                          locked ||
                          !!disabledReason(s, {
                            type: 'adjustComp',
                            talentId: t.id,
                            salary: draftSal,
                            equity: draftEq,
                          })
                        }
                        onClick={() => {
                          act({
                            type: 'adjustComp',
                            talentId: t.id,
                            salary: draftSal,
                            equity: draftEq,
                          });
                          setOpenOfferId(null);
                        }}
                      >
                        {isZh ? '确认调整 (0 AP)' : 'Apply (0 AP)'}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* ── SUBTAB 2: UNIFIED FREE-AGENT POOL ── */}
      {subTab === 'pool' && (
        <div className="talent-grid">
          {pool.length === 0 && (
            <p className="empty-copy">
              {isZh ? '人才市场暂时抢购一空，下回合将涌入新候选人。' : 'Market is empty; new graduates arrive next turn.'}
            </p>
          )}
          {pool.map((t) => {
            const trait = TALENT_TRAITS[t.trait];
            const role = TALENT_ROLES[t.role];
            const align = idealAlignmentScore(s, t, 'player');
            const fee = hireFee(s, t);
            const stdSal = t.expectedSalary;
            const stdEq = Math.min(s.equity, t.expectedEquity);
            const quickReason = disabledReason(s, {
              type: 'hire',
              talentId: t.id,
              salary: stdSal,
              equity: stdEq,
            });
            const leakCount = uniqueTechCount(t.formerEmployer);
            const editing = openOfferId === t.id;
            const previewEv = editing
              ? evaluateSatisfaction(s, t, 'player', draftSal, draftEq)
              : null;

            return (
              <article key={t.id} className="talent-card pool-card">
                <header className="tal-head">
                  <span className="portrait-frame tal-avatar">
                    <TalentPortrait avatar={t.avatar} mood={align.score} size={48} />
                  </span>
                  <div className="tal-identity">
                    <div className="tal-name-row">
                      <h3>{isZh ? t.name : t.nameEn}</h3>
                      <span className={`tal-lv lv-${t.level}`}>Lv.{t.level}</span>
                    </div>
                    <small>
                      {isZh ? role.name : role.nameEn} · {isZh ? `专长 ${LABELS[t.specialty]}` : t.specialty}
                    </small>
                    <span
                      className="tal-trait-badge"
                      style={{ background: trait.bg, color: trait.color }}
                    >
                      {trait.emoji} {isZh ? trait.name : trait.nameEn}
                    </span>
                  </div>
                  <div className="tal-power-box">
                    <small>{isZh ? '理念契合' : 'Fit'}</small>
                    <strong className={`tone-${moodTone(align.score)}`}>
                      {align.score}%
                    </strong>
                    <em>{isZh ? `战力 ${t.power}` : `pwr ${t.power}`}</em>
                  </div>
                </header>

                <p className="tal-trait-desc">{isZh ? trait.summary : trait.summaryEn}</p>
                {renderIdeals(t)}

                {t.formerEmployer && (
                  <p className="tal-former-note">
                    {t.formerEmployer === 'player'
                      ? isZh
                        ? '🏷️ 前本公司员工（已回人才池）'
                        : '🏷️ Former employee'
                      : isZh
                        ? `🏷️ 前 ${rivalLabel(t.formerEmployer)} 成员${leakCount > 0 ? ` · ${Math.round(techLeakChance(t) * 100)}% 概率带入科技！` : ''}`
                        : `🏷️ Ex-${rivalLabel(t.formerEmployer)}${leakCount > 0 ? ` · ${Math.round(techLeakChance(t) * 100)}% tech transfer!` : ''}`}
                  </p>
                )}

                <div className="tal-comp-row">
                  <span>
                    💵 {isZh ? '期望薪资' : 'Exp Pay'} <b>${t.expectedSalary}M</b>/回
                  </span>
                  <span>
                    📊 {isZh ? '期望占股' : 'Exp Eq'} <b>{t.expectedEquity}%</b>
                  </span>
                </div>

                <div className="tal-actions two-col">
                  <button
                    type="button"
                    className="primary tal-btn-main"
                    disabled={locked || !!quickReason}
                    title={quickReason ? tr(quickReason) : undefined}
                    onClick={() =>
                      act({
                        type: 'hire',
                        talentId: t.id,
                        salary: stdSal,
                        equity: stdEq,
                      })
                    }
                  >
                    <UserPlus size={13} />
                    <span>
                      {isZh ? `按期望签约 · 费 $${fee}M` : `Hire · Fee $${fee}M`}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`tal-btn comp ${editing ? 'open' : ''}`}
                    disabled={locked}
                    onClick={() => openEditor(t, 'hire')}
                  >
                    <Coins size={13} />
                    <span>{isZh ? '议价' : 'Offer'}</span>
                  </button>
                </div>

                {editing && previewEv && (
                  <div className="tal-offer-drawer">
                    <div className="offer-presets">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftSal(round(Math.max(0.6, t.expectedSalary * 0.85)));
                          setDraftEq(Math.min(s.equity, stepHalf(t.expectedEquity * 0.5)));
                        }}
                      >
                        {isZh ? '压价 85%' : 'Low 85%'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftSal(t.expectedSalary);
                          setDraftEq(Math.min(s.equity, t.expectedEquity));
                        }}
                      >
                        {isZh ? '标准 100%' : 'Std 100%'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftSal(round(t.expectedSalary * 1.25));
                          setDraftEq(Math.min(s.equity, stepHalf(t.expectedEquity + 0.5)));
                        }}
                      >
                        {isZh ? '高薪 125%' : 'High 125%'}
                      </button>
                    </div>
                    <label className="offer-slider">
                      <span>{isZh ? '月薪报价' : 'Salary'}: <b>${draftSal}M</b></span>
                      <input
                        type="range"
                        min={0.5}
                        max={Math.max(12, Math.ceil(t.expectedSalary * 2))}
                        step={0.2}
                        value={draftSal}
                        onChange={(e) => setDraftSal(round(Number(e.target.value)))}
                      />
                    </label>
                    <label className="offer-slider">
                      <span>{isZh ? '占股报价' : 'Equity'}: <b>{draftEq}%</b></span>
                      <input
                        type="range"
                        min={0}
                        max={Math.min(15, s.equity)}
                        step={0.5}
                        value={draftEq}
                        onChange={(e) => setDraftEq(stepHalf(Number(e.target.value)))}
                      />
                    </label>
                    <div className="offer-preview-foot">
                      <span>
                        {isZh ? '入职满意' : 'Init Mood'}:{' '}
                        <b className={`tone-${moodTone(previewEv.target)}`}>
                          {previewEv.target}%
                        </b>
                        {(draftSal < round(t.expectedSalary * 0.65) ||
                          previewEv.target < 48) && (
                          <small className="tone-low"> ({isZh ? '会被拒绝' : 'Rejected'})</small>
                        )}
                      </span>
                      <button
                        type="button"
                        className="primary sm-btn"
                        disabled={
                          locked ||
                          !!disabledReason(s, {
                            type: 'hire',
                            talentId: t.id,
                            salary: draftSal,
                            equity: draftEq,
                          })
                        }
                        onClick={() => {
                          act({
                            type: 'hire',
                            talentId: t.id,
                            salary: draftSal,
                            equity: draftEq,
                          });
                          setOpenOfferId(null);
                        }}
                      >
                        {isZh ? `发 Offer ($${fee}M)` : `Send ($${fee}M)`}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* ── SUBTAB 3: RIVAL POACHING RADAR ── */}
      {subTab === 'poach' && (
        <div className="poach-wrap">
          {grassPenalty && (
            <div className="poach-coop-banner">
              ⚖️{' '}
              {isZh
                ? '提示：本公司当前偏向「草根平权」，主动挖角会额外扣除 4 点信任，并使理念向「精英权威 / 有效加速」漂移。'
                : 'Note: Poaching while leaning Grassroots costs -4 trust and shifts ideology toward Elite & e/acc.'}
            </div>
          )}
          <div className="rival-filter-row">
            <button
              type="button"
              className={`rf-chip ${rivalFilter === 'all' ? 'active' : ''}`}
              onClick={() => onRivalFilterChange('all')}
            >
              {isZh ? '全部对手' : 'All Rivals'}
            </button>
            {s.rivals.map((r) => {
              const cnt = s.talents.filter((t) => t.employer === r.id).length;
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`rf-chip ${rivalFilter === r.id ? 'active' : ''}`}
                  style={{ borderLeftColor: r.color }}
                  onClick={() => onRivalFilterChange(r.id)}
                >
                  {rivalDisplayName(r, locale)} ({cnt})
                </button>
              );
            })}
          </div>

          <div className="talent-grid">
            {rivalTargets.map((t) => {
              const trait = TALENT_TRAITS[t.trait];
              const role = TALENT_ROLES[t.role];
              const empRival = s.rivals.find((r) => r.id === t.employer);
              const fee = poachFee(s, t);
              const baseOfferSal = round(Math.max(t.salary, t.expectedSalary) * 1.3);
              const baseOfferEq = Math.min(
                s.equity,
                stepHalf(Math.max(t.equity, t.expectedEquity) + 0.5),
              );
              const editing = openOfferId === t.id;
              const activeSal = editing ? draftSal : baseOfferSal;
              const activeEq = editing ? draftEq : baseOfferEq;
              const chancePct = Math.round(
                poachChance(s, t, 'player', activeSal, activeEq) * 100,
              );
              const leakPct = Math.round(techLeakChance(t) * 100);
              const leakPool = uniqueTechCount(t.employer);
              const reason = disabledReason(s, {
                type: 'poachTalent',
                talentId: t.id,
                salary: activeSal,
                equity: activeEq,
              });
              const shaky = t.satisfaction < 55;

              return (
                <article
                  key={t.id}
                  className={`talent-card poach-card ${shaky ? 'shaky' : ''}`}
                >
                  <div
                    className="poach-employer-bar"
                    style={{ background: empRival?.color ?? '#6d66e8' }}
                  >
                    <span>🏢 {empRival ? rivalDisplayName(empRival, locale) : t.employer}</span>
                    <span>
                      {shaky && (
                        <>
                          <em>
                            <Flame size={11} /> {isZh ? '动摇中' : 'Unsettled'}
                          </em>{' '}
                        </>
                      )}
                      {isZh ? `现满意 ${t.satisfaction}%` : `Mood ${t.satisfaction}%`}
                    </span>
                  </div>
                  <header className="tal-head">
                    <span className="portrait-frame tal-avatar">
                      <TalentPortrait avatar={t.avatar} mood={t.satisfaction} size={48} />
                    </span>
                    <div className="tal-identity">
                      <div className="tal-name-row">
                        <h3>{isZh ? t.name : t.nameEn}</h3>
                        <span className={`tal-lv lv-${t.level}`}>Lv.{t.level}</span>
                      </div>
                      <small>
                        {isZh ? role.name : role.nameEn} · {isZh ? `专长 ${LABELS[t.specialty]}` : t.specialty}
                      </small>
                      <span
                        className="tal-trait-badge"
                        style={{ background: trait.bg, color: trait.color }}
                      >
                        {trait.emoji} {isZh ? trait.name : trait.nameEn}
                      </span>
                    </div>
                    <div className="tal-power-box">
                      <small>{isZh ? '挖角胜率' : 'Odds'}</small>
                      <strong className={`tone-${moodTone(chancePct)}`}>
                        {chancePct}%
                      </strong>
                      <em>{isZh ? `战力 ${t.power}` : `pwr ${t.power}`}</em>
                    </div>
                  </header>

                  {renderIdeals(t)}

                  <div className="tal-comp-row">
                    <span>
                      💵 {isZh ? '现薪' : 'Now'} <b>${t.salary}M</b> · {t.equity}%
                    </span>
                    <span className="leak-hint">
                      <Sparkles size={11} />{' '}
                      {leakPool > 0
                        ? isZh
                          ? `带走科技 ${leakPct}%（可偷 ${leakPool} 项）`
                          : `Tech leak ${leakPct}% (${leakPool} new)`
                        : isZh
                          ? '对方暂无我方未解科技'
                          : 'No new rival tech'}
                    </span>
                  </div>

                  <div className="tal-actions two-col">
                    <button
                      type="button"
                      className="primary tal-btn-main poach-go"
                      disabled={locked || !!reason}
                      title={reason ? tr(reason) : undefined}
                      onClick={() => {
                        act({
                          type: 'poachTalent',
                          talentId: t.id,
                          salary: activeSal,
                          equity: activeEq,
                        });
                        setOpenOfferId(null);
                      }}
                    >
                      <Crosshair size={13} />
                      <span>
                        {isZh
                          ? `挖角 (${chancePct}%) · 费 $${fee}M`
                          : `Poach (${chancePct}%) · $${fee}M`}
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`tal-btn comp ${editing ? 'open' : ''}`}
                      disabled={locked}
                      onClick={() => openEditor(t, 'poach')}
                    >
                      <Coins size={13} />
                      <span>{isZh ? '加码' : 'Bid'}</span>
                    </button>
                  </div>

                  {editing && (
                    <div className="tal-offer-drawer">
                      <div className="offer-presets">
                        <button
                          type="button"
                          onClick={() => {
                            setDraftSal(round(Math.max(t.salary, t.expectedSalary) * 1.15));
                            setDraftEq(Math.min(s.equity, t.expectedEquity));
                          }}
                        >
                          {isZh ? '试探 1.15×' : '1.15×'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDraftSal(round(Math.max(t.salary, t.expectedSalary) * 1.35));
                            setDraftEq(Math.min(s.equity, stepHalf(t.expectedEquity + 0.5)));
                          }}
                        >
                          {isZh ? '高薪 1.35×' : '1.35×'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDraftSal(round(Math.max(t.salary, t.expectedSalary) * 1.65));
                            setDraftEq(Math.min(s.equity, stepHalf(t.expectedEquity + 1.5)));
                          }}
                        >
                          {isZh ? '天价豪赌' : 'All-Out'}
                        </button>
                      </div>
                      <label className="offer-slider">
                        <span>{isZh ? '开出薪资' : 'Offer Pay'}: <b>${draftSal}M</b></span>
                        <input
                          type="range"
                          min={0.5}
                          max={Math.max(18, Math.ceil(Math.max(t.salary, t.expectedSalary) * 2.4))}
                          step={0.3}
                          value={draftSal}
                          onChange={(e) => setDraftSal(round(Number(e.target.value)))}
                        />
                      </label>
                      <label className="offer-slider">
                        <span>{isZh ? '开出占股' : 'Offer Eq'}: <b>{draftEq}%</b></span>
                        <input
                          type="range"
                          min={0}
                          max={Math.min(15, s.equity)}
                          step={0.5}
                          value={draftEq}
                          onChange={(e) => setDraftEq(stepHalf(Number(e.target.value)))}
                        />
                      </label>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
