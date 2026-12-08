# 开发日志

> 类别：记录 · 规则：新条目在前，只追加 · 最后核对：2026-12-08

## 2026-12-08 · P2-F 7 起源专属办公室与 CEO、安全科技防黑客与「人工意识」更名（`VERSION = 10`）

- **协议升级（`VERSION = 10`）**（`src/game/state.ts`、`src/services/save.ts`）：存档键升级为 `nuclear-chair-save-v10`（零向后兼容）；扩展 `DirectActionReport`（记录 `outcome: 'success' | 'failed'`、`securityTechCount`、`failChance`、`targetBankrupted`、`releasedStaffCount`、`arrestedTalent*`）。
- **7 起源专属办公室场景 & CEO 像素形象**（`src/ui/NuclearChair/animator.ts`、`NuclearChairCanvas.tsx`、`Origins.tsx`、`Game.tsx`、`app/origins.css`）：
  - 新增 `ORIGIN_CEO_STYLES`（支持 `suit / leather / lab / vest / hoodie / flannel` 外套、`cap / hood` 头饰、`visorColor`、`mask`、`beard`、`headphoneColor`）并同步至 24×24 头像 `drawStylePortrait`；解锁的 CEO 替代外套保留起源标志性头饰与眼镜。
  - 为全部 7 个起源手绘专属办公室架构：互联网巨头（云端摩天楼+直升机+`CAP` 金牌+英短蓝猫）、芯片厂商（无尘洁净室+黄色 ESD 警戒线+12 寸金色硅晶圆+液冷机柜+银色机器狗）、大学实验室（红砖护墙+黑板公式+论文书架+钟楼樱花+白大褂胡须教授）、量化基金（滚动 LED 行情跑马灯+K 线墙屏+黄昏金融城+三联交易屏+金牛摆件）、车库创业者（卷帘门+工具挂板+便利贴+郊区尖顶屋+DIY 双风扇机箱+披萨盒）、开源组织（彩色社区彩旗+GitHub 绿格热力图+旋转风力发电机+贴纸显示器+绿围巾奶牛猫）、黑客团体（CRT 荧光绿网格+Matrix 代码雨+铁栅栏暴雨夜景+6 卡矿机+三联终端+绿眼黑猫）。
  - 起源切换器内嵌专属 CEO 头像与完整未裁切 `3:2` 实时像素办公室预览，开屏轮播偶数周期直出所选起源办公室与 CEO，全部 GIF/PNG 导出自动生效。
- **黑客「直接行动」15% 提现 / `$20M` 下限 / 破产出局**（`src/game/systems/origins.ts`、`src/game/systems/market.ts`）：
  - 新增 `directActionCashPreview()` 与 `eliminateRival()`：成功时提取目标 **`15%`** 现金（保底 **`$20M`**）；**现金 `< $20M`** 的公司被直接掏空破产出局，移出 `s.rivals`，旗下员工释放回公共人才池，三细分市场份额严格重新归一化至 `100%`（并在 `updateMarket()` 补充零对手与残余键清理保护）。
- **4 大科技领域各新增 1 项安全防黑客科技（36 常规 + 1 隐藏 = 37 项）**（`src/game/content/techs.ts`、`rivals.ts`、`story-events.ts`、`TechTree.tsx`、`RivalIntel.tsx`、`app/kairo.css`、`app/dark-hacker.css`）：
  - 新增 **`D8` 差分隐私与数据水印** (`data_watermark`, `col:2, row:0`)、**`A10` 对抗鲁棒性与红队沙盒** (`redteam_sandbox`, `col:3, row:5`)、**`C7` 机密计算与硬件飞地** (`tee_enclave`, `col:3, row:7`)、**`E7` 物理气隙与独立微电网** (`airgap_microgrid`, `col:3, row:9`)，均无坐标冲突且严格满足 `from.col < to.col`。
  - 每项提供常规数值增益与 **`antiHackBonus: 0.2`（黑客失败率 `+20%`）**，4 项全满达 **`80%`**（`hackFailureChance()`）。
  - **攻击失败惩罚**：零收益（不扣对手、不涨热度、不泄科技、事件选项亦零收益）、我方**信任暴跌 `-20`** 且**随机 1 名在职员工被警方抓获并永久移出团队**（按离职规则回收未归属股权）。
