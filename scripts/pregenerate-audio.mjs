#!/usr/bin/env node
// Pre-generate demo audio into public/audio/ so the box plays INSTANT local MP3s
// (no per-request Gemini call, no serverless timeout, works on iOS Safari).
// Run once: `node scripts/pregenerate-audio.mjs`. Commit the resulting files.
//
// Reads GEMINI_API_KEY from .env.local. Generates one WAV per fixed demo script.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(root, "public", "audio");
mkdirSync(outDir, { recursive: true });

// load key
try {
  for (const line of readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
} catch {}
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) {
  console.error("No GEMINI_API_KEY in .env.local");
  process.exit(1);
}

// The fixed demo scripts (id -> {text, dialect}). Mirror of src/lib/mock/data.ts
// plus the OK confirmation. Keep ids in sync with the client manifest.
const CLIPS = [
  { id: "news-weather", dialect: "cantonese", text: "各位街坊，早晨！天气报告话今日下昼可能有雷雨。阿嫲出街记得带遮，行路慢慢嚟，小心地滑呀。" },
  { id: "news-scam", dialect: "cantonese", text: "阿嫲，如果有人打电话嚟，话自己係警察或者银行，叫你过数，千祈唔好信呀！即刻收线，打畀屋企人先。" },
  { id: "news-haze", dialect: "cantonese", text: "今日空气质素一般。如果觉得眼痕或者咳，就留喺屋企，闩埋窗，饮多啲水。" },
  { id: "news-dengue", dialect: "cantonese", text: "各位街坊，天气又热又湿，最啱蚊生仔。阿嫲记得隔几日倒清啲花盆底同水桶嘅积水，唔好畀蚊有地方生。" },
  { id: "news-heat", dialect: "cantonese", text: "今日天气几热。阿嫲出街记得戴帽，行路揾阴凉嘅地方唞下，口渴之前就饮水，唔好等到晕先至饮。" },
  { id: "news-kopi", dialect: "cantonese", text: "讲开又讲，饮咖啡乌少少糖，对身体好啲。阿嫲去咖啡店同人倾下偈，行多两步，开心啲，身体都精神啲。" },
  { id: "story-white-snake", dialect: "cantonese", text: "话说当年杭州西湖边，有个书生叫许仙。有一日落大雨，佢将把遮借咗畀一位白衣女子。呢位女子，原来係修炼咗一千年嘅白蛇……" },
  { id: "story-chang-e", dialect: "cantonese", text: "好耐好耐之前，天上有十个太阳，晒到大地焦晒。有个大英雄叫后羿，射落九个太阳，救咗好多人。佢嘅老婆嫦娥，后来食咗仙丹，一路飞上月亮，住喺广寒宫度……" },
  { id: "story-ox-boy", dialect: "cantonese", text: "有个后生仔叫牛郎，日日同一只老牛做工。有一日，佢遇到天上落凡嘅织女，两个人情投意合，结咗婚。点知王母娘娘唔畀，用银河将佢哋分开，一年净係七月初七先至见得一次面……" },
  { id: "msg-wei-sunday", dialect: "cantonese", text: "阿嫲，我係阿伟呀！我礼拜日嚟探你，仲会带你最钟意嘅叉烧包添！" },
  { id: "msg-mei-water", dialect: "cantonese", text: "阿嫲，今日好热呀，记得饮多啲水，唔好晒太阳呀！" },
  { id: "ok-confirm", dialect: "cantonese", text: "收到！我同屋企人讲咗，你今日好好。" },
];

const TTS_MODEL = "gemini-3.8-flash-tts";
const VOICE = "Charon";

function wrapPcm(raw, mime) {
  if (mime.includes("wav") || raw.slice(0, 4).toString("ascii") === "RIFF") return raw;
  const rate = (/rate=(\d+)/.exec(mime) || [])[1] ? parseInt(/rate=(\d+)/.exec(mime)[1], 10) : 24000;
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + raw.length, 4); h.write("WAVE", 8);
  h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(raw.length, 40);
  return Buffer.concat([h, raw]);
}

async function gen(clip) {
  const out = path.join(outDir, clip.id + ".wav");
  if (existsSync(out) && !process.env.FORCE) {
    console.log("skip (exists):", clip.id);
    return;
  }
  // Content only — a spoken instruction gets read aloud. languageCode steers Cantonese.
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: clip.text }] }],
        generationConfig: { responseModalities: ["AUDIO"], speechConfig: { languageCode: "yue-HK", voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } },
      }),
    },
  );
  if (!res.ok) {
    console.error("FAIL", clip.id, res.status, (await res.text()).slice(0, 120));
    return;
  }
  const data = await res.json();
  const part = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!part?.data) {
    console.error("FAIL", clip.id, "no audio");
    return;
  }
  const wav = wrapPcm(Buffer.from(part.data, "base64"), part.mimeType ?? "audio/wav");
  writeFileSync(out, wav);
  console.log("wrote", clip.id + ".wav", (wav.length / 1024).toFixed(0) + "KB");
}

for (const c of CLIPS) {
  await gen(c);
}
console.log("done. audio in public/audio/");
