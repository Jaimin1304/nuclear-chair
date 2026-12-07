# 核椅畏：AI大亨模拟器

**NUCLEAR CHAIR: An AGI Odyssey**

一个关于烧钱、训模型，以及把竞争对手炸回椅子里的开罗风像素 AI 公司模拟器。  
纯静态前端网页小游戏，零后端、零账号，可直接托管在 **GitHub Pages**，手机浏览器 / 微信 / 小红书 / X 点开即玩。

> 开发与设计文档入口：[docs/README.md](docs/README.md) · 当前进度：[docs/roadmap/status.md](docs/roadmap/status.md) · GitHub Pages 上线步骤：[docs/guides/deploy-github-pages.md](docs/guides/deploy-github-pages.md)

## 核心特色

- **2022–2032 十年 AI 竞赛 · 双节奏模式**
  - **标准局（默认）**：40 回合（每回合 1 季度，`2022 Q1 → 2031 Q4`），约 10–15 分钟爽完一局。
  - **史诗局**：120 回合（每回合 1 个月，`2022-01 → 2031-12`），适合深度长线经营。
- **「核椅瘫坐」Canvas 2D 6 阶段像素动图**：暴风前夕 → 白闪顿帧剪影 → 8 档蘑菇云 → 椅背后仰滑退与杂物横飞 → 余震循环。高当量（≥85）触发**三家竞品 CEO 同屏连环翻椅**，低分哑弹（<25）触发**像素乌鸦 + 财务账单**喜剧反差。
- **多渠道一键导出（纯浏览器零后端）**
  - **🎬 核爆动图 GIF**（`480×416` 循环 GIF89a，适合 X / 微信 / 微博 / Discord）
  - **😂 微信表情包 GIF**（`360×360` 1:1 循环，带粗体梗字幕，微信内可长按收藏）
  - **📕 小红书 / 朋友圈 3:4 战报 PNG**（`1080×1440`，零紫边，含 **AI 圈网友假热评** + **扫码同种子挑战二维码**）
  - **𝕏 横版 16:9 战报 PNG**（`1200×675`，单图信息流不裁切）
  - **短挑战链接**（约 70–110 字符，微信 / 小红书 / X 不截断）+ 微信/内置浏览器**长按存图预览浮层**。
- **手机竖屏单手体验**：`100dvh` 固定视口、吸顶紧凑资源栏、底部拇指行动栏与 5 项导航栏、首屏实时动画一键开玩、发布策略 3 套一键预设、秘书智能推荐角标。
- **五种起源 × 六家死对头 × 四阶 24 项科技 × 8-bit 合成音效**：全角色独立像素 CEO 造型与头像，完整中英双语 + 本地打包 `Fusion Pixel` 像素字体，支持 PWA 添加到主屏幕。

## 本地运行与验证

需要 Node.js 22.13+（推荐 24）：

```powershell
cd "D:\Dev\Nuclear Chair"
npm install
npm run dev          # 本地热更新开发（默认 http://localhost:5173/）
```

校验与构建：

```powershell
npm run typecheck    # TypeScript 类型检查
npm run lint         # Oxlint 静态检查
npm test             # 引擎、GIF89a、QR 码、双语与启动会话测试
npm run build        # 生成纯静态产物 dist/（可直接部署到 GitHub Pages）
npm run preview      # 本地预览 dist/
```

## 部署到 GitHub Pages

已内置 [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml)（相对路径 `base: './'`）。将代码推送到 GitHub 仓库 `main` 分支，在 **Settings → Pages → Source** 选择 **GitHub Actions** 即可自动上线。详细命令见 [docs/guides/deploy-github-pages.md](docs/guides/deploy-github-pages.md)。

## 许可与致谢

字体使用 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font) 12px proportional（SIL OFL 1.1），许可文件保存在 `public/fonts/`；所有游戏内容均为虚构与行业幽默自嘲。