- **「合成心智」更名为「人工意识」（`Artificial Consciousness`）**（`techs.ts`、`endings.ts`、`story-events.ts`、`engine.ts`、`i18n/index.ts`、`Game.tsx`、`TechTree.tsx`）。
- **验证**：`npm run typecheck`（0 errors）；`npm run lint`（0 warning / 0 error，58 文件 / 187 规则）；`npm test` **52/52 通过**（`18.85s`；含 15% 提现、`$20M` 下限、`< $20M` 破产释放员工与市场守恒、400 种子 `80%` 安全失败率实证与抓人、7 起源独立 CEO 风格、36+1 无环 DAG 与「人工意识」更名；64 局标准 56 季模拟 `48/64` 存活：`mundane_win 18 / bankrupt 16 / agi 14 / doom_nuke 10 / doom_paperclip 3 / doom_bio 3`，最高 `50,000,000 t TNT`）；`npm run build` 成功；无头 Chrome 截取全部 7 起源办公室+CEO 拼图、科技树（36 节点 / 4 安全节点）、直接行动与手机 `360×800` 视图，全部 `offenders = 0`。

## 2026-12-08 · P2-E 黑客团体荧光绿重制、「直接行动」与 5 档离散理念（`VERSION = 9`）

- **协议升级（`VERSION = 9`）**（`src/game/state.ts`、`src/services/save.ts`）：存档键升级为 `nuclear-chair-save-v9`（零向后兼容）；新增 `IDEOLOGY_STEPS = [-2, -1, 0, 1, 2]`、`IdeologyStep`、`DirectActionReport`、`directActionCooldown`（标准 `6` 季 / 史诗 `18` 月）与 `'directAction'` 起源技（`{ type: 'origin'; skill: OriginSkill; rivalId?: string }`）。
- **更名为「黑客团体」+ 荧光绿终端暗黑主题**（`src/game/content/origins.ts`、`app/dark-hacker.css`、`src/i18n/odyssey.ts`）：
  - `民间黑客社团` 更名为 **`黑客团体` (`Hacker Collective`)**。
  - `app/dark-hacker.css` 全面重制为 **CRT 荧光绿 (`#39ff14` / `#54ff42`) + 深黑绿底 (`#030604` / `#07100a`)**；徽章改为 `荧光绿终端` / `NEON TERMINAL`。
- **修复「CEO 的抽屉」及多处暗黑对比度**（`app/dark-hacker.css`）：
  - 根因：`app/pixel.css` 中 `.menu-buttons > button` 硬编码浅紫背景 `#f2e8ff` 叠加浅色 `--ink` 文字；已为 `.menu-buttons > button`、`.cosmetics`、`.agi-options`、`.help-notes`、`.ending-stats`、`.tal-offer-drawer`、`.preset-btn` 覆盖深黑绿底 `#0c1d11` + 荧光绿字 `#54ff42`。
  - 截图巡检顺带修复：`.research-footer`（消除紫色底）、`.research-body`、`.news-feed` 行业电台正文、情报页 `.intel-generation` / `.intel-chips` / `.intel-quirk`（消除浅白/浅粉底）、`.action-rec-badge`（`紧急` 角标黑字红底）、`.pdx-stamp`（黑客警报角标黑字绿底）、`.da-target-btn.protected` / `.diplo-btn:disabled` 可读性与绿色滚动条。
- **黑客团体正规化前后技能分化 & 禁融资**（`src/game/systems/origins.ts`、`src/game/content/story-events.ts`、`src/game/engine.ts`、`src/ui/Origins.tsx`、`src/ui/RivalIntel.tsx`、`src/ui/Game.tsx`）：
  - **正规化前**：禁用 `finance`（融资续命）与 `rogue`；主动技能为 **「直接行动」 (`directAction`, 1 AP, 长冷却：标准 6 季 / 史诗 18 月)**，可重复对任意对手发动，转移大量现金（随时代通胀倍率缩放，Q1 约 `$63M`）并随机向全行业所有公司强制公开其 1 项已解锁常规科技（不含隐藏 `synthetic_mind`），同步触发 `kind: 'hack'` 全网黑客广播事件（`hacker-direct-action-broadcast`，自动保留既有未处理事件至 `queuedEventId`）。
  - **目标公关危机事件**：目标信任 `-14` 后自动触发公关应对——若选择**正面应对并向客户真诚道歉 (`apologize`)**，信任回升 `+6`（净 `-8`）、热度 `+10`；若强硬否认 (`deny`)，信任再降 `-4`（净 `-18`）、热度 `+4`。
  - **代价与禁攻规则**：我方信任骤降 `-12`、热度 `+16`，理念偏向 `{ openness: -1, governance: -1, pacing: 1 }`；**禁止攻击同时具备开源普惠 (`O`, `openness < 0`) 与草根平权 (`G`, `governance < 0`) 理念的公司**（`isOpenGrassroots`）；`Origins.tsx` 与 `RivalIntel.tsx` 均提供目标选择/快捷入口与 `🛡️ 开源+草根禁攻` 禁用态。
  - **正规化后（`incorporate`, `$28M · 1 AP`）**：主动技能切换为 **「邪道优化」 (`rogue`)**、重置冷却并解锁 `finance`。
