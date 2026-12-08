import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Compass,
  FlaskConical,
  Lock,
  Skull,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useI18n } from '../i18n/react';
import {
  AGI_TECH_IDS,
  PUBLIC_TECHS,
  SECURITY_TECH_IDS,
  SYNTHETIC_MIND_ID,
  TECH_TAGS,
  TECHS,
  countAgiTechs,
  countSecurityTechs,
  hackFailureChance,
  isSyntheticMindVisible,
  synthRevealCountdown,
  tagMetaById,
  techById,
  type Tech,
  type TechTagId,
} from '../game/content/techs';
import {
  agiClaimChance,
  baseTechCeiling,
  syntheticMindEndingProbs,
  techCost,
} from '../game/systems/research';
import { teamTraitBonuses } from '../game/systems/talents';
import { disabledReason } from '../game/engine';
import { PACES, type Action, type GameState } from '../game/state';

const LANE_LABEL_W = 86;
const PAD_LEFT = LANE_LABEL_W + 18;
const PAD_RIGHT = 28;
const PAD_TOP = 38;
const PAD_BOTTOM = 20;
const NODE_W = 186;
const NODE_H = 74;
const COL_GAP = 54;
const ROW_GAP = 14;
const LANE_GAP = 18;
const COL_STEP = NODE_W + COL_GAP;
const ROW_STEP = NODE_H + ROW_GAP;

const TOTAL_ROWS = 10;

function laneOffsetY(row: number): number {
  if (row < 3) return 0;
  if (row < 6) return LANE_GAP;
  if (row < 8) return LANE_GAP * 2;
  return LANE_GAP * 3;
}

function rowToY(row: number): number {
  return PAD_TOP + row * ROW_STEP + laneOffsetY(Math.floor(row));
}

function nodePos(t: Tech) {
  if (t.secret) {
    // Vertically centered right beside the 4 converging ★AGI nodes
    const midY = (rowToY(1) + rowToY(8)) / 2;
    return {
      x: PAD_LEFT + t.col * COL_STEP + 16,
      y: midY,
    };
  }
  return {
    x: PAD_LEFT + t.col * COL_STEP,
    y: rowToY(t.row),
  };
}

const BOARD_H =
  PAD_TOP + TOTAL_ROWS * ROW_STEP - ROW_GAP + LANE_GAP * 3 + PAD_BOTTOM;

function ancestorsOf(id: string): Set<string> {
  const seen = new Set<string>();
  const walk = (cur: string) => {
    const t = techById(cur);
    if (!t) return;
    for (const req of t.requires) {
      if (!seen.has(req)) {
        seen.add(req);
        walk(req);
      }
    }
  };
  walk(id);
  return seen;
}

