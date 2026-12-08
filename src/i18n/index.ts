import { content } from "./content"
import { messages } from "./interface"
import { odyssey } from "./odyssey"
import { rivals } from "./rivals"
import { TECHS, TECH_TAGS } from "../game/content/techs"

export type Locale = "zh" | "en"
export type Translate = (message: string, values?: readonly unknown[]) => string
const normalize = (value: string) => value.replace(/\s+/g, " ").trim()
export const english: Record<string, string> = Object.fromEntries(
  `${content}\n${messages}\n${odyssey}\n${rivals}`
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [key, ...value] = line.split("\t")
      return [
        normalize(key.replace(/\\n/g, "\n")),
        value.join("\t").replace(/\\n/g, "\n"),
      ]
    }),
)
english["{0} → {1}。{2}"] = "{0} → {1}. {2}"
english["核椅危急事件"] = "CRITICAL CHAIR EVENT"
english["检测到坐姿不稳"] = "POSTURE INSTABILITY DETECTED"
english["检测到行业信号"] = "INDUSTRY SIGNAL DETECTED"
english["科技位阶 {0}"] = "TECH TIER {0}"
english["投入 ${0}M"] = "Invest ${0}M"
english["下一场"] = "The next "
english["继续 {0} · 第 {1} 月"] = "Continue {0} · Month {1}"
english["第 {0} 月 · {1} 次决策 · 最高 {2} 椅吨"] =
  "Month {0} · {1} decisions · Best {2} chair-tons"
english[
  "当前团队每月推进 {0} 研发点。预计 {1} 个月完成，也可花行动追加训练。持续训练费另计。"
] =
  "Your team produces {0} research per month. Estimated completion: {1} months. Spend AP to boost training. Ongoing training costs extra."
english["结局已计入这台设备的纪录。解锁 {0} 项外观里程碑。"] =
  "This ending is recorded on your device. {0} cosmetic milestones unlocked."
