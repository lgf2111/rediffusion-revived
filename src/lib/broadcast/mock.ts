import { Dialect, SourceItem, DialectScript } from "./types";

/**
 * Deterministic fallback when no GEMINI_API_KEY is set or all live models fail.
 * Not meant to be great dialect — just enough that the app runs end-to-end and
 * demos offline. Real dialect quality comes from the live model.
 */
export function mockRewrite(item: SourceItem, dialect: Dialect): DialectScript {
  const headline = item.title.trim() || "今日无特别消息";
  if (dialect === "cantonese") {
    return {
      title: "新闻 News",
      scriptChinese: `各位街坊，今日嘅消息係：${headline}。阿嫲阿公保重身体呀。`,
      scriptEnglish: `Neighbours, today's news: ${headline}. Take care, everyone.`,
    };
  }
  return {
    title: "新闻 News",
    scriptChinese: `各位厝边，今仔日个消息：${headline}。阿公阿嫲爱保重身体。`,
    scriptEnglish: `Neighbours, today's news: ${headline}. Please take care, everyone.`,
  };
}
