'use client';
import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Armchair,
  ArrowRight,
  ArrowUpRight,
  Atom,
  Banknote,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Code,
  Cpu,
  Download,
  FlaskConical,
  Flame,
  Globe,
  Layers,
  Megaphone,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Trophy,
  Upload,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import {
  ACTIONS,
  actionCost,
  createGame,
  disabledReason,
  step,
} from '../game/engine';
import {
  DIMS,
  LABELS,
  SEGMENTS,
  share,
  type Action,
  type Dimension,
  type GameState,
  type Policy,
  type Price,
  type Report,
  type Scale,
  type SimpleAction,
} from '../game/state';
import { dailySeed } from '../game/rng';
import { EVENTS } from '../game/content/events';
import { TECHS } from '../game/content/techs';
import { ENDINGS } from '../game/content/endings';
import { RIVALS } from '../game/content/rivals';
import {
  agiReadiness,
  projectedScores,
  researchCost,
  researchSpeed,
  SCALES,
} from '../game/systems/research';
import { finances } from '../game/systems/market';
import {
  loadGame,
  loadScores,
  loadUnlocks,
  recordScore,
  recording,
  restore,
  saveGame,
  type ScoreEntry,
} from '../services/save';
import {
  copyText,
  decodeRecord,
  downloadBlob,
  reportPNG,
  reportText,
  shareReport,
  shareURL,
} from '../services/share';
import { sceneSvg } from './NuclearChair/scene';
import { registerGameTools } from '../services/webmcp';

type Modal = 'research' | 'release' | 'help' | 'menu' | 'agi' | 'ending' | null;
const money = (n: number) => `$${n.toFixed(1)}M`;
const signed = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}`;
const icons: Record<SimpleAction, typeof Cpu> = {
  boost: Zap,
  eval: FlaskConical,
  compute: Cpu,
  optimize: Layers,
  recruit: Users,
  finance: Banknote,
  marketing: Megaphone,
  product: Code,
  safety: ShieldCheck,
};
function Scene({
  intensity = 0,
  variant = 0,
  className = '',
}: {
  intensity?: number;
  variant?: number;
  className?: string;
}) {
  return (
    <div className={`office-scene ${className}`}>
      <Image
        unoptimized
        src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sceneSvg(intensity, variant))}`}
        width={600}
        height={420}
        alt={
          intensity > 0
            ? '原创 CEO 瘫坐在办公椅上，窗外升起夸张蘑菇云'
            : 'CEO 坐在办公室内，模型正在训练'
        }
      />
    </div>
  );
}
function ModalBox({
  open,
  onClose,
  title,
  description,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent
        className={`game-modal ${wide ? 'wide' : ''}`}
        showCloseButton={false}
      >
        <button
          className="icon-button modal-close"
          aria-label="关闭弹窗"
          onClick={onClose}
        >
          <X size={20} />
        </button>
        <DialogTitle className="modal-title">{title}</DialogTitle>
        <DialogDescription className="modal-description">
          {description}
        </DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
function Meter({ value, label }: { value: number; label: string }) {
  return (
    <Progress
      className="meter"
      value={Math.min(100, Math.max(0, value))}
      aria-label={label}
    />
  );
}
function Choices({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; name: string; description?: string }[];
  label: string;
}) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(v) => onChange(String(v))}
      className="choice-row"
    >
      {options.map((o) => (
        <label
          className={`choice ${value === o.value ? 'selected' : ''}`}
          key={o.value}
        >
          <RadioGroupItem value={o.value} />
          <span>
            <strong>{o.name}</strong>
            {o.description && <small>{o.description}</small>}
          </span>
        </label>
      ))}
    </RadioGroup>
  );
}

