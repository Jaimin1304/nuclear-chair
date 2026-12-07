import { content } from "./content"
import { messages } from "./interface"
import { odyssey } from "./odyssey"
import { rivals } from "./rivals"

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
