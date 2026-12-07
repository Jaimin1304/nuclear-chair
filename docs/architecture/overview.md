# 架构总览

> 类别：规范 · 对应代码：`src/`、`app/`、`index.html`、`vite.config.ts` · 最后核对：2026-12-07

## 技术栈与运行形态

- **纯静态前端 SPA**：React 19 + TypeScript 5.9 + Vite 8 + Tailwind CSS 4 + Base UI / Shadcn + 自研 Canvas 2D 像素动画、GIF89a 编码器与 QR 码生成器。
- **构建产物**：`npm run build` 输出至 `dist/`，采用相对路径 `base: './'`，可直接托管在任意路径的 GitHub Pages 或静态服务器，无后端、无数据库、无 API Key。

## 模块地图

```text
index.html                     SPA 入口、viewport、PWA manifest 与 OG/Twitter 元数据
vite.config.ts                 Vite 纯静态构建配置（base: './'）
src/main.tsx                   React 挂载入口与样式加载顺序
app/                           全局与像素主题 CSS、起源/竞品样式、移动端 100dvh 骨架样式
public/
  fonts/                       本地 Fusion Pixel 12px 像素字体及 OFL 许可
  manifest.webmanifest         PWA 安装清单
  og-cover.png                 社交分享预览图（1200 × 630）
  favicon.svg                  浏览器标签图标
  audio/                       后续外置音乐/音效素材目录
src/game/
  state.ts                     GameState / Pace / Action / Report 类型与常量（VERSION = 3）
  rng.ts                       稳定哈希与派生随机流
  presentation.ts              游戏标题、2022–2032 日期格式化、TNT 当量、椅吨梗换算与假热评
  engine.ts                    createGame / step / replay / disabledReason 唯一状态入口
  content/                     起源、科技树、竞品档案、公共与起源事件、结局
  systems/                     研发、市场、发布、竞品、起源、科技加成纯函数规则
src/ui/
  Game.tsx                     主界面（桌面双栏 + 手机 100dvh 拇指骨架）与弹窗流程
  Origins.tsx                  起源选择器与局内起源技能面板
  RivalIntel.tsx               死对头档案（含像素 CEO 头像）
  NuclearChair/
    animator.ts                Canvas 2D 240×160 6 阶段核椅瘫坐动画 + CEO 像素肖像绘制
    NuclearChairCanvas.tsx     React 实时动画/静帧组件
    PixelChair.tsx             像素椅子 SVG 图标
src/services/
  save.ts                      localStorage 自动存档（v3）、JSON 导入导出、本地纪录
  gif.ts                       零依赖纯 TS GIF89a LZW 动图编码器
  qr.ts                        零依赖纯 TS ISO/IEC 18004 Byte 模式二维码生成器
  share.ts                     短挑战链接、GIF / 微信表情包 / 3:4 & 16:9 PNG 导出与系统分享
  startup.ts                   启动会话解析（自动续玩 + 短挑战战书解析）
  audio.ts                     Web Audio 8-bit Chiptune 合成音效引擎
  webmcp.ts                    可选浏览器代理工具接口
src/i18n/                      中英双语词典与 React Context
tests/                         Node.js test runner 自动化测试套件
```

## 核心不变量

1. **引擎纯粹性**：`src/game/` 不引入 React、DOM 或存储 API；`step(state, action)` 始终返回新状态，不修改输入。
2. **回放校验**：存档与 JSON 导入只保存 `seed / pace / origin / company / series / mode / actions`，恢复时经 `replay()` 全量重算，不信任外部现金或分数。
3. **单版本清洁协议**：当前 `VERSION = 3`（存档键 `nuclear-chair-save-v3`），不保留 v1/v2 兼容分支。
4. **像素画面同源**：界面播放、GIF 动图、微信表情包与 PNG 战报全部调用 `animator.ts` 同一渲染函数，保持视觉完全一致。
5. **移动端安全区**：手机端采用 `100dvh` 与 `env(safe-area-inset-bottom)` 布局，所有导出图片均可落盘为可长按保存的 `<img>`。
