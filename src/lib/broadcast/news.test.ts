import { describe, it, expect } from "vitest";
import { parseRss, CANNED_HEADLINES } from "./news";

const SAMPLE = `<?xml version="1.0"?>
<rss><channel>
  <item><title>Thundery showers this afternoon</title><description>&lt;p&gt;Rain expected.&lt;/p&gt;</description></item>
  <item><title>Hawker centre opens in AMK</title><description>Cheaper stalls.</description></item>
  <item><title></title><description>empty title should be dropped</description></item>
</channel></rss>`;

describe("parseRss", () => {
  it("extracts titles and strips HTML from summaries", () => {
    const items = parseRss(SAMPLE);
    expect(items).toHaveLength(2);
    expect(items[0].title).toBe("Thundery showers this afternoon");
    expect(items[0].summary).toBe("Rain expected.");
  });

  it("respects the limit", () => {
    expect(parseRss(SAMPLE, 1)).toHaveLength(1);
  });

  it("returns [] on junk input rather than throwing", () => {
    expect(parseRss("not xml at all")).toEqual([]);
  });
});

describe("canned fallback", () => {
  it("always has at least one usable headline", () => {
    expect(CANNED_HEADLINES.length).toBeGreaterThan(0);
    expect(CANNED_HEADLINES.every((h) => h.title.length > 0)).toBe(true);
  });
});