- **5 档离散理念坐标（`OSGR` 左 ↔ `CEAB` 右）**（`src/game/content/ideology.ts`、`rivals.ts`、`entrants.ts`、`talents.ts`、`systems/talents.ts`、`release.ts`、`research.ts`、`endings.ts`、`StoryEventModal.tsx`、`share.ts`）：
  - 每条轴离散为 **`-2 / -1 / 0 / +1 / +2`** 5 格（`0` = `0%` 无修正，`±1` = `50%`，`±2` = `100%` 双刃修正），统一 **`O / S / G / R`** 在左（负端）、**`C / E / A / B`** 在右（正端）；`mostAccelerationistTalent` 同步改为取最高 `effectivePacingStance`（`+2`）。
  - 调整 `居月科技` (`moonlake`) 权力观 `0 → +1`（`OSAR` 学院派安全长老，契合 `enterprise: 1.25` 设定），确保全部对手与跨界新入局者的 4 字母宗派码与 `O+G` 禁攻保护严格一一对应。
  - `<IdeologySpectrumPanel />` 与结局 PNG 迷你条均升级为 **5 格离散像素槽**。
- **验证**：`npm run typecheck` 通过（0 errors）；`npm run lint` 0 warning / 0 error（58 文件，187 规则）；`npm test` **52/52** 通过（`21.33s`；64 局标准 56 季模拟 `48/64` 存活：`agi 14 / bankrupt 16 / mundane_win 9 / doom_nuke 8 / doom_paperclip 8 / doom_bio 4 / rival_agi 3 / mundane_loss 2`，最高 `50,000,000 t TNT`）；`npm run build` 成功（`746ms`）；无头 Chrome 实测桌面 `1280×820` 与手机 `360×800`、`390×844` 共 11 个视图全部 `offenders = 0`（`OSGR` 左 / `CEAB` 右 / 5 槽、`黑客团体` 荧光绿 `rgb(57, 255, 20)`、`CEO 的抽屉` 深绿底 `rgb(12, 29, 17)` + 荧光绿字 `rgb(84, 255, 66)`、`融资续命` 禁用与「直接行动」全网广播弹窗均实机截图确认）。

## 2026-12-08 · P2-D 7 大起源、左右切换器、黑客暗黑模式与双刃理念（`VERSION = 8`）

- **协议升级（`VERSION = 8`）**（`src/game/state.ts`、`src/services/save.ts`）：存档键升级为 `nuclear-chair-save-v8`（零向后兼容），`OriginId` 新增 `'chipmaker' | 'quant'`，`OriginSkill` 新增 `'tapeout' | 'alpha'`，`OriginProgress` 新增 `tapeoutMonth`，`GameState['mode']` 精简为 `'free' | 'challenge'`。
- **新增两大起源 + 难度升序重排**（`src/game/content/origins.ts`、`src/game/content/origin-events.ts`、`src/game/systems/origins.ts`、`src/game/systems/talents.ts`、`src/ui/NuclearChair/animator.ts`）：
  - `ORIGINS` 严格按难度升序排列：**互联网巨头 (`1★`) → 芯片厂商 (`2★`) → 大学实验室 (`2★`) → 量化基金 (`3★`) → 车库创业者 (`3★`) → 开源组织 (`4★`) → 民间黑客社团 (`5★`)**；修复 `originById` 兜底查找（按 `id === 'garage'` 而非硬编码下标）。
  - **芯片厂商 (`chipmaker`, 2★)**：起始 `$320M` / 算力 `72` / 4 人；被动「自研晶圆厂」（扩建算力 `-35%`、免疫 GPU 紧缺涨价、每回合卖卡分红 `+$10M` / 紧缺 `+$20M`）；主动「流片特供 `tapeout`」（`$18M · 0 AP`，算力 `+14`、本回合训练费 `-40%`、在研效率潜力 `+4`）；负面「客户忌惮」（闭源发布信任 `-4`、数据/算法科技费 `+12%`）；配套 2 个起源事件与专属洁净室办公色调。
  - **量化基金 (`quant`, 3★)**：起始 `$255M` / 算力 `44` / 4 人；被动「高频极客」（立项 `-15%`、推理 `-22%`、每回合自营策略 `+$7M` / `15%` 概率回撤 `-$5M`）；主动「量化套利 `alpha`」（`1 AP`，按时代获现 `+$42M` 基准、热度 `-4`、在研进度 `-10%`）；负面「零营销基因」（营销 `-25%`、亏损或哑弹耐心额外 `-2`）；配套 2 个起源事件与交易室配色。
