// Fake data for the vibe-coded mockup. No backend, no LLM yet.
// Scripts are written Cantonese (dialect-voice.md). News items are SAMPLES
// for the mockup only; the MVP restates real sources and never invents facts.

export type ChannelId = "news" | "stories" | "family";

export interface Channel {
  id: ChannelId;
  zh: string;
  en: string;
}

export const CHANNELS: Channel[] = [
  { id: "news", zh: "新闻", en: "News" },
  { id: "stories", zh: "讲古", en: "Stories" },
  { id: "family", zh: "家人", en: "Family" },
];

export interface Broadcast {
  id: string;
  channel: ChannelId;
  /** Short title shown on the box (≤ ~6 Chinese chars / ~14 English chars). */
  titleZh: string;
  titleEn: string;
  /** Spoken script in written Cantonese. */
  scriptZh: string;
  /** English translation for the family view and subtitles. */
  scriptEn: string;
  from?: string;
}

export const NEWS: Broadcast[] = [
  {
    id: "news-weather",
    channel: "news",
    titleZh: "今日有雷雨",
    titleEn: "Thunderstorms",
    scriptZh:
      "各位街坊，早晨！天气报告话今日下昼可能有雷雨。阿嫲出街记得带遮，行路慢慢嚟，小心地滑呀。",
    scriptEn:
      "Good morning, neighbours! The forecast says there may be thunderstorms this afternoon. Ah Ma, bring an umbrella if you go out, walk slowly and mind the slippery floor.",
  },
  {
    id: "news-scam",
    channel: "news",
    titleZh: "小心骗案",
    titleEn: "Scam alert",
    scriptZh:
      "阿嫲，如果有人打电话嚟，话自己係警察或者银行，叫你过数，千祈唔好信呀！即刻收线，打畀屋企人先。",
    scriptEn:
      "Ah Ma, if someone calls saying they are the police or the bank and asks you to transfer money, don't believe them! Hang up and call the family first.",
  },
  {
    id: "news-haze",
    channel: "news",
    titleZh: "空气质素",
    titleEn: "Air quality",
    scriptZh:
      "今日空气质素一般。如果觉得眼痕或者咳，就留喺屋企，闩埋窗，饮多啲水。",
    scriptEn:
      "Air quality is moderate today. If your eyes itch or you are coughing, stay home, close the windows and drink more water.",
  },
];

export const STORIES: Broadcast[] = [
  {
    id: "story-white-snake",
    channel: "stories",
    titleZh: "白蛇传",
    titleEn: "White Snake",
    scriptZh:
      "话说当年杭州西湖边，有个书生叫许仙。有一日落大雨，佢将把遮借咗畀一位白衣女子。呢位女子，原来係修炼咗一千年嘅白蛇……",
    scriptEn:
      "Long ago, by the West Lake in Hangzhou, lived a scholar named Xu Xian. One rainy day he lent his umbrella to a lady in white. That lady was in fact a white snake who had trained for a thousand years…",
  },
];

export const FAMILY_MESSAGES: Broadcast[] = [
  {
    id: "msg-wei-sunday",
    channel: "family",
    from: "Wei",
    titleZh: "阿伟留言",
    titleEn: "From Wei",
    scriptZh:
      "阿嫲，我係阿伟呀！我礼拜日嚟探你，仲会带你最钟意嘅叉烧包添！",
    scriptEn:
      "Ah Ma, I'll visit you this Sunday and bring your favourite char siew bao!",
  },
  {
    id: "msg-mei-water",
    channel: "family",
    from: "Mei",
    titleZh: "阿美留言",
    titleEn: "From Mei",
    scriptZh: "阿嫲，今日好热呀，记得饮多啲水，唔好晒太阳呀！",
    scriptEn: "Ah Ma, it's very hot today. Remember to drink more water and stay out of the sun!",
  },
];

/** Box voice confirmation after the "I'm OK" button. */
export const OK_CONFIRMATION_ZH = "收到！我同屋企人讲咗，你今日好好。";

export interface ScheduleSlot {
  time: string;
  channel: ChannelId;
  labelEn: string;
  labelZh: string;
}

export const SCHEDULE: ScheduleSlot[] = [
  { time: "8:00 am", channel: "news", labelEn: "Morning news", labelZh: "早晨新闻" },
  { time: "2:00 pm", channel: "stories", labelEn: "Afternoon story", labelZh: "下昼讲古" },
  { time: "7:00 pm", channel: "family", labelEn: "Family messages", labelZh: "家人留言" },
];

export const PAIRING_CODE = "RD4K7M";

export const LISTENER = { nameEn: "Ah Ma", nameZh: "阿嫲", dialect: "Cantonese 广东话" };
export const SENDER = { nameEn: "Wei", nameZh: "阿伟" };

/**
 * Mock "dialect rewrite": the MVP calls the LLM (src/lib/broadcast/llm.ts).
 * Here we match a few canned phrases and otherwise wrap the English.
 */
export function mockDialectPreview(english: string, senderZh: string = SENDER.nameZh): string {
  const text = english.trim();
  if (!text) return "";
  const lower = text.toLowerCase();
  const exact = FAMILY_MESSAGES.find((m) => m.scriptEn.toLowerCase() === lower);
  if (exact) return exact.scriptZh;
  const parts: string[] = [];
  if (/(visit|see you|come)/.test(lower)) parts.push("我好快嚟探你呀");
  if (/(eat|dinner|lunch|food)/.test(lower)) parts.push("记得食饭呀");
  if (/(water|drink|hot)/.test(lower)) parts.push("记得饮多啲水");
  if (/(love|miss)/.test(lower)) parts.push("我好挂住你");
  if (/(medicine|pill|doctor)/.test(lower)) parts.push("记得食药，睇医生唔好迟到");
  if (/(sleep|rest|night)/.test(lower)) parts.push("早啲休息");
  if (parts.length === 0) parts.push("有说话同你讲：「" + text + "」");
  return "阿嫲，我係" + senderZh + "呀！" + parts.join("，") + "！";
}
