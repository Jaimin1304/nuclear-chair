import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  Banknote,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Code,
  Copy,
  Cpu,
  Dices,
  Download,
  Film,
  FlaskConical,
  Flame,
  Globe,
  Image as ImageIcon,
  Layers,
  Megaphone,
  MoreHorizontal,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Save,
  ScrollText,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Swords,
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
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { LocaleProvider, LanguageSwitch, useI18n } from '../i18n/react';
import { localizeContent } from '../i18n';
import {
  ACTIONS,
  actionCost,
  createGame,
  disabledReason,
  fundingAmount,
  step,
} from '../game/engine';
import {
  DIMS,
  END_DATE,
  LABELS,
  PACES,
  SEGMENTS,
  START_DATE,
  share,
  type Action,
  type Dimension,
  type GameState,
  type OriginId,
  type Pace,
  type Policy,
  type Price,
  type Report,
  type Resource,
  type Scale,
  type SimpleAction,
} from '../game/state';
import { ORIGINS, originById } from '../game/content/origins';
import { diagnoseSect } from '../game/content/ideology';
import { resolveStoryEvent } from '../game/content/story-events';
import {
  PUBLIC_TECHS,
  countAgiTechs,
  countRivalAgiTechs,
  isSyntheticMindVisible,
  synthRevealCountdown,
  tagMetaById,
} from '../game/content/techs';
import {
  ENDINGS,
  endingFor,
  isExtinctionEnding,
  isMundaneEnding,
  isSecretSynthEnding,
} from '../game/content/endings';
import {
  rivalCompanyName,
  rivalDisplayName,
  rivalNewsText,
} from '../game/content/rival-profiles';
import {
  GAME_TITLE,
  blastTierLabel,
  dateLabel,
  duration,
  formatYield,
  gameDateLabel,
  generateComments,
  turnTag,
  turnUnit,
  yieldAnalogy,
  yieldParts,
} from '../game/presentation';
import {
  ERA_META,
  agiClaimChance,
  agiMilestoneChecklist,
  baseTechCeiling,
  currentEra,
  projectedScores,
  rankCompanies,
  researchCost,
  researchSpeed,
  SCALES,
} from '../game/systems/research';
import { finances } from '../game/systems/market';
import { playerStaff, teamTraitBonuses } from '../game/systems/talents';
import {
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
  downloadBlob,
  endingCardPNG,
  endingGif,
  isInAppBrowser,
  nativeShareBlob,
  reportGif,
  reportLandscapePNG,
  reportPortraitPNG,
  reportStickerGif,
  reportText,
  shareURL,
  victimActorId,
  victimDisplayName,
  victimExtraIds,
} from '../services/share';
import {
  loadStartupSession,
  type ChallengeInvite,
} from '../services/startup';
import { sound, vibrateBlast } from '../services/audio';
import { registerGameTools } from '../services/webmcp';
import { OriginPanel, OriginPicker } from './Origins';
import { RivalIntel } from './RivalIntel';
import { TechTree } from './TechTree';
import { TalentHub, type TalentSubTab } from './TalentHub';
import {
  IdeologySpectrumPanel,
  StoryEventModal,
} from './StoryEventModal';
import {
  CeoPortrait,
  NuclearChairCanvas,
} from './NuclearChair/NuclearChairCanvas';
import { PixelChair as Armchair } from './NuclearChair/PixelChair';

type Modal =
  | 'research'
  | 'release'
  | 'pivot'
  | 'event'
  | 'ideology'
  | 'help'
  | 'menu'
  | 'agi'
  | 'ending'
  | null;

type ExportKind =
  | 'gif'
  | 'sticker'
  | 'portrait'
  | 'landscape'
  | 'ending'
  | 'ending-gif';

interface ExportPreview {
  kind: ExportKind;
  blob: Blob;
  url: string;
  filename: string;
  title: string;
  shareText: string;
}

const money = (n: number) => `$${n.toFixed(1)}M`;
const moneyShort = (n: number) =>
  Math.abs(n) >= 1000 ? `$${(n / 1000).toFixed(1)}B` : `$${Math.round(n)}M`;
