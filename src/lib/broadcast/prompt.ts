import { Dialect, SourceItem, DialectScript, MAX_SCRIPT_CHARS } from "./types";

/**
 * Dialect writing conventions, mirroring .kiro/steering/dialect-voice.md.
 * These marker characters are what we both instruct and (loosely) check for.
 */
export const DIALECT_RULES: Record<Dialect, { name: string; markers: string[]; note: string }> = {
  cantonese: {
    name: "written Cantonese (广东话)",
    markers: ["係", "唔", "嘅", "咗", "喺", "嚟"],
    note: "Use natural written Cantonese as spoken in Singapore/HK, NOT Mandarin. Suitable for a zh-HK voice.",
  },
  hokkien: {
    name: "Singapore Hokkien in Chinese characters (福建话)",
    markers: ["食", "啉", "落雨", "无", "佗", "厝"],
    note: "Use Singapore Hokkien (Southern Min) written in Chinese characters, as the MERaLiON model expects. Malay/English loanwords common in Singapore are fine.",
  },
};

/**
 * Build the LLM prompt. Pure function: same inputs -> same prompt.
 * Enforces the length cap and asks for both Chinese and English scripts.
 */
export function buildPrompt(item: SourceItem, dialect: Dialect): string {
  const rule = DIALECT_RULES[dialect];
  const source = [item.title, item.summary].filter(Boolean).join(" — ");
  const advisory = item.advisory
    ? "\nThis is an ADVISORY (weather/health/scam): do NOT invent facts. Keep all numbers, dates and place names exactly as given."
    : "";
  return [
    "You are a warm 1960s Rediffusion radio storyteller speaking to an elderly Singaporean listener.",
    `Rewrite the item below as a short spoken broadcast in ${rule.name}.`,
    rule.note,
    `Keep the spoken script to at most ${MAX_SCRIPT_CHARS} Chinese characters (about 60 seconds). One idea per sentence. Address the listener warmly (阿嫲/阿公/各位街坊).`,
    advisory,
    "",
    "Return STRICT JSON with exactly these keys and nothing else:",
    '{"title": "<=12 char bilingual channel title", "scriptChinese": "the dialect script", "scriptEnglish": "faithful English translation"}',
    "",
    `ITEM: ${source}`,
  ]
    .filter((l) => l !== "")
    .join("\n");
}

/** Parse the model's JSON (tolerant of code fences / stray text). */
export function parseScript(raw: string): DialectScript {
  const cleaned = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("no JSON object in model output");
  const obj = JSON.parse(cleaned.slice(start, end + 1));
  if (
    typeof obj.title !== "string" ||
    typeof obj.scriptChinese !== "string" ||
    typeof obj.scriptEnglish !== "string"
  ) {
    throw new Error("missing required script fields");
  }
  return {
    title: obj.title.trim(),
    scriptChinese: obj.scriptChinese.trim(),
    scriptEnglish: obj.scriptEnglish.trim(),
  };
}
