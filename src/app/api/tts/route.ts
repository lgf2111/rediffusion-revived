import { NextRequest, NextResponse } from "next/server";

// High-quality server-side voice via Gemini TTS. Returns a WAV the browser can
// play, which sounds far warmer than the robotic zh-HK Web Speech voice.
// Falls back (404) so the client can use Web Speech if this is unavailable.

const TTS_MODELS = ["gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview"];
// Warm, lower storyteller voices read the dialect characters.
const VOICE = { cantonese: "Charon", hokkien: "Charon" } as const;

export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: "no key" }, { status: 404 });

  let body: { text?: string; dialect?: "cantonese" | "hokkien" };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad body" }, { status: 400 });
  }
  const text = (body.text ?? "").trim();
  if (!text) return NextResponse.json({ error: "no text" }, { status: 400 });
  const voiceName = VOICE[body.dialect === "hokkien" ? "hokkien" : "cantonese"];

  // Steer pronunciation toward the dialect; TTS otherwise defaults to Mandarin.
  const prompt =
    (body.dialect === "hokkien"
      ? "Read this aloud in Singapore Hokkien (Southern Min), warm elderly-radio storyteller tone: "
      : "Read this aloud in Cantonese (广东话), warm elderly-radio storyteller tone: ") + text;

  const payload = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
    },
  });

  for (const model of TTS_MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
        { method: "POST", headers: { "Content-Type": "application/json" }, body: payload },
      );
      if (!res.ok) continue;
      const data = await res.json();
      const part = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!part?.data) continue;
      // Gemini returns raw PCM (L16 24kHz) as base64 under an audio/* mime, or a WAV.
      const mime: string = part.mimeType ?? "audio/wav";
      const raw = Buffer.from(part.data, "base64");
      const wav = mime.includes("wav") || mime.includes("L16") === false ? maybeWrap(raw, mime) : raw;
      return new NextResponse(new Uint8Array(wav), {
        headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" },
      });
    } catch {
      // try next model
    }
  }
  return NextResponse.json({ error: "tts unavailable" }, { status: 404 });
}

/** Wrap raw PCM (audio/L16;rate=24000) in a WAV header; pass through real WAV. */
function maybeWrap(raw: Buffer, mime: string): Buffer {
  if (mime.includes("wav") || raw.slice(0, 4).toString("ascii") === "RIFF") return raw;
  const rateMatch = /rate=(\d+)/.exec(mime);
  const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + raw.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(raw.length, 40);
  return Buffer.concat([header, raw]);
}
