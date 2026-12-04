// UI chrome strings for the demo landing and the family phone. Small, flat
// dictionary on purpose (no i18n framework): the box itself stays bilingual
// always (senior-ux rule), so only the surrounding chrome switches language.
//
// "lang" is the chosen chrome language: "en" (English), "cn" (简体字,
// Simplified), or "tw" (繁体字, Traditional — generated from Simplified via
// opencc-js so we maintain one Chinese source). The box itself stays bilingual.

import * as OpenCC from "opencc-js";

export type ChromeLang = "en" | "cn" | "tw";

export interface Strings {
  // Brand wordmark (丽的呼声 / 麗的呼聲 — converted for tw)
  brand: string;
  // Landing masthead
  tagline: string;
  intro: string;
  ghost: string;
  // Scenario picker
  scenarioTitle: string;
  demoTitle: string;
  demoBody: string;
  demoCta: string;
  setupTitle: string;
  setupBody: string;
  setupBox: string;
  setupPhone: string;
  // Feature strip
  feat1Title: string;
  feat1Body: string;
  feat2Title: string;
  feat2Body: string;
  feat3Title: string;
  feat3Body: string;
  // Demo stage captions
  boxCaption: string;
  boxHint: string;
  phoneCaption: string;
  phoneHint: string;
  hearsLabel: string;
  tuneIn: string;
  connecting: string;
  speakToggle: string;
  // Family app
  famCheckinKicker: string;
  famCheckedIn: (name: string, at: string) => string;
  famFine: string;
  famNotYet: string;
  famNotYetBody: (name: string) => string;
  famComposerTitle: (name: string) => string;
  famComposerHint: (dialect: string) => string;
  famPlaceholder: string;
  famPreviewLabel: (dialect: string) => string;
  famSend: (name: string) => string;
  famSending: (dialect: string) => string;
  famChannelTitle: string;
  famPlayingOnBox: (dialect: string) => string;
  famScheduleTitle: string;
  famPairTitle: string;
  famPairHint: string;
  famPairExpires: string;
  famFooter: string;
  // Language toggle
  langLabel: string;
}

const EN: Strings = {
  brand: "丽的呼声",
  tagline: "The radio that still speaks Ah Ma's language.",
  intro:
    "From 1949 to 2012, Singapore's wired Rediffusion box brought news and dialect storytelling into 500,000 homes. After the 1979 Speak Mandarin Campaign the dialect shows went quiet. We brought the box back as an old phone on Ah Ma's shelf: one knob, one big button, and AI voices in Cantonese and Hokkien.",
  ghost: "~ ghost voices from the wire ~",
  scenarioTitle: "Two ways to try it",
  demoTitle: "Demo mode",
  demoBody: "Everything is already set up. Tap the knob, press I'm OK, send a message — it all works right now.",
  demoCta: "Try the live demo",
  setupTitle: "Set it up yourself",
  setupBody: "Open each device on its own, the way a real family would: the box on Ah Ma's shelf, the phone in your hand.",
  setupBox: "Open the box",
  setupPhone: "Open the phone",
  feat1Title: "It plays by itself",
  feat1Body: "8am news, 2pm story, 7pm family messages. No app, no menus, no login.",
  feat2Title: "One knob, one button",
  feat2Body: "Turn for News · Stories · Family. Press I'm OK for the daily check-in.",
  feat3Title: "Family does the setup",
  feat3Body: "Type in English. Ah Ma hears it in dialect. Miss a check-in and the family is told.",
  boxCaption: "Ah Ma's Rediffusion box",
  boxHint: "Tap or twist the knob · press I'm OK",
  phoneCaption: "Grandchild's phone",
  phoneHint: "Send a message and watch the box",
  hearsLabel: "What Ah Ma hears",
  tuneIn: "Tune in to live news",
  connecting: "Connecting…",
  speakToggle: "Speak in Cantonese (uses your browser's zh-HK voice if it has one)",
  famCheckinKicker: "Today's check-in",
  famCheckedIn: (name, at) => `${name} pressed I'm OK at ${at}`,
  famFine: "She's fine today.",
  famNotYet: "Not yet",
  famNotYetBody: (name) => `${name} hasn't pressed I'm OK. We'll alert you if there's no check-in by 11:00am.`,
  famComposerTitle: (name) => `Send a message to ${name}'s radio`,
  famComposerHint: (dialect) => `Type in English. She hears it in ${dialect} after a chime.`,
  famPlaceholder: "e.g. I'll visit you this Sunday!",
  famPreviewLabel: (dialect) => `Preview · ${dialect} (the box speaks the AI version)`,
  famSend: (name) => `Send to ${name}'s radio`,
  famSending: (dialect) => `Rewriting in ${dialect}…`,
  famChannelTitle: "On the Family channel",
  famPlayingOnBox: (dialect) => `Playing on the box · ${dialect}`,
  famScheduleTitle: "Daily schedule",
  famPairTitle: "Pair a box",
  famPairHint: "Open the box once and enter this code, or scan the QR.",
  famPairExpires: "Expires in 10 min (mock)",
  famFooter: "Mockup · sample data · no account needed",
  langLabel: "Language",
};

