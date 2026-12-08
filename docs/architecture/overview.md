# 架构总览

> 类别：规范 · 对应代码：`src/`、`app/`、`index.html`、`vite.config.ts` · 最后核对：2026-12-08

## 技术栈与运行形态

- **纯静态前端 SPA**：React 19 + TypeScript 5.9 + Vite 8 + Tailwind CSS 4 + Base UI / Shadcn + 自研 Canvas 2D 像素动画/头像引擎、SVG 节点科技树、GIF89a 编码器与 QR 码生成器。
- **构建产物**：`npm run build` 输出至 `dist/`，采用相对路径 `base: './'`，可直接托管在 GitHub Pages，零后端、零数据库、零 API Key。

## 模块地图

```text
index.html                     SPA 入口、viewport、PWA manifest 与 OG/Twitter 元数据
vite.config.ts                 Vite 纯静态构建配置（base: './'）
src/main.tsx                   React 挂载入口与样式加载顺序（末尾加载 kairo.css 与 dark-hacker.css）
app/                           globals / pixel / origins / rivals / mobile / kairo / dark-hacker 样式
public/                        本地 Fusion Pixel 字体、manifest.webmanifest、og-cover.png、favicon.svg
src/game/
  state.ts                     GameState / Pace(2022–2036) / Action / Talent / Rival / Report（VERSION = 10）
  rng.ts                       稳定哈希与派生随机流（全随机种子，无 dailySeed）
  presentation.ts              标题、日期格式化、TNT 当量、椅吨梗换算与假热评
  engine.ts                    createGame / step / replay / disabledReason（统一 event 与 4 轴漂移）
  content/
    techs.ts                   4 标签无位阶 36 项常规（含 4 项安全防黑客科技）+ 1 项隐藏危险科技（人工意识）DAG
    talents.ts                 中英姓名池、像素头像生成、6 类特性、4 轴个人立场与 e/acc 判定
    entrants.ts                8 家随机跨界新对手与员工创业公司命名/配色/理念表
    ideology.ts                统一 4 轴 5 档离散双刃理念（-2..+2，左 OSGR ↔ 右 CEAB）、O+G 判定与 16 型宗派
    story-events.ts            轻量 P 社风事件解析器、宣言事件、直接行动广播与人工意识提案构造器
    events.ts                  56 个 4 时代分池公共事件与 eventEra 映射
    endings.ts                 12 结局：7 大核心 + mundane_win/loss（2036 分数胜利）+ 竞速/经营结局
    origins.ts / rivals.ts / rival-profiles.ts / origin-events.ts
  systems/
    talents.ts                 统一人才池、双维度满意度、mostAccelerationistTalent、挖角、泄漏与创业
    rivals.ts                  对手真实科技解锁、跨界新对手入局、经济/骚扰、AGI 竞速
    research.ts / market.ts / release.ts / origins.ts / technology.ts
src/ui/
  Game.tsx                     主界面（桌面双栏 + 手机 100dvh 6 键拇指导航）、理念弹窗与分数榜
  StoryEventModal.tsx          P 社风电报式剧情事件弹窗（含警告红按钮）与 4 轴双向光谱面板
  TechTree.tsx                 4 领域横向泳道 SVG 贝塞尔科技树（无位阶、跨线角标、合成心智显形/封存态）
  TalentHub.tsx                开罗风人才中心（本公司 / 公共人才池 / 精准挖角雷达 / 议价滑条）
  RivalIntel.tsx               AGI 竞速榜、初始+动态跨界+员工创业对手档案与外交/挖角入口
  Origins.tsx                  7 起源难度升序左右切换器（含专属 CEO 头像、办公室预览、理念坐标）与技能面板
  NuclearChair/
    animator.ts                Canvas 2D 240×160 7 起源专属办公室与 CEO 像素造型 + 核椅与 9 套结局循环动画
    NuclearChairCanvas.tsx     NuclearChairCanvas / CeoPortrait / TalentPortrait 组件
    PixelChair.tsx             像素椅子 SVG 图标
src/services/
  save.ts                      localStorage 自动存档（v10）、JSON 导入导出、本地纪录
  gif.ts / qr.ts / share.ts / startup.ts / audio.ts / webmcp.ts
src/i18n/                      中英双语词典（自动注册 37 项科技、4 大标签与 12 结局译文）
tests/                         Node.js test runner 自动化测试套件（含 talents.test.ts / technology.test.ts）
```

## 核心不变量

1. **引擎纯粹性**：`src/game/` 不引入 React、DOM 或存储 API；`step(state, action)` 始终返回新状态且不修改输入；所有随机姓名、头像、挖角、科技泄漏、入局与创业均由 `s.seed` 确定性派生，支持 `replay()` 100% 精确重放。
2. **单版本清洁协议**：当前 `VERSION = 10`（存档键 `nuclear-chair-save-v10`），不保留 v1–v9 兼容分支；黑客团体全站采用末尾加载的 `app/dark-hacker.css` 荧光绿终端暗黑主题。
3. **科技树无位阶严格无环**：36 项常规（含每类 1 项防黑客 `+20%` 安全科技）+ 1 项隐藏 `synthetic_mind`（人工意识）归属 4 大标签（`data/algorithm/compute/energy`），所有依赖边满足 `from.col < to.col` 且无回路、无位阶字段。
4. **市场份额守恒**：动态跨界对手与员工创业公司入局后，三细分市场总份额始终严格归一化为 `100%`。
5. **移动端零水平溢出**：手机端 `360–390px` 所有横向宽内容（起源卡、科技节点树、评测表）均被约束在独立内部滚动视口内，整页 `scrollWidth === clientWidth`。
