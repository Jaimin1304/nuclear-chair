# 开发日志

> 类别：记录 · 规则：新条目在前，只追加 · 最后核对：2026-12-07

## 2026-12-07 · P0 传播先行重构与 GitHub Pages 静态化

- **文档**：建立轻量 `docs/` 分工体系（宣言/原则/状态/设计/架构/指南/日志），将早期 11 份零散文档移入 `docs/archive/`。
- **架构与部署**：去除 `vinext` / Cloudflare Worker 耦合，改为纯静态 Vite SPA（`base: './'`），新增 `index.html`、PWA `manifest.webmanifest`、OG 封面图与 GitHub Pages 自动部署工作流。
- **引擎**：彻底删除 `src/game/legacy/` 与全部旧版兼容代码（`VERSION = 3`）；时间跨度改为 **2022–2032（10 年）**，支持 **标准局（默认，40 季）** 与 **史诗局（120 月）**，记录发布受害者 `victimIds`。
- **演出与分享**：新增 `240×160` Canvas 2D 6 阶段 8 档「核椅瘫坐」像素帧动画（修复后仰方向与受害者身份、高当量三联翻椅、低分哑弹乌鸦、7 套独立 CEO 造型）；新增纯 TS GIF89a 编码器与 ISO QR 码生成器，支持核爆动图 GIF、1:1 微信表情包 GIF、小红书 3:4 PNG、X 16:9 PNG、网友假热评、短挑战链接及长按存图预览浮层。
- **交互与音效**：新增 8-bit Chiptune 合成音效（修复回合结束误播爆炸声）与移动端震动；重构手机端 `100dvh` 拇指优先竖屏骨架、首屏瘦身、发布 1 秒预设与秘书智能推荐。
- **验证**：`npm run typecheck` 通过；`npm run lint` 0 error / 0 warning（49 文件，187 规则）；`npm test` 41/41 通过（含 64 局标准 40 季平衡模拟 64/64 存活、史诗 120 月重放、GIF89a 编码与 ISO QR BCH 向量）；`npm run build` 生成纯静态 `dist/`（含 `og-cover.png`、`manifest.webmanifest`、`fonts/`）。
