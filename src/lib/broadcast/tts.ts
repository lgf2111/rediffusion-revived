// Client-side voice for broadcast scripts. Speaks the written-Cantonese
// `scriptChinese` with the browser's zh-HK voice when one exists, and no-ops
// gracefully otherwise. Audio needs a user gesture to start, so callers must
// invoke this from a click/tap handler (knob, Send, Listen).
//
// This is the demo/family-side voice. The box phone (Chrome 55) has no usable
// speech synthesis and plays pre-generated audio files instead (tech.md).

import type { Dialect } from "@/lib/broadcast/types";

function synth(): SpeechSynthesis | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  return window.speechSynthesis;
}

/** Pick the best available voice for the dialect, or null if none fits. */
function pickVoice(s: SpeechSynthesis, dialect: Dialect): SpeechSynthesisVoice | null {
  const voices = s.getVoices();
  if (voices.length === 0) return null;
  // Cantonese first: a real zh-HK / Cantonese voice is the whole point.
  const cantonese =
    voices.find((v) => v.lang === "zh-HK") ||
    voices.find((v) => /yue|HK|cantonese|粵|粤/i.test(v.lang + " " + v.name));
  if (dialect === "cantonese" && cantonese) return cantonese;
  if (dialect === "hokkien") {
    // No browser ships a Hokkien voice; a zh-TW/zh voice is the closest read of
    // the Chinese characters. Pre-generated MERaLiON clips cover real Hokkien.
    const tw = voices.find((v) => /zh-TW|zh-Hant/i.test(v.lang));
    if (tw) return tw;
  }
  // Fall back to any Chinese voice (reads the characters), else give up.
  return cantonese || voices.find((v) => /^zh/i.test(v.lang)) || null;
}

/**
 * Speak a broadcast script. Returns true if speech actually started.
 * Must be called from a user gesture handler so the browser allows audio.
 */
export function speakScript(scriptChinese: string, dialect: Dialect = "cantonese"): boolean {
  const s = synth();
  const text = scriptChinese.trim();
  if (!s || !text) return false;
  const voice = pickVoice(s, dialect);
  if (!voice) return false;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.9; // a touch slower, closer to a storyteller's pace
  s.speak(u);
  return true;
}

/** True when a voice capable of reading the script exists right now. */
export function canSpeak(dialect: Dialect = "cantonese"): boolean {
  const s = synth();
  return !!s && pickVoice(s, dialect) !== null;
}

export function stopSpeaking(): void {
  synth()?.cancel();
}
