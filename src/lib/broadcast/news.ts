import { XMLParser } from "fast-xml-parser";
import { SourceItem } from "./types";

/** CNA (Channel NewsAsia) Singapore news RSS — no API key required. */
const SG_RSS = "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml";

/** Offline fallback so a demo always works. Kept short and realistic. */
export const CANNED_HEADLINES: SourceItem[] = [
  { title: "Heavy thundery showers expected across Singapore this afternoon", advisory: true },
  { title: "Police warn of scam calls impersonating government officials targeting seniors", advisory: true },
  { title: "New hawker centre opens in Ang Mo Kio with lower-priced stalls" },
];

interface RssItem {
  title?: string | { "#text"?: string };
  description?: string;
}

function asText(v: unknown): string {
  if (typeof v === "string") return v;
  if (v && typeof v === "object" && "#text" in (v as Record<string, unknown>)) {
    return String((v as Record<string, unknown>)["#text"] ?? "");
  }
  return "";
}

/** Parse an RSS XML string into SourceItems. Pure, so it's unit-testable. */
export function parseRss(xml: string, limit = 5): SourceItem[] {
  const parser = new XMLParser({ ignoreAttributes: true });
  const doc = parser.parse(xml);
  const rawItems: RssItem[] = doc?.rss?.channel?.item ?? [];
  const items = (Array.isArray(rawItems) ? rawItems : [rawItems])
    .map((it) => ({
      title: asText(it.title).trim(),
      summary: stripHtml(asText(it.description)).trim() || undefined,
    }))
    .filter((it) => it.title.length > 0)
    .slice(0, limit);
  return items;
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
}

export async function fetchHeadlines(limit = 5): Promise<SourceItem[]> {
  try {
    const res = await fetch(SG_RSS, { headers: { "User-Agent": "RediffusionRevived/1.0" } });
    if (!res.ok) throw new Error(`RSS HTTP ${res.status}`);
    const xml = await res.text();
    const items = parseRss(xml, limit);
    return items.length > 0 ? items : CANNED_HEADLINES;
  } catch (err) {
    console.warn("[news] RSS failed, using canned headlines:", err);
    return CANNED_HEADLINES;
  }
}
