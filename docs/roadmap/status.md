# 项目状态与路线图

> 类别：计划 · 最后核对：2026-12-08

本文件是项目进度的**唯一真相源**。

## 当前阶段

**P0（传播先行 / GitHub Pages 静态上线）、P1（数值大修）、P2-A（`VERSION = 5` 开罗《AI 研发物语》实体化人才与动态对手）、P2-B（`VERSION = 6` 4 标签无位阶科技树、概率化 Claim AGI 与 7 大核心结局）、P2-C（`VERSION = 7` 统一 4 轴理念体系、轻量 P 社风剧情事件框架、半年人工意识加速主义员工提案与 2036 平凡分数胜利结局）、P2-D（`VERSION = 8` 7 起源扩充、难度升序左右切换器、暗黑模式、双刃理念与全随机种子）、P2-E（`VERSION = 9` 黑客团体更名+荧光绿终端主题、正规化前后技能分化与禁融资、CEO 抽屉修复、5 档离散 OSGR↔CEAB 理念坐标）与 P2-F（`VERSION = 10` 7 起源专属办公室场景与 CEO 像素形象、直接行动 15% / `$20M` 提现与破产出局、4 大领域安全科技与最高 80% 拦截抓人机制、「人工意识」更名）均已完成落地与验证**。

## 里程碑清单

### P0 · 传播先行与移动端即点即玩（✅ 已完成）

- [x] 建立轻量 `docs/` 文档体系并归档 11 份旧文档至 `docs/archive/`
- [x] 切换为纯静态 Vite 构建（`base: './'`）+ GitHub Pages 自动部署工作流 + PWA `manifest.webmanifest` + `1200×630` 像素 `og-cover.png`
- [x] 清除 `src/game/legacy/` 与全部旧版兼容逻辑（无向后兼容包袱）
- [x] 时间跨度调整为 **2022–2032（10 年）**，支持 **标准局（默认，40 季）** 与 **史诗局（120 月）**
- [x] 重写 Canvas 2D **「核椅瘫坐」6 阶段 8 档像素帧动画**、真 GIF / 1:1 微信表情包 / 3:4 & 16:9 PNG / 短挑战链接 + ISO QR 码 / 8-bit 音效 / 手机 `100dvh` 单手骨架

### P1 · 核心玩法闭环与博弈深化（✅ 已完成）

- [x] 数值大修：科技位阶范式天花板、4 时代 Scaling Law 成本通胀、开源贡献者 $\ln(1+C)$ 对数曲线
- [x] **7 大理念抉择「时代宪章」系统** + 局内账本 + 结局 **「AI 宗派诊断书」**（印入 3:4 结局战报 PNG）
- [x] 6 家对手 AI 升级（真实资金/攻击性/开源倾向、AGI 竞速条与 `rival_agi` 败局、主动骚扰与互殴新闻）
- [x] 56 个时代分池公共事件（标准局零重复）+ 手机端 `360–390px`「公司定制」零溢出修复

### P2-A · 开罗风《AI 研发物语》大改（✅ 已完成 · `VERSION = 5`）