const signed = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}`;

const actionIcons: Record<SimpleAction, typeof Cpu> = {
  boost: Zap,
  eval: FlaskConical,
  compute: Cpu,
  optimize: Layers,
  finance: Banknote,
  marketing: Megaphone,
  product: Code,
  safety: ShieldCheck,
};

const RELEASE_PRESETS: {
  id: string;
  emoji: string;
  name: string;
  desc: string;
  policy: Policy;
}[] = [
  {
    id: 'open-blast',
    emoji: '🔥',
    name: '开源炸场',
    desc: '开源 · 低价 · 25%免费 · 核爆拉满',
    policy: { open: true, price: 'low', free: 25 },
  },
  {
    id: 'balanced',
    emoji: '⚖️',
    name: '均衡主流',
    desc: '闭源 · 标准价 · 10%免费 · 稳健增长',
    policy: { open: false, price: 'standard', free: 10 },
  },
  {
    id: 'flagship',
    emoji: '💎',
    name: '旗舰收割',
    desc: '闭源 · 高价 · 0%免费 · 利润最高',
    policy: { open: false, price: 'premium', free: 0 },
  },
];

function policyMatches(a: Policy, b: Policy) {
  return a.open === b.open && a.price === b.price && a.free === b.free;
}

function recommendedAction(
  s: GameState,
  f: { revenue: number; expense: number; load: number; capacity: number },
): { key: SimpleAction; urgent: boolean } | null {
  if (s.ap < 1) return null;
  if (s.resources.cash < Math.max(25, f.expense * 1.8) && s.fundingRounds < 6) {
    return { key: 'finance', urgent: true };
  }
  if (f.load > f.capacity * 1.05) return { key: 'compute', urgent: true };
  if (s.resources.trust < 35) return { key: 'safety', urgent: true };
  if (s.project && s.project.work < s.project.required && s.project.boosts < 4) {
    return { key: 'boost', urgent: false };
  }
  if (s.product < 45 && s.models.length > 0) {
    return { key: 'product', urgent: false };
  }
  if (s.resources.hype < 55) return { key: 'marketing', urgent: false };
  return null;
}

function ModalBox({
  open,
  onClose,
  title,
  description,
  children,
  wide = false,
  className = '',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children: ReactNode;
  wide?: boolean;
  className?: string;
}) {
  const { tr } = useI18n();
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent
        className={`game-modal ${wide ? 'wide' : ''} ${className}`}
        showCloseButton={false}
      >
        <button
          type="button"
          className="icon-button modal-close"
          aria-label={tr('关闭弹窗')}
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
  return (
    <LocaleProvider>
      <GameView />
    </LocaleProvider>
  );
}

function GameView() {
  const { tr, locale } = useI18n();
  const [game, setGame] = useState<GameState | null>(null);
  const gameRef = useRef<GameState | null>(null);
  const [saved, setSaved] = useState<GameState | null>(null);
  const [challenge, setChallenge] = useState<ChallengeInvite | null>(null);
  const [loaded, setLoaded] = useState(false);

  const [company, setCompany] = useState('椅子智能');
  useEffect(() => {
    const timer = setTimeout(
      () =>
        setCompany((value) =>
          value === '椅子智能' || value === 'Chair Intelligence'
            ? locale === 'zh'
              ? '椅子智能'
              : 'Chair Intelligence'
            : value,
        ),
      0,
    );
    return () => clearTimeout(timer);
  }, [locale]);

  const [series, setSeries] = useState('CHAIR');
  const [origin, setOrigin] = useState<OriginId>('garage');
  const [pace, setPace] = useState<Pace>('standard');
  const [showSetup, setShowSetup] = useState(false);

  const [modal, setModal] = useState<Modal>(null);
  const [tab, setTab] = useState('overview');
  const [talentSubTab, setTalentSubTab] = useState<TalentSubTab>('team');
  const [poachRivalFilter, setPoachRivalFilter] = useState<string>('all');
  const [activeRes, setActiveRes] = useState<Resource | null>(null);
  const [toast, setToast] = useState('');
  const [report, setReport] = useState<Report | null>(null);
  const [reportQueue, setReportQueue] = useState<Report[]>([]);
  const [blastKey, setBlastKey] = useState(0);
  const [reveal, setReveal] = useState(0);

  const [newName, setNewName] = useState('');
  const [scale, setScale] = useState<Scale>('medium');
  const [focus, setFocus] = useState<Dimension[]>(['reasoning', 'coding']);
  const [pivotFocus, setPivotFocus] = useState<Dimension[]>(['agent', 'coding']);
  const [policy, setPolicy] = useState<Policy>({
    open: false,
    price: 'standard',
    free: 10,
  });

  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [unlocks, setUnlocks] = useState<string[]>([]);
  const [variant, setVariant] = useState(0);
  const [muted, setMuted] = useState(false);
  const [busyLabel, setBusyLabel] = useState('');
  const [exportPreview, setExportPreview] = useState<ExportPreview | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inApp = isInAppBrowser();

  const notify = useCallback((message: string) => setToast(message), []);

  useEffect(() => {
    sound.muted = muted;
  }, [muted]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 4800);
    return () => clearTimeout(id);
  }, [toast]);

  // Revoke previous object URL when export preview changes or closes.
  useEffect(() => {
    const currentUrl = exportPreview?.url;
    return () => {
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [exportPreview]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const session = loadStartupSession(
        window.location.search,
        window.location.hash,
      );
      setOrigin(
        session.challenge?.origin ??
          ORIGINS[Math.floor(Math.random() * ORIGINS.length)].id,
      );
      if (session.challenge) setPace(session.challenge.pace);
      setSaved(session.saved);
      setGame(session.game);
      gameRef.current = session.game;
      setChallenge(session.challenge);
      setScores(loadScores());
      setUnlocks(loadUnlocks());
      if (session.warnings.length) notify(session.warnings.join('\n'));
      setLoaded(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [notify]);

  const commit = useCallback(
    (next: GameState) => {
      let persisted = true;
      try {
        saveGame(next);
      } catch {
        persisted = false;
        notify('自动存档失败，请从菜单导出存档，避免关闭网页后丢失进度。');
      }
      gameRef.current = next;
      setGame(next);
      setSaved(next);
      return persisted;
    },
    [notify],
  );

  useEffect(() => {
    if (game?.ending) {
      try {
        recordScore(game);
        const refresh = setTimeout(() => {
          setScores(loadScores());
          setUnlocks(loadUnlocks());
        }, 0);
        return () => clearTimeout(refresh);
      } catch {
        queueMicrotask(() => notify('战绩记录保存失败，可从菜单导出当前存档。'));
      }
    }
  }, [game, notify]);

  const dispatch = useCallback(
    (action: Action) => {
      const current = gameRef.current;
      if (!current) return false;
      sound.unlock();
      try {
        const next = step(current, action);
        commit(next);
        const fresh = next.reports
          .slice(current.reports.length)
          .filter((r) => !r.rival || r.index >= 65);

        if (fresh.length) {
          setReport(fresh[0]);
          setReportQueue(fresh.slice(1));
          setBlastKey((k) => k + 1);
          setReveal(0);
        } else {
          if (action.type === 'endMonth') sound.turn();
          else if (action.type === 'tech') sound.success();
          else sound.click();
          if (next.ending) {
            setModal('ending');
          } else if (
            (action.type === 'endMonth' ||
              (action.type === 'origin' && action.skill === 'directAction')) &&
            next.eventId &&
            !next.eventResolved
          ) {
            // Paradox-style dispatch popup on new turn events & Direct Action global broadcast!
            setModal('event');
          }
        }
        return true;
      } catch (e) {
        notify(e instanceof Error ? e.message : '操作失败。');
        return false;
      }
    },
    [commit, notify],
  );

  useEffect(
    () =>
      registerGameTools(
        () => gameRef.current,
        (action) => {
          if (!dispatch(action)) throw new Error('操作不可用。');
          return gameRef.current!;
        },
        locale,
      ),
    [dispatch, locale],
  );

  useEffect(() => {
    if (!report) return;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const timers = Array.from({ length: reduced ? 1 : 7 }, (_, n) =>
      setTimeout(() => {
        setReveal(reduced ? 6 : n);
        if (!reduced && n >= 1 && n <= 5) sound.tick(n - 1);
      }, reduced ? 0 : 420 + n * 190),
    );
    return () => timers.forEach(clearTimeout);
  }, [report, blastKey]);

  const handleImpact = useCallback(() => {
    if (!report) return;
    sound.blast(report.index);
    vibrateBlast(report.index);
  }, [report]);

  function launch(invite?: ChallengeInvite) {
    sound.unlock();
    sound.success();
    const rand = crypto.getRandomValues(new Uint32Array(2));
    const chosenSeed =
      invite?.seed ??
      `run-${rand[0].toString(36)}${rand[1].toString(36).slice(0, 4)}`;
    const next = createGame(
      chosenSeed,
      company,
      series,
      invite ? 'challenge' : 'free',
      invite?.origin ?? origin,
      invite?.pace ?? pace,
    );
    commit(next);
    setChallenge(invite ?? null);
    setReport(null);
    setReportQueue([]);
    setModal(null);
    setTab('overview');
    setActiveRes(null);
    window.history.replaceState(null, '', window.location.pathname);
  }

  function shuffleOrigin() {
    sound.unlock();
    sound.click();
    const others = ORIGINS.filter((o) => o.id !== origin);
    const pick = others[Math.floor(Math.random() * others.length)];
    setOrigin(pick.id);
  }

  function closeReport() {
    setExportPreview(null);
    if (reportQueue.length) {
      setReport(reportQueue[0]);
      setReportQueue((q) => q.slice(1));
      setBlastKey((k) => k + 1);
      setReveal(0);
    } else {
      setReport(null);
      if (game?.ending) setModal('ending');
      else if (game?.eventId && !game.eventResolved) setModal('event');
    }
  }

  function beginResearch() {
    if (!game) return;
    sound.unlock();
    sound.click();
    setNewName(`${game.series}-${game.models.length + 1}`);
    // Sensible default scale based on current cash so beginners don't get stuck on disabled button.
    setScale(
      game.resources.cash >= researchCost(game, 'medium') + 20
        ? 'medium'
        : 'small',
    );
    setModal('research');
  }

  async function generateExport(kind: ExportKind) {
    if (!game) return;
    if (kind !== 'ending' && kind !== 'ending-gif' && !report) return;
    sound.unlock();
    sound.click();
    setBusyLabel(
      kind === 'gif' || kind === 'sticker' || kind === 'ending-gif'
        ? tr('正在渲染动图…')
        : tr('正在生成战报…'),
    );
    // Let React paint loading indicator before heavy Canvas/GIF encoding.
    await new Promise((resolve) => setTimeout(resolve, 30));
    try {
      let blob: Blob;
      let filename: string;
      let title: string;
      const isEndExport = kind === 'ending' || kind === 'ending-gif';
      const slug = (isEndExport ? game.company : (report?.name ?? game.company))
        .toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fa5_-]+/g, '-')
        .slice(0, 24);
      if (kind === 'gif') {
        blob = await reportGif(game, report!, locale, variant);
        filename = `nuclear-chair-${slug}.gif`;
        title = tr('核爆动图 GIF');
      } else if (kind === 'sticker') {
        blob = await reportStickerGif(game, report!, locale, variant);
        filename = `nuclear-chair-sticker-${slug}.gif`;
        title = tr('微信表情包');
      } else if (kind === 'portrait') {
        blob = await reportPortraitPNG(game, report!, locale, variant);
        filename = `nuclear-chair-3x4-${slug}.png`;
        title = tr('小红书 3:4');
      } else if (kind === 'landscape') {
        blob = await reportLandscapePNG(game, report!, locale, variant);
        filename = `nuclear-chair-16x9-${slug}.png`;
        title = tr('X 横版 16:9');
      } else if (kind === 'ending-gif') {
        blob = await endingGif(game, locale, variant);
        filename = `nuclear-chair-ending-${slug}.gif`;
        title = tr('结局动图 GIF');
      } else {
        blob = await endingCardPNG(game, locale, variant);
        filename = `nuclear-chair-ending-${slug}.png`;
        title = tr('生成结局战报卡');
      }
      const shareText = `${reportText(game, isEndExport ? undefined : (report ?? undefined), locale)}\n${shareURL(game, isEndExport ? undefined : (report ?? undefined))}`;
      const url = URL.createObjectURL(blob);
      setExportPreview({ kind, blob, url, filename, title, shareText });
      sound.success();
    } catch (e) {
      notify(e instanceof Error ? e.message : '生成失败，请重试。');
    } finally {
      setBusyLabel('');
    }
  }

  async function copyShare(kind: 'text' | 'link') {
    if (!game) return;
    try {
      if (kind === 'text') {
        await copyText(
          `${reportText(game, report ?? undefined, locale)}\n${shareURL(game, report ?? undefined)}`,
        );
        notify('战报文案与短链接已复制。');
      } else {
        await copyText(shareURL(game, report ?? undefined));
        notify('短挑战链接已复制（可直接发微信 / 小红书 / X）。');
      }
      sound.click();
    } catch (e) {
      notify(e instanceof Error ? e.message : '复制失败。');
    }
  }

  async function importSave(file?: File) {
    if (!file) return;
    try {
      if (file.size > 400000) throw new Error('存档文件过大。');
      const restored = restore(JSON.parse(await file.text()));
      const persisted = commit(restored);
      setModal(null);
      setReport(null);
      setReportQueue([]);
      setTab('overview');
      window.history.replaceState(null, '', window.location.pathname);
      if (persisted) notify('存档已恢复。');
    } catch (e) {
      notify(e instanceof Error ? e.message : '存档无效或版本不兼容。');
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
      <span>
        {toast
          .split('\n')
          .map((message) => tr(message))
          .join('\n')}
      </span>
      <button
        type="button"
        onClick={() => setToast('')}
        aria-label={tr('关闭提示')}
      >
        <X size={16} />
      </button>
    </output>
  ) : null;

  const previewModal = (
    <ModalBox
      open={!!exportPreview}
      onClose={() => setExportPreview(null)}
      title={exportPreview?.title ?? ''}
      description={
        inApp
          ? tr('长按上方图片保存或转发给好友')
          : tr(
              '手机 / 微信 / 小红书用户可直接长按图片保存，电脑端可点击下方下载。',
            )
      }
    >
      {exportPreview && (
        <div className="export-preview-box">
          <div className="export-img-wrap">
            <img
              src={exportPreview.url}
              alt={exportPreview.title}
              className="export-preview-img"
            />
          </div>
          <p className={`export-tip ${inApp ? 'highlight' : ''}`}>
            👆{' '}
            {locale === 'zh'
              ? exportPreview.kind === 'sticker'
                ? '微信里长按动图 → 发送给朋友 → 长按添加到表情包！'
                : '长按图片即可保存到相册 / 直接转发给好友'
              : 'Long-press the image to save to photos or share directly.'}
          </p>
          <div className="export-preview-actions">
            <button
              type="button"
              className="primary compact"
              onClick={() => {
                downloadBlob(exportPreview.blob, exportPreview.filename);
                notify(
                  locale === 'zh'
                    ? `已保存 ${exportPreview.filename}`
                    : `Saved ${exportPreview.filename}`,
                );
              }}
            >
              <Download size={16} />
              {tr('下载文件')}
            </button>
            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  void nativeShareBlob(
                    exportPreview.blob,
                    exportPreview.filename,
                    exportPreview.shareText,
                    GAME_TITLE[locale],
                  ).then((shared) => {
                    if (shared) notify('已打开系统分享');
                    else {
                      downloadBlob(exportPreview.blob, exportPreview.filename);
                      notify('当前浏览器不支持直接分享文件，已触发下载或请长按存图。');
                    }
                  });
                }}
              >
                <Share2 size={16} />
                {tr('系统分享')}
              </button>
            )}
            <button
              type="button"
              className="secondary"
              onClick={() => {
                void copyText(exportPreview.shareText).then(() =>
                  notify('配文与短挑战链接已复制。'),
                );
              }}
            >
              <Copy size={16} />
              {tr('复制战报文案')}
            </button>
          </div>
          <small className="export-size">
            {(exportPreview.blob.size / 1024).toFixed(0)} KB ·{' '}
            {exportPreview.blob.type === 'image/gif' ? 'GIF89a 动图' : 'PNG 高清'}
          </small>
        </div>
      )}
    </ModalBox>
  );

  if (!loaded)
    return (
      <main className="start-screen">
        <div className="empty-state">
          <Armchair size={48} aria-hidden="true" />
          <p>
            <output aria-live="polite">{tr('正在读取本地进度…')}</output>
          </p>
        </div>
      </main>
    );

  // ═══════════════════════════════════════════════════════
  //  TITLE SCREEN (Instant 1-screen mobile & PC onboarding)
  // ═══════════════════════════════════════════════════════
  if (!game) {
    const selectedOrigin = originById(origin);
    return (
      <main className="start-screen start-v3" data-origin={origin}>
        {hiddenInput}
        <header className="brand">
          <LanguageSwitch />
          <Armchair size={29} />
          <b aria-label={GAME_TITLE[locale]}>
            {locale === 'zh' ? '核椅畏' : 'NUCLEAR CHAIR'}
            <small>{locale === 'zh' ? 'AI大亨模拟器' : 'An AGI Odyssey'}</small>
          </b>
          <span>2022 → 2036</span>
          <button
            type="button"
            className="icon-button start-help-btn"
            aria-label={tr('玩法说明')}
            onClick={() => setModal('help')}
          >
            <CircleHelp size={20} />
          </button>
        </header>

        {challenge && (
          <section className="challenge-banner" aria-label={tr('来自朋友的战书')}>
            <div className="challenge-banner-text">
              <span className="challenge-pill">
                <Swords size={15} />
                {tr('来自朋友的战书')}
              </span>
              <strong>
                {locale === 'zh'
                  ? `${challenge.challenger || '某位 CEO'} 的 ${challenge.modelName || '模型'} 炸出了 ${challenge.targetTons > 0 ? formatYield(challenge.targetTons, locale) : '核弹'}！`
                  : `${challenge.challenger || 'A rival'} blasted ${challenge.targetTons > 0 ? formatYield(challenge.targetTons, locale) : 'a nuke'} with ${challenge.modelName || 'their model'}!`}
              </strong>
              <small>
                {tr(originById(challenge.origin).name)} ·{' '}
                {tr(PACES[challenge.pace].name)} · {tr('种子')} {challenge.seed}
              </small>
            </div>
            <button
              type="button"
              className="primary compact"
              onClick={() => launch(challenge)}
            >
              {tr('接受同种子挑战')}
              <ArrowRight size={17} />
            </button>
          </section>
        )}

        <section className="hero-v3">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="live-dot" />
              2022–2036 · {tr('14 年 AI 研发物语')}
            </div>
            <h1>
              {tr('请坐。')}
              <br />
              {tr('下一场')}
              <span>{tr('AI核爆，')}</span>
              {tr('由你发布。')}
            </h1>
            <p className="hero-sub">
              {locale === 'zh'
                ? '烧钱训模型，把对手炸回椅子里，一键导出核椅瘫坐 GIF 表情包。'
                : 'Burn cash, ship frontier models, blast rival CEOs back into their chairs, and export pixel GIF memes.'}
            </p>

            {/* Quick Pace Toggle right on first screen */}
            <fieldset className="pace-toggle">
              <legend className="sr-only">{tr('选择游戏节奏')}</legend>
              {(['standard', 'epic'] as Pace[]).map((pid) => {
                const cfg = PACES[pid];
                const active = pace === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    aria-pressed={active}
                    className={`pace-btn ${active ? 'active' : ''}`}
                    onClick={() => {
                      sound.unlock();
                      sound.click();
                      setPace(pid);
                    }}
                  >
                    <b>
                      {pid === 'standard' ? '⚡ ' : '🏛️ '}
                      {tr(cfg.name)}
                    </b>
                    <small>{tr(cfg.shortName)}</small>
                  </button>
                );
              })}
            </fieldset>

            {/* Instant 1-tap Launch */}
            <div className="hero-cta-row">
              <button
                type="button"
                className="primary hero-launch-btn"
                onClick={() => launch()}
              >
                {tr('立刻就座')} · {tr(selectedOrigin.name)}
                <ArrowRight size={20} />
              </button>
              <button
                type="button"
                className="secondary hero-shuffle-btn"
                onClick={shuffleOrigin}
                title={tr('换个起源')}
              >
                <Dices size={18} />
                <span>{tr('换个起源')}</span>
              </button>
            </div>

            <div className="founder-save-actions">
              {saved && !saved.ending && (
                <button
                  type="button"
                  className="resume-button"
                  onClick={() => {
                    commit(saved);
                  }}
                >
                  <Play size={15} />
                  {locale === 'zh'
                    ? `继续 ${saved.company} · ${gameDateLabel(saved)}`
                    : `Resume ${saved.company} · ${gameDateLabel(saved)}`}
                  <ChevronRight size={16} />
                </button>
              )}
              <button
                type="button"
                className="text-button setup-toggle-btn"
                onClick={() => setShowSetup((v) => !v)}
              >
                <SlidersHorizontal size={14} />
                {showSetup ? tr('收起定制') : tr('定制公司与起源')}
                <ChevronDown
                  size={14}
                  className={showSetup ? 'rotated' : ''}
                />
              </button>
              <button
                type="button"
                className="text-button"
                onClick={() => inputRef.current?.click()}
              >
                {tr('导入存档')}
              </button>
            </div>
          </div>

          {/* LIVE animated showcase visible on BOTH mobile & PC! */}
          <div className="start-art game-art hero-art-v3">
            <div className="art-label">
              <span>LIVE · {tr('核椅监测台')}</span>
              <span className="seat-badge">
                {tr('难度:')} {'★'.repeat(selectedOrigin.difficulty)}
                {'☆'.repeat(5 - selectedOrigin.difficulty)}{' '}
                {tr(selectedOrigin.name)}
              </span>
            </div>
            <NuclearChairCanvas
              showcase
              origin={origin}
              variant={variant}
              ariaLabel={tr('原创 CEO 瘫坐在办公椅上，窗外升起夸张蘑菇云')}
            />
            <div className="art-bottom">
              <span>
                {locale === 'zh' ? '小红书 · X · 微信' : 'GIF · Sticker · 3:4 · 16:9'}
                <br />
                <b>
                  {locale === 'zh'
                    ? '支持真 GIF 动图 & 表情包'
                    : 'Real pixel GIF & meme exports'}
                </b>
              </span>
              <span className="seat-number">2022→2036</span>
            </div>
          </div>
        </section>

        <form
          className={`founder-form company-customization setup-panel-v3 ${showSetup ? 'open' : ''}`}
          aria-labelledby="company-customization-title"
          onSubmit={(e) => {
            e.preventDefault();
            launch();
          }}
        >
          <div className="customization-heading">
            <div>
              <h2 id="company-customization-title">{tr('公司定制')}</h2>
              <p>{tr('给公司取个名字，选一个改变行业的起点。')}</p>
            </div>
            <span className="calendar-badge">
              {START_DATE.replace(/-/g, '.')} → {END_DATE.replace(/-/g, '.')}
              <br />
              {tr(PACES[pace].name)} · {tr(PACES[pace].shortName)}
            </span>
          </div>
          <div className="form-pair">
            <label>
              {tr('公司名称')}
              <input
                aria-label={tr('公司名称')}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                maxLength={20}
                required
              />
            </label>
            <label>
              {tr('模型系列')}
              <input
                aria-label={tr('模型系列')}
                value={series}
                onChange={(e) => setSeries(e.target.value)}
                maxLength={18}
                required
              />
            </label>
          </div>
          <OriginPicker value={origin} onChange={setOrigin} />
          <button type="submit" className="primary">
            {tr('以 {0} 起步', [tr(selectedOrigin.name)])} · {tr(PACES[pace].name)}
            <ArrowRight size={20} />
          </button>
        </form>

        {!!scores.length && (
          <section className="local-records">
            <div>
              <Trophy size={18} />
              <h2>{tr('这台设备的核爆纪录')}</h2>
              <small>{tr('本地记录 · 无全球排名')}</small>
            </div>
            {scores.slice(0, 3).map((entry, i) => (
              <article key={entry.key}>
                <span>0{i + 1}</span>
                <b>{entry.company}</b>
                <small>
                  {tr(PACES[entry.pace].name)} ·{' '}
                  {tr(
                    ENDINGS[entry.ending as keyof typeof ENDINGS]?.title ?? '',
                  )}
                </small>
                <strong>{formatYield(entry.tons, locale)}</strong>
              </article>
            ))}
          </section>
        )}

        <footer>
          {tr('虚构公司，真实烧钱感。')}
          <span>{tr('AGI 距离我们仍然还有六个月。')}</span>
        </footer>
        <Help open={modal === 'help'} close={() => setModal(null)} />
        {toastView}
      </main>
    );
  }

  // ═══════════════════════════════════════════════════════
  //  IN-GAME CONSOLE (Desktop 2-col + Mobile 100dvh Shell)
  // ═══════════════════════════════════════════════════════
  const s = game;
  const cfg = PACES[s.pace];
  const f = finances(s);
  const netCash = f.revenue - f.expense;
  const p = s.project;
  const pPct = p ? Math.floor((p.work / p.required) * 100) : 0;
  const currentModel = s.models.at(-1);
  const storyEvent = !s.eventResolved ? resolveStoryEvent(s) : null;
  const preview = projectedScores(s);
  const isLocked = !!s.ending;
  const act = (action: Action) => dispatch(action);
  const startAction: Action = { type: 'start', name: newName, scale, focus };
  const disabledStart = disabledReason(s, startAction);
  const disabledRelease = disabledReason(s, { type: 'release', policy });
  const playerReports = s.reports.filter((r) => !r.rival);
  const ending = localizeContent(endingFor(s), tr);
  const rec = recommendedAction(s, f);
  const era = currentEra(s);
  const eraInfo = ERA_META[era];
  const ceiling = baseTechCeiling(s);
  const agiCount = countAgiTechs(s);
  const claimOdds = agiClaimChance(s);
  const agiChecklist = agiMilestoneChecklist(s);
  const synthReady = isSyntheticMindVisible(s);
  const synthWaitLeft = synthRevealCountdown(s);
  const publicOwnedCount = PUBLIC_TECHS.filter((t) =>
    s.technologies.includes(t.id),
  ).length;
  const canOpenAgi =
    s.models.length > 0 && (agiCount >= 1 || s.month >= cfg.agiUnlockTurn);
  const sect = diagnoseSect(s, locale);
  const scoreBoard = isMundaneEnding(s.ending) ? rankCompanies(s) : [];
  const topRivalAgi = [...s.rivals].sort(
    (a, b) =>
      countRivalAgiTechs(b.technologies) - countRivalAgiTechs(a.technologies) ||
      (b.agiProgress ?? 0) - (a.agiProgress ?? 0),
  )[0];
  const topRivalAgiCount = topRivalAgi
    ? countRivalAgiTechs(topRivalAgi.technologies)
    : 0;
  const agiWinner = s.agiWinnerId
    ? s.rivals.find((r) => r.id === s.agiWinnerId)
    : null;
  const myStaff = playerStaff(s);
  const myPerks = teamTraitBonuses(s);
  const unhappyStaff = myStaff.filter((t) => t.satisfaction < 48).length;
  const openPoachFor = (rivalId: string) => {
    sound.unlock();
    sound.click();
    setPoachRivalFilter(rivalId);
    setTalentSubTab('poach');
    setTab('talent');
  };
  const unit = turnUnit(s.pace, locale);
  const nextTurnText =
    locale === 'zh'
      ? s.ap > 0
        ? `结束本${cfg.unitZh}`
        : `进入下${cfg.unitZh}`
      : s.ap > 0
        ? `End ${cfg.unitEn}${s.month}`
        : `Next ${s.pace === 'standard' ? 'Qtr' : 'Mo'}`;

  const resourceItems: {
    id: Resource;
    label: string;
    value: string;
    short: string;
    icon: typeof Banknote;
    hint: string;
    badge?: string;
    danger?: boolean;
  }[] = [
    {
      id: 'cash',
      label: tr('现金'),
      value: money(s.resources.cash),
      short: moneyShort(s.resources.cash),
      badge: `${netCash >= 0 ? '+' : ''}${Math.round(netCash)}`,
      icon: Banknote,
      hint:
        locale === 'zh'
          ? `本${cfg.unitZh}预计净现金流 ${signed(netCash)}M（收入 ${f.revenue.toFixed(0)} / 支出 ${f.expense.toFixed(0)}）`
          : `Est. net ${signed(netCash)}M (${f.revenue.toFixed(0)} in / ${f.expense.toFixed(0)} out)`,
      danger: s.resources.cash < f.expense * 2,
    },
    {
      id: 'compute',
      label: tr('算力'),
      value: s.resources.compute.toFixed(0),
      short: s.resources.compute.toFixed(0),
      icon: Cpu,
      hint: tr('服务负载 {0} / {1}', [
        f.load.toFixed(0),
        f.capacity.toFixed(0),
      ]),
      danger: f.load > f.capacity,
    },
    {
      id: 'talent',
      label: tr('人才'),
      value: s.resources.talent.toFixed(0),
      short: s.resources.talent.toFixed(0),
      icon: Users,
      hint:
        locale === 'zh'
          ? `在职 ${myStaff.length} 人（均满意 ${myPerks.avgSatisfaction}%）· 研发 ${researchSpeed(s).toFixed(0)} / ${cfg.unitZh}`
          : `${myStaff.length} staff (${myPerks.avgSatisfaction}% mood) · R&D ${researchSpeed(s).toFixed(0)}/turn`,
      danger: unhappyStaff > 0,
    },
    {
      id: 'hype',
      label: tr('热度'),
      value: s.resources.hype.toFixed(0),
      short: s.resources.hype.toFixed(0),
      icon: Flame,
      hint:
        s.resources.hype >= 70
          ? tr('全网正在等你发布')
          : locale === 'zh'
            ? `每${cfg.unitZh}自然衰减 ${cfg.hypeDecay}`
            : `Decays ${cfg.hypeDecay} per turn`,
    },
    {
      id: 'trust',
      label: tr('信任'),
      value: s.resources.trust.toFixed(0),
      short: s.resources.trust.toFixed(0),
      icon: ShieldCheck,
      hint:
        s.resources.trust >= 65
          ? tr('企业客户愿意听你讲')
          : tr('安全测试可以提升'),
      danger: s.resources.trust < 25,
    },
  ];

  const renderActionsSection = () => {
    const groups: { id: 'rd' | 'biz'; label: string }[] = [
      { id: 'rd', label: tr('研发与基建') },
      { id: 'biz', label: tr('商业与口碑') },
    ];
    return (
      <section className="action-panel">
        <div className="section-title">
          <h2>{tr('今天，CEO 做什么？')}</h2>
          <span>{s.ap}/2 AP</span>
        </div>
        {groups.map((grp) => (
          <div className="action-group" key={grp.id}>
            <div className="action-group-label">{grp.label}</div>
            <div className="action-grid">
              {(Object.keys(ACTIONS) as SimpleAction[])
                .filter((k) => k !== 'eval' && ACTIONS[k].group === grp.id)
                .map((key) => {
                  const a = localizeContent(ACTIONS[key], tr);
                  const Icon = actionIcons[key];
                  const reason = disabledReason(s, {
                    type: 'act',
                    action: key,
                  });
                  const isRec = !reason && rec?.key === key;
                  return (
                    <button
                      type="button"
                      key={key}
                      className={`action-card ${isRec ? (rec.urgent ? 'rec-urgent' : 'rec-tip') : ''}`}
                      disabled={isLocked || !!reason}
                      title={reason ? tr(reason) : a.description}
                      onClick={() => act({ type: 'act', action: key })}
                    >
                      {isRec && (
                        <span className="action-rec-badge">
                          {rec.urgent ? tr('紧急') : tr('推荐')}
                        </span>
                      )}
                      <div>
                        <Icon size={18} />
                        <span>
                          {key === 'finance'
                            ? `+${fundingAmount(s)}M`
                            : `$${actionCost(s, key)}M`}
                        </span>
                      </div>
                      <b>{a.name}</b>
                      <small>{a.description}</small>
                    </button>
                  );
                })}
              {grp.id === 'rd' && (
                <button
                  type="button"
                  className={`action-card talent-shortcut-card ${unhappyStaff > 0 ? 'rec-urgent' : myStaff.length < 4 ? 'rec-tip' : ''}`}
                  onClick={() => {
                    sound.unlock();
                    sound.click();
                    setTalentSubTab(unhappyStaff > 0 ? 'team' : 'pool');
                    setTab('talent');
                  }}
                >
                  {(unhappyStaff > 0 || myStaff.length < 4) && (
                    <span className="action-rec-badge">
                      {unhappyStaff > 0
                        ? locale === 'zh'
                          ? `${unhappyStaff}人动摇`
                          : `${unhappyStaff}!`
                        : tr('推荐')}
                    </span>
                  )}
                  <div>
                    <Users size={18} />
                    <span>{myStaff.length}/12</span>
                  </div>
                  <b>{locale === 'zh' ? '人才中心' : 'Talent Hub'}</b>
                  <small>
                    {locale === 'zh'
                      ? '招募 / 培训升级 / 调薪留人 / 精准挖角'
                      : 'Hire, train, adjust comp & poach rivals'}
                  </small>
                </button>
              )}
            </div>
          </div>
        ))}
      </section>
    );
  };

  const activeResObj = activeRes
    ? resourceItems.find((x) => x.id === activeRes)
    : null;

  const activeComments = report
    ? generateComments(report, locale, victimDisplayName(report, s, locale))
    : [];

  return (
    <div className="game-shell shell-v3" data-origin={s.origin}>
      {hiddenInput}

      {/* ── Sticky Header (Compact on mobile, rich on desktop) ── */}
      <header className="game-header">
        <button
          type="button"
          className="brand brand-button"
          onClick={() => setModal('menu')}
        >
          <Armchair size={26} />
          <b aria-label={GAME_TITLE[locale]}>
            {locale === 'zh' ? '核椅畏' : 'NUCLEAR CHAIR'}
            <small>
              {locale === 'zh' ? 'AI大亨模拟器' : 'An AGI Odyssey'}
            </small>
          </b>
        </button>

        <div className="mobile-date-pill">
          <b>{gameDateLabel(s)}</b>
          <span>
            {turnTag(s.month, s.pace)}/{duration(s)}
          </span>
        </div>

        <div className="company-label">
          <span className="live-dot" />
          {s.company}
          <small>
            {tr(PACES[s.pace].name)} · {tr(originById(s.origin).name)}
          </small>
        </div>

        <div className="header-right">
          <LanguageSwitch />
          <span className="seed-label">
            {tr('种子')} / {s.seed}
          </span>
          <button
            type="button"
            className="icon-button"
            title={muted ? tr('开启音效') : tr('静音')}
            aria-label={muted ? tr('开启音效') : tr('静音')}
            onClick={() => {
              const next = !muted;
              setMuted(next);
              sound.muted = next;
              if (!next) {
                sound.unlock();
                sound.click();
              }
            }}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={tr('玩法说明')}
            onClick={() => setModal('help')}
          >
            <CircleHelp size={19} />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={tr('存档与菜单')}
            onClick={() => setModal('menu')}
          >
            <Save size={18} />
          </button>
        </div>
      </header>

      {/* ── Mobile Sticky Compact 5-Resource Strip ── */}
      <div className="mobile-hud-strip" aria-label={tr('核心资源')}>
        {resourceItems.map((r) => (
          <button
            type="button"
            key={r.id}
            className={`hud-pill res-${r.id} ${r.danger ? 'danger' : ''} ${activeRes === r.id ? 'active' : ''}`}
            onClick={() => setActiveRes((cur) => (cur === r.id ? null : r.id))}
          >
            <span className="hud-pill-top">
              <r.icon size={12} />
              {r.label}
            </span>
            <strong>{r.short}</strong>
            {r.badge && (
              <em className={netCash < 0 ? 'neg' : 'pos'}>{r.badge}</em>
            )}
          </button>
        ))}
      </div>
      {activeResObj && (
        <output className="mobile-hud-detail" aria-live="polite">
          <span>
            <b>{activeResObj.label}</b>：{activeResObj.value} ·{' '}
            {activeResObj.hint}
          </span>
          <button
            type="button"
            aria-label={tr('关闭提示')}
            onClick={() => setActiveRes(null)}
          >
            <X size={14} />
          </button>
        </output>
      )}

      {challenge && challenge.targetTons > 0 && !s.ending && (
        <div className="shared-banner challenge-active-bar">
          <span>
            <Swords size={15} />
            {locale === 'zh'
              ? `挑战目标：超越 ${challenge.challenger || '朋友'} 的 ${formatYield(challenge.targetTons, locale)}（当前最高 ${formatYield(s.maxTons, locale)}）`
              : `Target: beat ${formatYield(challenge.targetTons, locale)} (yours: ${formatYield(s.maxTons, locale)})`}
          </span>
          {s.maxTons > challenge.targetTons && (
            <strong className="challenge-cleared">
              🎉 {locale === 'zh' ? '已反超！' : 'BEATEN!'}
            </strong>
          )}
        </div>
      )}

      {topRivalAgiCount >= 2 && !s.ending && topRivalAgi && (
        <button
          type="button"
          className={`agi-danger-bar ${topRivalAgiCount >= 3 ? 'critical' : ''}`}
          onClick={() => setTab('market')}
        >
          <span>
            🚨{' '}
            {locale === 'zh'
              ? `AGI 竞速警报：${rivalDisplayName(topRivalAgi, locale)} 已掌握 ${topRivalAgiCount}/4 项 ★AGI 科技！点此去「情报」狙击或加速科技树`
              : `AGI RACE ALERT: ${rivalDisplayName(topRivalAgi, locale)} owns ${topRivalAgiCount}/4 ★AGI techs! Tap to snipe`}
          </span>
          <ChevronRight size={15} />
        </button>
      )}

      <main className="dashboard">
        {/* Desktop Month Heading (hidden on narrow mobile since sticky HUD + dock handle it) */}
        <section className="month-heading desktop-only-heading">
          <div>
            <div className="eyebrow">
              {s.ending ? tr('本轮创业已落幕') : tr('下一颗大的，正在训练')}
            </div>
            <h1>
              {s.ending ? (
                ending?.title
              ) : (
                <>
                  {locale === 'zh' ? '第 ' : `${cfg.unitEn} `}
                  <span>{String(s.month).padStart(2, '0')}</span>
                  {locale === 'zh' ? ` ${cfg.unitZh}` : ''}
                  <span className="month-total"> / {duration(s)}</span>
                </>
              )}
            </h1>
            <div className="campaign-date">
              <time>{gameDateLabel(s)}</time>
              <span> → 2036</span>
              <b>{tr(cfg.name)}</b>
              <b>{tr(originById(s.origin).name)}</b>
              <b className="era-pill">
                E{era} · {locale === 'zh' ? eraInfo.name : eraInfo.nameEn} (×
                {eraInfo.costMult.toFixed(1)})
              </b>
            </div>
            <p>{s.ending ? ending?.quote : tr(s.environment.label)}</p>
          </div>
          <div className="month-controls">
            <div className="ap">
              <span>{tr('本月行动')}</span>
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
              <button
                type="button"
                className="primary"
                onClick={() => setModal('ending')}
              >
                {tr('查看最终成绩')}
                <Trophy size={18} />
              </button>
            ) : storyEvent ? (
              <button
                type="button"
                className={`primary event-pulse-btn ${storyEvent.kind === 'synth' ? 'synth-btn' : ''}`}
                onClick={() => setModal('event')}
              >
                {storyEvent.kind === 'synth'
                  ? locale === 'zh'
                    ? '☣️ 裁决绝密提案'
                    : '☣️ Secret Proposal'
                  : storyEvent.kind === 'hack'
                    ? locale === 'zh'
                      ? '⚡ 查看黑客广播'
                      : '⚡ Breach Alert'
                    : storyEvent.kind === 'manifesto'
                    ? locale === 'zh'
                      ? '📜 裁决理念宣言'
                      : '📜 Manifesto Event'
                    : tr('处理本回合事件')}
                <ArrowRight size={18} />
              </button>
            ) : (
              <button
                type="button"
                className="primary"
                onClick={() => act({ type: 'endMonth' })}
              >
                {nextTurnText}
                <ArrowRight size={19} />
              </button>
            )}
            <small>
              {storyEvent
                ? tr('先处理本回合剧情事件，再推进时间。')
                : s.ap > 0
                  ? tr('未使用的行动点不会结转')
                  : tr('研发、收支和对手将在月末结算')}
            </small>
          </div>
        </section>

        {/* Desktop 5-Resource Cards */}
        <section
          className="resource-grid desktop-only-resources"
          aria-label={tr('核心资源')}
        >
          {resourceItems.map((r) => (
            <article
              key={r.id}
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
          onValueChange={(v) => {
            sound.unlock();
            sound.click();
            setTab(String(v));
          }}
        >
          <TabsList className="main-tabs desktop-tabs" variant="line">
            <TabsTrigger value="overview">
              <Layers />
              {tr('经营总览')}
            </TabsTrigger>
            <TabsTrigger value="talent">
              <Users />
              {locale === 'zh' ? '人才中心' : 'Talent'}
              <span>
                {myStaff.length}
                {unhappyStaff > 0 ? '!' : ''}
              </span>
            </TabsTrigger>
            <TabsTrigger value="research">
              <FlaskConical />
              {locale === 'zh' ? '科技树' : 'Tech Tree'}
              <span>
                {publicOwnedCount}/{PUBLIC_TECHS.length}
                {synthReady ? '!' : ''}
              </span>
            </TabsTrigger>
            <TabsTrigger value="market">
              <Globe />
              {tr('市场情报')}
            </TabsTrigger>
            <TabsTrigger value="reports">
              <Radio />
              {tr('发布档案')}
              <span>{playerReports.length}</span>
            </TabsTrigger>
          </TabsList>

          {/* ── OVERVIEW TAB ── */}
          <TabsContent value="overview">
            <div className="dashboard-grid">
              <div className="main-column">
                {/* Compact inline banner to re-open the Paradox-style Story Event popup whenever minimized */}
                {storyEvent && (
                  <button
                    type="button"
                    className={`pdx-inline-banner kind-${storyEvent.kind}`}
                    onClick={() => setModal('event')}
                  >
                    <div>
                      <small>
                        {storyEvent.kind === 'synth'
                          ? locale === 'zh'
                            ? '☣️ 绝密危急提案 · 0 AP · 点击展开'
                            : '☣️ TOP SECRET PROPOSAL · 0 AP · TAP TO OPEN'
                          : storyEvent.kind === 'manifesto'
                            ? locale === 'zh'
                              ? '📜 理念宣言事件 · 0 AP · 点击裁决'
                              : '📜 IDEOLOGY MANIFESTO · 0 AP · TAP TO OPEN'
                            : storyEvent.kind === 'hack'
                              ? locale === 'zh'
                                ? '⚡ 全网黑客公开事件 · 0 AP · 点击裁决'
                                : '⚡ GLOBAL BREACH ALERT · 0 AP · TAP TO OPEN'
                              : locale === 'zh'
                                ? `📰 待处理剧情事件 · ${storyEvent.category} · 0 AP`
                                : `📰 PENDING DISPATCH · ${tr(storyEvent.category)} · 0 AP`}
                      </small>
                      <strong>
                        {locale === 'zh'
                          ? storyEvent.title
                          : (storyEvent.titleEn ?? tr(storyEvent.title))}
                      </strong>
                    </div>
                    <ChevronRight size={18} />
                  </button>
                )}

                {/* Living Kairosoft-style Pixel Office Stage (ALWAYS visible!) */}
                <section className="office-card live-stage-card">
                  <div className="office-stage-wrap">
                    <NuclearChairCanvas
                      intensity={0}
                      actorId="player"
                      variant={variant}
                      origin={s.origin}
                      training={!!p}
                      trainingPct={pPct}
                      staff={myStaff.slice(0, 6).map((emp) => ({
                        id: emp.id,
                        avatar: emp.avatar,
                        satisfaction: emp.satisfaction,
                        level: emp.level,
                      }))}
                      ariaLabel={tr('CEO 坐在办公室内，模型正在训练')}
                    />
                    <span className="stage-env-tag">
                      {tr(s.environment.label)}
                    </span>
                  </div>
                  <div className="office-stage-meta">
                    <span className="section-kicker">{tr('CEO 实况')}</span>
                    <h3>
                      {p
                        ? locale === 'zh'
                          ? `${p.name} 训练中 (${pPct}%)`
                          : `${p.name} training (${pPct}%)`
                        : s.ap
                          ? tr('你还有时间做个决定。')
                          : tr('今天的愿景额度已用完。')}
                    </h3>
                    <p>
                      {s.models.length
                        ? tr('模型在替你赚钱，也在替你交电费。')
                        : tr('公司还没有产品。椅子倒是很舒服。')}
                    </p>
                    <div className="stage-quick-stats">
                      <span>
                        🪑 {tr('耐心')} <b>{Math.round(s.patience)}</b>
                      </span>
                      <span>
                        📊 {tr('份额')} <b>{share(s).toFixed(1)}%</b>
                      </span>
                      <span>
                        🎯 {locale === 'zh' ? '上限' : 'Cap'} <b>{ceiling}</b>
                      </span>
                      <button
                        type="button"
                        className={`charter-mini-btn team-mini-btn ${unhappyStaff > 0 ? 'warn' : ''}`}
                        onClick={() => {
                          setTalentSubTab('team');
                          setTab('talent');
                        }}
                      >
                        <Users size={12} />
                        {locale === 'zh'
                          ? `${myStaff.length}人 · ${myPerks.avgSatisfaction}%`
                          : `${myStaff.length} · ${myPerks.avgSatisfaction}%`}
                      </button>
                      <button
                        type="button"
                        className="charter-mini-btn"
                        onClick={() => setModal('ideology')}
                      >
                        <ScrollText size={12} />
                        {locale === 'zh'
                          ? `理念 · ${sect.code}`
                          : `Ideal · ${sect.code}`}
                      </button>
                    </div>
                  </div>
                </section>

                {/* Primary Model R&D Panel */}
                <section className="research-panel">
                  <div className="panel-heading">
                    <span>
                      <span className="live-dot" />
                      {p ? tr('训练进行中') : tr('模型研发任务')}
                    </span>
                    <span>
                      {p
                        ? `${tr(SCALES[p.scale].name)} · ${locale === 'zh' ? '范式上限' : 'Cap'} ${ceiling}`
                        : `${locale === 'zh' ? '当前范式上限' : 'Score Cap'} ${ceiling}/99`}
                    </span>
                  </div>
                  <div className="research-body single-col-clean">
                    <div>
                      <h2>
                        {p
                          ? p.name
                          : currentModel
                            ? tr('下一代，会更炸。')
                            : tr('先造一个有点东西的模型。')}
                      </h2>
                      <p>
                        {p
                          ? tr('研发重点：{0}', [
                              p.focus.map((d) => tr(LABELS[d])).join(' + '),
                            ])
                          : currentModel
                            ? tr('{0} 已在服务用户，继续向技术前沿推进。', [
                                currentModel.name,
                              ])
                            : tr(
                                '选择训练规模和两个研发重点。成本、能力与发布时机，由你决定。',
                              )}
                      </p>
                      {p ? (
                        <>
                          <div className="progress-label">
                            <b>
                              {pPct}
                              <small>%</small>
                            </b>
                            <span>
                              {p.work >= p.required
                                ? tr('训练完成，等待发布')
                                : locale === 'zh'
                                  ? `预计还需 ${Math.ceil((p.required - p.work) / researchSpeed(s))} 个${unit}`
                                  : `~${Math.ceil((p.required - p.work) / researchSpeed(s))} ${unit} left`}
                            </span>
                          </div>
                          <Meter
                            value={(p.work / p.required) * 100}
                            label={tr('研发进度')}
                          />
                          <div className="training-meta">
                            <span>
                              {tr('安全')} {Math.round(p.safety)}
                            </span>
                            <span>
                              {tr('追加训练')} {p.boosts}/4
                            </span>
                            <span>
                              {p.eval
                                ? tr('内部 Eval 已完成')
                                : tr('能力尚未揭晓')}
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="research-empty">
                          <Atom size={36} strokeWidth={1.5} />
                          <span>
                            {tr('每一个伟大的模型，')}
                            {tr('都始于一张昂贵的账单。')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  {p?.eval && preview && (
                    <div className="eval-grid">
                      {DIMS.map((d) => (
                        <div key={d}>
                          <span>{tr(LABELS[d])}</span>
                          <strong>
                            {Math.max(0, preview[d] - 4)}–
                            {Math.min(99, preview[d] + 4)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="research-footer">
                    {p ? (
                      <>
                        <button
                          type="button"
                          className="primary compact release-cta"
                          disabled={
                            isLocked || s.ap < 1 || p.work / p.required < 0.65
                          }
                          onClick={() => {
                            sound.unlock();
                            sound.click();
                            setModal('release');
                          }}
                        >
                          {p.work >= p.required
                            ? `🚀 ${tr('发布模型')}`
                            : tr('提前发布')}
                          <ArrowUpRight size={17} />
                        </button>
                        <button
                          type="button"
                          className="dark-button"
                          disabled={
                            isLocked ||
                            !!disabledReason(s, { type: 'act', action: 'eval' })
                          }
                          onClick={() => act({ type: 'act', action: 'eval' })}
                        >
                          <FlaskConical size={16} />
                          {p.eval ? tr('Eval 已完成') : tr('内部 Eval · $5M')}
                        </button>
                        <button
                          type="button"
                          className="dark-button"
                          disabled={isLocked}
                          onClick={() => {
                            setPivotFocus([...p.focus]);
                            setModal('pivot');
                          }}
                          title={tr('调整/取消')}
                        >
                          <MoreHorizontal size={16} />
                          {tr('调整/取消')}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="primary compact"
                        disabled={isLocked || s.ap < 1}
                        onClick={beginResearch}
                      >
                        <Plus size={17} />
                        {tr('立项新模型')}
                      </button>
                    )}
                    <small>
                      {p
                        ? tr('进度 ≥65% 可提前发布；未训满会损失能力。')
                        : tr('立项消耗 1 个行动点，之后每月自动推进。')}
                    </small>
                  </div>
                </section>

                {/* Desktop shows OriginPanel here; mobile places it cleanly inside the Acts tab */}
                <div className="desktop-only-block">
                  <OriginPanel game={s} act={act} locked={isLocked} compact />
                </div>

                {/* News Radio */}
                <section className="news-panel">
                  <div className="section-title">
                    <h2>
                      <Radio size={18} />
                      {tr('行业电台')}
                    </h2>
                    <span>{tr('实时消息')}</span>
                  </div>
                  <div className="news-feed">
                    {s.news.slice(0, 6).map((n, i) => (
                      <article key={`${n.month}-${i}`}>
                        <span className="news-month">
                          {turnTag(n.month, s.pace)}
                        </span>
                        <span className={`news-dot ${n.kind}`} />
                        <p>{tr(rivalNewsText(n, locale))}</p>
                      </article>
                    ))}
                  </div>
                </section>

                {/* Mobile AGI shortcut card */}
                {canOpenAgi && (
                  <div className="mobile-only-block">
                    <button
                      type="button"
                      className="agi-mobile-banner"
                      onClick={() => setModal('agi')}
                    >
                      <Sparkles size={18} />
                      <span>
                        {agiCount >= 1
                          ? locale === 'zh'
                            ? `宣称 AGI · ${agiCount}/4 科技 (${Math.round(claimOdds.total * 100)}%)`
                            : `Claim AGI · ${agiCount}/4 (${Math.round(claimOdds.total * 100)}%)`
                          : tr('研究团队想聊聊 AGI')}
                      </span>
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </div>

              {/* Desktop Right Sidebar (hidden on mobile where bottom '行动' & '情报' tabs own them) */}
              <aside className="side-column desktop-only-side">
                {renderActionsSection()}
                <section className="rival-panel">
                  <div className="section-title">
                    <h2>{tr('隔壁在憋什么')}</h2>
                    <span>{tr('{0} 家对手', [s.rivals.length])}</span>
                  </div>
                  {s.rivals.map((r, i) => {
                    const left = Math.max(0, r.nextRelease - s.month);
                    return (
                      <div className="rival-row" key={r.id}>
                        <div className="rival-avatar portrait-mini">
                          <CeoPortrait
                            actorId={r.id}
                            avatar={r.founderAvatar}
                            size={34}
                          />
                        </div>
                        <div>
                          <b>{rivalDisplayName(r, locale)}</b>
                          <small>
                            {left <= 1
                              ? tr('发布会就在眼前')
                              : locale === 'zh'
                                ? `传闻：约 ${left} 个${unit}后发布`
                                : `Rumor: ~${left} ${unit}`}
                            {(r.agiProgress ?? 0) >= 25
                              ? ` · AGI ${Math.round(r.agiProgress ?? 0)}%`
                              : ''}
                          </small>
                        </div>
                        <span className={left <= 1 ? 'rival-hot' : ''}>
                          {left <= 1 ? (
                            <Flame size={17} />
                          ) : (
                            <span className="rival-dots">
                              {'·'.repeat((i % 3) + 1)}
                            </span>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </section>
                <section className="board-panel">
                  <div className="section-title">
                    <h2>{tr('椅子稳不稳')}</h2>
                    <span>{Math.round(s.patience)} / 100</span>
                  </div>
                  <Meter value={s.patience} label={tr('董事会耐心')} />
                  <div>
                    <span>
                      {tr('创始人股权')} <b>{s.equity}%</b>
                    </span>
                    <span>
                      {tr('产品成熟度')} <b>{Math.round(s.product)}</b>
                    </span>
                  </div>
                  {canOpenAgi && (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => setModal('agi')}
                    >
                      <Sparkles size={15} />
                      {agiCount >= 1
                        ? locale === 'zh'
                          ? `宣称 AGI（${agiCount}/4 · ${Math.round(claimOdds.total * 100)}%）`
                          : `Claim AGI (${agiCount}/4 · ${Math.round(claimOdds.total * 100)}%)`
                        : tr('研究团队想聊聊 AGI')}
                      <ChevronRight size={14} />
                    </button>
                  )}
                </section>
              </aside>
            </div>
          </TabsContent>

          {/* ── MOBILE DEDICATED ACTIONS TAB ── */}
          <TabsContent value="actions" className="mobile-actions-tab">
            <div className="mobile-stack">
              {renderActionsSection()}
              <OriginPanel game={s} act={act} locked={isLocked} compact />
              <section className="board-panel">
                <div className="section-title">
                  <h2>{tr('椅子稳不稳')}</h2>
                  <span>{Math.round(s.patience)} / 100</span>
                </div>
                <Meter value={s.patience} label={tr('董事会耐心')} />
                <div>
                  <span>
                    {tr('创始人股权')} <b>{s.equity}%</b>
                  </span>
                  <span>
                    {tr('产品成熟度')} <b>{Math.round(s.product)}</b>
                  </span>
                </div>
              </section>
            </div>
          </TabsContent>

          {/* ── KAIROSOFT TALENT HUB TAB ── */}
          <TabsContent value="talent">
            <TalentHub
              game={s}
              act={act}
              locked={isLocked}
              subTab={talentSubTab}
              onSubTabChange={setTalentSubTab}
              rivalFilter={poachRivalFilter}
              onRivalFilterChange={setPoachRivalFilter}
            />
          </TabsContent>

          {/* ── NODE GRAPH TECH TREE TAB (4 Domains, Tier-Free) ── */}
          <TabsContent value="research">
            <TechTree
              game={s}
              act={act}
              locked={isLocked}
              onOpenStart={
                !isLocked && !p && s.ap >= 1 ? beginResearch : undefined
              }
              onOpenAgi={
                !isLocked && s.models.length > 0
                  ? () => setModal('agi')
                  : undefined
              }
            />
            <section className="agi-panel">
              <div>
                <Sparkles size={27} />
                <h2>
                  {locale === 'zh'
                    ? `AGI 宣称控制台 · ${agiCount}/4 项 ★AGI 科技`
                    : `AGI Claim Console · ${agiCount}/4 ★AGI Techs`}
                </h2>
                <p>
                  {locale === 'zh'
                    ? '拿到至少 1 项 ★AGI 即可宣称 AGI（1/2/3/4 项基础成功率：15% / 45% / 80% / 95% 封顶）。率先成功宣称的公司直接获胜！'
                    : 'Hold ≥1 ★AGI tech to attempt an AGI Claim (base 15% / 45% / 80% / 95% cap). First company to succeed wins!'}
                </p>
              </div>
              <div className="agi-gates">
                {agiChecklist.map((g) => {
                  const tm = tagMetaById(g.tag);
                  return (
                    <div key={g.id} className={g.ready ? 'ready' : ''}>
                      {g.ready ? (
                        <Check size={17} />
                      ) : (
                        <div className="empty-check" />
                      )}
                      <span>
                        {tm.icon} {locale === 'zh' ? g.name : g.nameEn}
                        <small>
                          {g.ready
                            ? locale === 'zh'
                              ? '已掌握 ★AGI 里程碑'
                              : 'Milestone unlocked'
                            : locale === 'zh'
                              ? `${tm.name}线末期科技 · 解锁含 5% 灭绝风险`
                              : `${tm.nameEn} milestone · 5% doom risk`}
                        </small>
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="agi-panel-actions">
                <div className="agi-odds-pill">
                  <span>{locale === 'zh' ? '当前宣称成功率' : 'Claim Odds'}</span>
                  <strong>
                    {agiCount === 0
                      ? '—'
                      : `${Math.round(claimOdds.total * 100)}%`}
                  </strong>
                  {claimOdds.cooldownLeft > 0 && (
                    <small>
                      {locale === 'zh'
                        ? `冷却剩 ${claimOdds.cooldownLeft} ${cfg.unitZh}`
                        : `CD ${claimOdds.cooldownLeft}t`}
                    </small>
                  )}
                </div>
                <button
                  type="button"
                  className="primary compact"
                  disabled={isLocked || !canOpenAgi}
                  onClick={() => setModal('agi')}
                >
                  {s.agiTest
                    ? locale === 'zh'
                      ? `独立评测剩余 ${s.agiTest} ${cfg.unitZh}`
                      : `Audit: ${s.agiTest} turns left`
                    : agiCount >= 1
                      ? locale === 'zh'
                        ? '召开 AGI 宣称会'
                        : 'Open AGI Claim'
                      : tr('听听研究团队怎么说')}
                  <ArrowRight size={17} />
                </button>
              </div>
            </section>
          </TabsContent>

          {/* ── MARKET & RIVALS INTEL TAB ── */}
          <TabsContent value="market">
            <div className="section-intro">
              <div>
                <h2>{tr('跑分赢了，账单呢？')}</h2>
                <p>{tr('同一个模型，在不同市场会得到不同答案。')}</p>
              </div>
              <div className="market-total">
                <strong>{share(s).toFixed(1)}%</strong>
                <span>{tr('综合市场份额')}</span>
              </div>
            </div>
            <div className="segments-grid">
              {(Object.keys(SEGMENTS) as (keyof typeof SEGMENTS)[]).map(
                (seg) => (
                  <section className="segment-card" key={seg}>
                    <h3>{tr(SEGMENTS[seg])}</h3>
                    <p>
                      {seg === 'developers'
                        ? tr('编程 · 价格 · 开放程度')
                        : seg === 'consumers'
                          ? tr('多模态 · 速度 · 热度')
                          : tr('Agent · 安全 · 信任')}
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
                              width: `${s.market[seg][r.id] ?? 0}%`,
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
                      .sort(
                        (a, b) =>
                          (s.market[seg][b.id] ?? 0) -
                          (s.market[seg][a.id] ?? 0),
                      )
                      .map((r) => (
                        <div className="market-row" key={r.id}>
                          <span style={{ background: r.color }} />
                          <b>{rivalDisplayName(r, locale)}</b>
                          <span>{(s.market[seg][r.id] ?? 0).toFixed(1)}%</span>
                        </div>
                      ))}
                  </section>
                ),
              )}
            </div>
            <div className="finance-grid">
              <section className="panel">
                <div className="section-title">
                  <h2>{tr('本月预计收支')}</h2>
                  <span>{tr('单位 / 百万美元')}</span>
                </div>
                <div className="finance-numbers">
                  <div>
                    <small>{tr('API 与企业收入')}</small>
                    <strong>{money(f.revenue)}</strong>
                  </div>
                  <div>
                    <small>
                      {locale === 'zh'
                        ? `总支出（含薪资 $${f.payroll.toFixed(1)}M）`
                        : `Expense (Payroll $${f.payroll.toFixed(1)}M)`}
                    </small>
                    <strong>{money(f.expense)}</strong>
                  </div>
                  <div>
                    <small>{tr('经营现金流')}</small>
                    <strong className={netCash < 0 ? 'negative' : 'positive'}>
                      {signed(netCash)}M
                    </strong>
                  </div>
                </div>
                <p className="muted">
                  {f.load > f.capacity
                    ? tr('当前服务容量不足，部分需求无法转化为收入。')
                    : tr('当前服务容量足够。')}
                </p>
                <CashChart game={s} />
              </section>
              <section className="panel">
                <h2>{tr('累计经营表现')}</h2>
                <dl className="metrics-list">
                  <div>
                    <dt>{tr('总收入')}</dt>
                    <dd>{money(s.totalRevenue)}</dd>
                  </div>
                  <div>
                    <dt>{tr('经营利润')}</dt>
                    <dd>{money(s.totalProfit)}</dd>
                  </div>
                  <div>
                    <dt>{tr('融资轮数')}</dt>
                    <dd>{s.fundingRounds} / 6</dd>
                  </div>
                  <div>
                    <dt>{tr('推理优化')}</dt>
                    <dd>{s.optimizations} / 6</dd>
                  </div>
                  <div>
                    <dt>{tr('当前模型安全')}</dt>
                    <dd>{currentModel?.safety.toFixed(0) ?? '—'}</dd>
                  </div>
                </dl>
              </section>
            </div>
            <section className="panel benchmark-panel">
              <div className="section-title">
                <h2>{tr('技术前沿')}</h2>
                <span>{tr('公开评测 / 100')}</span>
              </div>
              <div className="benchmark-scroll-wrap">
                <Table
                  className="benchmark-native"
                  aria-label={tr('模型能力对比')}
                >
                  <TableHeader>
                    <TableRow>
                      <TableHead>{tr('模型')}</TableHead>
                      {DIMS.map((d) => (
                        <TableHead key={d}>{tr(LABELS[d])}</TableHead>
                      ))}
                      <TableHead>{tr('安全')}</TableHead>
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
                      ...s.rivals.map((r) => ({
                        ...r,
                        name: rivalDisplayName(r, locale),
                        player: false,
                      })),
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
              </div>
            </section>
            <RivalIntel
              game={s}
              act={act}
              locked={isLocked}
              onPoachRival={openPoachFor}
            />
          </TabsContent>

          {/* ── REPORTS / BLAST GALLERY TAB ── */}
          <TabsContent value="reports">
            <div className="section-intro">
              <div>
                <h2>{tr('每一次发布，都是一次坐姿实验。')}</h2>
                <p>
                  {locale === 'zh'
                    ? '点击任意卡片重播动画，导出 GIF 动图、微信表情包或小红书 / X 战报。'
                    : 'Tap any card to replay the blast and export GIFs, stickers, or 3:4 / 16:9 cards.'}
                </p>
              </div>
              <div className="market-total">
                <strong>{formatYield(s.maxTons, locale)}</strong>
                <span>{tr('最高核爆当量')}</span>
              </div>
            </div>
            {!s.reports.length ? (
              <div className="empty-state">
                <Armchair size={56} strokeWidth={1} />
                <h3>{tr('行业暂时风平浪静。')}</h3>
                <p>
                  {tr('完成研发并发布第一代模型，你的第一张核椅战报就在这里。')}
                </p>
                <button
                  type="button"
                  className="primary compact"
                  disabled={isLocked}
                  onClick={() => setTab('overview')}
                >
                  {tr('回去造模型')}
                  <ArrowRight size={17} />
                </button>
              </div>
            ) : (
              <div className="report-grid">
                {[...s.reports].reverse().map((r) => (
                  <button
                    type="button"
                    className={`report-card ${r.rival ? 'rival-report' : ''}`}
                    key={r.id}
                    onClick={() => {
                      sound.unlock();
                      setReport(r);
                      setBlastKey((k) => k + 1);
                      setReveal(0);
                    }}
                  >
                    <div className="report-card-top">
                      <span>
                        {dateLabel(r.month, s.pace)} /{' '}
                        {r.rival ? tr('竞品发布') : tr('我方发布')}
                      </span>
                      <span className="report-idx-pill">{r.index}</span>
                    </div>
                    <NuclearChairCanvas
                      still
                      intensity={r.index}
                      actorId={victimActorId(r)}
                      variant={variant}
                      origin={s.origin}
                      extraVictims={victimExtraIds(r)}
                    />
                    <div className="report-card-body">
                      <h3>{r.name}</h3>
                      {r.rival && <p>{rivalCompanyName(r.company, locale)}</p>}
                      <strong>
                        {yieldParts(r.tons, locale).value}
                        <small> {yieldParts(r.tons, locale).unit}</small>
                      </strong>
                      <p>{tr(r.quote)}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <footer className="dashboard-footer">
          <span>
            <span className="live-dot" />
            {tr('本地自动存档 · 无需账号 · 游戏内容纯属虚构，如有雷同，纯属巧合')}
          </span>
          <span>{tr('“AGI 仍然还有六个月。” — 研究团队')}</span>
          <button
            type="button"
            className="text-button"
            onClick={() => setModal('help')}
          >
            {tr('CEO 生存手册')}
            <ArrowUpRight size={13} />
          </button>
        </footer>
      </main>

      {/* ── MOBILE STICKY BOTTOM THUMB DOCK (Zero scrolling needed!) ── */}
      <div className="mobile-bottom-dock">
        <div className="mobile-turn-bar">
          <div className="mobile-ap-group">
            {[0, 1].map((i) => (
              <span
                key={i}
                className={`ap-token sm ${i < s.ap ? 'active' : ''}`}
              >
                <Zap size={12} />
              </span>
            ))}
            <b>{s.ap}/2 AP</b>
          </div>
          {s.ending ? (
            <button
              type="button"
              className="primary mobile-next-btn"
              onClick={() => setModal('ending')}
            >
              <Trophy size={16} />
              {tr('查看最终成绩')}
            </button>
          ) : storyEvent ? (
            <button
              type="button"
              className={`primary mobile-next-btn event-pulse-btn ${storyEvent.kind === 'synth' ? 'synth-btn' : ''}`}
              onClick={() => setModal('event')}
            >
              {storyEvent.kind === 'synth'
                ? '☣️'
                : storyEvent.kind === 'manifesto'
                  ? '📜'
                  : '📰'}{' '}
              {storyEvent.kind === 'synth'
                ? locale === 'zh'
                  ? '裁决绝密提案'
                  : 'Secret Proposal'
                : tr('处理本回合事件')}
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="primary mobile-next-btn"
              onClick={() => act({ type: 'endMonth' })}
            >
              {nextTurnText}
              <ArrowRight size={17} />
            </button>
          )}
        </div>
        <nav className="mobile-nav-bar nav-6" aria-label="Primary navigation">
          {[
            { id: 'overview', icon: Layers, label: tr('总览') },
            {
              id: 'actions',
              icon: Zap,
              label: tr('行动'),
              badge: s.ap > 0 && !s.ending ? String(s.ap) : undefined,
            },
            {
              id: 'talent',
              icon: Users,
              label: locale === 'zh' ? '人才' : 'Team',
              badge: unhappyStaff > 0 ? '!' : `${myStaff.length}`,
              alert: unhappyStaff > 0,
            },
            {
              id: 'research',
              icon: FlaskConical,
              label: tr('科技'),
              badge: `${s.technologies.length}`,
            },
            { id: 'market', icon: Globe, label: tr('情报') },
            {
              id: 'reports',
              icon: Radio,
              label: tr('战报'),
              badge: s.reports.length ? `${s.reports.length}` : undefined,
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-btn ${tab === item.id ? 'active' : ''}`}
              onClick={() => {
                sound.unlock();
                sound.click();
                setTab(item.id);
              }}
            >
              <item.icon size={17} />
              <span>{item.label}</span>
              {item.badge && (
                <em className={`nav-badge ${item.alert ? 'alert' : ''}`}>
                  {item.badge}
                </em>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* ── PARADOX-STYLE UNIFIED STORY EVENT DISPATCH MODAL ── */}
      <StoryEventModal
        open={modal === 'event' && !!storyEvent}
        onClose={() => setModal(null)}
        game={s}
        event={storyEvent}
        act={act}
        locked={isLocked}
      />

      {/* ── UNIFIED 4-AXIS IDEOLOGY SPECTRUM MODAL ── */}
      <ModalBox
        open={modal === 'ideology'}
        onClose={() => setModal(null)}
        title={`🧭 ${locale === 'zh' ? '统一理念光谱 · AI 宗派' : 'Unified 4-Axis Ideology'}`}
        description={
          locale === 'zh'
            ? `当前代号 ${sect.code} · ${sect.title}（由你的发版、行动、外交与剧情事件实时塑造，与全体人才共用！）`
            : `Code ${sect.code} · ${sect.title} (shaped continuously by your launches, actions & events—shared with all talent!)`
        }
        wide
      >
        <div className="sect-card-box compact-sect">
          <div className="sect-card-top">
            <span className="sect-code-pill">{sect.code}</span>
            <small>{sect.title}</small>
          </div>
          <p>{sect.subtitle}</p>
        </div>
        <IdeologySpectrumPanel ideology={s.ideology} />
      </ModalBox>

      {/* ── START RESEARCH MODAL ── */}
      <ModalBox
        open={modal === 'research'}
        onClose={() => setModal(null)}
        title={tr('立项：下一颗大的')}
        description={tr('规模决定成本和潜力，研发重点决定你打算赢谁。')}
        wide
      >
        <label className="field-label">
          {tr('模型名称')}
          <input
            value={newName}
            maxLength={32}
            onChange={(e) => setNewName(e.target.value)}
          />
        </label>
        <div className="field-label">{tr('训练规模')}</div>
        <Choices
          label={tr('训练规模')}
          value={scale}
          onChange={(v) => setScale(v as Scale)}
          options={Object.entries(localizeContent(SCALES, tr)).map(
            ([key, info]) => {
              const est = Math.ceil(info.work / researchSpeed(s));
              return {
                value: key,
                name: info.name,
                description: `$${researchCost(s, key as Scale)}M · ${locale === 'zh' ? `约 ${est} 个${unit}` : `~${est} ${unit}`} · ${info.description}`,
              };
            },
          )}
        />
        <div className="field-label">
          {tr('研发重点')}
          <small>
            {tr('选择两个 /')} {focus.length} {tr('已选')}
          </small>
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
              {tr(LABELS[d])}
            </label>
          ))}
        </div>
        <button
          type="button"
          className="primary"
          disabled={isLocked || !!disabledStart}
          onClick={() => {
            if (act(startAction)) setModal(null);
          }}
        >
          {tr('批准预算 · $')}
          {researchCost(s, scale)}M <ArrowRight size={18} />
        </button>
        {disabledStart && <p className="inline-error">{tr(disabledStart)}</p>}
      </ModalBox>

      {/* ── PIVOT / CANCEL MODAL (surfaced from R&D card!) ── */}
      <ModalBox
        open={modal === 'pivot' && !!p}
        onClose={() => setModal(null)}
        title={tr('调整/取消')}
        description={
          s.origin === 'corporate'
            ? tr('改方向：12M，损失 35% 进度。取消：8M。均消耗 1 AP。')
            : tr('改方向：4M，损失 10% 进度。取消：免费。均消耗 1 AP。')
        }
      >
        <div className="focus-choices">
          {DIMS.map((d) => (
            <label className={pivotFocus.includes(d) ? 'selected' : ''} key={d}>
              <Checkbox
                checked={pivotFocus.includes(d)}
                onCheckedChange={() =>
                  setPivotFocus((v) =>
                    v.includes(d)
                      ? v.filter((x) => x !== d)
                      : v.length < 2
                        ? [...v, d]
                        : [v[1], d],
                  )
                }
              />
              {tr(LABELS[d])}
            </label>
          ))}
        </div>
        <div className="button-row">
          <button
            type="button"
            className="primary compact"
            disabled={
              isLocked ||
              !!disabledReason(s, { type: 'pivot', focus: pivotFocus })
            }
            onClick={() => {
              if (act({ type: 'pivot', focus: pivotFocus })) setModal(null);
            }}
          >
            {tr('调整研发方向')}
          </button>
          <button
            type="button"
            className="secondary danger-btn"
            disabled={isLocked || !!disabledReason(s, { type: 'cancel' })}
            onClick={() => {
              if (act({ type: 'cancel' })) setModal(null);
            }}
          >
            {tr('取消当前项目')}
          </button>
        </div>
      </ModalBox>

      {/* ── RELEASE MODAL (1-tap presets + live directional indicators + custom drawer!) ── */}
      <ModalBox
        open={modal === 'release'}
        onClose={() => setModal(null)}
        title={tr('发布 {0}', [p?.name ?? tr('模型')])}
        description={tr('能力决定你能走多远，定价决定用户愿不愿意一起走。')}
        wide
      >
        <div className="field-label">{tr('一键策略预设')}</div>
        <div className="preset-grid">
          {RELEASE_PRESETS.map((preset) => {
            const active = policyMatches(policy, preset.policy);
            return (
              <button
                type="button"
                key={preset.id}
                className={`preset-card ${active ? 'selected' : ''}`}
                onClick={() => {
                  sound.click();
                  setPolicy({ ...preset.policy });
                }}
              >
                <span className="preset-emoji">{preset.emoji}</span>
                <b>{tr(preset.name)}</b>
                <small>{tr(preset.desc)}</small>
              </button>
            );
          })}
        </div>

        {/* Directional live impact preview pills */}
        <div className="impact-preview-bar">
          <span>
            {locale === 'zh' ? '核爆潜力' : 'Shock'}{' '}
            <b>
              {policy.open && policy.price === 'low'
                ? '↑↑↑'
                : policy.open || policy.price === 'low'
                  ? '↑↑'
                  : '↑'}
            </b>
          </span>
          <span>
            {locale === 'zh' ? '单位变现' : 'Margin'}{' '}
            <b>
              {!policy.open && policy.price === 'premium' && policy.free === 0
                ? '↑↑↑'
                : policy.open || policy.price === 'low'
                  ? '↓'
                  : '→'}
            </b>
          </span>
          <span>
            {locale === 'zh' ? '开发者热' : 'Devs'}{' '}
            <b>{policy.open ? '↑↑↑' : policy.price === 'low' ? '↑↑' : '→'}</b>
          </span>
          <span>
            {locale === 'zh' ? '算力压力' : 'Load'}{' '}
            <b>{policy.free === 25 ? '↑↑' : policy.free === 10 ? '↑' : '→'}</b>
          </span>
        </div>

        <details className="custom-policy-details">
          <summary>{tr('展开自定义定价与免费额度')}</summary>
          <div className="custom-policy-inner">
            <div className="field-label">{tr('开放策略')}</div>
            <Choices
              label={tr('开放策略')}
              value={policy.open ? 'open' : 'closed'}
              onChange={(v) => setPolicy({ ...policy, open: v === 'open' })}
              options={[
                {
                  value: 'closed',
                  name: tr('闭源 API'),
                  description: tr('完整收入 · 保持技术优势'),
                },
                {
                  value: 'open',
                  name: tr('开放权重'),
                  description: tr('开发者偏好 +36% · 收入系数 ×0.7'),
                },
              ]}
            />
            <div className="field-label">{tr('API 定价')}</div>
            <Choices
              label={tr('API 定价')}
              value={policy.price}
              onChange={(v) => setPolicy({ ...policy, price: v as Price })}
              options={[
                { value: 'low', name: tr('击穿地板'), description: '0.45×' },
                {
                  value: 'standard',
                  name: tr('合理生意'),
                  description: '1.00×',
                },
                {
                  value: 'premium',
                  name: tr('智能有价'),
                  description: '1.80×',
                },
              ]}
            />
            <div className="field-label">{tr('免费额度')}</div>
            <Choices
              label={tr('免费额度')}
              value={String(policy.free)}
              onChange={(v) => setPolicy({ ...policy, free: Number(v) })}
              options={[
                { value: '0', name: '0%', description: tr('全量收费') },
                { value: '10', name: '10%', description: tr('适度试用') },
                {
                  value: '25',
                  name: '25%',
                  description: tr('增长更快，付费更少'),
                },
              ]}
            />
          </div>
        </details>

        {p && p.work < p.required && (
          <p className="warning-box">
            {tr('当前进度')} {pPct}
            {tr(
              '%。提前发布会永久损失本代部分能力和安全性，无法继续训练这一代。',
            )}
          </p>
        )}
        <button
          type="button"
          className="primary release-button"
          disabled={isLocked || !!disabledRelease}
          onClick={() => {
            if (act({ type: 'release', policy })) setModal(null);
          }}
        >
          <Atom size={20} />
          {tr('发布模型，让他们坐稳。')}
          <ArrowUpRight size={20} />
        </button>
        {disabledRelease && (
          <p className="inline-error">{tr(disabledRelease)}</p>
        )}
      </ModalBox>

      {/* ── AGI CLAIM MODAL ── */}
      <ModalBox
        open={modal === 'agi'}
        onClose={() => setModal(null)}
        title={tr('“我们可能已经拥有 AGI。”')}
        description={
          locale === 'zh'
            ? `已掌握 ${agiCount}/4 项 ★AGI 科技 · 已解锁常规科技 ${publicOwnedCount}/${PUBLIC_TECHS.length}。拿到越多 ★AGI，宣称成功率越高（4/4 封顶 95%）。`
            : `Holding ${agiCount}/4 ★AGI milestones (${publicOwnedCount}/${PUBLIC_TECHS.length} techs). More milestones = higher Claim success (capped at 95% for 4/4).`
        }
        wide
      >
        <div className="agi-gates">
          {agiChecklist.map((g) => {
            const tm = tagMetaById(g.tag);
            return (
              <div key={g.id} className={g.ready ? 'ready' : ''}>
                {g.ready ? <Check size={18} /> : <CircleHelp size={18} />}
                <span>
                  {tm.icon} {locale === 'zh' ? g.name : g.nameEn}
                  <small>
                    {g.ready
                      ? locale === 'zh'
                        ? '已掌握'
                        : 'Unlocked'
                      : locale === 'zh'
                        ? `未解锁（${tm.name}线）`
                        : `Locked (${tm.nameEn})`}
                  </small>
                </span>
              </div>
            );
          })}
        </div>

        <div className="agi-chance-card">
          <div className="agi-chance-hero">
            <span>
              {locale === 'zh' ? '本次宣称 AGI 获认可概率' : 'Estimated Claim Success'}
            </span>
            <strong
              className={
                claimOdds.total >= 0.75
                  ? 'tone-high'
                  : claimOdds.total >= 0.4
                    ? 'tone-mid'
                    : 'tone-low'
              }
            >
              {agiCount === 0
                ? '0%'
                : `${Math.round(claimOdds.total * 100)}%`}
            </strong>
          </div>
          {agiCount > 0 ? (
            <div className="agi-chance-breakdown">
              <span>
                {locale === 'zh'
                  ? `基础 (${agiCount}/4)`
                  : `Base (${agiCount}/4)`}{' '}
                <b>{Math.round(claimOdds.base * 100)}%</b>
              </span>
              <span>
                {locale === 'zh' ? '社会信任' : 'Trust'}{' '}
                <b>
                  {claimOdds.trustMod >= 0 ? '+' : ''}
                  {Math.round(claimOdds.trustMod * 100)}%
                </b>
              </span>
              <span>
                {locale === 'zh' ? '安全护栏' : 'Safety Tech'}{' '}
                <b>+{Math.round(claimOdds.safetyMod * 100)}%</b>
              </span>
              <span>
                {locale === 'zh' ? '独立评测' : 'Audit'}{' '}
                <b>+{Math.round(claimOdds.auditMod * 100)}%</b>
              </span>
              {claimOdds.ideologyMod > 0 && (
                <span>
                  {locale === 'zh' ? '安全理念' : 'Safety Ideal'}{' '}
                  <b>+{Math.round(claimOdds.ideologyMod * 100)}%</b>
                </span>
              )}
              <small>
                {locale === 'zh'
                  ? `档位上限 ${Math.round(claimOdds.maxCap * 100)}%`
                  : `Cap ${Math.round(claimOdds.maxCap * 100)}%`}
              </small>
            </div>
          ) : (
            <small>
              {locale === 'zh'
                ? '请先在科技树点亮至少 1 项 ★AGI 末期科技（1→15% / 2→45% / 3→80% / 4→95%）。'
                : 'Unlock at least 1 ★AGI tech first (1→15% / 2→45% / 3→80% / 4→95%).'}
            </small>
          )}
        </div>

        {synthReady ? (
          <p className="warning-box synth-hint">
            ☣️{' '}
            {locale === 'zh'
              ? '提示：科技树末端已解锁隐藏危险科技【人工意识 (Artificial Consciousness)】！你也可以暂不宣称，去解锁终极彩蛋结局（含 20% 灭绝风险）。'
              : 'Hint: Secret tech [Artificial Consciousness] is now unlocked on the Tech Tree! Hold off claiming to pursue a secret ending (20% doom risk).'}
          </p>
        ) : s.synthDecision === 'rejected' ? (
          <p className="warning-box">
            🛡️{' '}
            {locale === 'zh'
              ? '你已拒绝并永久封存了「人工意识」提案，该科技本局不会出现。专心宣称 AGI 吧！'
              : 'You rejected & sealed the Artificial Consciousness proposal. Focus on claiming AGI!'}
          </p>
        ) : agiCount === 4 && synthWaitLeft !== null ? (
          <p className="warning-box synth-hint">
            ✨{' '}
            {locale === 'zh'
              ? `全部 4 项 ★AGI 已点亮！若暂不宣称，再等 ${synthWaitLeft} 个${cfg.unitZh}（满半年）公司里的加速主义核心似乎将递交一份疯狂提案……`
              : `All 4 ★AGI techs unlocked! Waiting ${synthWaitLeft} more turn(s) (6 months total) without claiming will trigger a secret proposal…`}
          </p>
        ) : null}

        <p className="warning-box">
          {claimOdds.cooldownLeft > 0
            ? locale === 'zh'
              ? `⏳ 舆论冷却中：上次宣称翻车后，还需等待 ${claimOdds.cooldownLeft} 个${cfg.unitZh}才能再次宣称（已翻车 ${s.agiClaimFailures} 次）。`
              : `⏳ Cooldown active: wait ${claimOdds.cooldownLeft} more turn(s) before claiming again (${s.agiClaimFailures} failed claim(s)).`
            : locale === 'zh'
              ? '宣称成功将立即赢得本局！若宣称失败（未被社会与同行认可），不会直接结束游戏，但会遭受：信任 -22、耐心 -18、热度 -20、士气 -6、企业吸引力临时 -40%、下次融资 -30%，并进入冷却期！'
              : 'Success wins immediately! Failure does NOT end the run (unless trust/patience hit 0), but slashes trust (-22), patience (-18), hype (-20), morale (-6), enterprise appeal (-40%), next funding (-30%), and adds a cooldown!'}
        </p>

        <div className="agi-options">
          {[
            {
              choice: 'announce' as const,
              title:
                locale === 'zh'
                  ? `召开 AGI 宣称会 · 成功率 ${Math.round(claimOdds.total * 100)}%`
                  : `Claim AGI Now · ${Math.round(claimOdds.total * 100)}%`,
              hint:
                claimOdds.cooldownLeft > 0
                  ? locale === 'zh'
                    ? `冷却中（剩余 ${claimOdds.cooldownLeft} ${cfg.unitZh}）`
                    : `On cooldown (${claimOdds.cooldownLeft}t left)`
                  : agiCount === 0
                    ? locale === 'zh'
                      ? '需至少 1 项 ★AGI 科技'
                      : 'Requires ≥1 ★AGI tech'
                    : locale === 'zh'
                      ? '消耗 1 AP · 1/2/3/4 项基础 15/45/80/95%（4/4 留 5% 节目效果）'
                      : 'Costs 1 AP · Win on roll, or face backlash & cooldown',
            },
            {
              choice: 'test' as const,
              title: s.agiTest
                ? locale === 'zh'
                  ? `评测进行中 · 剩余 ${s.agiTest} ${cfg.unitZh}`
                  : `Auditing · ${s.agiTest} turns left`
                : locale === 'zh'
                  ? `独立评测背书 ${cfg.agiTestTurns} ${cfg.unitZh} · $12M`
                  : `Independent Audit (${cfg.agiTestTurns}t) · $12M`,
              hint: s.agiVerified
                ? locale === 'zh'
                  ? '已完成背书：宣称 AGI 成功率永久 +8%'
                  : 'Verified: permanent +8% AGI Claim bonus'
                : locale === 'zh'
                  ? '邀请外部权威验证，完成后宣称 AGI 成功率 +8%'
                  : 'External verification adding +8% Claim success once done',
            },
            {
              choice: 'product' as const,
              title: tr('先把 API 做出来'),
              hint: tr('现金 +15M，产品化 +15，每局一次'),
            },
          ].map((o) => (
            <button
              type="button"
              key={o.choice}
              disabled={
                isLocked ||
                !!disabledReason(s, { type: 'agi', choice: o.choice })
              }
              onClick={() => {
                if (act({ type: 'agi', choice: o.choice })) {
                  // dispatch() automatically opens Ending modal on win/fired or dud Report on failed claim!
                  setModal(null);
                }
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

      {/* ── MENU / SAVE MODAL ── */}
      <ModalBox
        open={modal === 'menu'}
        onClose={() => setModal(null)}
        title={tr('CEO 的抽屉')}
        description={tr(
          '每次操作后自动保存，再次打开网页会自动继续。同一浏览器保留进度，导出文件可迁移到其他浏览器。',
        )}
      >
        <div className="menu-buttons">
          <button
            type="button"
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
            {tr('导出当前存档')}
          </button>
          <button type="button" onClick={() => inputRef.current?.click()}>
            <Upload size={18} />
            {tr('导入存档（替换当前进度）')}
          </button>
          <button type="button" onClick={() => void copyShare('link')}>
            <Globe size={18} />
            {tr('短挑战链接')}
          </button>
          <button
            type="button"
            onClick={() => {
              setGame(null);
              gameRef.current = null;
              setModal(null);
              window.history.replaceState(null, '', window.location.pathname);
            }}
          >
            <Armchair size={18} />
            {tr('返回标题页（进度已保存）')}
          </button>
        </div>
        {unlocks.length > 0 && (
          <div className="cosmetics">
            <h3>{tr('解锁的 CEO 外套')}</h3>
            <p>{tr('纯外观，不改变游戏数值。')}</p>
            <div>
              {Array.from(
                { length: Math.min(5, unlocks.length + 1) },
                (_, i) => (
                  <button
                    type="button"
                    className={variant === i ? 'active' : ''}
                    key={i}
                    onClick={() => setVariant(i)}
                    aria-label={tr('选择第 {0} 款外观', [i + 1])}
                  >
                    <CeoPortrait
                      actorId="player"
                      variant={i}
                      origin={s.origin}
                      size={34}
                    />
                    <span>0{i + 1}</span>
                  </button>
                ),
              )}
            </div>
          </div>
        )}
      </ModalBox>

      {/* ── ENDING MODAL ── */}
      <ModalBox
        open={modal === 'ending' && !!ending}
        onClose={() => setModal(null)}
        title={ending?.title ?? ''}
        description={`${ending?.badge ?? ''} · ${ending?.tag ?? ''}`}
        wide
        className={
          isExtinctionEnding(s.ending)
            ? 'ending-modal-doom'
            : isSecretSynthEnding(s.ending)
              ? `ending-modal-${s.ending}`
              : ''
        }
      >
        <NuclearChairCanvas
          intensity={
            s.ending === 'rival_agi'
              ? 100
              : Math.max(
                  s.ending === 'bankrupt' || s.ending === 'fired' ? 82 : 15,
                  ...playerReports.map((r) => r.index),
                )
          }
          actorId={
            s.ending === 'bankrupt' ||
            s.ending === 'fired' ||
            s.ending === 'rival_agi' ||
            isExtinctionEnding(s.ending)
              ? 'player'
              : playerReports.at(-1)
                ? victimActorId(playerReports.at(-1)!)
                : 'player'
          }
          endingId={s.ending ?? undefined}
          variant={variant}
          origin={s.origin}
          playKey={s.history.length}
        />
        {isExtinctionEnding(s.ending) && s.doomTriggerCompany && (
          <p className="warning-box doom-culprit-box">
            ☢️{' '}
            {locale === 'zh'
              ? `全员败北 · 事故溯源：${s.doomTriggerCompany} 在 ${gameDateLabel(s)} 解锁【${s.doomTriggerTech ?? 'AGI'}】时触发了 AI 失控判定！没有一家公司幸免。`
              : `EVERYONE LOSES · Triggered by ${s.doomTriggerCompany} unlocking [${tr(s.doomTriggerTech ?? 'AGI')}] on ${gameDateLabel(s)}.`}
          </p>
        )}
        {s.ending === 'rival_agi' && agiWinner && (
          <p className="warning-box">
            🏆{' '}
            {locale === 'zh'
              ? `胜出者：${rivalDisplayName(agiWinner, locale)} 在 ${gameDateLabel(s)} 率先成功宣称 AGI。`
              : `Winner: ${rivalDisplayName(agiWinner, locale)} successfully claimed AGI first on ${gameDateLabel(s)}.`}
          </p>
        )}
        {isMundaneEnding(s.ending) && scoreBoard.length > 0 && (
          <div className="score-victory-box">
            <h4>
              📊{' '}
              {locale === 'zh'
                ? '2036 平凡纪元 · 全行业综合实力榜（分数胜利）'
                : '2036 Mundane Era · Final Score Leaderboard'}
            </h4>
            <div className="score-victory-list">
              {scoreBoard.slice(0, 6).map((row, idx) => (
                <div
                  key={row.id}
                  className={`sv-row ${idx === 0 ? 'champion' : ''} ${row.isPlayer ? 'is-player' : ''}`}
                >
                  <span className="sv-rank">#{idx + 1}</span>
                  <span className="sv-name">
                    <i style={{ background: row.color }} />
                    {row.isPlayer
                      ? `${s.company} (${locale === 'zh' ? '你' : 'You'})`
                      : locale === 'zh'
                        ? (row.nameZh ?? row.name)
                        : row.name}
                  </span>
                  <small>
                    {row.sharePct}% · {locale === 'zh' ? '模' : 'M'}
                    {row.modelAvg} · {locale === 'zh' ? '科' : 'T'}
                    {row.techCount}
                    {row.agiCount > 0 ? ` (★${row.agiCount})` : ''}
                  </small>
                  <strong>{row.score}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="sect-card-box">
          <div className="sect-card-top">
            <span className="sect-code-pill">{sect.code}</span>
            <small>
              📜 {locale === 'zh' ? 'AI 宗派诊断书' : 'AI SECT DIAGNOSIS'}
            </small>
          </div>
          <h3>{sect.title}</h3>
          <p>{sect.subtitle}</p>
          {sect.traits.length > 0 && (
            <div className="sect-traits">
              {sect.traits.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          )}
        </div>
        <blockquote>{ending?.quote}</blockquote>
        <p className="ending-description">{ending?.description}</p>
        <div className="ending-stats">
          <div>
            <small>{tr('最高核爆当量')}</small>
            <strong>{formatYield(s.maxTons, locale)}</strong>
          </div>
          <div>
            <small>{tr('市场份额')}</small>
            <strong>{share(s).toFixed(1)}%</strong>
          </div>
          <div>
            <small>{tr('模型发布')}</small>
            <strong>{s.models.length}</strong>
          </div>
          <div>
            <small>{tr('经营利润')}</small>
            <strong>{money(s.totalProfit)}</strong>
          </div>
        </div>
        <div className="button-row">
          <button
            type="button"
            className="primary compact"
            disabled={!!busyLabel}
            onClick={() => void generateExport('ending-gif')}
          >
            <Film size={16} />
            {busyLabel || tr('结局动图 GIF')}
          </button>
          <button
            type="button"
            className="secondary"
            disabled={!!busyLabel}
            onClick={() => void generateExport('ending')}
          >
            <ImageIcon size={16} />
            {tr('生成结局战报卡')}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => void copyShare('link')}
          >
            <Globe size={16} />
            {tr('短挑战链接')}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setModal(null);
              setTab('reports');
            }}
          >
            {tr('查看发布档案')}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setModal(null);
              setGame(null);
              gameRef.current = null;
            }}
          >
            <RotateCcw size={15} />
            {tr('下一把椅子')}
          </button>
        </div>
      </ModalBox>

      {/* ── SIGNATURE NUCLEAR BLAST REVEAL & MULTI-CHANNEL VIRAL EXPORT MODAL ── */}
      <ModalBox
        open={!!report}
        onClose={closeReport}
        title={
          report?.rival
            ? `🚨 ${tr('警告：隔壁发布了。')}`
            : `💥 ${tr('{0} 发布', [report?.name ?? ''])}`
        }
        description={
          report?.rival
            ? `${rivalCompanyName(report.company, locale)} · ${tr('这一次，失去坐姿的可能是你。')}`
            : locale === 'zh'
              ? `🪑 现场直击：${report ? victimDisplayName(report, s, locale) : ''} CEO 办公室`
              : `🪑 Live cam: ${report ? victimDisplayName(report, s, locale) : ''} CEO office`
        }
        wide
        className="blast-modal-v3"
      >
        {report && (
          <div className="release-reveal" key={blastKey}>
            <div className="blast-live-chrome">
              <span className={`live-pill ${report.index < 25 ? 'dud' : ''}`}>
                <i /> LIVE
              </span>
              <span className="blast-tier-text">
                {blastTierLabel(report.index, locale)}
              </span>
              <span className="blast-date-text">
                {dateLabel(report.month, s.pace)}
              </span>
            </div>
            <div className="blast-scene-v3">
              <NuclearChairCanvas
                intensity={report.index}
                actorId={victimActorId(report)}
                variant={variant}
                origin={s.origin}
                extraVictims={victimExtraIds(report)}
                playKey={blastKey}
                onImpact={handleImpact}
                ariaLabel={tr('原创 CEO 瘫坐在办公椅上，窗外升起夸张蘑菇云')}
              />
              <button
                type="button"
                className="replay-overlay-btn"
                aria-label={tr('再看一次爆炸')}
                title={tr('再看一次爆炸')}
                onClick={() => {
                  sound.unlock();
                  setBlastKey((k) => k + 1);
                  setReveal(0);
                }}
              >
                <RotateCcw size={15} />
              </button>
            </div>

            <div className={`nuclear-score ${report.index < 25 ? 'dud-score' : ''}`}>
              <div>
                <span>{tr('核爆当量 / TNT')}</span>
                <strong>
                  {reveal >= 5 ? yieldParts(report.tons, locale).value : '···'}
                  <small>{yieldParts(report.tons, locale).unit}</small>
                </strong>
                <em className="yield-analogy">
                  {reveal >= 5
                    ? yieldAnalogy(report.index, report.tons, locale)
                    : tr('正在检测竞争对手坐姿…')}
                </em>
              </div>
              <div className="score-idx-box">
                <span>{tr('核爆指数')}</span>
                <b>
                  {reveal >= 5 ? report.index : '—'}
                  <small> / 100</small>
                </b>
              </div>
            </div>

            <p className="nuclear-quote">
              {reveal >= 5 ? `“${tr(report.quote)}”` : tr('正在检测竞争对手坐姿…')}
            </p>

            <div className="reveal-benchmarks">
              {DIMS.map((d, i) => (
                <div key={d}>
                  <span>{tr(LABELS[d])}</span>
                  <b>{reveal > i ? report.scores[d] : '—'}</b>
                  <small>
                    {reveal > i
                      ? signed(report.scores[d] - report.previous[d])
                      : '…'}
                  </small>
                </div>
              ))}
            </div>

            {/* Auto-generated AI-community fake reactions */}
            {reveal >= 5 && (
              <div className="fake-comments-box">
                <div className="fake-comments-title">
                  💬 {tr('AI 圈实时热评')}
                </div>
                {activeComments.map((cm) => (
                  <div className="fake-comment" key={cm.handle}>
                    <span className={`cm-tag cm-${cm.tag.toLowerCase()}`}>
                      {cm.tag}
                    </span>
                    <div>
                      <b>{cm.handle}</b>
                      <p>{cm.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Multi-channel Viral Export Matrix (GIF / WeChat / Xiaohongshu / X) */}
            <div className="viral-export-grid">
              <button
                type="button"
                className="primary compact"
                disabled={!!busyLabel}
                onClick={() => void generateExport('gif')}
              >
                <Film size={16} />
                {busyLabel || tr('核爆动图 GIF')}
              </button>
              <button
                type="button"
                className="secondary sticker-btn"
                disabled={!!busyLabel}
                onClick={() => void generateExport('sticker')}
              >
                <Smile size={16} />
                {tr('微信表情包')}
              </button>
              <button
                type="button"
                className="secondary xhs-btn"
                disabled={!!busyLabel}
                onClick={() => void generateExport('portrait')}
              >
                <ImageIcon size={16} />
                {tr('小红书 3:4')}
              </button>
              <button
                type="button"
                className="secondary x-btn"
                disabled={!!busyLabel}
                onClick={() => void generateExport('landscape')}
              >
                <Share2 size={16} />
                {tr('X 横版 16:9')}
              </button>
            </div>

            <div className="report-bottom">
              <div className="report-copy-links">
                <button
                  type="button"
                  className="text-button"
                  onClick={() => void copyShare('link')}
                >
                  <Globe size={14} />
                  {tr('短挑战链接')}
                </button>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => void copyShare('text')}
                >
                  <Copy size={14} />
                  {tr('复制战报文案')}
                </button>
              </div>
              <button
                type="button"
                className="primary compact back-chair-btn"
                onClick={closeReport}
              >
                {reportQueue.length
                  ? tr('下一条竞品警报')
                  : tr('回到我的椅子')}
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </ModalBox>

      {previewModal}
      {toastView}
    </div>
  );
}

function Help({ open, close }: { open: boolean; close: () => void }) {
  const { tr, locale } = useI18n();
  return (
    <ModalBox
      open={open}
      onClose={close}
      title={tr('三十秒，学会做 CEO。')}
      description={
        locale === 'zh'
          ? '目标：从 2022 经营到 2036（标准局 56 季 / 史诗局 168 月），率先宣称 AGI、探索人工意识彩蛋，或以 2036 综合分数胜出。'
          : 'Goal: 2022–2036 (Standard 56 Q / Epic 168 M)—claim AGI first, unlock secret Artificial Consciousness endings, or win on 2036 Score!'
      }
      wide
    >
      <ol className="help-steps">
        <li>
          <span>01</span>
          <div>
            <b>{tr('每月做两个重要决定')}</b>
            <p>
              {tr(
                '立项、训练、招人、融资、营销、产品化、安全测试或科技升级，都需要行动点。新闻事件和内部 Eval 不消耗行动。',
              )}
            </p>
          </div>
        </li>
        <li>
          <span>02</span>
          <div>
            <b>{tr('憋模型，也要看账单')}</b>
            <p>
              {tr(
                '立项后，研发在月末自动推进。进度达到 65% 可抢跑，训满能力更完整。Eval 花 $5M，显示随训练变化的预测区间。',
              )}
            </p>
          </div>
        </li>
        <li>
          <span>03</span>
          <div>
            <b>{tr('点击发布，让行业坐不住')}</b>
            <p>
              {locale === 'zh'
                ? '挑选预设策略或自定义开源/定价/免费额度。发布后会触发核椅瘫坐像素动图，支持一键导出 GIF、1:1 微信表情包、小红书 3:4 与 X 16:9 战报！'
                : 'Pick a quick preset or custom pricing. Launches trigger an animated nuclear chair slump exportable as GIF, 1:1 sticker, 3:4 & 16:9 cards!'}
            </p>
          </div>
        </li>
        <li>
          <span>04</span>
          <div>
            <b>{tr('月末，轮到现实发言')}</b>
            <p>
              {tr(
                '收支结算、对手发新模型、服务器过载、董事会耐心都会变化。现金、信任或耐心耗尽会提前结束。',
              )}
            </p>
          </div>
        </li>
      </ol>
      <div className="help-notes">
        <p>
          <b>{tr('胜利路线：')}</b>
          {locale === 'zh'
            ? '7 大核心结局（1 种普通 AGI 胜 + 3 种「人工意识」彩蛋结局 + 3 种全员败北 AI 毁灭人类结局）。若拖到 2036 年仍无奇迹或灾难发生，则进入平凡纪元并按综合实力最高者获得分数胜利！'
            : '7 core endings (1 AGI win, 3 Artificial Consciousness secret endings, 3 universal-loss AI extinctions). Reaching 2036 with no miracle or doom triggers a mundane Score Victory!'}
        </p>
        <p>
          <b>{tr('战报分享：')}</b>
          {locale === 'zh'
            ? '所有 GIF 与 PNG 均在浏览器本地生成。微信/小红书内置浏览器可直接长按预览图保存；战报右下角二维码支持扫码同种子挑战。'
            : 'All GIFs and PNGs render locally in your browser. Long-press previews in mobile apps to save, or scan QR codes for same-seed challenges.'}
        </p>
      </div>
    </ModalBox>
  );
}

function CashChart({ game }: { game: GameState }) {
  const { tr } = useI18n();
  const data = game.ledger;
  if (!data.length)
    return (
      <div className="chart-empty">
        {tr('第一个月结算后，这里会记录你的现金曲线。')}
      </div>
    );
  const startingCash = originById(game.origin).resources.cash;
  const max = Math.max(startingCash, 200, ...data.map((x) => x.cash));
  const total = duration(game);
  const points = [{ month: 0, cash: startingCash }, ...data]
    .map(
      (x) => `${30 + (x.month / total) * 640},${150 - (x.cash / max) * 125}`,
    )
    .join(' ');
  return (
    <div className="cash-chart">
      <svg viewBox="0 0 700 190" aria-label={tr('现金随月份变化曲线')}>
        <title>{tr('现金随月份变化曲线')}</title>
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
          2022
        </text>
        <text x="332" y="179">
          2029
        </text>
        <text x="635" y="179">
          2036
        </text>
        <text x="40" y="18">
          {tr('现金 / M')}
        </text>
      </svg>
    </div>
  );
}
