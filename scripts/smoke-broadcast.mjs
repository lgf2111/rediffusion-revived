#!/usr/bin/env node
// Live smoke test of the broadcast pipeline: real RSS + real Gemini.
// Loads GEMINI_API_KEY from .env.local, fetches a headline, rewrites to both dialects.
import { readFileSync } from "node:fs";

try {
  const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  for (const line of env.split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) process.env[m[1]] = m[2].trim();
  }
} catch {
  console.log("(no .env.local; pipeline will use mock)");
}

const { fetchHeadlines } = await import("../src/lib/broadcast/news.ts").catch(() => ({}));
const { rewriteToDialect } = await import("../src/lib/broadcast/llm.ts").catch(() => ({}));

if (!fetchHeadlines || !rewriteToDialect) {
  // ts files can't be imported by bare node; run via `npx tsx scripts/smoke-broadcast.mjs`
  console.error("Run with: npx tsx scripts/smoke-broadcast.mjs");
  process.exit(1);
}

const headlines = await fetchHeadlines(1);
console.log("Headline:", headlines[0].title, "\n");
for (const dialect of ["cantonese", "hokkien"]) {
  const r = await rewriteToDialect(headlines[0], dialect);
  console.log(`=== ${dialect} (model: ${r.model}) ===`);
  console.log(r.title);
  console.log(r.scriptChinese);
  console.log(r.scriptEnglish, "\n");
}