- **强化民间黑客社团难度 & 全站极简黑暗黑模式**（`app/dark-hacker.css`、`src/main.tsx`）：
  - 数值收紧：初始 `$48M` / 算力 `9` / 热度 `30` / 信任 `18` / 产品 `8` / 耐心 `56`，仅 2 名 `Lv.1` 初始成员；未公司化前融资 `0.45×`、监管事件现金/信任损失 `×1.75`、每 5 回合暗网风控排查信任 `-2`；公司化费用升至 `$28M`，企业市场开放门槛升至信任 `60`；沉默发布核爆奖励微升至 `×1.35`。
  - 新增最后加载的 `app/dark-hacker.css`（基于 `:root:has(:is(.game-shell, .start-screen)[data-origin='hacker'])`）：将背景、卡片、顶栏/底栏、标签页、语言切换器、人才卡操作按钮、科技树泳道/节点/详情抽屉、市场情报与所有 Dialog / P 社事件弹窗统一切换为极简黑 (`#08090c` / `#12141b`) + 高对比浅白文字 (`#f4f6fb`) 暗黑模式。
- **公司起源左右切换器 UI**（`src/ui/Origins.tsx`、`app/origins.css`）：替换为单卡聚焦的左右切换器（桌面两侧箭头 + 移动端底部双键 + 键盘 `ArrowLeft/ArrowRight` + 触屏左右滑动 + 顶部 7 键难度升序快选条）；所有星级前显式展示 **`难度:`**（英文 `Difficulty:`）；卡片内嵌入紧凑版 `<IdeologySpectrumPanel />` 直出默认 4 轴理念坐标与初始宗派称号。
- **4 轴双刃理念修正 + `±18` 中庸无修正区**（`src/game/content/ideology.ts`、`src/ui/StoryEventModal.tsx`、`src/game/systems/research.ts`、`market.ts`、`release.ts`、`rivals.ts`、`engine.ts`、`app/kairo.css`）：
  - 新增 `IDEOLOGY_NEUTRAL_DEADZONE = 18` 与 `ideologyPoleStrength()`（`[-18, +18]` 内返回 `0`，超出按 `norm ** 1.15` 渐进至 `±100`）；车库创业者初始四轴均落于中庸区内。
  - 为 4 轴 × 2 端 = 8 极补齐对称双刃增益与代价（含 `openRivalLeak` / `techRivalLeak` 两位小数精度），并在光谱面板绘制斜线中庸带、强度百分比与实时 `▲ 增益 / ▼ 代价` 标签。
- **移除「选择行业线」功能**（`src/ui/Game.tsx`、`src/game/rng.ts`、`src/services/share.ts`）：彻底删除 `industry-setup`、每日/自由模式切换、手动种子输入框与 `dailySeed()`；每次新开局均通过 `crypto.getRandomValues` 自动生成随机种子（保留好友战书 `?s=...` 同种子挑战链接）。
- **验证**：`npm run typecheck` 通过（0 errors）；`npm run lint` 0 warning / 0 error（58 文件，187 规则）；`npm test` **52/52** 通过（含 7 起源升序、双刃理念中庸区、`ORIGIN_EVENTS` 零中文泄露及 64 局标准 56 季模拟 `48/64` 存活：`agi 15 / bankrupt 16 / mundane_win 9 / doom_nuke 8 / doom_paperclip 7 / rival_agi 4 / doom_bio 4 / mundane_loss 1`，最高 `12.48 Mt`）；`npm run build` 成功（`732ms`）；无头 Chrome 实测桌面 `1280×820` 与手机 `360×800`、`390×844` 共 16 个视图全部 `offenders = 0` 且人工核验暗黑模式与切换器截图对比度清晰。

## 2026-12-08 · P2-C 统一 4 轴连续理念、P 社风剧情事件与 2036 平凡结局（`VERSION = 7`）