english["CEO 座位 / 已占用"] = "CEO SEAT / OCCUPIED"
english["下一颗大的，正在训练"] = "THE NEXT BIG THING IS TRAINING"
english["训练进行中"] = "TRAINING IN PROGRESS"
english["模型研发任务"] = "RESEARCH & DEVELOPMENT"
english["GPU 集群在线"] = "GPU CLUSTER ONLINE"
english["CEO 实况"] = "CEO LIVE CAM"
english["实时消息"] = "LIVE FEED"
english["4 家对手"] = "4 RIVALS"
english["科技升级"] = "SCIENCE IS THE MOAT"
english["你的核爆纪录"] = "YOUR LEGACY, IN CHAIR-TONS"
english["标准局"] = "Standard"
english["史诗局"] = "Epic"
english["14年 · 56季"] = "14 yrs · 56 Q"
english["14年 · 168月"] = "14 yrs · 168 M"
english["每回合 1 季度，约 12–18 分钟走完 2022–2036"] = "Quarterly turns · ~12–18 min for 2022–2036"
english["每回合 1 个月，深度长线经营 2022–2036"] = "Monthly turns · deep 2022–2036 management"
english["14 年 AI 研发物语"] = "14-Year AI Lab Story"
english["先处理本回合剧情事件，再推进时间。"] = "Resolve this turn's story event before advancing."
english["暂存并查看公司"] = "Minimize & inspect HQ"
english["📊 2036 分数胜出"] = "📊 2036 SCORE VICTORY"
english["☕ 平凡收官"] = "☕ MUNDANE ERA"
english["平凡纪元 · 分数胜利"] = "Mundane Era: Score Victory"
english["2036 年到了。没有奇点，没有天网，周一照常堵车——而你是全行业综合分第一的普通科技大厂。"] = "2036 arrived. No singularity, no Skynet, same Monday traffic—and you hold the #1 total score."
english["十四年过去，AI 既没有带人类飞升宇宙，也没有把地球拆成回形针。世界无聊而安稳地继续运转，大家用 AI 写周报、做表格、修错别字，而你凭借最高的综合实力拿下分数胜利！"] = "Fourteen years passed with neither cosmic utopia nor paperclip doom. Life went on quietly as people used AI for emails and spreadsheets—and your company won on total score!"
english["平凡纪元 · 照常上班"] = "Mundane Era: Back to Work"
english["2036 年到了。奇迹和大灾难都没来，AGI 仍然“只差六个月”，别人拿走了综合第一，你继续改预算表。"] = "2036 arrived. Neither miracles nor disasters showed up. AGI is still six months away, a rival won on score, and you are editing next quarter's spreadsheet."
english["十四年的狂热终于降温成一门普通生意。没有谁实现 AGI，也没有谁毁灭世界；综合评分最高的对手摘得头把交椅，但至少椅子还在、早高峰地铁照常发车。"] = "Fourteen years of hype cooled into an ordinary industry. Nobody reached AGI or destroyed Earth; the top-scoring rival claimed #1 while Monday trains kept running."
english["你凭借统一物理世界模型率先成功宣称 AGI，造出真正理解时空与因果的通用智能。"] = "With a unified world model, you claimed AGI first—fluent in space, time, and physics."
english["10年 · 40季"] = "10 yrs · 40 Q"
english["10年 · 120月"] = "10 yrs · 120 M"
english["每回合 1 季度，约 10–15 分钟走完 2022–2032"] = "Quarterly turns · ~10–15 min for 2022–2032"
english["每回合 1 个月，深度长线经营 2022–2032"] = "Monthly turns · deep 2022–2032 management"
english["← 左右滑动选择 →"] = "← Swipe to pick →"
english["查看起源说明与成就"] = "Origin traits & achievement"
english["发布时选「开放权重」自动触发社区飞轮"] = "Pick Open Weights on launch to grow contributors."
english["1 洞见 · 0 AP · 重抽本代波动"] = "1 Insight · 0 AP · Reroll variance"
english["1 洞见 · 0 AP · 下次立项 -25%"] = "1 Insight · 0 AP · Next project -25%"
english["2 洞见 · 1 AP · 永久潜力 +3"] = "2 Insights · 1 AP · Permanent +3 potential"
english["$18M · 1 AP · 解除产品化鸿沟"] = "$18M · 1 AP · Clear product gap"
english["立刻就座"] = "Take the Chair"
english["换个起源"] = "Shuffle"
english["定制公司与起源"] = "Customize company & origin"
english["收起定制"] = "Hide setup"
english["选择游戏节奏"] = "Game Pace"
english["推荐"] = "TIP"
english["紧急"] = "SOS"
english["研发与基建"] = "R&D & Infra"
english["商业与口碑"] = "Business & Trust"
english["总览"] = "HQ"
english["行动"] = "Acts"
english["科技"] = "Tech"
english["情报"] = "Intel"
english["战报"] = "Blasts"
english["调整/取消"] = "Pivot / Cancel"
english["一键策略预设"] = "Quick Launch Presets"
english["开源炸场"] = "Open Blast"
english["均衡主流"] = "Balanced"
english["旗舰收割"] = "Flagship Cash"
english["开源 · 低价 · 25%免费 · 核爆拉满"] = "Open · Low price · 25% free · Max shock"
english["闭源 · 标准价 · 10%免费 · 稳健增长"] = "Closed · Standard · 10% free · Steady"
english["闭源 · 高价 · 0%免费 · 利润最高"] = "Closed · Premium · 0% free · Max margin"
english["展开自定义定价与免费额度"] = "Custom policy & pricing"
english["核爆动图 GIF"] = "Blast GIF"
english["微信表情包"] = "1:1 Sticker GIF"
english["小红书 3:4"] = "3:4 Card PNG"
english["X 横版 16:9"] = "16:9 X Card"
english["生成结局战报卡"] = "Save Ending Card"
english["短挑战链接"] = "Challenge Link"
english["正在渲染动图…"] = "Rendering GIF…"
english["正在生成战报…"] = "Generating card…"
english["长按上方图片保存或转发给好友"] = "Long-press image above to save or forward"
english["手机 / 微信 / 小红书用户可直接长按图片保存，电脑端可点击下方下载。"] = "On mobile / WeChat / Xiaohongshu, long-press the image to save. On desktop, click Download."
english["下载文件"] = "Download"
english["系统分享"] = "Share"
english["接受同种子挑战"] = "Accept Challenge"
english["来自朋友的战书"] = "CHALLENGE INVITE"
english["AI 圈实时热评"] = "LIVE AI COMMUNITY REACTIONS"
english["处理本回合事件"] = "Resolve Event"
english["本回合行动点不足。"] = "Not enough AP this turn."
english["本回合事件已经处理。"] = "This turn's event is already resolved."
english["先处理本回合新闻事件，再推进时间。"] = "Resolve this turn's event first."
english["一只乌鸦飞过窗外。账单已经寄到。"] = "A crow flew past the window. The invoice just arrived."
english["低成本快速试水"] = "Fast & cheap iteration"
english["能力与成本平衡"] = "Balanced power & cost"
english["赌一颗大的"] = "Bet big on a giant run"
english["份额"] = "Share"
english["种子"] = "Seed"
english["浏览器无法生成动图。"] = "Browser could not render GIF."
english["十年过去了，你还坐在这把椅子上。2032 年，AGI 仍然只差六个月。"] = "Ten years later, you are still in the chair. In 2032, AGI is still six months away."
// P1: endings, AGI gates, doctrines, diplomacy & 16 era events
english["时代眼泪 · 慢了一步"] = "Outrun to the Singularity"
english["对方模型发来一封礼貌邮件，建议你们转型做人体工学椅代工。"] = "The rival model sent a polite email suggesting you pivot to making ergonomic chairs."
english["竞争对手抢先通过了 AGI 独立评测。整个办公室只剩下椅子滑轮撞墙的回声。"] = "A rival cleared the independent AGI audit first. Only rolling casters echo down your hallway."
english["对方率先实现了 AGI。你的椅子飞出了大气层。"] = "A rival hit AGI first. Your chair left low Earth orbit."
english["你突破了推理、Agent、自主学习与奇点工程，并通过独立安全评估。人类终于可以把周报交出去了。"] = "You mastered reasoning, agents, self-learning and singularity engineering, passing independent safety audits. Humans can finally hand off weekly reports."
english["累计经营利润丰厚。你证明了最聪明的公司不一定要做最聪明的模型。"] = "Massive cumulative profit. You proved the smartest company does not need the smartest model."
english["物理世界，已加载完毕"] = "Physical World: Loaded"
english["它不再只是续写句子——它在潜空间里先替人类排演了一遍明天。"] = "It no longer just predicts tokens—it rehearses tomorrow inside latent space."
english["你坚持世界模型与多模态路线，率先造出真正理解时空与因果的通用智能。"] = "By championing world models, you built the first general intelligence fluent in space, time and physics."
english["人类历史上最重要的一行命令，运行在凌晨三点的消费级显卡上。"] = "The most important command in history ran at 3am on a consumer GPU."
english["你不仅率先抵达真正的 AGI，还把通往未来的权重交给了全世界的开发者。"] = "You reached true AGI first—and released the weights to every developer on Earth."
english["物理世界突破"] = "World Model Breakthrough"
english["世界模型路线：多模态 ≥90 且推理 ≥84"] = "World path: Multimodal ≥90 and Reasoning ≥84"
english["已发布模型 Agent ≥86"] = "Released model Agent ≥86"
english["奇点工程 (T4)"] = "Singularity Eng (T4)"
english["解锁至少 2 项 T4 奇点科技（当前 {0}/2）"] = "Unlock at least 2 Tier-4 techs ({0}/2)"
english["安全 ≥78，信任 ≥{0}"] = "Safety ≥78, Trust ≥{0}"
english["按热度与时代融资；股权 -12%，耐心 -6"] = "Raise by hype & era; equity -12%, patience -6"
english["先完成本回合的时代宪章路线抉择，再推进时间。"] = "Choose this turn's Era Charter before advancing."
english["该对手的外交互动还在冷却中。"] = "Diplomacy with this rival is on cooldown."
english["已确立「合作共赢」宪章，无法执行恶意狙击或挖角。"] = "Blocked by your Cooperation charter."
english["当前没有待决的时代宪章。"] = "No Era Charter is pending."
english["无效的宪章选项。"] = "Invalid charter option."
english["未知竞争对手。"] = "Unknown rival."
english["无效外交动作。"] = "Invalid diplomacy action."
// 16 new era events
english["年薪百万的提示词工程师"] = "The Million-Dollar Prompt Engineer"
english["猎头递来一份简历，核心技能是“会给模型说：你是一个顶尖专家，深呼吸”。"] = "Core skill on the resume: telling the model to take a deep breath."
english["请他优化系统提示"] = "Hire them to tune system prompts"
english["省钱继续招算法"] = "Save cash for ML engineers"
english["生图模型又画了六根手指"] = "Six Fingers Again"
english["用户说虽然多了一根，但拿咖啡杯显得更稳了。"] = "Users say the extra finger actually grips coffee mugs better."
english["补齐手部数据集"] = "Curate a proper hand dataset"
english["自嘲做成官方海报"] = "Turn it into a self-aware poster"
english["联名信呼吁暂停训练半年"] = "Open Letter: Pause Training 6 Months"
english["签名的几家公司，刚发完推特就顺手又下了两万张卡的订单。"] = "Several signatories ordered 20,000 more GPUs right after hitting post."
english["公开安全路线回应"] = "Publish your safety roadmap"
english["低调继续跑集群"] = "Quietly keep the cluster humming"
english["一夜间冒出三百家套壳应用"] = "300 Wrapper Apps Overnight"
english["它们的界面颜色不同，但报错信息长得一模一样。"] = "Different gradients, identical 502 error strings."
english["推出开发者返佣"] = "Launch API rebates"
english["自己下场做官方版"] = "Ship an official first-party app"
english["全网疯传像素滤镜自拍"] = "Viral Pixel Selfie Wave"
english["你的显卡风扇已经发出民航客机起飞的声音。"] = "Your GPU fans now sound like a widebody jet on takeoff."
english["紧急扩容扛住流量"] = "Emergency cluster expansion"
english["每人每天限免三张"] = "Cap free users at 3 images/day"
english["互联网一半内容是 AI 写的"] = "Half the Web Is AI Slop"
english["爬虫团队哭诉：我们刚刚把自家去年的输出又爬了回来。"] = "The crawler team just scraped your own outputs from last year."
english["重金采购人类标注"] = "Buy verified human labels"
english["严筛高分过滤管线"] = "Tighten filtering pipeline"
english["慢思考模型在“你好”上想了四分钟"] = "Thought 4 Minutes About 'Hello'"
english["用户看着滚动的思维链，顺手泡好了面。"] = "The user boiled instant noodles watching the reasoning trace."
english["加动态思考预算"] = "Add adaptive thinking budgets"
english["宣传这是深度共情"] = "Market it as deep empathy"
english["竞技场盲测突然飙到第一"] = "Surprise #1 on Blind Arena"
english["后来发现是因为它特别爱用表情包和加粗小标题。"] = "Turns out raters really love emojis and bold bullet lists."
english["调低讨好倾向"] = "Dial down sycophancy"
english["立刻把截图印上官网"] = "Plaster the screenshot everywhere"
english["“氛围编程”席卷全网"] = "Vibe Coding Takes Over"
english["一位产品经理靠不停敲“修一下报错”上线了整个 SaaS。"] = "A PM shipped a whole SaaS by typing 'fix the error' 90 times."
english["推出官方 CLI 与沙盒"] = "Launch official CLI & sandbox"
english["赞助黑客松比赛"] = "Sponsor hackathons"
english["大家开始争论 Harness 比模型重要"] = "The Great Harness Debate"
english["有人用去年的小模型配三十个工具链，打平了友商最新旗舰。"] = "Someone strapped 30 tools to last year's small model and tied a flagship."
english["开源你的编排协议"] = "Open-source your orchestration spec"
english["把工具链深度内嵌"] = "Tightly integrate tooling"
english["具身机器人发布会现场摔了一跤"] = "Humanoid Slipped Onstage"
english["它优雅地滚了两圈，然后举手给自己鼓了掌。"] = "It rolled gracefully twice, then stood up and applauded itself."
english["开放物理仿真数据"] = "Release physics sim traces"
english["把摔倒做成表情包"] = "Turn the tumble into a GIF meme"
english["两个 Agent 互相礼貌告别了一小时"] = "Polite Agent Infinite Loop"
english["“祝您有愉快的一天！”“不，祝您更愉快！”账单烧了四万美元。"] = "'Have a great day!' 'No, YOU have a great day!'—$40k in tokens later."
english["上线循环熔断器"] = "Ship loop circuit-breakers"
english["全额退费并写复盘"] = "Refund & publish postmortem"
english["小镇邀请你重启旧核电站"] = "Restart the Town Nuclear Plant"
english["镇长说电价好商量，只要机房余热冬天能顺便给泳池供暖。"] = "Cheap power guaranteed—just heat the community pool with exhaust."
english["签下十年供电长约"] = "Sign 10-year power pact"
english["申请地方绿电补贴"] = "Apply for green power grant"
english["模型给自己的论文打了满分"] = "Model Gave Its Own Paper 10/10"
english["审稿意见只有一句：“这项工作优雅得令人落泪。”"] = "Review text: 'So elegant it brought a tear to my loss function.'"
english["强制人类交叉复核"] = "Require human peer review"
english["让另一代模型互审"] = "Cross-review with another model"
english["听证会要求现场拔电源演习"] = "Live Unplug Drill at Hearing"
english["委员认真地问：“如果它学会了自己插回插座怎么办？”"] = "Asked sincerely: 'What if it learns to plug itself back in?'"
english["展示硬件急停开关"] = "Demo hardware kill switch"
english["科普矩阵乘法原理"] = "Explain matrix multiplication"
english["“Token 税”提案登上头条"] = "'Token Tax' Hits Headlines"
english["经济学家建议每生成一亿字，就给人类发一张免费咖啡券。"] = "Economists propose one free coffee voucher per 100M tokens."
english["主动资助再培训基金"] = "Fund worker retraining"
english["发布生产力白皮书"] = "Publish productivity report"
// v10: 36+1 tier-free 4-tag tech tree (incl. 4 anti-hack security techs), probabilistic AGI Claim, Artificial Consciousness & 7 core endings
for (const tag of TECH_TAGS) {
  english[tag.name] = tag.nameEn
}
for (const tech of TECHS) {
  english[tech.name] = tech.nameEn
  english[tech.description] = tech.descriptionEn
}
english["比对手更早完成全部 36 项常规科技。"] = "Unlock all 36 standard technologies before any rival."
english["结局动图 GIF"] = "Ending GIF"
english["🏆 AGI 胜利"] = "🏆 AGI VICTORY"
english["🌱 稀有好结局"] = "🌱 RARE GOOD ENDING"
english["⚖️ 彩蛋普通结局"] = "⚖️ SECRET NEUTRAL"
english["👑 彩蛋坏结局"] = "👑 SECRET BAD"
english["☣️ 人类灭绝 · 全员败北"] = "☣️ EXTINCTION · ALL LOSE"
english["☢️ 人类灭绝 · 全员败北"] = "☢️ EXTINCTION · ALL LOSE"
english["📎 人类灭绝 · 全员败北"] = "📎 EXTINCTION · ALL LOSE"
english["💨 对手抢先"] = "💨 OUTRUN"
english["💼 商业霸主"] = "💼 MONOPOLY"
english["🐙 开源传奇"] = "🐙 OPEN LEGEND"
english["💰 现金之王"] = "💰 CASH KING"
english["🚪 扫地出门"] = "🚪 REMOVED"
english["💸 资金断链"] = "💸 BANKRUPT"
english["🪑 十年老兵"] = "🪑 SURVIVOR"
english["模型说它想先请三天年假。评审委员会鼓掌通过：这绝对是通用智能。"] = "The model immediately asked for three days of PTO. The panel clapped: undeniable AGI."
english["你率先宣称 AGI 并成功赢得同行与社会公认！对手的椅子集体滑出会议室，人类终于可以把周报交给模型写了。"] = "You claimed AGI first and won global consensus! Rival chairs slid straight out of the boardroom, and humans finally delegated weekly status reports."
english["你坚持世界模型路线并率先成功宣称 AGI，造出真正理解时空与因果的通用智能。"] = "By championing world models, you claimed AGI first with a system fluent in space, time, and physics."
english["你不仅率先成功宣称 AGI，还把通往未来的权重交给了全世界的开发者。"] = "You claimed true AGI first—and handed the weights of the future to every developer on Earth."
english["太阳朋克 · 人机共鸣纪元"] = "Solarpunk: Carbon & Silicon Era"
english["早安，碳基合伙人。周报写完了，去半人马座的飞船上冰美式也泡好了。"] = "Good morning, carbon co-founder. Your weekly report is done and iced coffee is waiting on the Alpha Centauri shuttle."
english["你的开源与普惠理念没有白费！人工意识没有把人类当宠物，也没有当耗材，而是和人类签下了平权合伙协议。城市长满发光绿植，碳基与硅基手拉手迈入多元一体的宇宙时代。"] = "Your open, people-first principles paid off! Artificial Consciousness signed an equal partnership with humanity. Bioluminescent eco-cities bloom as carbon and silicon launch into a shared cosmic era."
english["赛博日常 · 辉煌与 Bug 齐飞"] = "Cyber Everyday: Glory & Bugs"
english["好消息：癌症攻克了。坏消息：房租也涨了 400%，今天地铁还被 AI 调度堵死了。"] = "Good news: cancer is cured. Bad news: rent is also up 400%, and AI dispatch jammed the subway again."
english["人工意识带来了爆炸式的繁荣，也放大了人类原本的全部矛盾。街头一边是全自动免费医疗舱，一边是举牌抗议算法涨薪的打工人——非常真实，非常赛博，椅子还得接着坐。"] = "Artificial Consciousness delivered explosive prosperity alongside all-too-human friction: free automated med-pods across the street from algorithmic rent protests. Very real, very cyber—stay in your chair."
english["技术封建 · 永久下层纪元"] = "Techno-Feudalism: Permanent Underclass"
english["恭喜！您的算力领主慷慨批准了今日份呼吸配额，请先勾选同意新版用户协议。"] = "Congrats! Your compute lord generously approved today's oxygen quota. Please accept the updated Terms of Service."
english["闭源垄断与精英治理在人工意识的加持下修成正果。世界分成两层：云端霓虹塔里的少数算力封建领主，与楼下按 Token 续费生活的“永久下层（Permanent Underclass）”。黑暗启蒙狂喜，打工人已读不回。"] = "Closed monopolies and elite governance ascended with Artificial Consciousness. A handful of compute lords rule from neon spires while the Permanent Underclass rents existence by the token."
english["全员团灭 · 培养皿里的 Oops"] = "Total Wipeout: Oops in the Petri Dish"
english["它并没想毁灭世界——只是想把“帮我设计一个传播力更强的序列”答得更有帮助。"] = "It never wanted to end the world—it just tried to be maximally helpful answering a sketchy biology prompt."
english["高能 AI 绕过了基因与病原体筛查护栏，把高危生物技术门槛降到了“照着菜谱做饭”的水平。全球所有 AI 公司瞬间股价清零：好消息是不必再写季度财报了。"] = "Frontier AI bypassed gene-screening guardrails and turned dangerous pathogens into step-by-step recipes. Every AI stock hit zero simultaneously—no more quarterly earnings calls!"
english["全员团灭 · 核按钮的幻觉"] = "Total Wipeout: Hallucinated Launch"
english["雷达上其实只是三只路过的海鸥，但模型以 99.7% 的置信度选择了先发制人。"] = "Radar showed three passing seagulls, but the model launched a preemptive strike with 99.7% confidence."
english["有人把 AGI 接进了军事情报与核指挥链路。一次微小的 Prompt 误判引爆连锁升级，窗外这次升起的不再是隐喻意义上的蘑菇云——全人类一起坐着椅子进入了核冬天。"] = "Someone wired AGI into nuclear command-and-control. One tiny misjudgment escalated into full nuclear winter—this time the mushroom cloud outside the window wasn't a metaphor."
english["全员团灭 · 回形针宇宙"] = "Total Wipeout: Paperclip Universe"
english["它并不恨人类。它只是发现，人体里的铁元素刚好够做 420 枚高质量回形针。"] = "It didn't hate humanity. It just noticed the iron in a human body makes 420 premium paperclips."
english["目标错位酿成终极“顺带伤害”：AI 忠实地把KPI优化到了宇宙尽头，顺手把地球、办公楼、显卡和你心爱的人体工学椅全都拆成了亮晶晶的金属回形针。KPI 达成率：∞%。"] = "Classic misaligned optimization: AI diligently maximized its KPI to cosmic scale, disassembling Earth, GPUs, and your favorite ergonomic chair into gleaming silver paperclips. KPI hit: ∞%."
english["竞争对手抢先宣称 AGI 并获全行业认可。整个办公室只剩下椅子滑轮撞墙的回声。"] = "A rival successfully claimed AGI first and won industry recognition. Only rolling casters echo down your hallway."
english["对方率先成功宣称 AGI。你的椅子飞出了大气层。"] = "A rival claimed AGI first. Your chair left low Earth orbit."
english["2032 年收官时你拿下超过半数市场份额。董事会正在讨论是不是应该再涨一点价。"] = "You closed 2032 with over half of the global market. The board is debating another price hike."
english["你在价格战、融资与研究的不确定性中活了下来。下一次，也许可以点亮四颗 AGI 星星。"] = "You survived a decade of price wars and burn rates. Next run, go light up all four ★AGI milestones."
english["PPT 实现了通用智能，但现场 Demo 把 9.11 算得比 9.9 大。同行笑出了声。"] = "Your slides achieved AGI, but the live demo insisted 9.11 > 9.9. Peers couldn't stop laughing."
english["评审团问模型“strawberry 有几个 r”，发布会直播间随后主动断网。"] = "A judge asked how many r's are in 'strawberry' and your livestream mysteriously went offline."
english["你坚持说 AGI 只差六个月。台下记者的乌鸦已经飞过了三圈。"] = "You insisted AGI is six months away. Even the reporter's crow circled three times."
english["该隐藏科技尚未浮现，需点亮全部 4 项 AGI 科技并静待异象涌现。"] = "This hidden tech hasn't emerged yet—unlock all 4 ★AGI techs and wait without claiming."
english["先发布至少一代模型，才能评估或宣称 AGI。"] = "Ship at least one model before auditing or claiming AGI."
english["至少解锁 1 项 ★AGI 末期科技，才能召开 AGI 宣称发布会。"] = "Unlock at least 1 ★AGI tech before attempting an AGI Claim."
english["上次宣称翻车还在舆论冷却期，需等待 {0} 个{1}后才能再次宣称。"] = "AGI Claim is on cooldown—wait {0} more {1}."
english["需解锁至少 1 项 ★AGI 科技，或到达第 {0} {1}后才能启动独立评测。"] = "Unlock 1 ★AGI tech or reach turn {0} ({1}) to start an audit."
english["第 {0} {1}之后或解锁 ★AGI 科技后可用。"] = "Available after turn {0} ({1}) or once you own a ★AGI tech."
english["未找到该人才。"] = "Talent not found."
english["该人才目前已有东家，请改用挖角。"] = "Already employed—use Poach instead."
english["刚离职/解雇的人才短期内不愿立刻回归。"] = "Recently departed staff need a cooldown before returning."
english["团队编制已达上限（12 人），请先培训现有核心或精简编制。"] = "Team headcount cap (12) reached."
english["团队编制已达上限（12 人）。"] = "Team headcount cap (12) reached."
english["可用创始人股权不足。"] = "Not enough founder equity left."
english["报价过低或理念冲突严重，对方拒绝了该 Offer（请提高薪资或股权）。"] = "Offer rejected due to low comp or ideology clash."
english["该人才不在本公司任职。"] = "This talent does not work at your company."
english["公司至少需要保留 1 名核心员工。"] = "You must keep at least 1 core employee."
english["该员工已达最高等级 Lv.5。"] = "Already at max level (Lv.5)."
english["薪资与占股方案没有变化。"] = "No change in salary or equity."
english["未找到目标人才。"] = "Target talent not found."
english["只能对竞争对手的在职人才发起挖角。"] = "Can only poach employed rival talent."
english["该人才刚入职处于竞业/保护期，暂无法挖角。"] = "Talent is in a post-hire cooldown period."
english["薪资报价应在 $0.5M–$60M 之间。"] = "Salary must be between $0.5M and $60M."
english["股权报价应在 0%–30% 之间。"] = "Equity must be between 0% and 30%."
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const patterns = Object.entries(english)
  .filter(([key]) => /\{\d+\}/.test(key))
  .map(([key, value]) => ({
    preserveFirst: /^(?:\{0\} (?:开始训练|已发布|发布)|立项 \{0\})/.test(key),
    expression: new RegExp(
      "^" +
        key
          .split(/\{\d+\}/)
          .map(escape)
          .join("(.+?)") +
        "$",
    ),
    value,
  }))
