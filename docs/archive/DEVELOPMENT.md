# 架构与本地开发

当前项目根目录就是 `D:\Dev\Nuclear Chair`。外层 `game/` 已移除；`src/game/` 保留为游戏规则模块，含义不同。Git 历史、未提交的改动、依赖和资源随项目一起迁移。

## 使用的前端技术

以下版本来自本项目的 `package.json`，并非在线最新版本：

| 层次         | 技术                                    | 在本项目中的用途                                     |
| ------------ | --------------------------------------- | ---------------------------------------------------- |
| 界面         | React 19.2.8 + TypeScript 5.9.3         | 页面、交互、组件与类型检查                           |
| 应用框架     | Vinext 1.0.0-beta.9                     | 提供 Next.js 兼容的 App Router、渲染与 `next/*` 接口 |
| 开发与打包   | Vite 8.2.2                              | 开发服务器、热更新、编译和打包                       |
| 样式         | Tailwind CSS 4.2.1 + 项目 CSS           | 布局工具、明艳像素主题、字体与响应式布局             |
| 界面组件     | Shadcn + Base UI                        | 弹窗、标签页、选择框、表格等可访问组件               |
| 图标与画面   | Lucide + 自有 SVG / Canvas              | 功能图标、像素办公室、核爆动画和 PNG 战报            |
| 本地运行模拟 | Cloudflare Vite 插件 + Wrangler         | 模拟 Worker 环境、预览构建产物                       |
| 校验         | TypeScript、Oxlint、Node.js test runner | 类型、代码规则、引擎与存档测试                       |

这里使用的是 **Vinext/Vite 运行 Next.js 风格的应用**：虽然有 `app/page.tsx`、`app/layout.tsx`、`next.config.ts` 和 `next/image`，启动命令实际是 `vinext dev`，不是 `next dev`。

游戏目前是单应用、单主页面，没有独立的游戏后端或数据库。`app/page.tsx` 和 `app/layout.tsx` 提供页面外壳；带 `use client` 的游戏组件在浏览器处理交互，规则也在浏览器计算。Worker 负责页面渲染和资源服务。开发运行不需要 LLM API Key、数据库或 Cloudflare 登录。

## 源码怎么分工

| 位置                                                      | 职责 / 修改入口                                                        |
| --------------------------------------------------------- | ---------------------------------------------------------------------- |
| `app/page.tsx`                                            | `/` 页面入口，加载游戏界面                                             |
| `app/layout.tsx`                                          | 全局布局、页面标题与样式入口                                           |
| `app/globals.css`、`game.css`、`pixel.css`、`origins.css` | 全局样式、游戏布局、像素主题、起源选择；调样式时注意加载顺序和覆盖关系 |
| `src/ui/Game.tsx`                                         | 页面状态、经营操作、弹窗、档案与菜单                                   |
| `src/ui/Origins.tsx`                                      | 开局起源选择与局内技能面板                                             |
| `src/ui/NuclearChair/`                                    | 像素椅子和程序化办公室 / 核爆 SVG                                      |
| `src/game/state.ts`                                       | 状态、资源、模型、行动等类型和基础常量                                 |
| `src/game/engine.ts`                                      | `createGame`、`step`、`replay`、操作校验与月末结算                     |
| `src/game/systems/`                                       | 研发、市场、收支、发布、竞品、起源规则                                 |
| `src/game/content/`                                       | 起源、事件、竞品、科技树和结局数据                                     |
| `src/game/presentation.ts`                                | 游戏名称、日历、TNT 当量与单位格式                                     |
| `src/game/rng.ts`                                         | 稳定种子与独立随机流                                                   |
| `src/game/legacy/v1/`                                     | 冻结的旧版引擎，仅用于旧存档的重放与续玩                               |
| `src/i18n/`                                               | 中英文文案、浏览器语言选择、语言切换                                   |
| `src/services/save.ts`                                    | 本地存档、JSON 校验、历史操作重放、成绩                                |
| `src/services/share.ts`                                   | 分享链接、PNG、剪贴板和下载                                            |
| `src/services/webmcp.ts`                                  | 可选浏览器工具接口，复用同一游戏引擎                                   |
| `components/ui/`                                          | 通用界面组件，业务逻辑不放在这里                                       |
| `public/`                                                 | 字体、图标等静态文件，访问路径从 `/` 开始                              |
| `tests/`、`scripts/test.mjs`                              | 引擎、双语、起源、兼容性与完整对局测试                                 |
| `docs/`                                                   | 原始设计、起源设计、数值规则和开发说明                                 |

一次操作的数据流：