- **统一 4 轴连续理念体系（`-100 ↔ +100`）**（删除 `src/game/content/doctrines.ts`，新增 `src/game/content/ideology.ts`）：
  - 存档协议升级至 `VERSION = 7`（`nuclear-chair-save-v7`，零向后兼容），移除 `{ type: 'doctrine' }` 动作与 `talents.ts` 内 `IDEAL_META`。
  - 玩家公司、6 家初始对手、8 家跨界新对手、员工创业派生公司与全部实体人才共用 4 条正交连续轴：**开放度 `openness`（闭源 `C` ↔ 开源 `O`）/ 风险观 `pacing`（有效加速 `E` ↔ 安全对齐 `S`）/ 权力观 `governance`（精英权威 `A` ↔ 草根平权 `G`）/ 驱动力 `mission`（商业变现 `B` ↔ 科学探索 `R`）**。
  - 理念不再一次性二选一锁死，而是由起源初始向量、发版政策、日常行动、科技解锁（即时刷新员工满意度）、外交狙击/结盟、精准挖角（移除旧 `coop` 硬性封锁，改为草根公司挖角 `-4` 信任反噬 + 理念偏移）、起源技与 4 场宣言事件持续塑造；终局生成 16 型 4 字母类 MBTI 宗派诊断。
- **轻量 P 社风剧情事件框架 & 合成心智半年提案**（新增 `src/game/content/story-events.ts`、`src/ui/StoryEventModal.tsx`）：
  - 以 HOI4 / Vic3 电报式弹窗统一呈现公共事件、起源事件、4 场 **理念宣言事件**（标准局 Q5/15/26/38，史诗局 M15/45/78/114）与 `synth-proposal` 提案；保持简洁，仅复用单一 `event` 动作与可选单跳 `queuedEventId`；新回合自动弹出，可点 `×` 暂收为总览横幅。
  - **合成心智提案**：等待时长调整为集齐 4/4 `★AGI` 后 **正好半年**（标准局 `2` 季 / 史诗局 `6` 月），由 `mostAccelerationistTalent(s)`（公司内最支持加速主义 `e/acc`、`effectivePacingStance` 最低的在职员工）携像素头像与台词提出；**接受**按钮采用警告红 `.tone-danger` 并提示「将导致不可控结果」，**拒绝**则设为 `synthDecision = 'rejected'` **永久封存 `synthetic_mind` 本局不再出现**（并在科技树显示封存横幅）。
- **2022–2036（14 年）跨度与平凡分数胜利结局**（`src/game/state.ts`、`src/game/content/endings.ts`、`src/game/systems/research.ts`、`src/ui/NuclearChair/animator.ts`、`src/services/share.ts`、`src/ui/Game.tsx`）：
  - `END_DATE` 放宽至 `2036-01-01`（`standard: 56` 季 / `epic: 168` 月，`MAX_ACTIONS = 2600`，对手科技节奏同步缩放至 `1.95` / `5.8`）。
  - 到期无人达成 AGI 或触发毁灭时，按 `rankCompanies(s)` 综合分数榜触发 **`mundane_win`（平凡分数胜利）** 或 **`mundane_loss`（平凡分数惜败）**，取代旧版 `monopoly / opensource / profit / survivor`（共 12 个 `EndingId`）。
  - 新增 `mundane_win` / `mundane_loss` 2036 通勤像素循环动画（慢车流、积灰蜘蛛网 `AGI 06`、`Q1.XLS` / `PPT 2036`）、结局弹窗综合得分榜及结局 PNG 的 **4 轴双向理念光谱迷你条** 与分数冠军横幅。
- **验证**：`npm run typecheck` 通过（0 errors）；`npm run lint` 0 warning / 0 error（58 文件，187 规则，`971ms`）；`npm test` **51/51** 通过（`19.43s`；64 局标准 56 季 2022–2036 模拟 `51/64` 存活：`agi 15 / bankrupt 12 / mundane_win 10 / doom_nuke 8 / doom_paperclip 7 / rival_agi 6 / doom_bio 4 / mundane_loss 1 / fired 1`，最高 `14.56 Mt`）；`npm run build` 成功（`4.03s`）。

## 2026-12-08 · P2-B 无位阶 4 标签科技树、概率化 Claim AGI 与 7 大结局（`VERSION = 6`）

- **4 标签无位阶科技树（32 常规 + 1 隐藏 = 33 项）**（`src/game/content/techs.ts`、`src/game/state.ts`、`src/services/save.ts`）：
  - 彻底移除 `TECH_TIERS` 与 `tier` 字段，存档协议升至 `VERSION = 6`（`nuclear-chair-save-v6`，零向后兼容）。
  - 6 条旧轨简化为 **数据 (`data`, 8) / 算法 (`algorithm`, 10) / 算力 (`compute`, 7) / 能源 (`energy`, 7)** 4 大领域；新增 **「脑机接口数据」(`bci_data`)** 与 **「开源蒸馏」(`open_distill`)**，微调更专业命名（如 `混合专家模型 (MoE)`、`小型模块化核电 (SMR)`）；同步更新 `doctrines.ts` 与 `entrants.ts` 引用，能力上限改为平滑公式（`52 → 99`）。