- [x] **完整实体化人才系统 & 统一人才池**（[talents.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/talents.ts)、[talents.ts](file:///d:/Dev/Nuclear%20Chair/src/game/systems/talents.ts)、[TalentHub.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/TalentHub.tsx)）：随机中英姓名、程序化像素头像（随满意度变表情）、6 类 AI 界特性、预期/实发薪资与占股、个人理念（联动 7 大宪章）、待遇×理念双维度满意度、雇佣/解雇（回池）/培训升级（Lv.1–5）/调薪加股/精准挖角、跳槽与挖角随机带走科技、低满意度自主跳槽、总部活体像素员工小人
- [x] **动态新增对手公司**（[entrants.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/entrants.ts)、[rivals.ts](file:///d:/Dev/Nuclear%20Chair/src/game/systems/rivals.ts)）：8 家跨界巨头/黑马小概率随机入局 + 具备自主创业野心的人才出走创立新对手（复用创始人头像、拐走不满同事、按前置闭包继承原公司部分已解锁科技）；全部对手维护真实 `technologies[]` 与 `doctrines`
- [x] **5 位阶 × 6 科技 = 30 项全新科技树（取消年代绑定）**（[techs.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/techs.ts)）：涵盖奠基范式、推理与生态、自主与融合、前沿展望（IV）与近未来科幻（V），严格分层无环（所有前置均来自 `tier - 1`）
- [x] **左右生长可拖拽/缩放节点式科技树 UI**（[TechTree.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/TechTree.tsx)）：SVG 贝塞尔有向连线、选中节点上下游链路高亮、电脑鼠标拖拽 & 手机原生触摸滑动、缩放与快捷定位、底部节点详情与一键研发抽屉

### P2-B · 无位阶 4 标签科技树、概率化 Claim AGI 与 7 大结局（✅ 已完成 · `VERSION = 6`）

- [x] **4 标签无位阶科技树（32 常规 + 1 隐藏）**（[techs.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/techs.ts)）：取消全部位阶字段与 `TECH_TIERS`，归并为 `数据 / 算法 / 算力 / 能源` 4 大横向泳道；新增 **「脑机接口数据」** 与 **「开源蒸馏」**，专业化命名 **「混合专家模型 (MoE)」**、**「小型模块化核电 (SMR)」** 等；平滑能力上限 `52 → 99`。
- [x] **概率化 Claim AGI + 失败惩罚与冷却**（[research.ts](file:///d:/Dev/Nuclear%20Chair/src/game/systems/research.ts)、[engine.ts](file:///d:/Dev/Nuclear%20Chair/src/game/engine.ts)、[rivals.ts](file:///d:/Dev/Nuclear%20Chair/src/game/systems/rivals.ts)）：1/2/3/4 项 `★AGI` 基础成功率 `15% / 45% / 80% / 95%`（**4/4 严格封顶 95%**）；移除 `ppt` 即死结局，失败扣信任/耐心/热度/士气/企业吸引力/下次融资并进入递增冷却，同时生成 `[PPT]` 乌鸦打假战报；对手共用同一套 `★AGI` 解锁与概率宣称规则（会翻车社死！）。
- [x] **隐藏危险科技「合成心智 (Synthetic Mind)」与 7 大核心结局**（[endings.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/endings.ts)）：集齐 4/4 `★AGI` 后等待 `3` 季（标准）/ `9` 月（史诗）自动浮现警告红节点（`$480M`）；任意公司解锁 `★AGI` 触发固定 **5%**、解锁合成心智触发固定 **20%** AI 毁灭人类判定（随机抽取生物武器 / 核指挥误判 / 回形针最大化，全员败北并记录事故责任方）；合成心智幸存后依理念触发太阳朋克好结局（**硬上限 50%**）/ 赛博日常普通结局 / 技术封建坏结局。
- [x] **7 大结局专属像素循环动图 & GIF 导出**（[animator.ts](file:///d:/Dev/Nuclear%20Chair/src/ui/NuclearChair/animator.ts)、[share.ts](file:///d:/Dev/Nuclear%20Chair/src/services/share.ts)）：新增 7 套 `240×160` 黑色幽默循环动画、`endingGif()` 循环 GIF89a 导出及自动换肤结局 PNG 战报卡（灭绝结局含事故责任方横幅）。
- [x] **4 泳道节点树 UI & 跨线提示**（[TechTree.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/TechTree.tsx)、[Game.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/Game.tsx)、[RivalIntel.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/RivalIntel.tsx)、[kairo.css](file:///d:/Dev/Nuclear%20Chair/app/kairo.css)）：4 条彩色泳道标签、跨线前置 `←图标` 角标与虚线贝塞尔连线、隐藏节点倒计时与理念结局概率条。

### P2-C · 统一 4 轴理念、P 社风剧情事件与 2036 平凡结局（✅ 已完成 · `VERSION = 7`）

- [x] **统一 4 轴连续理念体系（`-100 ↔ +100`）**（[ideology.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/ideology.ts)）：移除旧 `doctrines.ts` 与 `IDEAL_META`，将公司与人才理念合并为 **开放度 (`openness`) / 风险观 (`pacing`) / 权力观 (`governance`) / 驱动力 (`mission`)** 4 条正交连续光谱；由日常行动、发版策略、科技、外交、挖角、起源技与 4 场宣言事件持续塑造，同步驱动研发/市场/信任乘数、员工向量距离满意度、合成心智结局概率与 16 型 4 字母 AI 宗派诊断。
- [x] **轻量 P 社风剧情事件框架**（[story-events.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/story-events.ts)、[StoryEventModal.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/StoryEventModal.tsx)）：统一呈现 56 个公共事件、起源事件、4 场理念宣言事件（标准局 Q5/15/26/38，史诗局 M15/45/78/114）与合成心智提案；单跳可选 `queuedEventId` 保持简洁；新回合自动弹出，可暂收 `×` 为总览横幅。
- [x] **合成心智半年提案 + 拒绝永久封存**：触发等待改为集齐 4/4 `★AGI` 后正好 **6 个月**（标准局 `2` 季 / 史诗局 `6` 月），由**公司内最支持加速主义（`e/acc`）的在职人才**（`mostAccelerationistTalent`）提出；接受按钮采用脉冲警告红并提示不可控后果，拒绝则永久封存 `synthetic_mind` 本局不再出现。
- [x] **2022–2036（14 年）跨度 & 文明 6 式平凡分数胜利**：标准局扩至 `56` 季、史诗局扩至 `168` 月；到期无人赢得 AGI 或毁灭人类则按 `rankCompanies` 综合得分榜结算 `mundane_win` / `mundane_loss`（取代 `monopoly/opensource/profit/survivor`），配套 2036 通勤像素循环动画与 4 轴光谱结局战报 PNG。

### P2-D · 7 大起源、左右切换器、极简暗黑模式与双刃理念（✅ 已完成 · `VERSION = 8`）

- [x] **新增两大起源**：**芯片厂商 (`chipmaker`, 2★)**（自研晶圆厂 / 流片特供 `tapeout` / 客户忌惮 + 2 专属事件）与 **量化基金 (`quant`, 3★)**（高频极客 / 量化套利 `alpha` / 零营销基因 + 2 专属事件），全起源共 7 个并按难度升序排列（`巨头 1★ → 芯片 2★ → 大学 2★ → 量化 3★ → 车库 3★ → 开源 4★ → 黑客 5★`）。
- [x] **公司起源左右切换器 UI**（[Origins.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/Origins.tsx)）：支持左右箭头、键盘方向键、触屏左右滑动与顶部 7 键难度升序快选条；星级前明确显示 **`难度:`**（英文 `Difficulty:`）；卡片内直出 **默认 4 轴理念坐标**、初始 4 字母宗派与双刃修正预览。
- [x] **民间黑客社团强化 & 极简黑暗黑模式**（[dark-hacker.css](file:///d:/Dev/Nuclear%20Chair/app/dark-hacker.css)）：初始资金 `$48M` / 算力 `9` / 信任 `18` / 耐心 `56` / 仅 2 名 `Lv.1` 初始成员、融资 `-55%`、监管惩罚 `×1.75`、每 5 回合暗网审查 `-2` 信任、公司化费 `$28M`（企业门槛信任 `60`）、沉默核爆 `×1.35`；主题色改为极简黑 `#0b0c10`，选中或游玩时全站（含标题页、仪表盘、人才中心、科技树、市场情报、底栏与所有弹窗）自动切换为高对比浅白字暗黑模式。
- [x] **4 轴双刃理念修正 + `±18` 中庸无修正区**（[ideology.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/ideology.ts)、[StoryEventModal.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/StoryEventModal.tsx)）：每条理念轴的左右两端（共 8 极）均配置对称的正面收益与负面代价；`[-18, +18]` 为中庸无修正区（0% 修正），越靠近 `±100` 按 `((|v|-18)/82)^1.15` 平滑放大；光谱面板直接标注斜线中庸带、当前强度百分比及实时 `▲ 增益 / ▼ 代价` 标签。
- [x] **移除「选择行业线」功能**：删除每日行业线 / 自由创业 / 手动种子输入 UI 及 `dailySeed`，所有新开局统一生成随机种子（保留分享挑战链接 `?s=...` 的同种子复盘能力）。

### P2-E · 黑客团体荧光绿重制、「直接行动」与 5 档离散理念（✅ 已完成 · `VERSION = 9`）

- [x] **更名与荧光绿终端主题**（[origins.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/origins.ts)、[dark-hacker.css](file:///d:/Dev/Nuclear%20Chair/app/dark-hacker.css)）：`民间黑客社团` 更名为 **`黑客团体` (`Hacker Collective`)**；暗黑主题文字与组件主色由浅白全面切换为 **荧光绿 (`#39ff14` / `#54ff42`) + 深黑绿底 (`#030604` / `#07100a`)**。
- [x] **黑客团体正规化前后技能分化 & 禁融资**（[origins.ts](file:///d:/Dev/Nuclear%20Chair/src/game/systems/origins.ts)、[story-events.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/story-events.ts)、[engine.ts](file:///d:/Dev/Nuclear%20Chair/src/game/engine.ts)、[Origins.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/Origins.tsx)、[RivalIntel.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/RivalIntel.tsx)）：
  - **正规化前**：**禁止融资 (`finance`)**；主动技能为 **「直接行动」 (`directAction`, 1 AP, 长冷却：标准 6 季 / 史诗 18 月)**——可重复使用，向非「开源普惠 (`O`) + 草根平权 (`G`)」的对手转移大量现金（随时代通胀缩放），并随机向全场所有公司强制公开其 1 项已解锁常规科技（弹出全网广播事件 `hacker-direct-action-broadcast`）；目标公司信任 `-14` 并触发公关危机事件（若选择**正面应对并真诚道歉**，信任回升 `+6`、热度 `+10`；若强硬否认，信任再降 `-4`、热度 `+4`）；我方信任骤降 `-12`、热度 `+16`。
  - **正规化后（`incorporate`, `$28M · 1 AP`）**：主动技能切换为 **「邪道优化」 (`rogue`)**、重置冷却并解锁 **`finance` 融资**。
- [x] **修复 CEO 的抽屉与多处暗黑对比度**（[dark-hacker.css](file:///d:/Dev/Nuclear%20Chair/app/dark-hacker.css)）：修复 `.menu-buttons > button` 沿用浅紫底 `#f2e8ff` 导致文字不可见的问题，同步统一研发面板底栏、行业电台正文、情报页标签/特性框、禁攻按钮、`紧急`/警报角标与滚动条为高对比荧光绿暗黑样式。
- [x] **5 档离散理念坐标（`OSGR` 左 ↔ `CEAB` 右）**（[ideology.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/ideology.ts)、[StoryEventModal.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/StoryEventModal.tsx)、[share.ts](file:///d:/Dev/Nuclear%20Chair/src/services/share.ts)）：每轴离散为 **`-2 / -1 / 0 / +1 / +2`** 5 格（`0` 中庸无修正，`±1` 50%，`±2` 100% 双刃修正）；统一将 **`O / S / G / R`** 置于左侧（负端），**`C / E / A / B`** 置于右侧（正端）；将 `居月科技` 权力观调为 `+1`（`OSAR`），确保对手 4 字母宗派码与 `O+G` 禁攻保护严格一致。

### P2-F · 7 起源专属办公室与 CEO、安全科技防黑客与「人工意识」更名（✅ 已完成 · `VERSION = 10`）

- [x] **7 起源专属办公室场景 & CEO 像素形象**（[animator.ts](file:///d:/Dev/Nuclear%20Chair/src/ui/NuclearChair/animator.ts)、[NuclearChairCanvas.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/NuclearChair/NuclearChairCanvas.tsx)、[Origins.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/Origins.tsx)）：为 `corporate / chipmaker / university / quant / garage / opensource / hacker` 分别定制专属墙面纹理、地板、窗外世界观景观、墙面标志摆件、办公桌/多联屏/机柜、座椅与宠物/摆件，以及 7 套独立 CEO 像素造型（含 `suit / leather / lab / vest / hoodie / flannel` 外套、`cap / hood` 头饰、`visor` 配色、胡须、口罩）与 24×24 头像；起源切换器直接内嵌 CEO 头像与 `3:2` 实时像素办公室预览，并同步生效于开屏轮播与全部 GIF/PNG 导出。
- [x] **黑客「直接行动」15% 提现 / `$20M` 下限 / 破产出局**（[origins.ts](file:///d:/Dev/Nuclear%20Chair/src/game/systems/origins.ts)、[market.ts](file:///d:/Dev/Nuclear%20Chair/src/game/systems/market.ts)）：单次成功提取目标公司 **`15%`** 现金（下限 **`$20M`**）；**现金 `< $20M` 的对手直接破产出局**，移出竞速、旗下全部在职人才释放回公共人才池，三细分市场份额严格重新归一化至 `100%`。
- [x] **4 大领域各新增 1 项安全防黑客科技（36 常规 + 1 隐藏 = 37 项）**（[techs.ts](file:///d:/Dev/Nuclear%20Chair/src/game/content/techs.ts)、[TechTree.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/TechTree.tsx)、[RivalIntel.tsx](file:///d:/Dev/Nuclear%20Chair/src/ui/RivalIntel.tsx)）：新增 **`D8` 差分隐私与数据水印**、**`A10` 对抗鲁棒性与红队沙盒**、**`C7` 机密计算与硬件飞地**、**`E7` 物理气隙与独立微电网**，除常规安全/信任/容量/能力增益外，**每项使黑客攻击失败率 `+20%`（4 项全满 `80%`）**；**攻击失败零收益**（不扣对手、不涨热度、不泄科技）、我方**信任暴跌 `-20`** 且**永久损失 1 名随机在职人才（被警方抓获）**。
- [x] **「合成心智」更名为「人工意识」**（EN：`Artificial Consciousness`）：同步更新科技树、剧情提案、3 大彩蛋结局、主界面提示、中英词典、测试与文档。

### P2-G · 后续长尾打磨

- [ ] 活体像素办公室 4 阶段扩建演化 + `+推理/+编程` 跳字气泡与点击彩蛋
- [ ] 模型研发 Combo 杰作配方图鉴 + 训练中途豪赌事件
- [ ] 外置像素风 BGM / 音效素材接入 `public/audio/`
- [ ] 清理合并 `app/game.css` 与 `app/pixel.css` 历史重叠样式，进一步拆分 `Game.tsx`

## 待决事项

- 上线 GitHub Pages 后可将 `index.html` 中 `og:image` / `twitter:image` 的 `./og-cover.png` 改为完整 `https://` 绝对 URL，便于微信/X 抓取封面。