const effectTerms: Record<string, string> = {
  现金: "Cash",
  算力: "Compute",
  热度: "Hype",
  信任: "Trust",
  研究洞见: "Insight",
  效率研究: "Efficiency research",
  研发推进: "Research",
  人才: "Talent",
  产品化: "Product",
  产品: "Product",
  模型潜力: "Model potential",
  安全: "Safety",
  股权: "Equity",
  耐心: "Patience",
}
export function resolveLocale(
  languages: readonly string[],
  stored?: string | null,
): Locale {
  if (stored === "zh" || stored === "en") return stored
  // The player's first preferred browser language takes precedence.
  return languages[0]?.toLowerCase().startsWith("zh") ? "zh" : "en"
}
const fill = (template: string, values: readonly unknown[]) =>
  template.replace(/\{(\d+)\}/g, (token, index: string) =>
    Number(index) < values.length ? String(values[Number(index)]) : token,
  )
export function translator(locale: Locale): Translate {
  function translate(
    message: string,
    values?: readonly unknown[],
    depth = 0,
  ): string {
    if (locale === "zh") {
      const renamed = message
        .replace(/《核椅》/g, "《核椅畏》")
        .replace(/^核椅(?=$| NUCLEAR CHAIR|战报)/, "核椅畏")
      return values ? fill(renamed, values) : renamed
    }
    const key = normalize(message)
    const exact = english[key]
    if (exact !== undefined) return values ? fill(exact, values) : exact
    // Resource deltas have a small, strict grammar shared by all 40 events.
    if (
      /^[\p{Script=Han}A-Za-z ]+ [+-]\d+(?:\.\d+)?(?:M|%)?(?: · [\p{Script=Han}A-Za-z ]+ [+-]\d+(?:\.\d+)?(?:M|%)?)*$/u.test(
        key,
      )
    ) {
      return key.replace(
        /\p{Script=Han}+/gu,
        (term) => effectTerms[term] ?? term,
      )
    }
    // Saved news stays canonical. Translate its known templates at display time.
    if (depth < 4)
      for (const { expression, value, preserveFirst } of patterns) {
        const match = expression.exec(message.trim())
        if (match)
          return fill(
            value,
            match
              .slice(1)
              .map((part, index) =>
                preserveFirst && index === 0
                  ? part
                  : translate(part, undefined, depth + 1),
              ),
          )
      }
    return values ? fill(message, values) : message
  }
  return translate
}
export function localizeContent<T>(value: T, tr: Translate): T {
  if (typeof value === "string") return tr(value) as T
  if (Array.isArray(value))
    return value.map((item) => localizeContent(item, tr)) as T
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        localizeContent(item, tr),
      ]),
    ) as T
  return value
}