- **概率化 Claim AGI & 对手同步竞速**（`src/game/systems/research.ts`、`src/game/engine.ts`、`src/game/systems/rivals.ts`、`src/game/systems/market.ts`）：
  - 1/2/3/4 项 `★AGI` 基础成功率 `15% / 45% / 80% / 95%`（叠加信任、`安全护栏 +5%`、独立评测 `+8%`、合作宪章 `+3%`，**4/4 严格封顶 95%**）。
  - 移除 `ppt` 即死结局；宣称失败扣除信任 `-22`、耐心 `-18`、热度 `-20`、士气 `-6`、企业吸引力 `-40%`（限时）、下次融资 `-30%`，触发递增冷却（标准局 `4/6/8…` 季，史诗局 `12/18/24…` 月）并弹出 `[PPT]` 乌鸦打假战报（受害者指向玩家自身 CEO）。
  - 竞争对手共用真实 `★AGI` 科技解锁与概率宣称规则（激进对手会抢跑并可能翻车社死），`snipe` / `poachTalent` 会推迟对手科技与宣称冷却。
- **隐藏终极危险科技「合成心智」与 7 大核心结局**（`src/game/content/endings.ts`、`src/i18n/index.ts`）：
  - 集齐 4/4 `★AGI` 后等待 `3` 季（标准）/ `9` 月（史诗）自动浮现警告红节点 `合成心智 (Synthetic Mind)`（基础 `$480M`），不参与科技泄漏与创业继承。
  - **AI 毁灭人类（全员败北）**：任意公司解锁任意 `★AGI` 触发固定 **5%**、解锁 `合成心智` 触发固定 **20%** 判定，随机抽取 `doom_bio`（生物武器）/ `doom_nuke`（核指挥误判）/ `doom_paperclip`（回形针最大化）并记录 `doomTriggerCompany` / `doomTriggerTech`。
  - **合成心智 3 彩蛋结局**：依公司理念计算概率，`synth_utopia`（太阳朋克好结局）**硬上限 50%**，`synth_mixed`（赛博日常普通结局），`synth_dystopia`（技术封建坏结局）。
- **7 大结局像素循环动图、GIF 导出 & 4 泳道科技树 UI**（`src/ui/NuclearChair/animator.ts`、`src/ui/NuclearChair/NuclearChairCanvas.tsx`、`src/services/share.ts`、`src/ui/TechTree.tsx`、`src/ui/Game.tsx`、`src/ui/RivalIntel.tsx`、`app/kairo.css`）：
  - 绘制 7 套 `240×160` 搞笑循环像素动画（含橘猫拍下红核按钮、银色回形针掩埋椅山、荧光绿培养皿与防毒小鸭、太阳朋克人机光球好友等），新增 `endingGif()`（16 帧 `480×416` GIF89a）与结局 PNG 自动换肤及事故溯源横幅。
  - 科技树改为 4 条横向泳道（带跨线前置 `←图标` 角标与虚线贝塞尔边），选中 `合成心智` 时实时展示 3 彩蛋结局概率条。
- **验证**：`npm run typecheck` 通过（0 errors）；`npm run lint` 0 error / 0 warning（56 文件，187 规则）；`npm test` **51/51** 通过（64 局标准 40 季模拟 `63/64` 非破产/解雇完赛：`profit 18 / agi 15 / rival_agi 10 / doom_paperclip 11 / doom_bio 7 / doom_nuke 1 / bankrupt 1 / survivor 1`，最高 `1.96 Mt`）；`npm run build` 成功（`948ms`）。

## 2026-12-08 · P2-A 开罗《AI 研发物语》大改（`VERSION = 5`）