const ZH: Strings = {
  brand: "丽的呼声",
  tagline: "依然讲阿嫲乡音的那部收音机。",
  intro:
    "从1949到2012年，新加坡的丽的呼声有线广播把新闻和方言讲古送进五十万个家庭。1979年讲华语运动之后，方言节目静了下来。我们把这部收音机变回阿嫲书架上的一部旧手机：一个旋钮、一个大按钮，用AI声音讲广东话和福建话。",
  ghost: "～ 线上的旧日声音 ～",
  scenarioTitle: "两种体验方式",
  demoTitle: "演示模式",
  demoBody: "一切都已设置好。转旋钮、按「我好好」、发留言——现在就能用。",
  demoCta: "试试实时演示",
  setupTitle: "自己来设置",
  setupBody: "像真实家庭那样分别打开两部设备：收音机放在阿嫲书架上，手机握在你手里。",
  setupBox: "打开收音机",
  setupPhone: "打开手机",
  feat1Title: "它自己会播",
  feat1Body: "早上八点新闻、下午两点讲古、晚上七点家人留言。无需应用、无菜单、无登录。",
  feat2Title: "一个旋钮，一个按钮",
  feat2Body: "转到 新闻 · 讲古 · 家人。按「我好好」完成每日报平安。",
  feat3Title: "家人负责设置",
  feat3Body: "用英文打字，阿嫲听到的是方言。错过报平安，家人会收到通知。",
  boxCaption: "阿嫲的丽的呼声收音机",
  boxHint: "点一下或转动旋钮 · 按「我好好」",
  phoneCaption: "孙儿的手机",
  phoneHint: "发一条留言，看收音机的反应",
  hearsLabel: "阿嫲听到的",
  tuneIn: "收听实时新闻",
  connecting: "连接中…",
  speakToggle: "用广东话朗读（如浏览器有 zh-HK 语音）",
  famCheckinKicker: "今日报平安",
  famCheckedIn: (name, at) => `${name} 在 ${at} 按了「我好好」`,
  famFine: "我好好 · 她今日平安。",
  famNotYet: "还未报平安",
  famNotYetBody: (name) => `${name} 还未按「我好好」。若到上午11点还没报平安，我们会通知你。`,
  famComposerTitle: (name) => `给 ${name} 的收音机发留言`,
  famComposerHint: (dialect) => `用英文打字。钟声响过后，她会听到${dialect}的版本。`,
  famPlaceholder: "例如：这个星期天我来看你！",
  famPreviewLabel: (dialect) => `预览 · ${dialect}（收音机会读AI改写的版本）`,
  famSend: (name) => `发送到 ${name} 的收音机`,
  famSending: (dialect) => `正在改写成${dialect}…`,
  famChannelTitle: "家人频道",
  famPlayingOnBox: (dialect) => `正在收音机上播放 · ${dialect}`,
  famScheduleTitle: "每日节目表",
  famPairTitle: "配对一部收音机",
  famPairHint: "打开收音机一次，输入此代码，或扫描二维码。",
  famPairExpires: "10分钟后失效（演示）",
  famFooter: "演示 · 示例数据 · 无需账号",
  langLabel: "语言",
};

// Convert the Simplified (cn) strings to Traditional (tw) once, lazily.
const toTw = OpenCC.Converter({ from: "cn", to: "tw" });

function convertStrings(src: Strings, conv: (s: string) => string): Strings {
  const out = {} as Record<string, unknown>;
  for (const [k, v] of Object.entries(src)) {
    if (typeof v === "string") out[k] = conv(v);
    else if (typeof v === "function") {
      // wrap: convert the function's string output
      out[k] = (...args: unknown[]) => conv((v as (...a: unknown[]) => string)(...args));
    } else out[k] = v;
  }
  return out as unknown as Strings;
}

let TW: Strings | null = null;

export function strings(lang: ChromeLang): Strings {
  if (lang === "en") return EN;
  if (lang === "cn") return ZH;
  if (!TW) TW = convertStrings(ZH, toTw);
  return TW;
}
