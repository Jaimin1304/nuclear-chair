export const messages = String.raw`
追加训练	Extra Training
研发推进 +30，潜力 +1（每代至多 4 次）	Research +30, potential +1 (up to 4 per generation)
内部 Eval	Internal Eval
查看能力预测区间；每代一次，不消耗行动	Reveal predicted ability ranges; once per generation, no AP
扩建算力	More GPUs
算力 +10，训练和服务更快	Compute +10; faster training and more capacity
优化推理	Optimize Inference
服务成本 -10%，容量 +10%（至多 6 次）	Serving cost -10%, capacity +10% (up to 6 times)
挖研究员	Hire Researchers
人才 +5，提高研发速度与潜力	Talent +5; better research speed and potential
融资续命	Raise a Lifeline
按热度融资；股权 -12%，董事会耐心 -6	Raise cash based on hype; equity -12%, board patience -6
整点营销	Make Some Noise
热度 +16，发布更容易引爆行业	Hype +16; make a bigger impact at launch
产品化	Product Polish
产品成熟度 +12，更容易赢得用户	Product maturity +12; attract more users
安全测试	Safety Tests
安全 +12，信任 +7	Safety +12, trust +7
椅子智能	Chair Intelligence
种子长度应为 1–100 个字符。	The seed must contain 1–100 characters.
行业正常运转，大家都说自己快了。	Business as usual. Everyone says they are almost ready.
公司注册成功。资金已到账，椅子已就位。建议先立项，再用另一个行动招募或做安全测试。	Company registered. Funds received. Chair secured. Start a model, then use your other action to hire or run safety tests.
GPU 紧缺 · 研发立项成本 +25%	GPU shortage · Research setup costs +25%
算力降价 · 立项成本 -15%，市场需求 +12%	Cheap compute · Setup costs -15%, market demand +12%
市场平稳 · 对手都在憋下一颗大的	Calm market · Rivals are cooking up their next big thing
本月行动点不足。	Not enough action points this month.
现金不足，先融资或选择更轻的方案。	Not enough cash. Raise funds or choose a cheaper option.
本局已结束，可以保存战报或重新开局。	This run has ended. Save your report or start again.
本局操作数已达到上限。	This run has reached the action limit.
无效操作。	Invalid action.
已有模型在训练。	A model is already training.
未知训练规模。	Unknown training scale.
请选择两个不同的研发重点。	Choose two different research focuses.
模型名应为 1–32 个字符。	Model names must contain 1–32 characters.
{0} 开始训练。研究团队表示：这次有点东西。	{0} started training. The researchers say this one has promise.
未知经营行动。	Unknown business action.
先立项一个模型。	Start a model first.
这一代已经追加训练四次了。	This generation has already received four training boosts.
本代模型已经完成内部 Eval。	This generation has already completed its internal evaluation.
推理优化已到上限。	Inference optimization is at its limit.
本局已无法继续融资。	No more funding rounds are available this run.
已完成：{0}。{1}	Completed: {0}. {1}
投资人又相信了一次。	The investors believed you one more time.
未知科技。	Unknown technology.
已解锁这项科技。	This technology is already unlocked.
请先解锁前置科技。	Unlock the prerequisite technologies first.
科技突破：{0}。{1}	Research breakthrough: {0}. {1}
本月事件已经处理。	This month's event has already been resolved.
无效事件选项。	Invalid event choice.
现金不足以执行这个选项。	Not enough cash for this choice.
研发进度达到 65% 才能提前发布。	Training must reach 65% before an early release.
无效发布策略。	Invalid release policy.
第 12 个月之后，且发布过模型，才能评估 AGI。	AGI assessment requires month 12 or later and a released model.
无效 AGI 决策。	Invalid AGI decision.
独立评测已在进行或已完成。	Independent evaluation is already running or complete.
独立 AGI 评测开始，需要三个完整月。期间可以继续经营。	Independent AGI evaluation started. It takes three full months; keep running your company meanwhile.
已选择优先做好产品。	You have already chosen to prioritize the product.
先处理本月新闻事件，再推进时间。	Resolve this month's news event before advancing time.
服务器过载：收入受到服务容量限制，信任 -4。扩建算力或优化推理可以缓解。	Server overload: capacity limits revenue; trust -4. Add compute or optimize inference.
独立评测完成：{0}	Independent evaluation complete: {0}
所有关键门槛已通过，可以宣布 AGI。	All critical requirements passed. You may announce AGI.
仍有关键门槛未通过，研究室已公开各项要求。	Some critical requirements remain unmet. Full requirements are visible in the lab.
无法识别的操作。	Unrecognized action.
战报操作记录过长。	The report contains too many actions.
操作不可用	Action unavailable
推理	Reasoning
编程	Coding
多模态	Multimodal
效率	Efficiency
开发者	Developers
消费者	Consumers
企业	Enterprise
三家竞争对手 CEO 同时失去坐姿。	Three rival CEOs lost their sitting posture at once.
竞品 CEO 已失去坐姿。	A rival CEO has lost all sitting posture.
办公室的咖啡，晃了一下。	The office coffee rippled. Slightly.
行业很安静。财务不太安静。	The industry is quiet. Finance is not.
{0} 已发布：核爆指数 {1}，{2} 椅吨。{3}	{0} released: Chair Index {1}, {2} chair-tons. {3}
权重已开源。	Weights are now open.
API 已上线。	The API is live.
小步快跑	Quick Experiment
约 2 个月 · 低成本试水	About 2 months · Low-cost experiment
主流规模	Mainstream Model
约 3 个月 · 能力与成本平衡	About 3 months · Balanced power and cost
登月计划	Moonshot
约 5 个月 · 赌一颗大的	About 5 months · Bet on a big boom
推理突破	Reasoning breakthrough
已发布模型推理 ≥90	Released model reasoning ≥90
长程自主行动	Long-horizon autonomy
已发布模型 Agent ≥88	Released model Agent ≥88
解锁自主学习科技	Unlock Self-Learning technology
泛化科技 + 编程、多模态 ≥78	Generalization tech + coding and multimodal ≥78
安全与信任	Safety and trust
安全 ≥80，信任 ≥65	Safety ≥80, trust ≥65
{0} 发布第 {1} 代模型。{2}	{0} released generation {1}. {2}
API 价格再次击穿地板。	API prices have broken through the floor again.
权重已开放，社区正在 Fork。	Weights are open. The community is forking.
已接入全家桶，采购合同准备好了。	Bundled into the ecosystem. Procurement contracts are ready.
发布会的形容词比参数还多。	The keynote has more adjectives than parameters.
你的 CEO 正在缓慢失去坐姿。	Your CEO is slowly losing their sitting posture.
窗外有点亮。还好，椅子还在。	It is bright outside. At least the chair is still here.
原创 CEO 瘫坐在办公椅上，窗外升起夸张蘑菇云	A pixel CEO slumps in a chair as a giant mushroom cloud rises outside
CEO 坐在办公室内，模型正在训练	A pixel CEO waits in the office while a model trains
关闭弹窗	Close dialog
浏览器存储不可用；仍可游玩并手动导出存档。	Browser storage is unavailable. You can still play and export saves manually.
战报链接无效或版本不兼容，原有存档未受影响。	Invalid or incompatible report link. Your existing save is unaffected.
自动存档失败，请从菜单导出存档，避免关闭网页后丢失进度。	Autosave failed. Export your save from the menu before closing the page.
操作失败。	Action failed.
操作不可用。	Action unavailable.
PNG 战报已保存。	PNG report saved.
战报文案已复制。	Report text copied.
完整战报与同种子挑战链接已复制。	Full report and same-seed challenge link copied.
分享失败，请尝试保存图片。	Sharing failed. Try saving the image.
存档文件过大。	Save file is too large.
存档已恢复。	Save restored.
存档无效。	Invalid save.
关闭提示	Dismiss notification
核椅	Nuclear Chair
核椅畏	Nuclear Chair
AI 公司生存实验 / 01	AI TYCOON · SURVIVAL GAME
玩法说明	How to play
董事会正在等待下一位 CEO	PLAYER ONE · YOUR CHAIR IS READY
请坐。	Take a seat.
下一场	The next
AI核爆，	AI big boom?
由你发布。	Your launch.
烧钱，训练大模型，把对手炸回椅子里。	Burn cash. Train AI. Blast your rivals back into their chairs.
你有 24 个月，证明 AGI 真的只差六个月。	You have 24 months to prove AGI is only six months away.
公司名称	Company name
模型系列	Model series
游戏模式	Game mode
每日行业线	Daily Challenge
自由创业	Free Play
随机或自定义行业线	Random or custom seed
行业种子（留空随机）	World seed (blank for random)
例如：my-first-company	Example: my-first-company
创办 AI 公司	START YOUR COMPANY
继续	Continue
· 第	· Month
月	month
24 个回合 · 4 家死对头 · 1 把保不住的椅子	24 turns · 4 archrivals · 1 very unstable chair
导入存档	Import save
模型正在训练。	Model training.
坐姿暂时稳定。	Posture stable. For now.
这台设备的椅吨纪录	LOCAL HIGH SCORES
本地记录 · 无全球排名	This device only · No global ranking
椅吨	chair-tons
虚构公司，真实烧钱感。	Fictional companies. Real cash-burning energy.
AGI 距离我们仍然还有六个月。	AGI is still six months away.
CEO 控制台	PLAYER HQ
行业线	World seed
开启音效	Enable sound
静音	Mute sound
存档与菜单	Saves and menu
的完整战报	's full report
第	Month
月 ·	·
次决策 · 最高	actions · Best
挑战同一条行业线	Challenge this world
本轮创业已落幕	RUN COMPLETE
个月	months
本月行动	ACTION POINTS
查看最终成绩	FINAL RESULTS
结束本月	END TURN
进入下个月	NEXT MONTH
先处理下面的本月事件	Resolve the event below first
未使用的行动点不会结转	Unused action points do not carry over
研发、收支和对手将在月末结算	Research, finances, and rivals resolve at month end
核心资源	Core resources
现金	Cash
月度预计 {0}M	Monthly forecast {0}M
服务负载 {0} / {1}	Server load {0} / {1}
人才	Talent
研发推进 {0} / 月	Research +{0} / month
热度	Hype
全网正在等你发布	Everyone is waiting for your launch
每月自然衰减 3	Decays by 3 each month
信任	Trust
企业客户愿意听你讲	Enterprise clients are listening
安全测试可以提升	Improve with safety tests
经营总览	Headquarters
研究室	Research Lab
市场情报	Market Intel
发布档案	Launch Archive
下一颗大的，从这里开始	YOUR NEXT BIG THING STARTS HERE
下一代，会更炸。	Next gen. Bigger boom.
先造一个有点东西的模型。	Build something worth launching.
研发重点：{0}	Research focus: {0}
{0} 已在服务用户，继续向技术前沿推进。	{0} is serving users. Keep pushing the frontier.
选择训练规模和两个研发重点。成本、能力与发布时机，由你决定。	Pick a training scale and two focuses. You decide the cost, power, and launch timing.
训练完成，等待发布	Training complete. Ready to launch.
预计还需 {0} 个月	Months remaining: {0}
研发进度	Research progress
内部 Eval 已完成	Internal evaluation complete
能力尚未揭晓	Abilities not yet revealed
每一个伟大的模型，	Every great model starts
都始于一张昂贵的账单。	with a very expensive bill.
Eval 已完成	Eval complete
内部 Eval · $5M	Internal Eval · $5M
发布模型	Launch Model
提前发布	Release Early
立项新模型	START A NEW MODEL
进度 ≥65% 可提前发布；未训满会损失能力。	Early release unlocks at 65%; incomplete training reduces abilities.
立项消耗 1 个行动点，之后每月自动推进。	Starting costs 1 AP. Training advances automatically each month.
本月事件	THIS MONTH'S EVENT
/ 不消耗行动点	/ NO AP COST
研发推进作用于在研项目；无项目时研究洞见转为人才。安全作用于在研与当前线上模型。	Research advances the active project; without one, insight becomes talent. Safety affects active and live models.
你还有时间做个决定。	There is still time for a decision.
今天的愿景额度已用完。	Your monthly vision allowance is spent.
模型在替你赚钱，也在替你交电费。	Your model earns money. It also runs up the power bill.
公司还没有产品。椅子倒是很舒服。	No product yet. Comfortable chair, though.
行业电台	INDUSTRY RADIO
今天，CEO 做什么？	CHOOSE YOUR NEXT MOVE
隔壁在憋什么	RIVAL WATCH
发布会就在眼前	Launch imminent
传闻：约 {0} 个月后发布	Rumored launch in {0} mo.
椅子稳不稳	CHAIR STABILITY
董事会耐心	Board patience
创始人股权	Founder equity
产品成熟度	Product maturity
研究团队想聊聊 AGI	Your researchers want to talk AGI
真正的护城河，在于范式的迭代。	Build your advantage in the lab.
升级即时改善在研模型，也会影响未来各代。每项消耗 1 个行动点。	Upgrades improve the active model and future generations. Each costs 1 AP.
立项模型	Start a Model
前置：{0}	Requires: {0}
基础研究 · 无前置要求	Basic research · No prerequisites
解锁科技	Unlock technology
已掌握	Unlocked
关于实现AGI的承诺	On the Promise of Achieving AGI
推理、自主行动、自主学习、泛化与安全，需要一起突破。	Reasoning, autonomy, self-learning, generalization, and safety must all advance.
团队已观察到突破	The team has observed a breakthrough
仍需研究和独立评测	More research and independent evaluation needed
独立评测剩余 {0} 个月	Independent evaluation · Months left: {0}
听听研究团队怎么说	Hear from the research team
跑分赢了，账单呢？	Great scores. How about the bills?
同一个模型，在不同市场会得到不同答案。	One model. Three markets. Different answers.
综合市场份额	Overall market share
编程 · 价格 · 开放程度	Coding · Price · Openness
多模态 · 速度 · 热度	Multimodal · Speed · Hype
Agent · 安全 · 信任	Agent · Safety · Trust
本月预计收支	MONTHLY FORECAST
单位 / 百万美元	Units / $ million
API 与企业收入	API and enterprise revenue
团队、算力与训练	Team, compute, and training
经营现金流	Operating cash flow
发布与对手行动会改变实际月末收支。	Launches and rival actions change actual month-end finances.
当前服务容量不足，部分需求无法转化为收入。	Insufficient capacity: some demand cannot become revenue.
当前服务容量足够。	Current serving capacity is sufficient.
累计经营表现	LIFETIME PERFORMANCE
总收入	Total revenue
经营利润	Operating profit
融资轮数	Funding rounds
推理优化	Inference upgrades
当前模型安全	Live model safety
技术前沿	TECH FRONTIER
公开评测 / 100	Public evaluation / 100
模型能力对比	Model ability comparison
模型	Model
每一次发布，都是一次坐姿实验。	Every launch is a posture experiment.
保存 PNG、复制战报，或发送完整决策记录与同种子挑战。	Save a PNG, copy a report, or share every decision with a same-seed challenge.
最高椅吨	Best chair-tons
行业暂时风平浪静。	The industry is quiet. For now.
完成研发并发布第一代模型，你的第一张核椅战报就在这里。	Train and launch your first model. Your first Nuclear Chair report will appear here.
回去造模型	Back to Building
竞品发布	RIVAL LAUNCH
我方发布	YOUR LAUNCH
完整决策记录	FULL DECISION LOG
此战报由种子与下列操作重新计算得到。	This report was replayed from its seed and the actions below.
正在查看朋友的行业线	Viewing a friend's world
本地自动存档 · 无需账号 · 游戏内容纯属虚构，如有雷同，纯属巧合	Local autosave · No account needed · This game is purely fictional. Any resemblance is coincidental.
“AGI 仍然还有六个月。” — 研究团队	"AGI is still six months away." — The research team
CEO 生存手册	Player Survival Guide
立项：下一颗大的	NEW PROJECT: THE NEXT BIG THING
规模决定成本和潜力，研发重点决定你打算赢谁。	Scale sets cost and potential. Your focuses decide who you plan to beat.
模型名称	Model name
训练规模	Training scale
研发重点	Research focus
选择两个 /	Choose two /
已选	selected
当前团队每月推进	Your team produces
研发点。预计	research per month. Estimated
个月完成，也可花行动追加训练。持续训练费另计。	months to finish. Spend AP to boost training. Ongoing training costs extra.
批准预算 · $	APPROVE BUDGET · $
发布 {0}	Launch {0}
能力决定你能走多远，定价决定用户愿不愿意一起走。	Ability sets your reach. Pricing decides who comes along.
开放策略	Access policy
闭源 API	Closed API
完整收入 · 保持技术优势	Full revenue · Keep your technology edge
开放权重	Open Weights
开发者偏好 +36% · 收入系数 ×0.7	Developer preference +36% · Revenue ×0.7
API 定价	API pricing
击穿地板	Price War
价格指数 0.45	Price index 0.45
合理生意	Fair Business
价格指数 1.00	Price index 1.00
智能有价	Premium Brain
价格指数 1.80	Price index 1.80
免费额度	Free allowance
全量收费	Fully paid
适度试用	Limited trial
增长更快，付费更少	Faster growth, less paid usage
当前进度	Current progress
%。提前发布会永久损失本代部分能力和安全性，无法继续训练这一代。	%. Early release permanently reduces this generation's abilities and safety. Training cannot resume.
发布模型，让他们坐稳。	LAUNCH. MAKE THEM HOLD ON.
“我们可能已经拥有 AGI。”	"We might already have AGI."
研究团队说得很认真。你已经听过很多次，但这次也许不同。	The team sounds serious. You have heard this before. Maybe this time is different.
观察到突破	Breakthrough observed
证据尚不充分	Insufficient evidence
立即宣布将结束本局并接受独立评测。任何关键门槛未满足，都会进入 PPT AGI 结局。	Announcing ends the run with an independent evaluation. Missing any critical requirement leads to the PPT AGI ending.
立即宣布 AGI	Announce AGI Now
全网聚焦，然后揭晓最终结局	The world watches. Your ending is revealed.
评测进行中 · 剩余 {0} 个月	Evaluation running · Months left: {0}
再测三个月 · $12M	Test for Three Months · $12M
评测已完成，全部门槛已公开	Evaluation complete. All requirements revealed.
独立验证，公开所有门槛；期间照常经营	Independent verification reveals all requirements; keep playing meanwhile
先把 API 做出来	Build the API First
现金 +15M，产品化 +15，每局一次	Cash +15M, product +15; once per run
CEO 的抽屉	PAUSE & SAVE
进度保存在这台设备。导出文件可以迁移到其他浏览器。	Progress is saved on this device. Export a file to move to another browser.
存档已导出。	Save exported.
导出当前存档	Export Current Save
导入存档（替换当前进度）	Import Save (Replaces Current Progress)
复制完整战报链接	Copy Full Report Link
返回标题页（进度已保存）	Return to Title (Progress Saved)
解锁的 CEO 外套	UNLOCKED CEO OUTFITS
纯外观，不改变游戏数值。	Cosmetic only. No gameplay changes.
选择第 {0} 款外观	Select outfit {0}
市场份额	Market share
模型发布	Models launched
下一把椅子	ONE MORE CHAIR
复制结局战报	Copy Ending Report
查看发布档案	View Launch Archive
结局已计入这台设备的纪录。解锁	This ending is recorded on your device. Unlocked
项外观里程碑。	cosmetic milestones.
警告：隔壁发布了。	WARNING: RIVAL LAUNCH!
{0} 发布	{0} LAUNCHED
这一次，失去坐姿的可能是你。	This time, you might be the one losing your posture.
行业评测正在揭晓，请保持当前坐姿。	The results are coming in. Please remain seated.
行业当量 / CHAIR-TON	BLAST YIELD / CHAIR-TON
核爆指数	Chair Index
正在检测竞争对手坐姿…	Checking rival sitting posture...
评测中	Evaluating
API 价格 -{0}%	API price -{0}%
保存战报	Save Report
分享	Share
挑战链接	Challenge Link
再看一次爆炸	Replay the Boom
复制战报文案	Copy Report Text
下一条竞品警报	Next Rival Alert
回到我的椅子	Back to My Chair
三十秒，学会做 CEO。	LEARN TO CEO IN 30 SECONDS
目标：活过 24 个月，或者提前完成真正的 AGI。	Survive 24 months, or achieve real AGI ahead of time.
每月做两个重要决定	Two Big Decisions Each Month
立项、训练、招人、融资、营销、产品化、安全测试或科技升级，都需要行动点。新闻事件和内部 Eval 不消耗行动。	Starting projects, training, hiring, fundraising, marketing, product work, safety tests, and tech upgrades cost AP. News choices and internal evaluations do not.
憋模型，也要看账单	Train Models. Watch the Bills.
立项后，研发在月末自动推进。进度达到 65% 可抢跑，训满能力更完整。Eval 花 $5M，显示随训练变化的预测区间。	Training advances at month end. Release early at 65%, or finish for full abilities. A $5M evaluation reveals predicted ranges that update with training.
点击发布，让行业坐不住	Launch and Shake the Industry
挑选开源策略、API 价格和免费额度。开发者、消费者、企业偏好不同；高分不保证高利润。发布消耗 1 个行动点。	Choose openness, API price, and free usage. Developers, consumers, and enterprises value different things. High scores do not guarantee profit. Launching costs 1 AP.
月末，轮到现实发言	At Month End, Reality Gets a Turn
收支结算、对手发新模型、服务器过载、董事会耐心都会变化。现金、信任或耐心耗尽会提前结束。	Finances settle, rivals launch, servers overload, and board patience changes. Running out of cash, trust, or patience ends your run early.
胜利路线：	Victory routes:
真正 AGI、全球垄断、开源统治、最赚钱公司。也可能是 PPT AGI、破产、被董事会踢走，或者成功活到第 24 月。	Real AGI, global monopoly, open-source dominance, or enormous profit. Other endings include PPT AGI, bankruptcy, dismissal, or surviving month 24.
每日挑战：	Daily challenge:
以 UTC 日期划分。相同行业种子固定新闻顺序、算力环境和竞品发布时间；经营选择影响技术追赶与结果。	Resets by UTC date. The same seed fixes news order, compute conditions, and rival launch dates. Your choices affect technological catch-up and results.
战报分享：	Sharing reports:
图片在浏览器直接生成。挑战链接包含种子和全部决策，可重新计算完整战报。本地排行榜只记录这台设备。	Images are generated in your browser. Challenge links contain the seed and every decision for a full replay. High scores are local to this device.
第一个月结算后，这里会记录你的现金曲线。	Your cash history appears here after the first month ends.
现金随月份变化曲线	Cash history by month
现金 / M	Cash / M
立项 {0} · {1} · {2}	Start {0} · {1} · {2}
解锁 {0}	Unlock {0}
处理新闻 · 选择 {0}	Resolve news · Choice {0}
发布模型 · {0} · {1} · 免费 {2}%	Launch model · {0} · {1} · {2}% free
闭源	Closed
月末结算	End month
AGI 决策 · {0}	AGI decision · {0}
立即宣布	Announce now
独立评测	Independent evaluation
先做好产品	Product first
存档格式不正确。	Incorrect save format.
这个存档来自不兼容的游戏版本。	This save comes from an incompatible game version.
存档内容不完整。	The save is incomplete.
战报链接过长。	Report link is too long.
《核椅》{0} 发布 {1}：{2} 椅吨，核爆指数 {3}！{4}\n行业线：{5}\n你能把它炸得更响吗？	Nuclear Chair: {0} launched {1}: {2} chair-tons, Chair Index {3}! {4}\nWorld seed: {5}\nCan you make a bigger boom?
《核椅》{0} 经营了 {1} 个月，最高 {2} 椅吨！\n行业线：{3}	Nuclear Chair: {0} survived {1} months. Best: {2} chair-tons!\nWorld seed: {3}
浏览器不允许复制，请使用导出存档或保存图片。	Clipboard access denied. Export a save or save the image instead.
浏览器无法生成图片。	Your browser could not generate an image.
核椅 NUCLEAR CHAIR	NUCLEAR CHAIR
战报画面生成失败。	Could not render the report image.
椅吨 / CHAIR-TON	CHAIR-TONS
核爆指数 {0}   ·   {1}	Chair Index {0}   ·   {1}
开源冲击	Open-source shockwave
闭源发布	Closed release
市场份额变化 {0}{1}% · 安全 {2}	Market share change {0}{1}% · Safety {2}
行业线 {0}	World seed {0}
你距离 AGI：据研究团队称，仍然还有六个月。	Time until AGI: still six months, according to the researchers.
PNG 导出失败。	PNG export failed.
核椅战报	Nuclear Chair Report
已打开系统分享	System share sheet opened
战报图片已保存；浏览器拒绝复制，可再次点击复制文案或挑战链接。	Image saved. Clipboard access was denied; try Copy Text or Challenge Link again.
战报图片已保存，文字和挑战链接已复制	Image saved. Report text and challenge link copied.
读取 AI 公司状态	Read AI Company State
读取当前游戏的资源、研发进度和待处理事件。	Read current resources, research progress, and pending events.
在标题页，请先创办公司	On the title screen. Start a company first.
执行 CEO 游戏决策	Make a CEO Game Decision
通过游戏引擎执行一项决策。可消耗现金、行动点或结束本月；事件必须先处理。与界面使用相同规则。	Execute a decision through the game engine. May spend cash or AP, or end the month. Resolve events first. Uses the same rules as the interface.
需要一个 action 对象。	An action object is required.
算力	Compute
安全	Safety
研究洞见	Insight
研发推进	Research
股权	Equity
耐心	Patience
`