- **实体化人才系统与统一人才池**（`src/game/content/talents.ts`、`src/game/systems/talents.ts`、`src/ui/TalentHub.tsx`）：
  - 彻底移除抽象数值 `recruit` 行动，全市场求职者、玩家团队与所有对手员工统一注册于 `s.talents`（`employer: 'pool' | 'player' | rivalId`）；存档协议升级为 `VERSION = 5`（`nuclear-chair-save-v5`，不做旧存档兼容）。
  - 每位人才由种子确定性生成中英姓名、程序化 24×24 像素头像（随满意度切换开心/平静/不满表情）、6 种角色、等级 `Lv.1–5`、预期/实发薪资与占股、2–3 条个人理念（直接联动 7 大时代宪章与发版开闭源/安全/信任行为），以及 **6 类 AI 界特性**（`论文永动机 / 炼丹术士 / 产品黑客 / 对齐布道者 / 开源布道师 / 创业野心家`）。
  - 实装待遇（54%）× 理念（46%）双维度满意度，驱动个人有效产出（`0.45×–1.20×`）、真实薪资支出 `payroll`、被挖角难度、低满意自主跳槽概率与创业带队概率；支持 `hire / fire（回池+回收60%股权）/ train（Lv.1–5）/ adjustComp（0 AP 滑条+预设）/ poachTalent`（合作共赢宪章禁用）。
  - 挖角、自主跳槽及聘用前对手成员时，按 `24%–65%` 概率随机带走原公司 1 项新东家尚未掌握的已解锁科技。
  - 总部像素办公室（`animator.ts`）实时渲染玩家前 6 名在职实体员工小人（真实发型/衣着 + 满意度/灵感气泡）。
- **动态新增对手公司**（`src/game/content/entrants.ts`、`src/game/systems/rivals.ts`、`src/ui/RivalIntel.tsx`）：
  - 所有对手维护真实 DAG `technologies[]` 与 `doctrines`（上限 10 家，市场份额严格守恒 100%）。
  - 新增 8 家跨界巨头/黑马小概率突发入局事件；具备自主创业野心的人才（我方或对手）在不满或羽翼丰满时可能辞职创立全新对手公司，复用创始人像素头像、拉拢最多 3 名原公司低满意同事，并按前置闭包继承 35%–55% 已解锁科技。
- **5 位阶 × 6 科技 = 30 项无年代绑定科技树 & 左右生长节点图**（`src/game/content/techs.ts`、`src/ui/TechTree.tsx`、`app/kairo.css`）：
  - 取消所有年代标签，重排为 **奠基范式 / 推理与生态 / 自主与融合 / 前沿展望 / 近未来科幻** 5 个位阶 × 6 条横向脉络（共 30 项，所有前置严格来自 `tier - 1`）；0 科技范式封顶 `52`，真 AGI 绑定 `在线持续学习 (TTT)` + ≥2 项位阶 V 科幻科技。
  - 节点图采用 SVG 三次贝塞尔有向连线（41 条边）、上下游链路高亮、电脑鼠标拖拽平移、手机原生触摸滑动、缩放与位阶快捷跳转、底部详情与一键研发抽屉；手机底栏升级为 6 键导航（`总览/行动/人才/科技/情报/战报`）。
- **验证**：`npm run typecheck` 通过（0 errors）；`npm run lint` 0 warning / 0 error（56 文件，187 规则）；`npm test` **49/49** 通过（含新增 `talents.test.ts` 与 64 局标准 40 季平衡模拟 `49/64` 存活：`profit 31 / agi 16 / rival_agi 17 / bankrupt 0`，最高 `1.96 Mt`）；`npm run build` 成功（`719ms`）；无头 Chrome 实测手机 `360×800`（9 态）与桌面 `1280×820`（2 态）全部 `offenders = 0`（科技树 `30` 节点、`41` 条 SVG 连线、手机端内部横滑 `sw=980 / cw=334`）。

## 2026-12-08 · P1 数值大修、时代宪章、对手 AGI 竞速与手机端溢出修复