export function TechTree({
  game: s,
  act,
  locked = false,
  onOpenStart,
  onOpenAgi,
}: {
  game: GameState;
  act: (action: Action) => unknown;
  locked?: boolean;
  onOpenStart?: () => void;
  onOpenAgi?: () => void;
}) {
  const { locale, tr } = useI18n();
  const isZh = locale === 'zh';
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  }>({
    active: false,
    moved: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  const synthVisible = isSyntheticMindVisible(s);
  const revealLeft = synthRevealCountdown(s);
  const visibleTechs = useMemo(
    () => (synthVisible ? TECHS : PUBLIC_TECHS),
    [synthVisible],
  );
  const colCount = synthVisible ? 7 : 6;
  const boardW =
    PAD_LEFT +
    colCount * NODE_W +
    (colCount - 1) * COL_GAP +
    (synthVisible ? 20 : 0) +
    PAD_RIGHT;

  const [isDragging, setIsDragging] = useState(false);
  const [zoom, setZoom] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth <= 760 ? 0.68 : 0.84,
  );
  const [activeTag, setActiveTag] = useState<TechTagId | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(() => {
    const firstReady = PUBLIC_TECHS.find(
      (t) =>
        !s.technologies.includes(t.id) &&
        t.requires.every((r) => s.technologies.includes(r)),
    );
    return firstReady?.id ?? PUBLIC_TECHS[0].id;
  });

  const ownedSet = useMemo(() => new Set(s.technologies), [s.technologies]);
  const selected =
    visibleTechs.find((t) => t.id === selectedId) ?? visibleTechs[0];
  const selectedAncestors = useMemo(
    () => ancestorsOf(selected.id),
    [selected.id],
  );
  const selectedChildren = useMemo(
    () => visibleTechs.filter((t) => t.requires.includes(selected.id)),
    [visibleTechs, selected.id],
  );
  const selectedChildIds = useMemo(
    () => new Set(selectedChildren.map((c) => c.id)),
    [selectedChildren],
  );

  const paperDiscountPct = Math.round(
    (1 - teamTraitBonuses(s).techDiscountMult) * 100,
  );
  const ceiling = baseTechCeiling(s);
  const agiCount = countAgiTechs(s);
  const secCount = countSecurityTechs(s.technologies);
  const secFailPct = Math.round(hackFailureChance(s.technologies) * 100);
  const publicOwnedCount = useMemo(
    () => PUBLIC_TECHS.filter((t) => ownedSet.has(t.id)).length,
    [ownedSet],
  );
  const claimOdds = agiClaimChance(s);
  const synthProbs = syntheticMindEndingProbs(s);
  const readyCount = useMemo(
    () =>
      visibleTechs.filter(
        (t) => !ownedSet.has(t.id) && t.requires.every((r) => ownedSet.has(r)),
      ).length,
    [visibleTechs, ownedSet],
  );

  const edges = useMemo(() => {
    const list: {
      from: Tech;
      to: Tech;
      key: string;
      path: string;
      crossTag: boolean;
      danger: boolean;
    }[] = [];
    for (const to of visibleTechs) {
      const pTo = nodePos(to);
      for (const reqId of to.requires) {
        const from = techById(reqId);
        if (!from) continue;
        const pFrom = nodePos(from);
        const x1 = pFrom.x + NODE_W;
        const y1 = pFrom.y + NODE_H / 2;
        const x2 = pTo.x;
        const y2 = pTo.y + NODE_H / 2;
        const dx = Math.max(26, (x2 - x1) * 0.48);
        list.push({
          from,
          to,
          key: `${from.id}->${to.id}`,
          path: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`,
          crossTag: !to.secret && from.tag !== to.tag,
          danger: !!to.danger,
        });
      }
    }
    return list;
  }, [visibleTechs]);

  const focusNode = (tech: Tech) => {
    setSelectedId(tech.id);
    const vp = viewportRef.current;
    if (!vp) return;
    const pos = nodePos(tech);
    vp.scrollTo({
      left: Math.max(0, (pos.x + NODE_W / 2) * zoom - vp.clientWidth / 2),
      top: Math.max(0, (pos.y + NODE_H / 2) * zoom - vp.clientHeight / 2),
      behavior: 'smooth',
    });
  };

  const scrollToTag = (tagId: TechTagId) => {
    setActiveTag((cur) => (cur === tagId ? 'all' : tagId));
    const meta = tagMetaById(tagId);
    const vp = viewportRef.current;
    if (!vp) return;
    const y = rowToY(meta.rowStart);
    vp.scrollTo({
      top: Math.max(0, y * zoom - 24),
      behavior: 'smooth',
    });
  };

  const scrollToAgiCol = () => {
    setActiveTag('all');
    const vp = viewportRef.current;
    if (!vp) return;
    const x = PAD_LEFT + 5 * COL_STEP;
    vp.scrollTo({ left: Math.max(0, x * zoom - 40), behavior: 'smooth' });
  };

  const jumpToNextReady = () => {
    const pool =
      activeTag === 'all'
        ? visibleTechs
        : visibleTechs.filter((t) => t.tag === activeTag || t.secret);
    const next =
      pool.find(
        (t) =>
          !ownedSet.has(t.id) &&
          t.requires.every((r) => ownedSet.has(r)) &&
          s.resources.cash >= techCost(s, t.id),
      ) ??
      pool.find(
        (t) => !ownedSet.has(t.id) && t.requires.every((r) => ownedSet.has(r)),
      ) ??
      visibleTechs.find(
        (t) => !ownedSet.has(t.id) && t.requires.every((r) => ownedSet.has(r)),
      );
    if (next) focusNode(next);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const vp = viewportRef.current;
    if (!vp) return;
    dragRef.current = {
      active: true,
      moved: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: vp.scrollLeft,
      scrollTop: vp.scrollTop,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) > 6) {
      d.moved = true;
      setIsDragging(true);
    }
    if (d.moved && viewportRef.current) {
      viewportRef.current.scrollLeft = d.scrollLeft - dx;
      viewportRef.current.scrollTop = d.scrollTop - dy;
    }
  };

  const finishDrag = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    setTimeout(() => {
      dragRef.current.moved = false;
    }, 0);
  };

  useEffect(() => {
    const onUp = () => finishDrag();
    window.addEventListener('pointerup', onUp);
    return () => window.removeEventListener('pointerup', onUp);
  }, []);

  const selOwned = ownedSet.has(selected.id);
  const selReqMet = selected.requires.every((r) => ownedSet.has(r));
  const selCost = techCost(s, selected.id);
  const selReason = disabledReason(s, { type: 'tech', id: selected.id });
  const selTag = tagMetaById(selected.tag);
  const unitZh = PACES[s.pace].unitZh;
  const synthNode = techById(SYNTHETIC_MIND_ID);

  return (
    <section
      className="tech-tree-section"
      aria-label={isZh ? 'AI 科技树' : 'AI Tech Tree'}
    >
      <div className="section-intro tech-tree-intro">
        <div>
          <h2>
            {isZh
              ? '科技依赖树 · 4 大领域（无位阶限制）'
              : 'Technology Tree · 4 Domains (Tier-Free)'}
          </h2>
          <p>
            {isZh
              ? `数据 / 算法 / 算力 / 能源 · ${PUBLIC_TECHS.length} 项真实推演科技（含每类 1 项安全防黑客科技，各 +20% 拦截率），满足前置即可点亮（1 AP/项）。`
              : `Data / Algorithm / Compute / Energy · ${PUBLIC_TECHS.length} DAG technologies (incl. 1 security tech per domain, +20% anti-hack each; 1 AP each).`}
          </p>
        </div>
        <div className="tech-tree-kpis">
          <span>
            {isZh ? '已掌握' : 'Owned'}{' '}
            <b>
              {publicOwnedCount}/{PUBLIC_TECHS.length}
            </b>
          </span>
          <span>
            {isZh ? '能力上限' : 'Cap'} <b>{ceiling}/99</b>
          </span>
          <span className={secCount > 0 ? 'kpi-sec' : ''}>
            🛡️ {isZh ? '防黑客' : 'Sec'}{' '}
            <b>
              {secCount}/{SECURITY_TECH_IDS.length}
            </b>
            <small> ({secFailPct}%)</small>
          </span>
          <span className={agiCount >= 1 ? 'kpi-ok' : ''}>
            ★AGI <b>{agiCount}/4</b>
            {agiCount >= 1 && (
              <small> ({Math.round(claimOdds.total * 100)}%)</small>
            )}
          </span>
          {paperDiscountPct > 0 && (
            <span className="kpi-bonus">
              📄 {isZh ? `论文 -${paperDiscountPct}%` : `Paper -${paperDiscountPct}%`}
            </span>
          )}
          {agiCount >= 1 && onOpenAgi && !locked && (
            <button
              type="button"
              className="primary sm-btn"
              onClick={onOpenAgi}
            >
              <Sparkles size={13} />
              {isZh ? '宣称 AGI' : 'Claim AGI'}
            </button>
          )}
          {!s.project && onOpenStart && (
            <button
              type="button"
              className="secondary sm-btn"
              onClick={onOpenStart}
            >
              + {tr('立项模型')}
            </button>
          )}
        </div>
      </div>

      {/* Teaser banner once all 4 ★AGI techs are unlocked! */}
      {agiCount === AGI_TECH_IDS.length &&
        s.synthDecision === 'pending' &&
        revealLeft !== null && (
          <div className="synth-teaser-banner">
            <AlertTriangle size={15} />
            <span>
              {revealLeft > 0
                ? isZh
                  ? `⚡ 四大 ★AGI 集群正在产生未知共振…… 若暂不宣称 AGI，预计 ${revealLeft} 个${unitZh}后（满半年）将触发绝密剧情提案。`
                  : `⚡ Unexplained resonance across all 4 ★AGI clusters… Wait ${revealLeft} more turn(s) (6 months total) without claiming AGI.`
                : isZh
                  ? '⚡ 绝密剧情事件已抵达总裁办公室！请先裁决是否批准提案。'
                  : '⚡ Secret proposal event arrived at your CEO desk! Open it to decide.'}
            </span>
          </div>
        )}
      {s.synthDecision === 'rejected' && (
        <div className="synth-sealed-banner">
          🛡️{' '}
          {isZh
            ? '已拒绝并永久封存「人工意识」提案——本局该危险科技不会出现。'
            : 'Artificial Consciousness proposal permanently sealed—it will not appear this run.'}
        </div>
      )}
      {synthVisible && synthNode && !ownedSet.has(SYNTHETIC_MIND_ID) && (
        <button
          type="button"
          className="synth-alert-banner"
          onClick={() => focusNode(synthNode)}
        >
          <Skull size={16} />
          <span>
            {isZh
              ? '☣️ 危险终极科技【人工意识 (Artificial Consciousness)】已浮现！点击定位查看 3 种彩蛋结局概率与 20% 灭绝风险 →'
              : '☣️ DANGER: Secret tech [Artificial Consciousness] has emerged! Tap to inspect ideology odds & 20% extinction risk →'}
          </span>
        </button>
      )}

      {/* Controls Toolbar: 4 Tag Swimlane filters/jumps + ★AGI jump + Ready + Zoom */}
      <div className="tech-tree-toolbar">
        <div className="tech-tier-jumps">
          <button
            type="button"
            className={`tier-jump-btn ${activeTag === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTag('all')}
          >
            <b>{isZh ? '全部' : 'All'}</b>
            <small>
              {publicOwnedCount}/{PUBLIC_TECHS.length}
            </small>
          </button>
          {TECH_TAGS.map((tag) => {
            const total = PUBLIC_TECHS.filter((t) => t.tag === tag.id).length;
            const owned = PUBLIC_TECHS.filter(
              (t) => t.tag === tag.id && ownedSet.has(t.id),
            ).length;
            return (
              <button
                key={tag.id}
                type="button"
                className={`tier-jump-btn ${activeTag === tag.id ? 'active' : ''}`}
                style={{ borderLeftColor: tag.color, borderLeftWidth: 4 }}
                onClick={() => scrollToTag(tag.id)}
              >
                <b>
                  {tag.icon} {isZh ? tag.name : tag.nameEn}
                </b>
                <small>
                  {owned}/{total}
                </small>
              </button>
            );
          })}
          <button
            type="button"
            className="tier-jump-btn agi-jump-btn"
            onClick={scrollToAgiCol}
          >
            <b>★AGI</b>
            <small>{agiCount}/4</small>
          </button>
          {synthVisible && synthNode && (
            <button
              type="button"
              className="tier-jump-btn synth-jump-btn"
              onClick={() => focusNode(synthNode)}
            >
              <b>☣️ {isZh ? '人工意识' : 'Conscious'}</b>
            </button>
          )}
        </div>

        <div className="tech-zoom-controls">
          <button
            type="button"
            className="tier-jump-btn locate-btn"
            onClick={jumpToNextReady}
            disabled={readyCount === 0}
          >
            <Compass size={13} />
            <span>
              {isZh ? `可研发 (${readyCount})` : `Ready (${readyCount})`}
            </span>
          </button>
          <button
            type="button"
            className="tier-jump-btn icon-only"
            aria-label={isZh ? '缩小' : 'Zoom out'}
            onClick={() =>
              setZoom((z) => Math.max(0.48, Math.round((z - 0.1) * 100) / 100))
            }
          >
            <ZoomOut size={14} />
          </button>
          <span className="zoom-label">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="tier-jump-btn icon-only"
            aria-label={isZh ? '放大' : 'Zoom in'}
            onClick={() =>
              setZoom((z) => Math.min(1.15, Math.round((z + 0.1) * 100) / 100))
            }
          >
            <ZoomIn size={14} />
          </button>
        </div>
      </div>

      {/* Horizontal / Vertical Draggable & Swipeable Viewport */}
      <div
        ref={viewportRef}
        className={`tech-tree-viewport ${isDragging ? 'dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerCancel={finishDrag}
      >
        <div
          className="tech-tree-sizer"
          style={{
            width: Math.ceil(boardW * zoom),
            height: Math.ceil(BOARD_H * zoom),
          }}
        >
          <div
            className="tech-tree-board"
            style={{
              width: boardW,
              height: BOARD_H,
              transform: `scale(${zoom})`,
            }}
          >
            {/* 4 Horizontal Tag Swimlanes (NO Tiers!) */}
            {TECH_TAGS.map((tag) => {
              const top = rowToY(tag.rowStart) - 8;
              const height =
                tag.rowCount * ROW_STEP - ROW_GAP + 16;
              const laneOwned = PUBLIC_TECHS.filter(
                (t) => t.tag === tag.id && ownedSet.has(t.id),
              ).length;
              const laneTotal = PUBLIC_TECHS.filter(
                (t) => t.tag === tag.id,
              ).length;
              const laneMuted = activeTag !== 'all' && activeTag !== tag.id;
              return (
                <div
                  key={tag.id}
                  className={`tech-lane-band ${laneMuted ? 'muted' : ''}`}
                  style={{
                    left: 8,
                    top,
                    width: boardW - 18,
                    height,
                    background: tag.bg,
                    borderColor: tag.color,
                  }}
                >
                  <div
                    className="tech-lane-tag"
                    style={{ background: tag.color }}
                  >
                    <span className="tl-ico">{tag.icon}</span>
                    <strong>{isZh ? tag.name : tag.nameEn}</strong>
                    <small>
                      {laneOwned}/{laneTotal}
                    </small>
                  </div>
                </div>
              );
            })}

            {/* Subtle vertical landmark banner ONLY for ★AGI column (and emerging secret node) */}
            <div
              className="tech-agi-zone"
              style={{
                left: PAD_LEFT + 5 * COL_STEP - 10,
                top: 6,
                width: NODE_W + 20,
                height: BOARD_H - 12,
              }}
            >
              <header className="tech-zone-hdr gold">
                ★ {isZh ? 'AGI 末期科技 (5% 灭绝风险)' : '★AGI MILESTONES (5% DOOM)'}
              </header>
            </div>

            {synthVisible && (
              <div
                className="tech-synth-zone"
                style={{
                  left: PAD_LEFT + 6 * COL_STEP + 6,
                  top: 6,
                  width: NODE_W + 20,
                  height: BOARD_H - 12,
                }}
              >
                <header className="tech-zone-hdr danger">
                  ☣️ {isZh ? '危险终极科技' : 'DANGER · SECRET'}
                </header>
              </div>
            )}

            {/* Top subtle flow label */}
            <div className="tech-flow-caption" style={{ left: PAD_LEFT, top: 10 }}>
              {isZh
                ? '基础起点  ───────▶  前置依序演化（虚线 = 跨领域联动）  ───────▶'
                : 'ROOTS  ───────▶  PREREQUISITE EVOLUTION (dashed = cross-domain)  ───────▶'}
            </div>

            {/* SVG Bézier prerequisite dependency graph */}
            <svg
              className="tech-tree-svg"
              width={boardW}
              height={BOARD_H}
              viewBox={`0 0 ${boardW} ${BOARD_H}`}
              aria-hidden="true"
            >
              <defs>
                <marker id="arr-done" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 7 4 L 0 7 z" fill="#16a34a" />
                </marker>
                <marker id="arr-ready" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 7 4 L 0 7 z" fill="#d97706" />
                </marker>
                <marker id="arr-hi" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 7 4 L 0 7 z" fill="#7c3aed" />
                </marker>
                <marker id="arr-danger" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 7 4 L 0 7 z" fill="#dc2626" />
                </marker>
                <marker id="arr-lock" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M 0 1 L 7 4 L 0 7 z" fill="#9c89b8" />
                </marker>
              </defs>
              {edges.map(({ from, to, key, path, crossTag, danger }) => {
                const bothOwned = ownedSet.has(from.id) && ownedSet.has(to.id);
                const toReady =
                  !ownedSet.has(to.id) &&
                  to.requires.every((r) => ownedSet.has(r));
                const isDirectUp =
                  to.id === selected.id && selected.requires.includes(from.id);
                const isDirectDown = from.id === selected.id;
                const isAncestorEdge =
                  selectedAncestors.has(to.id) && selectedAncestors.has(from.id);
                const highlighted = isDirectUp || isDirectDown || isAncestorEdge;

                let stroke = crossTag ? '#a78bfa' : '#8b7ba8';
                let width = crossTag ? 1.6 : 2;
                let dash: string | undefined = crossTag ? '6 4' : '4 3';
                let marker = 'url(#arr-lock)';
                let opacity = highlighted ? 1 : crossTag ? 0.34 : 0.48;

                if (danger) {
                  stroke = '#dc2626';
                  width = highlighted ? 3.8 : 2.8;
                  dash = bothOwned ? undefined : '7 4';
                  marker = 'url(#arr-danger)';
                  opacity = 0.92;
                } else if (bothOwned) {
                  stroke = '#16a34a';
                  width = highlighted ? 3.5 : 2.4;
                  dash = undefined;
                  marker = 'url(#arr-done)';
                  opacity = highlighted ? 1 : crossTag ? 0.55 : 0.78;
                } else if (highlighted) {
                  stroke = isDirectDown ? '#c026d3' : '#7c3aed';
                  width = 3.2;
                  dash = ownedSet.has(from.id) ? undefined : '6 3';
                  marker = 'url(#arr-hi)';
                  opacity = 1;
                } else if (toReady) {
                  stroke = '#d97706';
                  width = 2.5;
                  dash = crossTag ? '5 3' : undefined;
                  marker = 'url(#arr-ready)';
                  opacity = crossTag ? 0.65 : 0.85;
                }

                return (
                  <path
                    key={key}
                    d={path}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={width}
                    strokeDasharray={dash}
                    strokeOpacity={opacity}
                    markerEnd={marker}
                  />
                );
              })}
            </svg>

            {/* Interactive Pixel Node Cards */}
            {visibleTechs.map((t) => {
              const pos = nodePos(t);
              const owned = ownedSet.has(t.id);
              const ready =
                !owned && t.requires.every((r) => ownedSet.has(r));
              const cost = techCost(s, t.id);
              const affordable = ready && s.resources.cash >= cost && s.ap > 0;
              const isSelected = t.id === selected.id;
              const isRelated =
                isSelected ||
                selected.requires.includes(t.id) ||
                selectedChildIds.has(t.id) ||
                selectedAncestors.has(t.id);
              const tagMuted =
                activeTag !== 'all' &&
                t.tag !== activeTag &&
                !t.secret &&
                !isRelated;
              const tMeta = tagMetaById(t.tag);
              const crossReqs = t.secret
                ? []
                : t.requires
                    .map((id) => techById(id))
                    .filter((r): r is Tech => !!r && r.tag !== t.tag);

              return (
                <button
                  key={t.id}
                  type="button"
                  className={[
                    'tech-node',
                    owned ? 'owned' : ready ? 'ready' : 'locked',
                    affordable ? 'affordable' : '',
                    isSelected ? 'selected' : '',
                    !isRelated || tagMuted ? 'dimmed' : '',
                    t.agiMilestone ? 'agi-key' : '',
                    t.antiHackBonus ? 'security-node' : '',
                    t.danger ? 'danger-node' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    left: pos.x,
                    top: pos.y,
                    width: NODE_W,
                    height: NODE_H,
                    borderLeftColor: t.danger ? '#dc2626' : tMeta.color,
                  }}
                  onClick={() => {
                    if (dragRef.current.moved) return;
                    setSelectedId(t.id);
                  }}
                >
                  <span className="tn-top">
                    <span
                      className="tn-track-dot"
                      style={{
                        background: t.danger ? '#dc2626' : tMeta.color,
                      }}
                    />
                    <span className="tn-tier-code">
                      {t.danger
                        ? '☣️ DANGER'
                        : t.agiMilestone
                          ? `★ AGI · ${t.code}`
                          : `${t.code} · ${isZh ? tMeta.name : tMeta.nameEn}`}
                    </span>
                    <span className="tn-status-ico">
                      {owned ? (
                        <Check size={13} />
                      ) : t.danger ? (
                        <Skull size={12} />
                      ) : ready ? (
                        <FlaskConical size={12} />
                      ) : (
                        <Lock size={11} />
                      )}
                    </span>
                  </span>
                  <strong className="tn-name">
                    {isZh ? t.name : t.nameEn}
                  </strong>
                  <span className="tn-foot">
                    {owned ? (
                      <em className="tn-done-tag">
                        {isZh ? '已掌握' : 'Owned'}
                      </em>
                    ) : (
                      <em className="tn-cost">
                        ${cost}M
                        {cost !== t.cost && <del>${t.cost}M</del>}
                      </em>
                    )}
                    <span className="tn-cross-pills">
                      {crossReqs.slice(0, 2).map((cr) => (
                        <i
                          key={cr.id}
                          className={`tn-xpill ${ownedSet.has(cr.id) ? 'ok' : ''}`}
                          title={`${isZh ? '跨线前置：' : 'Cross-tag: '}${isZh ? cr.name : cr.nameEn}`}
                        >
                          ←{tagMetaById(cr.tag).icon}
                        </i>
                      ))}
                      {t.antiHackBonus && (
                        <span className="tn-sec-pill">
                          🛡️+{Math.round(t.antiHackBonus * 100)}%
                        </span>
                      )}
                      {t.agiMilestone && (
                        <span className="tn-risk-pill">5%☢</span>
                      )}
                      {t.danger && (
                        <span className="tn-risk-pill extreme">20%☢</span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Node Detail & Action Drawer */}
      <article
        className={`tech-inspector ${selected.danger ? 'danger-insp' : selOwned ? 'owned' : selReqMet ? 'ready' : 'locked'}`}
      >
        <div className="tech-insp-head">
          <div className="tech-insp-title-wrap">
            <div className="tech-insp-badges">
              <span
                className="ti-pill track"
                style={{
                  background: selected.danger ? '#dc2626' : selTag.color,
                  color: '#fff',
                }}
              >
                {selected.danger
                  ? `☣️ ${isZh ? '终极危险科技' : 'DANGER · SECRET'}`
                  : `${selTag.icon} ${isZh ? selTag.name : selTag.nameEn} · ${selected.code}`}
              </span>
              {selected.requires.length === 0 && (
                <span className="ti-pill tier">
                  {isZh ? '起点科技' : 'Root Node'}
                </span>
              )}
              {selected.antiHackBonus && (
                <span className="ti-pill sec">
                  🛡️{' '}
                  {isZh
                    ? `安全防御 · 黑客失败率 +${Math.round(selected.antiHackBonus * 100)}%`
                    : `Security · +${Math.round(selected.antiHackBonus * 100)}% Anti-Hack`}
                </span>
              )}
              {selected.agiMilestone && (
                <>
                  <span className="ti-pill agi">
                    <Sparkles size={11} />{' '}
                    {isZh ? '★AGI 里程碑' : '★AGI Milestone'}
                  </span>
                  <span className="ti-pill risk">
                    ☢️ {isZh ? '解锁含 5% 灭绝风险' : '5% Extinction Risk'}
                  </span>
                </>
              )}
              {selected.danger && (
                <span className="ti-pill risk extreme">
                  💀 {isZh ? '解锁含 20% 灭绝风险' : '20% Extinction Risk'}
                </span>
              )}
            </div>
            <h3>{isZh ? selected.name : selected.nameEn}</h3>
          </div>
          <div className="tech-insp-cta">
            {selOwned ? (
              <span className="ti-owned-badge">
                <Check size={14} /> {isZh ? '已解锁掌握' : 'Unlocked'}
              </span>
            ) : (
              <button
                type="button"
                className={`primary ti-buy-btn ${selected.danger ? 'danger-buy-btn' : ''}`}
                disabled={locked || !!selReason}
                onClick={() => act({ type: 'tech', id: selected.id })}
              >
                {selected.danger
                  ? isZh
                    ? `☣️ 唤醒 $${selCost}M`
                    : `☣️ Awaken $${selCost}M`
                  : isZh
                    ? `研发 $${selCost}M`
                    : `Research $${selCost}M`}
                {selCost !== selected.cost && (
                  <del className="tech-orig-cost">${selected.cost}M</del>
                )}
                <small>· 1 AP</small>
              </button>
            )}
          </div>
        </div>

        <p className="tech-insp-desc">
          {isZh ? selected.description : selected.descriptionEn}
        </p>

        {/* Live Artificial Consciousness Ideology Odds Preview! */}
        {selected.danger && (
          <div className="synth-odds-box">
            <strong>
              {isZh
                ? '🌌 若通过 20% 灭绝判定，按当前公司理念将触发：'
                : '🌌 If humanity survives the 20% extinction roll, your ideology yields:'}
            </strong>
            <div className="synth-odds-bar">
              <span
                className="so-utopia"
                style={{ width: `${Math.round(synthProbs.utopia * 100)}%` }}
              />
              <span
                className="so-mixed"
                style={{ width: `${Math.round(synthProbs.mixed * 100)}%` }}
              />
              <span
                className="so-dystopia"
                style={{ width: `${Math.round(synthProbs.dystopia * 100)}%` }}
              />
            </div>
            <div className="synth-odds-labels">
              <span>
                🌱 {isZh ? '太阳朋克好结局' : 'Solarpunk'}{' '}
                <b>{Math.round(synthProbs.utopia * 100)}%</b>
                <small>{isZh ? ' (上限50%)' : ' (max 50%)'}</small>
              </span>
              <span>
                ⚖️ {isZh ? '繁荣与危机并存' : 'Mixed Future'}{' '}
                <b>{Math.round(synthProbs.mixed * 100)}%</b>
              </span>
              <span>
                👑 {isZh ? '技术封建坏结局' : 'Techno-Feudal'}{' '}
                <b>{Math.round(synthProbs.dystopia * 100)}%</b>
              </span>
            </div>
          </div>
        )}

        {!selOwned && selReason && (
          <p className="tech-insp-reason">⚠ {tr(selReason)}</p>
        )}

        <div className="tech-insp-links">
          <div>
            <span>{isZh ? '前置依赖：' : 'Requires:'}</span>
            {selected.requires.length === 0 ? (
              <small>
                {isZh ? '无（可直接研发）' : 'None (root node)'}
              </small>
            ) : (
              selected.requires.map((reqId) => {
                const req = techById(reqId)!;
                const done = ownedSet.has(reqId);
                const isCross = !selected.secret && req.tag !== selected.tag;
                return (
                  <button
                    key={reqId}
                    type="button"
                    className={`ti-link-chip ${done ? 'done' : 'miss'} ${isCross ? 'cross' : ''}`}
                    onClick={() => focusNode(req)}
                  >
                    {done ? '✓' : '○'} {tagMetaById(req.tag).icon}{' '}
                    {isZh ? req.name : req.nameEn}
                    {isCross && (
                      <em>{isZh ? ' 跨线' : ' x-tag'}</em>
                    )}
                  </button>
                );
              })
            )}
          </div>
          {selectedChildren.length > 0 && (
            <div>
              <span>{isZh ? '解锁后续：' : 'Leads to:'}</span>
              {selectedChildren.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`ti-link-chip next ${ownedSet.has(ch.id) ? 'done' : ''} ${ch.danger ? 'danger-chip' : ''}`}
                  onClick={() => focusNode(ch)}
                >
                  → {ch.danger ? '☣️' : tagMetaById(ch.tag).icon}{' '}
                  {isZh ? ch.name : ch.nameEn}
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="tech-tree-legend">
          <span>
            <i className="leg-dot owned" /> {isZh ? '已掌握' : 'Owned'}
          </span>
          <span>
            <i className="leg-dot ready" /> {isZh ? '可研发' : 'Available'}
          </span>
          <span>
            <i className="leg-dot locked" /> {isZh ? '前置未满' : 'Locked'}
          </span>
          <span>
            <i className="leg-dot sec" /> 🛡️ {isZh ? '安全 (+20%防黑)' : 'Sec (+20%)'}
          </span>
          <span>
            <i className="leg-dot agi" /> ★AGI (5%☢)
          </span>
          <small className="leg-hint">
            {isZh
              ? '← 拖动 / 滑动浏览 4 大领域；←图标表示跨领域前置 →'
              : '← Drag / swipe all 4 domains; ←icon marks cross-tag prereqs →'}
          </small>
        </p>
      </article>
    </section>
  );
}