export default function Game() {
  const [game, setGame] = useState<GameState | null>(null);
  const gameRef = useRef<GameState | null>(null);
  const [saved, setSaved] = useState<GameState | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [company, setCompany] = useState('椅子智能');
  const [series, setSeries] = useState('CHAIR');
  const [mode, setMode] = useState<'daily' | 'free'>('daily');
  const [seedInput, setSeedInput] = useState('');
  const [modal, setModal] = useState<Modal>(null);
  const [tab, setTab] = useState('overview');
  const [toast, setToast] = useState('');
  const [report, setReport] = useState<Report | null>(null);
  const [reportQueue, setReportQueue] = useState<Report[]>([]);
  const [blastKey, setBlastKey] = useState(0);
  const [reveal, setReveal] = useState(0);
  const [reportGame, setReportGame] = useState<GameState | null>(null);
  const [viewOnly, setViewOnly] = useState(false);
  const [newName, setNewName] = useState('');
  const [scale, setScale] = useState<Scale>('medium');
  const [focus, setFocus] = useState<Dimension[]>(['reasoning', 'coding']);
  const [policy, setPolicy] = useState<Policy>({
    open: false,
    price: 'standard',
    free: 10,
  });
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [unlocks, setUnlocks] = useState<string[]>([]);
  const [variant, setVariant] = useState(0);
  const [muted, setMuted] = useState(true);
  const audioRef = useRef<AudioContext | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const notify = useCallback((message: string) => setToast(message), []);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => setToast(''), 5500);
      return () => clearTimeout(id);
    }
  }, [toast]);
  useEffect(() => {
    const initialLoad = setTimeout(() => {
      try {
        setSaved(loadGame());
        setScores(loadScores());
        setUnlocks(loadUnlocks());
      } catch (e) {
        notify(
          e instanceof Error
            ? e.message
            : '浏览器存储不可用；仍可游玩并手动导出存档。',
        );
      }
      if (window.location.hash.startsWith('#report=')) {
        try {
          const params = new URLSearchParams(window.location.hash.slice(1));
          const shared = decodeRecord(params.get('report') ?? '');
          setGame(shared);
          gameRef.current = shared;
          setViewOnly(true);
          setReportGame(shared);
          const r =
            shared.reports.find((r) => r.id === params.get('release')) ??
            shared.reports.filter((r) => !r.rival).at(-1);
          if (r) setReport(r);
        } catch {
          notify('战报链接无效或版本不兼容，原有存档未受影响。');
        }
      }
      setLoaded(true);
    }, 0);
    return () => clearTimeout(initialLoad);
  }, [notify]);
  const commit = useCallback((next: GameState) => {
    gameRef.current = next;
    setGame(next);
    setSaved(next);
  }, []);
  useEffect(() => {
    if (game && !viewOnly) {
      try {
        saveGame(game);
        if (game.ending) {
          recordScore(game);
          const refresh = setTimeout(() => {
            setScores(loadScores());
            setUnlocks(loadUnlocks());
          }, 0);
          return () => clearTimeout(refresh);
        }
      } catch {
        queueMicrotask(() =>
          notify('自动存档失败，请从菜单导出存档，避免关闭网页后丢失进度。'),
        );
      }
    }
  }, [game, viewOnly, notify]);
  function boom() {
    if (muted) return;
    try {
      const context = audioRef.current ?? new AudioContext();
      audioRef.current = context;
      void context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(100, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        25,
        context.currentTime + 0.8,
      );
      gain.gain.setValueAtTime(0.16, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 1);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 1);
    } catch {
      /* Silent mode remains playable. */
    }
  }
  const dispatch = useCallback(
    (action: Action) => {
      const current = gameRef.current;
      if (!current || viewOnly) return false;
      try {
        const next = step(current, action);
        commit(next);
        const fresh = next.reports
          .slice(current.reports.length)
          .filter((r) => !r.rival || r.index >= 65);
        if (fresh.length) {
          setReportGame(next);
          setReport(fresh[0]);
          setReportQueue(fresh.slice(1));
          setBlastKey((k) => k + 1);
        } else if (next.ending) setModal('ending');
        return true;
      } catch (e) {
        notify(e instanceof Error ? e.message : '操作失败。');
        return false;
      }
    },
    [commit, notify, viewOnly],
  );
  useEffect(
    () =>
      registerGameTools(
        () => gameRef.current,
        (action) => {
          if (!dispatch(action)) throw new Error('操作不可用。');
          return gameRef.current!;
        },
      ),
    [dispatch],
  );
  useEffect(() => {
    if (!report) return;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const timers = Array.from({ length: reduced ? 1 : 7 }, (_, n) =>
      setTimeout(() => setReveal(reduced ? 6 : n), n * 220),
    );
    return () => timers.forEach(clearTimeout);
  }, [report, blastKey]);
  function launch(challenge?: GameState) {
    const chosenSeed =
      challenge?.seed ??
      (mode === 'daily'
        ? dailySeed()
        : seedInput.trim() ||
          `free-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}`);
    const next = createGame(
      chosenSeed,
      company,
      series,
      challenge ? 'challenge' : mode,
    );
    commit(next);
    setViewOnly(false);
    setReport(null);
    setReportQueue([]);
    setReportGame(null);
    setModal(null);
    setTab('overview');
    window.history.replaceState(null, '', window.location.pathname);
  }
  function closeReport() {
    if (reportQueue.length) {
      setReport(reportQueue[0]);
      setReportQueue((q) => q.slice(1));
      setBlastKey((k) => k + 1);
    } else {
      setReport(null);
      if (game?.ending && !viewOnly) setModal('ending');
    }
  }
  function beginResearch() {
    if (!game) return;
    setNewName(`${game.series}-${game.models.length + 1}`);
    setModal('research');
  }
  async function shareTask(kind: 'image' | 'share' | 'text' | 'link') {
    const target = report ? (reportGame ?? game) : game;
    if (!target) return;
    setBusy(true);
    try {
      if (kind === 'image' && report) {
        downloadBlob(await reportPNG(target, report), 'nuclear-chair.png');
        notify('PNG 战报已保存。');
      }
      if (kind === 'share' && report) notify(await shareReport(target, report));
      if (kind === 'text') {
        await copyText(reportText(target, report ?? undefined));
        notify('战报文案已复制。');
      }
      if (kind === 'link') {
        await copyText(shareURL(target, undefined, report?.id));
        notify('完整战报与同种子挑战链接已复制。');
      }
    } catch (e) {
      if (!(e instanceof Error && e.name === 'AbortError'))
        notify(e instanceof Error ? e.message : '分享失败，请尝试保存图片。');
    } finally {
      setBusy(false);
    }
  }
  async function importSave(file?: File) {
    if (!file) return;
    try {
      if (file.size > 200000) throw new Error('存档文件过大。');
      const restored = restore(JSON.parse(await file.text()));
      commit(restored);
      setViewOnly(false);
      setModal(null);
      setReport(null);
      setReportQueue([]);
      setTab('overview');
      window.history.replaceState(null, '', window.location.pathname);
      notify('存档已恢复。');
    } catch (e) {
      notify(e instanceof Error ? e.message : '存档无效。');
    }
    if (inputRef.current) inputRef.current.value = '';
  }
  const hiddenInput = (
    <input
      ref={inputRef}
      hidden
      type="file"
      accept=".json,application/json"
      onChange={(e) => void importSave(e.target.files?.[0])}
    />
  );
  const toastView = toast ? (
    <output className="toast" aria-live="polite">
      <span>{toast}</span>
      <button onClick={() => setToast('')} aria-label="关闭提示">
        <X size={16} />
      </button>
    </output>
  ) : null;
  if (!game)
    return (
      <main className="start-screen">
        {hiddenInput}
        <header className="brand">
          <Armchair size={29} />
          <b>
            核椅 <small>NUCLEAR CHAIR</small>
          </b>
          <span>AI 公司生存实验 / 01</span>
          <button
            className="icon-button"
            aria-label="玩法说明"
            onClick={() => setModal('help')}
          >
            <CircleHelp size={21} />
          </button>
        </header>
        <section className="start-layout">
          <div>
            <div className="eyebrow">
              <span className="live-dot" /> 董事会正在等待下一位 CEO
            </div>
            <h1>
              请坐。
              <br />
              下一场<span>核爆，</span>
              <br />
              由你发布。
            </h1>
            <p>
              烧钱，训练大模型，把对手炸回椅子里。
              <br />
              你有 24 个月，证明 AGI 真的只差六个月。
            </p>
            <form
              className="founder-form"
              onSubmit={(e) => {
                e.preventDefault();
                launch();
              }}
            >
              <div className="form-pair">
                <label>
                  公司名称
                  <input
                    aria-label="公司名称"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    maxLength={20}
                    required
                  />
                </label>
                <label>
                  模型系列
                  <input
                    aria-label="模型系列"
                    value={series}
                    onChange={(e) => setSeries(e.target.value)}
                    maxLength={18}
                    required
                  />
                </label>
              </div>
              <Choices
                label="游戏模式"
                value={mode}
                onChange={(v) => setMode(v as 'daily' | 'free')}
                options={[
                  {
                    value: 'daily',
                    name: '每日行业线',
                    description: dailySeed().slice(6) + ' · UTC',
                  },
                  {
                    value: 'free',
                    name: '自由创业',
                    description: '随机或自定义行业线',
                  },
                ]}
              />
              {mode === 'free' && (
                <label>
                  行业种子（留空随机）
                  <input
                    value={seedInput}
                    maxLength={100}
                    onChange={(e) => setSeedInput(e.target.value)}
                    placeholder="例如：my-first-company"
                  />
                </label>
              )}
              <button className="primary" disabled={!loaded}>
                创办 AI 公司 <ArrowRight size={20} />
              </button>
            </form>
            {saved && !saved.ending && (
              <button
                className="resume-button"
                onClick={() => {
                  commit(saved);
                  setViewOnly(false);
                }}
              >
                <Play size={15} /> 继续 {saved.company} · 第 {saved.month} 月{' '}
                <ChevronRight size={16} />
              </button>
            )}
            <div className="start-facts">
              24 个回合 · 4 家死对头 · 1 把保不住的椅子
            </div>
            <button
              className="text-button"
              onClick={() => inputRef.current?.click()}
            >
              导入存档
            </button>
          </div>
          <div className="start-art game-art">
            <div className="art-label">
              CEO SEAT / OCCUPIED <ArrowUpRight size={18} />
            </div>
            <Scene intensity={60} variant={variant} />
            <div className="art-bottom">
              <span>
                模型正在训练。
                <br />
                <b>坐姿暂时稳定。</b>
              </span>
              <span className="seat-number">NO. 001</span>
            </div>
          </div>
        </section>
        {!!scores.length && (
          <section className="local-records">
            <div>
              <Trophy size={18} />
              <h2>这台设备的椅吨纪录</h2>
              <small>本地记录 · 无全球排名</small>
            </div>
            {scores.slice(0, 3).map((entry, i) => (
              <article key={entry.key}>
                <span>0{i + 1}</span>
                <b>{entry.company}</b>
                <small>
                  {ENDINGS[entry.ending as keyof typeof ENDINGS]?.title}
                </small>
                <strong>
                  {entry.tons} <small>椅吨</small>
                </strong>
              </article>
            ))}
          </section>
        )}
        <footer>
          虚构公司，真实烧钱感。<span>AGI 距离我们仍然还有六个月。</span>
        </footer>
        <Help open={modal === 'help'} close={() => setModal(null)} />
        {toastView}
      </main>
    );

  const s = game;
  const f = finances(s);
  const p = s.project;
  const currentModel = s.models.at(-1);
  const event = EVENTS.find((e) => e.id === s.eventId);
  const preview = projectedScores(s);
  const isLocked = viewOnly || !!s.ending;
  const act = (action: Action) => dispatch(action);
  const startAction: Action = { type: 'start', name: newName, scale, focus };
  const disabledStart = disabledReason(s, startAction);
  const disabledRelease = disabledReason(s, { type: 'release', policy });
  const allReports = s.reports.filter((r) => !r.rival);
  const ending = s.ending ? ENDINGS[s.ending] : null;
  return (
    <div className="game-shell">
      {hiddenInput}
      <header className="game-header">
        <button className="brand brand-button" onClick={() => setModal('menu')}>
          <Armchair size={29} />
          <b>
            核椅 <small>NUCLEAR CHAIR</small>
          </b>
        </button>
        <div className="company-label">
          <span className="live-dot" />
          {s.company}
          <small>CEO 控制台</small>
        </div>
        <div className="header-right">
          <span className="seed-label">
            {s.mode === 'daily' ? '每日行业线' : '行业线'} /{' '}
            {s.seed.replace('daily-', '')}
          </span>
          <button
            className="icon-button"
            title={muted ? '开启音效' : '静音'}
            aria-label={muted ? '开启音效' : '静音'}
            onClick={() => {
              setMuted(!muted);
              if (muted) {
                try {
                  audioRef.current ??= new AudioContext();
                  void audioRef.current.resume();
                } catch {}
              }
            }}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <button
            className="icon-button"
            aria-label="玩法说明"
            onClick={() => setModal('help')}
          >
            <CircleHelp size={20} />
          </button>
          <button
            className="icon-button"
            aria-label="存档与菜单"
            onClick={() => setModal('menu')}
          >
            <Save size={19} />
          </button>
        </div>
      </header>
      {viewOnly && (
        <div className="shared-banner">
          <div>
            <BookOpen size={19} />
            <b>{s.company} 的完整战报</b>
            <span>
              第 {s.month} 月 · {s.history.length} 次决策 · 最高 {s.maxTons}{' '}
              椅吨
            </span>
          </div>
          <button className="primary compact" onClick={() => launch(s)}>
            挑战同一条行业线 <ArrowRight size={16} />
          </button>
        </div>
      )}
      <main className="dashboard">
        <section className="month-heading">
          <div>
            <div className="eyebrow">
              {s.ending ? '本轮创业已落幕' : 'THE NEXT BIG THING IS TRAINING'}
            </div>
            <h1>
              {s.ending ? (
                ending?.title
              ) : (
                <>
                  第 <span>{String(s.month).padStart(2, '0')}</span> 个月
                  <span className="month-total"> / 24</span>
                </>
              )}
            </h1>
            <p>{s.ending ? ending?.quote : s.environment.label}</p>
          </div>
          <div className="month-controls">
            <div className="ap">
              <span>本月行动</span>
              {[0, 1].map((i) => (
                <span
                  key={i}
                  className={`ap-token ${i < s.ap ? 'active' : ''}`}
                >
                  <Zap size={15} />
                </span>
              ))}
              <b>{s.ap}/2</b>
            </div>
            {s.ending ? (
              <button className="primary" onClick={() => setModal('ending')}>
                查看最终成绩 <Trophy size={18} />
              </button>
            ) : (
              <button
                className="primary"
                disabled={viewOnly || !s.eventResolved}
                onClick={() => {
                  boom();
                  act({ type: 'endMonth' });
                }}
              >
                {s.ap > 0 ? '结束本月' : '进入下个月'} <ArrowRight size={19} />
              </button>
            )}
            <small>
              {!s.eventResolved
                ? '先处理下面的本月事件'
                : s.ap > 0
                  ? '未使用的行动点不会结转'
                  : '研发、收支和对手将在月末结算'}
            </small>
          </div>
        </section>
        <section className="resource-grid" aria-label="核心资源">
          {[
            {
              label: '现金',
              value: money(s.resources.cash),
              icon: Banknote,
              hint: `月度预计 ${signed(f.revenue - f.expense)}M`,
              danger: s.resources.cash < f.expense * 2,
            },
            {
              label: '算力',
              value: s.resources.compute.toFixed(0),
              icon: Cpu,
              hint: `服务负载 ${f.load.toFixed(0)} / ${f.capacity.toFixed(0)}`,
              danger: f.load > f.capacity,
            },
            {
              label: '人才',
              value: s.resources.talent.toFixed(0),
              icon: Users,
              hint: `研发推进 ${researchSpeed(s).toFixed(0)} / 月`,
            },
            {
              label: '热度',
              value: s.resources.hype.toFixed(0),
              icon: Flame,
              hint:
                s.resources.hype >= 70 ? '全网正在等你发布' : '每月自然衰减 3',
            },
            {
              label: '信任',
              value: s.resources.trust.toFixed(0),
              icon: ShieldCheck,
              hint:
                s.resources.trust >= 65
                  ? '企业客户愿意听你讲'
                  : '安全测试可以提升',
            },
          ].map((r) => (
            <article
              key={r.label}
              className={`resource ${r.danger ? 'danger' : ''}`}
            >
              <div>
                <span>{r.label}</span>
                <r.icon size={17} />
              </div>
              <strong>{r.value}</strong>
              <small>{r.hint}</small>
            </article>
          ))}
        </section>
        <Tabs
          className="game-tabs"
          value={tab}
          onValueChange={(v) => setTab(String(v))}
        >
          <TabsList className="main-tabs" variant="line">
            <TabsTrigger value="overview">
              <Layers />
              经营总览
            </TabsTrigger>
            <TabsTrigger value="research">
              <FlaskConical />
              研究室 <span>{s.technologies.length}/15</span>
            </TabsTrigger>
            <TabsTrigger value="market">
              <Globe />
              市场情报
            </TabsTrigger>
            <TabsTrigger value="reports">
              <Radio />
              发布档案 <span>{allReports.length}</span>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <div className="dashboard-grid">
              <div className="main-column">
                <section className="research-panel">
                  <div className="panel-heading">
                    <span>
                      <span className="live-dot" />
                      {p ? 'TRAINING IN PROGRESS' : 'RESEARCH & DEVELOPMENT'}
                    </span>
                    <span>
                      {p ? SCALES[p.scale].name : '下一颗大的，从这里开始'}
                    </span>
                  </div>
                  <div className="research-body">
                    <div>
                      <h2>
                        {p
                          ? p.name
                          : currentModel
                            ? '下一代，会更炸。'
                            : '先造一个有点东西的模型。'}
                      </h2>
                      <p>
                        {p
                          ? `研发重点：${p.focus.map((d) => LABELS[d]).join(' + ')}`
                          : currentModel
                            ? `${currentModel.name} 已在服务用户，继续向技术前沿推进。`
                            : '选择训练规模和两个研发重点。成本、能力与发布时机，由你决定。'}
                      </p>
                      {p ? (
                        <>
                          <div className="progress-label">
                            <b>
                              {Math.floor((p.work / p.required) * 100)}
                              <small>%</small>
                            </b>
                            <span>
                              {p.work >= p.required
                                ? '训练完成，等待发布'
                                : `预计还需 ${Math.ceil((p.required - p.work) / researchSpeed(s))} 个月`}
                            </span>
                          </div>
                          <Meter
                            value={(p.work / p.required) * 100}
                            label="研发进度"
                          />
                          <div className="training-meta">
                            <span>安全 {Math.round(p.safety)}</span>
                            <span>追加训练 {p.boosts}/4</span>
                            <span>
                              {p.eval ? '内部 Eval 已完成' : '能力尚未揭晓'}
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="research-empty">
                          <Atom size={47} strokeWidth={1} />
                          <span>
                            每一个伟大的模型，
                            <br />
                            都始于一张昂贵的账单。
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="lab-display">
                      <div className="lab-grid" />
                      {p ? (
                        <div className="chip-graphic">
                          <Cpu size={60} strokeWidth={1} />
                          <span>
                            {Math.round((p.work / p.required) * 100)}%
                          </span>
                          <small>GPU CLUSTER ONLINE</small>
                        </div>
                      ) : (
                        <Armchair size={116} strokeWidth={0.8} />
                      )}
                    </div>
                  </div>
                  {p?.eval && preview && (
                    <div className="eval-grid">
                      {DIMS.map((d) => (
                        <div key={d}>
                          <span>{LABELS[d]}</span>
                          <strong>
                            {Math.max(0, preview[d] - 4)}–
                            {Math.min(99, preview[d] + 4)}
                          </strong>
                        </div>
                      ))}{' '}
                    </div>
                  )}
                  <div className="research-footer">
                    {p ? (
                      <>
                        <button
                          className="dark-button"
                          disabled={
                            isLocked ||
                            !!disabledReason(s, { type: 'act', action: 'eval' })
                          }
                          onClick={() => act({ type: 'act', action: 'eval' })}
                        >
                          <FlaskConical size={17} />
                          {p.eval ? 'Eval 已完成' : '内部 Eval · $5M'}
                        </button>
                        <button
                          className="primary compact"
                          disabled={
                            isLocked || s.ap < 1 || p.work / p.required < 0.65
                          }
                          onClick={() => setModal('release')}
                        >
                          {p.work >= p.required ? '发布模型' : '提前发布'}
                          <ArrowUpRight size={17} />
                        </button>
                      </>
                    ) : (
                      <button
                        className="primary compact"
                        disabled={isLocked || s.ap < 1}
                        onClick={beginResearch}
                      >
                        <Plus size={17} />
                        立项新模型
                      </button>
                    )}
                    <small>
                      {p
                        ? '进度 ≥65% 可提前发布；未训满会损失能力。'
                        : '立项消耗 1 个行动点，之后每月自动推进。'}
                    </small>
                  </div>
                </section>
                {event && !s.eventResolved ? (
                  <section className="event-card">
                    <div className="section-kicker">
                      <span className="event-badge">本月事件</span>
                      <span>{event.category} / 不消耗行动点</span>
                    </div>
                    <h2>{event.title}</h2>
                    <p>{event.body}</p>
                    <div className="event-choices">
                      {event.choices.map((c, i) => (
                        <button
                          key={c.text}
                          disabled={
                            isLocked ||
                            !!disabledReason(s, { type: 'event', choice: i })
                          }
                          onClick={() => act({ type: 'event', choice: i })}
                        >
                          <span>
                            <b>{String.fromCharCode(65 + i)}.</b>
                            {c.text}
                          </span>
                          <small>{c.detail}</small>
                          <ArrowUpRight size={17} />
                        </button>
                      ))}
                    </div>
                    <small className="event-note">
                      研发推进作用于在研项目；无项目时研究洞见转为人才。安全作用于在研与当前线上模型。
                    </small>
                  </section>
                ) : (
                  <section className="office-card">
                    <div>
                      <span className="section-kicker">CEO LIVE CAM</span>
                      <h3>
                        {s.ap
                          ? '你还有时间做个决定。'
                          : '今天的愿景额度已用完。'}
                      </h3>
                      <p>
                        {s.models.length
                          ? '模型在替你赚钱，也在替你交电费。'
                          : '公司还没有产品。椅子倒是很舒服。'}
                      </p>
                    </div>
                    <Scene variant={variant} />
                  </section>
                )}
                <section className="news-panel">
                  <div className="section-title">
                    <h2>
                      <Radio size={18} />
                      行业电台
                    </h2>
                    <span>LIVE FEED</span>
                  </div>
                  <div className="news-feed">
                    {s.news.slice(0, 7).map((n, i) => (
                      <article key={`${n.month}-${i}`}>
                        <span className="news-month">
                          M{String(n.month).padStart(2, '0')}
                        </span>
                        <span className={`news-dot ${n.kind}`} />
                        <p>{n.text}</p>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
              <aside className="side-column">
                <section className="action-panel">
                  <div className="section-title">
                    <h2>今天，CEO 做什么？</h2>
                    <span>{s.ap} AP</span>
                  </div>
                  <div className="action-grid">
                    {(Object.keys(ACTIONS) as SimpleAction[])
                      .filter((k) => k !== 'eval')
                      .map((key) => {
                        const a = ACTIONS[key];
                        const Icon = icons[key];
                        const reason = disabledReason(s, {
                          type: 'act',
                          action: key,
                        });
                        return (
                          <button
                            key={key}
                            className="action-card"
                            disabled={isLocked || !!reason}
                            title={reason ?? a.description}
                            onClick={() => act({ type: 'act', action: key })}
                          >
                            <div>
                              <Icon size={19} />
                              <span>
                                {key === 'finance'
                                  ? `+${Math.round(55 + s.resources.hype * 0.6)}M`
                                  : `$${actionCost(s, key)}M`}
                              </span>
                            </div>
                            <b>{a.name}</b>
                            <small>{a.description}</small>
                          </button>
                        );
                      })}
                  </div>
                </section>
                <section className="rival-panel">
                  <div className="section-title">
                    <h2>隔壁在憋什么</h2>
                    <span>4 RIVALS</span>
                  </div>
                  {s.rivals.map((r, i) => (
                    <div className="rival-row" key={r.id}>
                      <div
                        className="rival-avatar"
                        style={{ background: r.color }}
                      >
                        <Armchair size={19} />
                      </div>
                      <div>
                        <b>{r.name}</b>
                        <small>
                          {r.nextRelease - s.month <= 1
                            ? '发布会就在眼前'
                            : `传闻：约 ${Math.max(0, r.nextRelease - s.month)} 个月后发布`}
                        </small>
                      </div>
                      <span
                        className={
                          r.nextRelease - s.month <= 1 ? 'rival-hot' : ''
                        }
                      >
                        {r.nextRelease - s.month <= 1 ? (
                          <Flame size={17} />
                        ) : (
                          <span className="rival-dots">
                            {'·'.repeat((i % 3) + 1)}
                          </span>
                        )}
                      </span>
                    </div>
                  ))}
                </section>
                <section className="board-panel">
                  <div className="section-title">
                    <h2>椅子稳不稳</h2>
                    <span>{Math.round(s.patience)} / 100</span>
                  </div>
                  <Meter value={s.patience} label="董事会耐心" />
                  <div>
                    <span>
                      创始人股权 <b>{s.equity}%</b>
                    </span>
                    <span>
                      产品成熟度 <b>{Math.round(s.product)}</b>
                    </span>
                  </div>
                  {s.month >= 12 && (
                    <button
                      className="text-button"
                      onClick={() => setModal('agi')}
                    >
                      <Sparkles size={15} />
                      研究团队想聊聊 AGI <ChevronRight size={14} />
                    </button>
                  )}
                </section>
              </aside>
            </div>
          </TabsContent>
          <TabsContent value="research">
            <div className="section-intro">
              <div>
                <span className="eyebrow">NOT JUST MORE PARAMETERS</span>
                <h2>真正的护城河，要写在论文里。</h2>
                <p>
                  升级即时改善在研模型，也会影响未来各代。每项消耗 1 个行动点。
                </p>
              </div>
              <button
                className="primary compact"
                disabled={isLocked || !!p || s.ap < 1}
                onClick={beginResearch}
              >
                <Plus size={16} />
                立项模型
              </button>
            </div>
            <div className="tech-grid">
              {TECHS.map((t) => {
                const learned = s.technologies.includes(t.id);
                const reason = disabledReason(s, { type: 'tech', id: t.id });
                return (
                  <article
                    className={`tech-card ${learned ? 'learned' : ''}`}
                    key={t.id}
                  >
                    <div className="tech-top">
                      <span>TIER 0{t.tier}</span>
                      {learned ? (
                        <Check size={19} />
                      ) : (
                        <FlaskConical size={19} />
                      )}
                    </div>
                    <h3>{t.name}</h3>
                    <p>{t.description}</p>
                    <small>
                      {t.requires.length
                        ? `前置：${t.requires.map((id) => TECHS.find((x) => x.id === id)!.name).join(' + ')}`
                        : '基础研究 · 无前置要求'}
                    </small>
                    <button
                      disabled={isLocked || !!reason}
                      title={reason ?? '解锁科技'}
                      onClick={() => act({ type: 'tech', id: t.id })}
                    >
                      {learned ? '已掌握' : `投入 $${t.cost}M`}{' '}
                      {!learned && <ArrowUpRight size={16} />}
                    </button>
                  </article>
                );
              })}
            </div>
            <section className="agi-panel">
              <div>
                <Sparkles size={27} />
                <h2>关于那个六个月的承诺</h2>
                <p>推理、自主行动、自主学习、泛化与安全，需要一起突破。</p>
              </div>
              <div className="agi-gates">
                {agiReadiness(s).map((g) => (
                  <div key={g.name} className={g.ready ? 'ready' : ''}>
                    {g.ready ? (
                      <Check size={17} />
                    ) : (
                      <div className="empty-check" />
                    )}
                    <span>
                      {g.name}
                      <small>
                        {s.agiVerified
                          ? g.hint
                          : g.ready
                            ? '团队已观察到突破'
                            : '仍需研究和独立评测'}
                      </small>
                    </span>
                  </div>
                ))}
              </div>
              <button
                className="primary compact"
                disabled={isLocked || s.month < 12 || !s.models.length}
                onClick={() => setModal('agi')}
              >
                {s.agiTest
                  ? `独立评测剩余 ${s.agiTest} 个月`
                  : '听听研究团队怎么说'}
                <ArrowRight size={17} />
              </button>
            </section>
          </TabsContent>
          <TabsContent value="market">
            <div className="section-intro">
              <div>
                <span className="eyebrow">
                  THE BENCHMARK IS NOT THE BUSINESS
                </span>
                <h2>跑分赢了，账单呢？</h2>
                <p>同一个模型，在不同市场会得到不同答案。</p>
              </div>
              <div className="market-total">
                <strong>{share(s).toFixed(1)}%</strong>
                <span>综合市场份额</span>
              </div>
            </div>
            <div className="segments-grid">
              {(Object.keys(SEGMENTS) as (keyof typeof SEGMENTS)[]).map(
                (seg) => (
                  <section className="segment-card" key={seg}>
                    <h3>{SEGMENTS[seg]}</h3>
                    <p>
                      {seg === 'developers'
                        ? '编程 · 价格 · 开放程度'
                        : seg === 'consumers'
                          ? '多模态 · 速度 · 热度'
                          : 'Agent · 安全 · 信任'}
                    </p>
                    <strong>
                      {s.market[seg].player.toFixed(1)}
                      <small>%</small>
                    </strong>
                    <div className="stacked-bar">
                      {[{ id: 'player', color: '#b7d83f' }, ...s.rivals].map(
                        (r) => (
                          <span
                            key={r.id}
                            style={{
                              width: `${s.market[seg][r.id]}%`,
                              background: r.color,
                            }}
                          />
                        ),
                      )}
                    </div>
                    {[
                      { id: 'player', name: s.company, color: '#a0be36' },
                      ...s.rivals,
                    ]
                      .sort((a, b) => s.market[seg][b.id] - s.market[seg][a.id])
                      .map((r) => (
                        <div className="market-row" key={r.id}>
                          <span style={{ background: r.color }} />
                          <b>{r.name}</b>
                          <span>{s.market[seg][r.id].toFixed(1)}%</span>
                        </div>
                      ))}
                  </section>
                ),
              )}
            </div>
            <div className="finance-grid">
              <section className="panel">
                <div className="section-title">
                  <h2>本月预计收支</h2>
                  <span>单位 / 百万美元</span>
                </div>
                <div className="finance-numbers">
                  <div>
                    <small>API 与企业收入</small>
                    <strong>{money(f.revenue)}</strong>
                  </div>
                  <div>
                    <small>团队、算力与训练</small>
                    <strong>{money(f.expense)}</strong>
                  </div>
                  <div>
                    <small>经营现金流</small>
                    <strong
                      className={
                        f.revenue - f.expense < 0 ? 'negative' : 'positive'
                      }
                    >
                      {signed(f.revenue - f.expense)}M
                    </strong>
                  </div>
                </div>
                <p className="muted">
                  发布与对手行动会改变实际月末收支。
                  {f.load > f.capacity
                    ? '当前服务容量不足，部分需求无法转化为收入。'
                    : '当前服务容量足够。'}
                </p>
                <CashChart game={s} />
              </section>
              <section className="panel">
                <h2>累计经营表现</h2>
                <dl className="metrics-list">
                  <div>
                    <dt>总收入</dt>
                    <dd>{money(s.totalRevenue)}</dd>
                  </div>
                  <div>
                    <dt>经营利润</dt>
                    <dd>{money(s.totalProfit)}</dd>
                  </div>
                  <div>
                    <dt>融资轮数</dt>
                    <dd>{s.fundingRounds} / 6</dd>
                  </div>
                  <div>
                    <dt>推理优化</dt>
                    <dd>{s.optimizations} / 6</dd>
                  </div>
                  <div>
                    <dt>当前模型安全</dt>
                    <dd>{currentModel?.safety.toFixed(0) ?? '—'}</dd>
                  </div>
                </dl>
              </section>
            </div>
            <section className="panel benchmark-panel">
              <div className="section-title">
                <h2>技术前沿</h2>
                <span>公开评测 / 100</span>
              </div>
              <Table className="benchmark-native" aria-label="模型能力对比">
                <TableHeader>
                  <TableRow>
                    <TableHead>模型</TableHead>
                    {DIMS.map((d) => (
                      <TableHead key={d}>{LABELS[d]}</TableHead>
                    ))}
                    <TableHead>安全</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    ...(currentModel
                      ? [
                          {
                            ...currentModel,
                            name: currentModel.name,
                            player: true,
                          },
                        ]
                      : []),
                    ...s.rivals.map((r) => ({ ...r, player: false })),
                  ].map((r, i) => (
                    <TableRow className={r.player ? 'player' : ''} key={i}>
                      <TableCell>{r.name}</TableCell>
                      {DIMS.map((d) => (
                        <TableCell key={d}>{r.scores[d]}</TableCell>
                      ))}
                      <TableCell>{Math.round(r.safety)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
          </TabsContent>
          <TabsContent value="reports">
            <div className="section-intro">
              <div>
                <span className="eyebrow">HISTORY OF LOST POSTURE</span>
                <h2>每一次发布，都是一次坐姿实验。</h2>
                <p>保存 PNG、复制战报，或发送完整决策记录与同种子挑战。</p>
              </div>
              <div className="market-total">
                <strong>{s.maxTons}</strong>
                <span>最高椅吨</span>
              </div>
            </div>
            {!s.reports.length ? (
              <div className="empty-state">
                <Armchair size={60} strokeWidth={1} />
                <h3>行业暂时风平浪静。</h3>
                <p>完成研发并发布第一代模型，你的第一张核椅战报就在这里。</p>
                <button
                  className="primary compact"
                  disabled={isLocked}
                  onClick={() => setTab('overview')}
                >
                  回去造模型 <ArrowRight size={17} />
                </button>
              </div>
            ) : (
              <div className="report-grid">
                {[...s.reports].reverse().map((r) => (
                  <button
                    className={`report-card ${r.rival ? 'rival-report' : ''}`}
                    key={r.id}
                    onClick={() => {
                      setReportGame(s);
                      setReport(r);
                      setBlastKey((k) => k + 1);
                    }}
                  >
                    <div className="report-card-top">
                      <span>
                        M{String(r.month).padStart(2, '0')} /{' '}
                        {r.rival ? '竞品发布' : '我方发布'}
                      </span>
                      <ArrowUpRight size={18} />
                    </div>
                    <Scene
                      intensity={r.index}
                      variant={
                        r.rival
                          ? RIVALS.findIndex((c) => c.name === r.company) + 1
                          : variant
                      }
                    />
                    <div className="report-card-body">
                      <h3>{r.name}</h3>
                      <strong>
                        {r.tons}
                        <small>椅吨</small>
                      </strong>
                      <p>{r.quote}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {viewOnly && (
              <section className="panel replay-panel">
                <h2>完整决策记录</h2>
                <p>此战报由种子与下列操作重新计算得到。</p>
                <ol>
                  {s.history.map((a, i) => (
                    <li key={i}>
                      <span>{i + 1}</span>
                      {actionLabel(a)}
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </TabsContent>
        </Tabs>
        <footer className="dashboard-footer">
          <span>
            <span className="live-dot" />
            {viewOnly ? '正在查看朋友的行业线' : '本地自动存档 · 无需账号'}
          </span>
          <span>“AGI 仍然还有六个月。” — 研究团队</span>
          <button className="text-button" onClick={() => setModal('help')}>
            CEO 生存手册 <ArrowUpRight size={13} />
          </button>
        </footer>
      </main>
      <ModalBox
        open={modal === 'research'}
        onClose={() => setModal(null)}
        title="立项：下一颗大的"
        description="规模决定成本和潜力，研发重点决定你打算赢谁。"
        wide
      >
        <label className="field-label">
          模型名称
          <input
            value={newName}
            maxLength={32}
            onChange={(e) => setNewName(e.target.value)}
          />
        </label>
        <div className="field-label">训练规模</div>
        <Choices
          label="训练规模"
          value={scale}
          onChange={(v) => setScale(v as Scale)}
          options={Object.entries(SCALES).map(([key, scaleInfo]) => ({
            value: key,
            name: scaleInfo.name,
            description: `$${researchCost(s, key as Scale)}M · ${scaleInfo.description}`,
          }))}
        />
        <div className="field-label">
          研发重点 <small>选择两个 / {focus.length} 已选</small>
        </div>
        <div className="focus-choices">
          {DIMS.map((d) => (
            <label className={focus.includes(d) ? 'selected' : ''} key={d}>
              <Checkbox
                checked={focus.includes(d)}
                disabled={!focus.includes(d) && focus.length >= 2}
                onCheckedChange={(checked) =>
                  setFocus((prev) =>
                    checked ? [...prev, d] : prev.filter((x) => x !== d),
                  )
                }
              />
              {LABELS[d]}
            </label>
          ))}
        </div>
        <div className="notice">
          <Cpu size={20} />
          <p>
            当前团队每月推进 {researchSpeed(s).toFixed(0)} 研发点。预计{' '}
            {Math.ceil(SCALES[scale].work / researchSpeed(s))}{' '}
            个月完成，也可花行动追加训练。持续训练费另计。
          </p>
        </div>
        <button
          className="primary"
          disabled={isLocked || !!disabledStart}
          onClick={() => {
            if (act(startAction)) setModal(null);
          }}
        >
          批准预算 · ${researchCost(s, scale)}M <ArrowRight size={18} />
        </button>
        {disabledStart && <p className="inline-error">{disabledStart}</p>}
      </ModalBox>
      <ModalBox
        open={modal === 'release'}
        onClose={() => setModal(null)}
        title={`发布 ${p?.name ?? '模型'}`}
        description="能力决定你能走多远，定价决定用户愿不愿意一起走。"
        wide
      >
        <div className="field-label">开放策略</div>
        <Choices
          label="开放策略"
          value={policy.open ? 'open' : 'closed'}
          onChange={(v) => setPolicy({ ...policy, open: v === 'open' })}
          options={[
            {
              value: 'closed',
              name: '闭源 API',
              description: '完整收入 · 保持技术优势',
            },
            {
              value: 'open',
              name: '开放权重',
              description: '开发者偏好 +36% · 收入系数 ×0.7',
            },
          ]}
        />
        <div className="field-label">API 定价</div>
        <Choices
          label="API 定价"
          value={policy.price}
          onChange={(v) => setPolicy({ ...policy, price: v as Price })}
          options={[
            { value: 'low', name: '击穿地板', description: '价格指数 0.45' },
            {
              value: 'standard',
              name: '合理生意',
              description: '价格指数 1.00',
            },
            {
              value: 'premium',
              name: '智能有价',
              description: '价格指数 1.80',
            },
          ]}
        />
        <div className="field-label">免费额度</div>
        <Choices
          label="免费额度"
          value={String(policy.free)}
          onChange={(v) => setPolicy({ ...policy, free: Number(v) })}
          options={[
            { value: '0', name: '0%', description: '全量收费' },
            { value: '10', name: '10%', description: '适度试用' },
            { value: '25', name: '25%', description: '增长更快，付费更少' },
          ]}
        />
        {p && p.work < p.required && (
          <p className="warning-box">
            当前进度 {Math.floor((p.work / p.required) * 100)}
            %。提前发布会永久损失本代部分能力和安全性，无法继续训练这一代。
          </p>
        )}
        <button
          className="primary release-button"
          disabled={isLocked || !!disabledRelease}
          onClick={() => {
            if (act({ type: 'release', policy })) {
              setModal(null);
              boom();
            }
          }}
        >
          <Atom size={20} />
          发布模型，让他们坐稳。
          <ArrowUpRight size={20} />
        </button>
        {disabledRelease && <p className="inline-error">{disabledRelease}</p>}
      </ModalBox>
      <ModalBox
        open={modal === 'agi'}
        onClose={() => setModal(null)}
        title="“我们可能已经拥有 AGI。”"
        description="研究团队说得很认真。你已经听过很多次，但这次也许不同。"
        wide
      >
        <div className="agi-gates">
          {agiReadiness(s).map((g) => (
            <div key={g.name} className={g.ready ? 'ready' : ''}>
              {g.ready ? <Check size={18} /> : <CircleHelp size={18} />}
              <span>
                {g.name}
                <small>
                  {s.agiVerified
                    ? g.hint
                    : g.ready
                      ? '观察到突破'
                      : '证据尚不充分'}
                </small>
              </span>
            </div>
          ))}
        </div>
        <p className="warning-box">
          立即宣布将结束本局并接受独立评测。任何关键门槛未满足，都会进入 PPT AGI
          结局。
        </p>
        <div className="agi-options">
          {[
            {
              choice: 'announce' as const,
              title: '立即宣布 AGI',
              hint: '全网聚焦，然后揭晓最终结局',
            },
            {
              choice: 'test' as const,
              title: s.agiTest
                ? `评测进行中 · 剩余 ${s.agiTest} 个月`
                : '再测三个月 · $12M',
              hint: s.agiVerified
                ? '评测已完成，全部门槛已公开'
                : '独立验证，公开所有门槛；期间照常经营',
            },
            {
              choice: 'product' as const,
              title: '先把 API 做出来',
              hint: '现金 +15M，产品化 +15，每局一次',
            },
          ].map((o) => (
            <button
              key={o.choice}
              disabled={
                isLocked ||
                !!disabledReason(s, { type: 'agi', choice: o.choice })
              }
              onClick={() => {
                if (act({ type: 'agi', choice: o.choice }))
                  setModal(o.choice === 'announce' ? 'ending' : null);
              }}
            >
              <span>
                <b>{o.title}</b>
                <small>{o.hint}</small>
              </span>
              <ArrowUpRight size={19} />
            </button>
          ))}
        </div>
      </ModalBox>
      <Help open={modal === 'help'} close={() => setModal(null)} />
      <ModalBox
        open={modal === 'menu'}
        onClose={() => setModal(null)}
        title="CEO 的抽屉"
        description="进度保存在这台设备。导出文件可以迁移到其他浏览器。"
      >
        <div className="menu-buttons">
          <button
            onClick={() => {
              downloadBlob(
                new Blob([JSON.stringify(recording(s), null, 2)], {
                  type: 'application/json',
                }),
                'nuclear-chair-save.json',
              );
              notify('存档已导出。');
            }}
          >
            <Download size={18} />
            导出当前存档
          </button>
          <button onClick={() => inputRef.current?.click()}>
            <Upload size={18} />
            导入存档（替换当前进度）
          </button>
          <button
            onClick={() => {
              void shareTask('link');
            }}
          >
            <Globe size={18} />
            复制完整战报链接
          </button>
          <button
            onClick={() => {
              setGame(null);
              gameRef.current = null;
              setModal(null);
              setViewOnly(false);
              window.history.replaceState(null, '', window.location.pathname);
            }}
          >
            <Armchair size={18} />
            返回标题页（进度已保存）
          </button>
        </div>
        {unlocks.length > 0 && (
          <div className="cosmetics">
            <h3>解锁的 CEO 外套</h3>
            <p>纯外观，不改变游戏数值。</p>
            <div>
              {Array.from(
                { length: Math.min(5, unlocks.length + 1) },
                (_, i) => (
                  <button
                    className={variant === i ? 'active' : ''}
                    key={i}
                    onClick={() => setVariant(i)}
                    aria-label={`选择第 ${i + 1} 款外观`}
                  >
                    <Armchair size={23} />
                    <span>0{i + 1}</span>
                  </button>
                ),
              )}
            </div>
          </div>
        )}
      </ModalBox>
      <ModalBox
        open={modal === 'ending' && !!ending}
        onClose={() => setModal(null)}
        title={ending?.title ?? ''}
        description={ending?.tag ?? ''}
        wide
      >
        <Scene
          intensity={
            s.maxTons > 30 ? Math.min(100, Math.sqrt(s.maxTons * 80)) : 0
          }
          variant={variant}
        />
        <blockquote>{ending?.quote}</blockquote>
        <p className="ending-description">{ending?.description}</p>
        <div className="ending-stats">
          <div>
            <small>最高椅吨</small>
            <strong>{s.maxTons}</strong>
          </div>
          <div>
            <small>市场份额</small>
            <strong>{share(s).toFixed(1)}%</strong>
          </div>
          <div>
            <small>模型发布</small>
            <strong>{s.models.length}</strong>
          </div>
          <div>
            <small>经营利润</small>
            <strong>{money(s.totalProfit)}</strong>
          </div>
        </div>
        <div className="button-row">
          <button
            className="primary compact"
            onClick={() => {
              setModal(null);
              setGame(null);
              gameRef.current = null;
              setViewOnly(false);
            }}
          >
            下一把椅子 <RotateCcw size={16} />
          </button>
          <button className="secondary" onClick={() => void shareTask('link')}>
            <Globe size={16} />
            复制结局战报
          </button>
          <button
            className="secondary"
            onClick={() => {
              setModal(null);
              setTab('reports');
            }}
          >
            查看发布档案
          </button>
        </div>
        <small className="muted">
          结局已计入这台设备的纪录。解锁 {unlocks.length} 项外观里程碑。
        </small>
      </ModalBox>
      <ModalBox
        open={!!report}
        onClose={closeReport}
        title={
          report?.rival ? '警告：隔壁发布了。' : `${report?.name ?? ''} 发布`
        }
        description={
          report?.rival
            ? '这一次，失去坐姿的可能是你。'
            : '行业评测正在揭晓，请保持当前坐姿。'
        }
        wide
      >
        {report && (
          <div className="release-reveal" key={blastKey}>
            <div
              className={`blast-scene ${report.index >= 65 ? 'nuclear' : ''}`}
            >
              <Scene
                intensity={report.index}
                variant={
                  report.rival
                    ? RIVALS.findIndex((c) => c.name === report.company) + 1
                    : variant
                }
              />
              <span className="blast-label">
                {report.index >= 80
                  ? 'CRITICAL CHAIR EVENT'
                  : report.index >= 50
                    ? 'POSTURE INSTABILITY DETECTED'
                    : 'INDUSTRY SIGNAL DETECTED'}
              </span>
            </div>
            <div className="nuclear-score">
              <div>
                <span>行业当量 / CHAIR-TON</span>
                <strong>
                  {reveal >= 5 ? report.tons : '···'}
                  <small>椅吨</small>
                </strong>
              </div>
              <div>
                <span>核椅指数</span>
                <b>
                  {reveal >= 5 ? report.index : '—'}
                  <small> / 100</small>
                </b>
              </div>
            </div>
            <p className="nuclear-quote">
              {reveal >= 5 ? report.quote : '正在检测竞争对手坐姿…'}
            </p>
            <div className="reveal-benchmarks">
              {DIMS.map((d, i) => (
                <div key={d}>
                  <span>{LABELS[d]}</span>
                  <b>{reveal > i ? report.scores[d] : '—'}</b>
                  <small>
                    {reveal > i
                      ? `${signed(report.scores[d] - report.previous[d])}`
                      : '评测中'}
                  </small>
                </div>
              ))}
            </div>
            <div className="report-deltas">
              <span>市场份额 {signed(report.shareDelta)}%</span>
              <span>
                {report.priceDrop > 0
                  ? `API 价格 -${report.priceDrop}%`
                  : report.open
                    ? '开放权重'
                    : '闭源 API'}
              </span>
              <span>安全 {report.safety}</span>
            </div>
            <div className="share-actions">
              <button
                className="primary compact"
                disabled={busy}
                onClick={() => void shareTask('image')}
              >
                <Download size={16} />
                保存战报
              </button>
              <button
                className="secondary"
                disabled={busy}
                onClick={() => void shareTask('share')}
              >
                <ArrowUpRight size={16} />
                分享
              </button>
              <button
                className="secondary"
                disabled={busy}
                onClick={() => void shareTask('link')}
              >
                <Globe size={16} />
                挑战链接
              </button>
              <button
                className="icon-button"
                aria-label="再看一次爆炸"
                title="再看一次爆炸"
                onClick={() => {
                  setBlastKey((k) => k + 1);
                  boom();
                }}
              >
                <RotateCcw size={18} />
              </button>
            </div>
            <div className="report-bottom">
              <button
                className="text-button"
                onClick={() => void shareTask('text')}
              >
                复制战报文案
              </button>
              <button className="text-button" onClick={closeReport}>
                {reportQueue.length ? '下一条竞品警报' : '回到我的椅子'}{' '}
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </ModalBox>
      {toastView}
    </div>
  );
}

function Help({ open, close }: { open: boolean; close: () => void }) {
  return (
    <ModalBox
      open={open}
      onClose={close}
      title="三十秒，学会做 CEO。"
      description="目标：活过 24 个月，或者提前完成真正的 AGI。"
      wide
    >
      <ol className="help-steps">
        <li>
          <span>01</span>
          <div>
            <b>每月做两个重要决定</b>
            <p>
              立项、训练、招人、融资、营销、产品化、安全测试或科技升级，都需要行动点。新闻事件和内部
              Eval 不消耗行动。
            </p>
          </div>
        </li>
        <li>
          <span>02</span>
          <div>
            <b>憋模型，也要看账单</b>
            <p>
              立项后，研发在月末自动推进。进度达到 65%
              可抢跑，训满能力更完整。Eval 花 $5M，显示随训练变化的预测区间。
            </p>
          </div>
        </li>
        <li>
          <span>03</span>
          <div>
            <b>点击发布，让行业坐不住</b>
            <p>
              挑选开源策略、API
              价格和免费额度。开发者、消费者、企业偏好不同；高分不保证高利润。发布消耗
              1 个行动点。
            </p>
          </div>
        </li>
        <li>
          <span>04</span>
          <div>
            <b>月末，轮到现实发言</b>
            <p>
              收支结算、对手发新模型、服务器过载、董事会耐心都会变化。现金、信任或耐心耗尽会提前结束。
            </p>
          </div>
        </li>
      </ol>
      <div className="help-notes">
        <p>
          <b>胜利路线：</b>真正 AGI、全球垄断、开源统治、最赚钱公司。也可能是
          PPT AGI、破产、被董事会踢走，或者成功活到第 24 月。
        </p>
        <p>
          <b>每日挑战：</b>以 UTC
          日期划分。相同行业种子固定新闻顺序、算力环境和竞品发布时间；经营选择影响技术追赶与结果。
        </p>
        <p>
          <b>战报分享：</b>
          图片在浏览器直接生成。挑战链接包含种子和全部决策，可重新计算完整战报。本地排行榜只记录这台设备。
        </p>
      </div>
    </ModalBox>
  );
}
function CashChart({ game }: { game: GameState }) {
  const data = game.ledger;
  if (!data.length)
    return (
      <div className="chart-empty">
        第一个月结算后，这里会记录你的现金曲线。
      </div>
    );
  const max = Math.max(200, ...data.map((x) => x.cash));
  const points = [{ month: 0, cash: 180 }, ...data]
    .map((x) => `${30 + (x.month / 24) * 640},${150 - (x.cash / max) * 125}`)
    .join(' ');
  return (
    <div className="cash-chart">
      <svg viewBox="0 0 700 190" aria-label="现金随月份变化曲线">
        <title>现金随月份变化曲线</title>
        <path
          d="M30 25H670M30 87H670M30 150H670"
          stroke="#d7dacf"
          fill="none"
          strokeDasharray="4 4"
        />
        <polyline
          points={points}
          fill="none"
          stroke="#6c872d"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <text x="30" y="179">
          M01
        </text>
        <text x="330" y="179">
          M12
        </text>
        <text x="642" y="179">
          M24
        </text>
        <text x="40" y="18">
          现金 / M
        </text>
      </svg>
    </div>
  );
}
function actionLabel(a: Action) {
  switch (a.type) {
    case 'start':
      return `立项 ${a.name} · ${SCALES[a.scale].name} · ${a.focus.map((d) => LABELS[d]).join(' + ')}`;
    case 'act':
      return ACTIONS[a.action].name;
    case 'tech':
      return `解锁 ${TECHS.find((t) => t.id === a.id)?.name}`;
    case 'event':
      return `处理新闻 · 选择 ${String.fromCharCode(65 + a.choice)}`;
    case 'release':
      return `发布模型 · ${a.policy.open ? '开源' : '闭源'} · ${a.policy.price} · 免费 ${a.policy.free}%`;
    case 'endMonth':
      return '月末结算';
    case 'agi':
      return `AGI 决策 · ${a.choice === 'announce' ? '立即宣布' : a.choice === 'test' ? '独立评测' : '先做好产品'}`;
  }
}
