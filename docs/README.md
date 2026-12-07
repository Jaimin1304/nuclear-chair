# 核椅畏 开发文档

> 类别：索引 · 最后核对：2026-12-07

参考轻量分工原则组织：每篇文档只回答一类问题，保持简短、同步、好维护。

| 问题 | 去哪里 |
| --- | --- |
| 为什么做、做成什么、不做成什么 | [创作宣言](manifesto.md) |
| 怎样开发才不走样 | [开发原则](principles.md) |
| 现在做到哪、接下来做什么 | [项目状态与路线图](roadmap/status.md) |
| 玩法、节奏、理念抉择怎么设计 | [玩法设计](design/gameplay.md) |
| 美术风格、核椅动图与多渠道传播怎么设计 | [视觉与传播设计](design/visual-and-viral.md) |
| 代码怎么分层、有哪些不变量 | [架构总览](architecture/overview.md) |
| 本地怎么跑、怎么发到 GitHub Pages | [部署与开发指南](guides/deploy-github-pages.md) |
| 每次改了什么 | [开发日志](records/changelog.md) |
| 早期参考草案与旧版记录 | `docs/archive/`（冻结归档，不作现状依据） |

## 文档地图

```text
docs/
├─ README.md                      本页：入口、分类、代码归属与更新规则
├─ manifesto.md                   创作宣言
├─ principles.md                  开发原则
├─ roadmap/
│  └─ status.md                   唯一进度状态来源（P0 / P1 / P2）与待决事项
├─ design/
│  ├─ gameplay.md                 核心玩法、2022–2032 十年节奏、理念抉择与竞品规划
│  └─ visual-and-viral.md         开罗风视觉、核椅瘫坐动图与小红书/X/微信传播
├─ architecture/
│  └─ overview.md                 纯静态 Vite 架构、模块地图与存档/短链协议
├─ guides/
│  └─ deploy-github-pages.md      本地开发、验证命令与 GitHub Pages 上线步骤
├─ records/
│  └─ changelog.md                简洁开发日志（新条目在前，只追加）
└─ archive/                       早期设计稿与旧版 v1/v2 文档快照
```

## 文档类别约定

每篇文档 H1 标题下方保留一行元数据：`> 类别：… · 对应代码：… · 最后核对：YYYY-MM-DD`。

- **宣言 / 原则**：稳定约束；计划或设计与它冲突时改后者。
- **状态 (`roadmap/`)**：只记录进度与待决事项，不堆砌设计细节。
- **设计 (`design/`)**：写目标形态、依据、项目所有者的决定（注明日期）与后续构想。
- **规范 (`architecture/`)**：只写代码现状与不变量，改动代码时同步更新。
- **指南 (`guides/`)**：写可复现的操作步骤。
- **记录 (`records/`)**：按日期倒序追加，记录改动摘要与验证命令。

## 代码归属表

改动以下目录时，顺手检查并更新对应文档：

| 代码路径 | 规范 | 设计依据 |
| --- | --- | --- |
| `index.html`、`vite.config.ts`、`src/main.tsx`、`.github/` | [架构总览](architecture/overview.md) | [部署指南](guides/deploy-github-pages.md) |
| `src/game/` | [架构总览](architecture/overview.md) | [玩法设计](design/gameplay.md) |
| `src/ui/NuclearChair/` | [架构总览](architecture/overview.md) | [视觉与传播设计](design/visual-and-viral.md) |
| `src/ui/`、`app/` | [架构总览](architecture/overview.md) | [视觉与传播设计](design/visual-and-viral.md)、[玩法设计](design/gameplay.md) |
| `src/services/` | [架构总览](architecture/overview.md) | [视觉与传播设计](design/visual-and-viral.md) |
| `src/i18n/` | [架构总览](architecture/overview.md) | — |
| `public/` | [架构总览](architecture/overview.md) | [视觉与传播设计](design/visual-and-viral.md) |

## 更新规则

1. 玩家可见能力变化时，同步更新根目录 [README.md](../README.md) 与 [项目状态](roadmap/status.md)。
2. 每次实质性迭代在 [开发日志](records/changelog.md) 顶部追加 3–5 行记录。
3. 单篇文档尽量控制在 200 行以内，避免把轻量小项目写成百科全书。