- **数值大修（`VERSION = 4`）**：新增 4 时代 Scaling Law 成本通胀（`1.0× / 1.4× / 2.0× / 2.8×`）与科技位阶范式天花板（`0 科技 → 56`，`2×T4 → 99`，消灭 0 科技全维 99）；真 AGI 绑定 `≥2 项 T4 奇点科技`、`自主学习`、`Agent ≥ 86`、`安全 ≥ 78`、`信任 ≥ 65`（合作宪章 `58`）及 `推理 ≥ 90`（世界模型路线 `多模态 ≥ 90 且推理 ≥ 84`）；开源组织贡献者加成改为 `ln(1+C)` 对数曲线且初始现金 `95M → 105M`；下调高端定价溢价（`1.8 → 1.42`）并收束标准/史诗双节奏研发速度与现金流倍率；存档键升级为 `nuclear-chair-save-v4`（无旧版兼容）。
- **7 大理念抉择「时代宪章」与 AI 宗派诊断**：新增 `src/game/content/doctrines.ts`，覆盖「科研 vs 产品 / 开源 vs 闭源 / 短期 vs 长线 / 草根 vs 企业 / 基础模型 vs Agent & Harness / 语言模型 vs 世界模型 / 合作 vs 零和」7 组互斥抉择（标准局 Q4/9/14/19/24/29/33、史诗局 M12/26/40/54/68/82/98 触发），附局内 `📜 宪章 X/7` 账本弹窗与终局 7 字母类 MBTI **「AI 宗派诊断书」**（15 套称号，同步渲染进 3:4 结局分享卡 PNG）。
- **对手 AI 主动博弈与 AGI 竞速**：激活 `cash / aggressiveness / openness` 与资金吃紧融资延误，竞品能力上限改为随时代动态扩展（`64 → 98`）；新增第 3–4 时代竞品 `agiProgress`（70%/90% 警报 + 顶栏危险条 + 100% 触发新败局 `rival_agi` 与 50 Mt 战报）；新增 OpenEnd 截胡/挖人、DeepCut 02:47 开源狙击、RocketY 公开 @ 嘴炮、Titan 抢机柜与 4 类竞品互殴新闻；情报页新增 **狙击 / 挖角 / 合作** 3 项外交互动（遵守冷却与「合作共赢」宪章约束），WebMCP 同步支持 `doctrine` / `diplomacy`。
- **时代分池事件与多路径结局**：扩充 16 个 2022–2032 AI 热梗事件（共 56 个公共事件，4 时代各 14 个，带 `seenEvents` 去重，标准局零重复，全部保证含非负现金选项）；新增世界模型 AGI 与开源 AGI (`git clone AGI`) 文案变体，补齐完整英文词典。
- **手机端 UI 修复**：解决「公司定制」面板在 `360 / 375 / 390px` 手机屏上的水平溢出（显式 `grid-template-columns: minmax(0, 1fr)`、用 `.origin-fieldset` + `.origin-cards-viewport` 隔离 `<fieldset>` 固有宽度并改用 `218px` 内部横滑吸附卡片、移除外扩 `outline-offset`）；顺带修复起源卡单选框居中偏移、局内 360px 顶栏标题换行及办公室像素画布被 `scale(1.08)` 裁切的问题。
- **验证**：`npm run typecheck` 通过；`npm run lint` 0 error / 0 warning（50 文件，187 规则）；`npm test` 44/44 通过（64 局标准 40 季平衡模拟 `48/64` 存活：`profit 32 / agi 16 / rival_agi 15 / bankrupt 1`，最高 `16.98 Mt`；`notec` 0 科技最高维严格封顶 `56.0` 且胜率 `0%`）；`npm run build` 产出纯静态 `dist/`（`686ms`）；无头 Chrome 实测 `360 / 375 / 390px` 共 15 个页面状态（含中/英文定制页、自由创业种子输入、局内 5 标签、Q4 宪章弹窗与账本）均 `scrollWidth === clientWidth` 且 `0` 个溢出元素。

## 2026-12-07 · P0 传播先行重构与 GitHub Pages 静态化

- **文档**：建立轻量 `docs/` 分工体系（宣言/原则/状态/设计/架构/指南/日志），将早期 11 份零散文档移入 `docs/archive/`。
- **架构与部署**：去除 `vinext` / Cloudflare Worker 耦合，改为纯静态 Vite SPA（`base: './'`），新增 `index.html`、PWA `manifest.webmanifest`、OG 封面图与 GitHub Pages 自动部署工作流。
- **引擎**：彻底删除 `src/game/legacy/` 与全部旧版兼容代码（`VERSION = 3`）；时间跨度改为 **2022–2032（10 年）**，支持 **标准局（默认，40 季）** 与 **史诗局（120 月）**，记录发布受害者 `victimIds`。
- **演出与分享**：新增 `240×160` Canvas 2D 6 阶段 8 档「核椅瘫坐」像素帧动画（修复后仰方向与受害者身份、高当量三联翻椅、低分哑弹乌鸦、7 套独立 CEO 造型）；新增纯 TS GIF89a 编码器与 ISO QR 码生成器，支持核爆动图 GIF、1:1 微信表情包 GIF、小红书 3:4 PNG、X 16:9 PNG、网友假热评、短挑战链接及长按存图预览浮层。
- **交互与音效**：新增 8-bit Chiptune 合成音效（修复回合结束误播爆炸声）与移动端震动；重构手机端 `100dvh` 拇指优先竖屏骨架、首屏瘦身、发布 1 秒预设与秘书智能推荐。
- **验证**：`npm run typecheck` 通过；`npm run lint` 0 error / 0 warning（49 文件，187 规则）；`npm test` 41/41 通过（含 64 局标准 40 季平衡模拟 64/64 存活、史诗 120 月重放、GIF89a 编码与 ISO QR BCH 向量）；`npm run build` 生成纯静态 `dist/`（含 `og-cover.png`、`manifest.webmanifest`、`fonts/`）。
