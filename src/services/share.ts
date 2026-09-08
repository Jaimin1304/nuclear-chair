import { recording, restore } from './save';
import { RIVALS } from '../game/content/rivals';
import { DIMS, LABELS, type GameState, type Report } from '../game/state';
import { sceneSvg } from '../ui/NuclearChair/scene';
export function encodeRecord(s: GameState): string {
  const bytes = new TextEncoder().encode(JSON.stringify(recording(s)));
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}
export function decodeRecord(encoded: string): GameState {
  if (encoded.length > 180000) throw new Error('战报链接过长。');
  const raw = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'));
  return restore(
    JSON.parse(
      new TextDecoder().decode(Uint8Array.from(raw, (c) => c.charCodeAt(0))),
    ),
  );
}
export function shareURL(
  s: GameState,
  origin = window.location.origin,
  reportId?: string,
) {
  return `${origin}/#report=${encodeRecord(s)}${reportId ? `&release=${encodeURIComponent(reportId)}` : ''}`;
}
export function reportText(s: GameState, r?: Report) {
  return r
    ? `《核椅》${r.company} 发布 ${r.name}：${r.tons} 椅吨，核椅指数 ${r.index}！${r.quote}\n行业线：${s.seed}\n你能把它炸得更响吗？`
    : `《核椅》${s.company} 经营了 ${s.month} 个月，最高 ${s.maxTons} 椅吨！\n行业线：${s.seed}`;
}
export async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      /* HTTP or denied permission: use selected text fallback. */
    }
  }
  const el = document.createElement('textarea');
  el.value = text;
  el.style.position = 'fixed';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.select(); // Older HTTP browsers only support the legacy copy fallback.
  // oxlint-disable-next-line typescript/no-deprecated
  const ok = document.execCommand('copy');
  el.remove();
  if (!ok) throw new Error('浏览器不允许复制，请使用导出存档或保存图片。');
}
export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  max: number,
  line: number,
) {
  let row = '';
  for (const c of text) {
    if (ctx.measureText(row + c).width > max) {
      ctx.fillText(row, x, y);
      row = '';
      y += line;
    }
    row += c;
  }
  ctx.fillText(row, x, y);
}
export async function reportPNG(s: GameState, r: Report): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1340;
  const c = canvas.getContext('2d');
  if (!c) throw new Error('浏览器无法生成图片。');
  c.fillStyle = '#f3f3ee';
  c.fillRect(0, 0, 1200, 1340);
  c.fillStyle = '#20231e';
  c.fillRect(0, 0, 1200, 115);
  c.fillStyle = '#d6f653';
  c.font = 'bold 36px Arial, "Microsoft YaHei", sans-serif';
  c.fillText('核椅 NUCLEAR CHAIR', 55, 73);
  c.font = '20px monospace';
  c.textAlign = 'right';
  c.fillText(`MONTH ${String(r.month).padStart(2, '0')} / 24`, 1145, 70);
  c.textAlign = 'left';
  c.fillStyle = '#20231e';
  c.font = 'bold 42px Arial, "Microsoft YaHei", sans-serif';
  wrap(c, `${r.name} 发布`, 55, 184, 1090, 48);
  const svg = new Blob(
    [
      sceneSvg(
        r.index,
        r.rival ? RIVALS.findIndex((c) => c.name === r.company) + 1 : 0,
      ),
    ],
    {
      type: 'image/svg+xml',
    },
  );
  const url = URL.createObjectURL(svg);
  const img = new Image();
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('战报画面生成失败。'));
      img.src = url;
    });
    c.drawImage(img, 55, 252, 1090, 590);
  } finally {
    URL.revokeObjectURL(url);
  }
  c.fillStyle = '#d6f653';
  c.fillRect(55, 862, 1090, 162);
  c.fillStyle = '#20231e';
  c.font = 'bold 96px monospace';
  c.fillText(`${r.tons}`, 80, 975);
  c.font = 'bold 30px Arial, "Microsoft YaHei", sans-serif';
  c.fillText('椅吨 / CHAIR-TON', 490, 946);
  c.font = '23px Arial, "Microsoft YaHei", sans-serif';
  c.fillText(
    `核椅指数 ${r.index}   ·   ${r.open ? '开源冲击' : '闭源发布'}`,
    490,
    986,
  );
  c.font = 'bold 26px Arial, "Microsoft YaHei", sans-serif';
  wrap(c, r.quote, 55, 1075, 1090, 35);
  c.font = '22px Arial, "Microsoft YaHei", sans-serif';
  DIMS.forEach((d, i) =>
    c.fillText(`${LABELS[d]}  ${r.scores[d]}`, 55 + i * 224, 1150),
  );
  c.font = '20px Arial, "Microsoft YaHei", sans-serif';
  c.fillStyle = '#62675b';
  c.fillText(
    `市场份额变化 ${r.shareDelta >= 0 ? '+' : ''}${r.shareDelta}% · 安全 ${r.safety}`,
    55,
    1193,
  );
  c.fillText(`行业线 ${s.seed}`, 55, 1240);
  c.fillText('你距离 AGI：据研究团队称，仍然还有六个月。', 55, 1290);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('PNG 导出失败。'))),
      'image/png',
    ),
  );
}
export async function shareReport(s: GameState, r: Report) {
  const blob = await reportPNG(s, r);
  const file = new File([blob], 'nuclear-chair.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] }) && navigator.share) {
    try {
      await navigator.share({
        files: [file],
        text: `${reportText(s, r)}\n${shareURL(s, undefined, r.id)}`,
        title: '核椅战报',
      });
      return '已打开系统分享';
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') throw e;
      // Some browsers lose share activation while the PNG is being rendered.
    }
  }
  downloadBlob(blob, 'nuclear-chair.png');
  try {
    await copyText(`${reportText(s, r)}\n${shareURL(s, undefined, r.id)}`);
  } catch {
    return '战报图片已保存；浏览器拒绝复制，可再次点击复制文案或挑战链接。';
  }
  return '战报图片已保存，文字和挑战链接已复制';
}
