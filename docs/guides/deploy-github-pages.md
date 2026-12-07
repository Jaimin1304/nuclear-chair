# 开发与 GitHub Pages 部署指南

> 类别：指南 · 对应代码：`package.json`、`vite.config.ts`、`.github/workflows/deploy-pages.yml` · 最后核对：2026-12-07

## 本地开发与验证

需要 Node.js 22.13+（推荐 24）：

```powershell
cd "D:\Dev\Nuclear Chair"
npm install
npm run dev          # 本地热更新开发（默认 http://localhost:5173/）
```

常用校验命令：

```powershell
npm run typecheck    # TypeScript 类型检查
npm run lint         # Oxlint 静态检查
npm test             # 运行引擎、i18n、GIF/QR/分享与启动会话测试
npm run build        # 生成纯静态产物 dist/
npm run preview      # 本地预览 dist/ 构建结果
```

## 部署到 GitHub Pages（一次性配置，之后推送自动发布）

项目已内置 [.github/workflows/deploy-pages.yml](../../.github/workflows/deploy-pages.yml)，并且 `vite.config.ts` 使用相对路径 `base: './'`，无需手动配置仓库子路径。

### 第 1 步：修复本地 Git 目录信任（若遇到 `dubious ownership` 提示）

```powershell
git config --global --add safe.directory "D:/Dev/Nuclear Chair"
```

### 第 2 步：在 GitHub 新建空仓库并推送代码

1. 打开 [github.com/new](https://github.com/new)，新建一个 **Public** 仓库（例如 `nuclear-chair`），**不要**勾选 README / `.gitignore`。
2. 在本地项目根目录执行（把 `<你的用户名>` 换成你的 GitHub ID）：

```powershell
git add -A
git commit -m "feat: P0 viral GIF/cards, mobile UI, 2022-2032 dual pacing & GitHub Pages"
git branch -M main
git remote add origin https://github.com/<你的用户名>/nuclear-chair.git
git push -u origin main
```

### 第 3 步：在 GitHub 开启 Pages 自动发布

1. 进入你的仓库页面 → **Settings** → 左侧 **Pages**。
2. 在 **Build and deployment → Source** 下拉框中选择 **GitHub Actions**。
3. 切到仓库顶部 **Actions** 标签页，等待 `Deploy to GitHub Pages` 工作流跑绿（约 1 分钟）。
4. 完成后即可用手机直接点开：
   `https://<你的用户名>.github.io/nuclear-chair/`

### 可选优化：让微信 / X 分享卡片显示封面图

X 和微信抓取 `og:image` 时通常要求**完整 `https://` 绝对 URL**。上线后，可把 `index.html` 里的 `og:image` / `twitter:image` 的 `./og-cover.png` 替换为你的完整 Pages 链接（如 `https://<你的用户名>.github.io/nuclear-chair/og-cover.png`），再次 `git push` 即可生效。
