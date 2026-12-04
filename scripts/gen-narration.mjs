#!/usr/bin/env node
// Generate English narration clips for the demo video via Gemini TTS, the same
// proven path as scripts/pregenerate-audio.mjs (voice Charon). Writes WAVs into
// video/assets/voice/. Throttled to stay under the 10 req/min free-tier limit.
// Run: node scripts/gen-narration.mjs

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(root, "video", "assets", "voice");
mkdirSync(outDir, { recursive: true });

for (const line of readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
}
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) { console.error("No GEMINI_API_KEY"); process.exit(1); }

// Warm older storyteller: a lower, steady prebuilt voice. Charon reads as calm/mature.
const VOICE = "Charon";
const MODEL = "gemini-3.8-flash-tts";

const LINES = [
  ["n1", "For sixty years, this little brown box spoke Singapore's dialects."],
  ["n2", "Then, in nineteen seventy-nine, the dialect voices went quiet."],
  ["n3", "The seniors who think in Cantonese and Hokkien were left behind. By the radio, and by the apps that replaced it."],
  ["n4", "So we brought the box back. An old phone, on Ah Ma's shelf."],
  ["n5", "It just plays, like the old radio. She only listens. No app, no menus."],
  ["n6", "Family send a message from their phone. Ah Ma hears it in dialect."],
  ["n7", "One big button tells them she's okay."],
  ["n8", "In a country growing older, her language is back on the shelf."],
  ["n9", "Built with Kee-roh. Specs, steering, hooks, and property tests."],
  ["n10", "Rediffusion, revived."],
];

function wrapPcm(raw, mime) {
  if (mime.includes("wav") || raw.slice(0, 4).toString("ascii") === "RIFF") return raw;
  const rate = /rate=(\d+)/.exec(mime) ? parseInt(/rate=(\d+)/.exec(mime)[1], 10) : 24000;
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + raw.length, 4); h.write("WAVE", 8);
  h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(raw.length, 40);
  return Buffer.concat([h, raw]);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function gen(id, text, attempt = 1) {
  const out = path.join(outDir, id + ".wav");
  if (existsSync(out) && !process.env.FORCE) { console.log("skip", id); return; }
  // This TTS endpoint voices the whole `text`, so a style prefix gets read aloud
  // (verified: it spoke "Say warmly and gently..." in every clip). The Charon
  // prebuilt voice already reads calm/mature, so we send only the line itself.
  const prompt = text;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { languageCode: "en-US", voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
        },
      }),
    },
  );
  if (res.status === 429 && attempt <= 5) {
    console.log(`rate-limited ${id}, wait 20s (try ${attempt})`);
    await sleep(20000);
    return gen(id, text, attempt + 1);
  }
  if (!res.ok) { console.error("FAIL", id, res.status, (await res.text()).slice(0, 140)); return; }
  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!part?.data) { console.error("FAIL", id, "no audio"); return; }
  writeFileSync(out, wrapPcm(Buffer.from(part.data, "base64"), part.mimeType ?? "audio/wav"));
  console.log("wrote", id + ".wav");
}

for (const [id, text] of LINES) {
  await gen(id, text);
  await sleep(7000); // ~8-9 req/min, under the 10/min free-tier cap
}
console.log("done. narration in video/assets/voice/");