```text
玩家点击按钮
  → Game.tsx dispatch(action)
  → engine.ts step(currentState, action)
  → 校验资源 / AP，调用 systems 中的规则
  → 返回新状态（不修改输入状态）
  → React 更新界面
  → save.ts 自动保存种子、起源和决策历史
```

恢复存档时，通过 `replay` 重算全部操作，而不是直接相信存档里的现金和分数。固定种子有利于复现问题。新的平衡调整应修改 v2 引擎，保留 `legacy/v1` 的历史规则。

## 本地启动

安装满足 `package.json` 的 Node.js（至少 22.13；推荐 24），在 PowerShell 中运行：

```powershell
cd "D:\Dev\Nuclear Chair"
node --version
npm --version
npm ci
npm run dev
```

已有可用 `node_modules` 时可以跳过 `npm ci`。首次安装使用 `npm ci` 会严格按 `package-lock.json` 安装依赖；本次迁移已保留现有依赖。

打开终端输出的 Local URL，通常是 `http://localhost:3000/`。修改 TSX/CSS 后开发服务器会热更新。保留运行服务器的终端；使用 `Ctrl+C` 停止。

在 Windows PowerShell 中需要指定端口时，使用 `npm.cmd` 确保参数原样传给开发服务器：

```powershell
npm.cmd run dev -- --port 3001
```

不要同时启动多个该项目的开发服务。若端口被其他程序占用，停止冲突进程或使用明确的新端口。

## 调试方法

**界面和样式**：打开浏览器开发者工具（F12）。Console 看运行错误；Network 看脚本、字体和资源请求；Elements 检查布局、宽度和最终生效的 CSS。修改样式时优先从 `app/pixel.css`、`app/origins.css` 及 `app/game.css` 找对应选择器。

**游戏规则**：在开发者工具 Sources 中搜索 `src/game/engine.ts`，在 `step` 或对应 `systems/*.ts` 函数设置断点，然后回到游戏执行操作。重点查看 `action`、当前状态、AP、现金和返回的新状态。UI 入口断点可放在 `src/ui/Game.tsx` 的 `dispatch`。

**复现某一局**：使用自由创业模式填写固定行业种子，并选相同起源；或从游戏菜单导出 JSON，之后导入重放。测试中的 `createGame`、`step` 可以在不打开网页的情况下复现同一组决策。

**自动续玩**：`src/ui/Game.tsx` 的 `commit` 在每次有效操作、开局或导入时同步写入本地存档。`src/services/startup.ts` 在页面启动时恢复未完成的对局；首次访问或已有结局时进入标题页。有效分享链接优先进入只读战报，不写入或覆盖本地进度。存档损坏或浏览器禁用存储时显示提示，保留原数据并允许继续进入页面。

**查看存档和语言**：开发者工具 Application → Local Storage。主要键为 `nuclear-chair-save-v2`、旧版 `nuclear-chair-save-v1`、`nuclear-chair-language`。修改/清除存档前先用游戏菜单导出备份。路径迁移不影响浏览器存档，但域名和端口会影响：`localhost:3000`、`localhost:3001`、`127.0.0.1:3000` 和 `[::1]:3000` 的存档彼此独立。

**定位自动测试失败**：

```powershell
npm run typecheck
npm run lint
npm test
```

`npm test` 会先把引擎和测试编译到 `.test-build/`，再用 Node.js test runner 执行。若只想重跑某个测试文件，在先运行过 `npm test` 后执行：

```powershell
node --test .test-build/tests/odyssey.test.js
```

这个命令使用已有编译产物。改过 TypeScript 源码后需重新执行 `npm test`，避免测到旧代码。

## 构建与本地预览产物

```powershell
npm run build
npm start
```

构建产物在 `dist/`。本项目的 `npm start` 实际执行 `wrangler dev --config dist/server/wrangler.json`，在本地运行已构建的 Worker；访问地址以终端输出为准。它不是日常修改源码用的热更新服务，也不会部署网站到公网。检查完用 `Ctrl+C` 停止。

`vite.config.ts` 显式固定运行时兼容日期为 `2026-08-08`，与当前安装的 Wrangler 运行时兼容，避免构建成功但 `npm start` 因日期过新而失败。升级相关依赖时，同时验证构建和预览命令。

`.openai/hosting.json` 保留现有 Sites 项目标识，D1、R2 当前都未启用。不要为了本地运行重新创建 Sites 项目或改动部署标识。

生成物和依赖（`node_modules/`、`dist/`、`.vinext/`、`.next/`、`.wrangler/`、`.test-build/`、`.npm-cache/`）不是业务源码，已纳入 Git 忽略规则。首次打开编辑器时，请打开整个项目根目录，而不是只打开 `src/`。
