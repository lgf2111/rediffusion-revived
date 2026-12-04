// Client-side voice for broadcast scripts. Two tiers:
//   1. High quality: POST /api/tts -> Gemini WAV, played via an <audio> element.
//   2. Fallback: the browser's zh-HK Web Speech voice (robotic but free/offline).
// Both support pause/resume/stop and report playing state, so the box's Listen
// control can be a real play/pause toggle. Audio needs a user gesture to start,
// so callers must invoke play() from a click/tap handler.

import type { Dialect } from "@/lib/broadcast/types";

type Listener = (playing: boolean) => void;

let audioEl: HTMLAudioElement | null = null;
let currentUrl: string | null = null;
let currentKey: string | null = null; // text+dialect, so we can resume the same clip
const listeners = new Set<Listener>();

function emit(playing: boolean) {
  listeners.forEach((l) => l(playing));
}

export function onVoiceState(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function isSpeaking(): boolean {
  if (audioEl && !audioEl.paused) return true;
  const s = synth();
  return !!s && s.speaking && !s.paused;
}

function synth(): SpeechSynthesis | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  return window.speechSynthesis;
}

function pickVoice(s: SpeechSynthesis, dialect: Dialect): SpeechSynthesisVoice | null {
  const voices = s.getVoices();
  if (voices.length === 0) return null;
  const cantonese =
    voices.find((v) => v.lang === "zh-HK") ||
    voices.find((v) => /yue|HK|cantonese|粵|粤/i.test(v.lang + " " + v.name));
  if (dialect === "cantonese" && cantonese) return cantonese;
  if (dialect === "hokkien") {
    const tw = voices.find((v) => /zh-TW|zh-Hant/i.test(v.lang));
    if (tw) return tw;
  }
  return cantonese || voices.find((v) => /^zh/i.test(v.lang)) || null;
}

function speakWebSpeech(text: string, dialect: Dialect): boolean {
  const s = synth();
  if (!s) return false;
  const voice = pickVoice(s, dialect);
  if (!voice) return false;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.9;
  u.onend = () => emit(false);
  u.onerror = () => emit(false);
  s.speak(u);
  emit(true);
  return true;
}

function teardownAudio() {
  if (audioEl) {
    audioEl.pause();
    audioEl.src = "";
    audioEl = null;
  }
  if (currentUrl) {
    URL.revokeObjectURL(currentUrl);
    currentUrl = null;
  }
  currentKey = null;
}

/**
 * Play (or resume) a dialect script. Tries the high-quality server voice first,
 * falls back to Web Speech. Returns a promise that resolves true if audio started.
 */
export async function playScript(scriptChinese: string, dialect: Dialect = "cantonese"): Promise<boolean> {
  const text = scriptChinese.trim();
  if (!text) return false;
  const key = dialect + "::" + text;

  // Resume the same clip if it's just paused.
  if (audioEl && currentKey === key && audioEl.paused) {
    await audioEl.play().catch(() => {});
    emit(!audioEl.paused);
    return !audioEl.paused;
  }

  stop(); // anything else playing stops

  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, dialect }),
    });
    if (res.ok) {
      const blob = await res.blob();
      currentUrl = URL.createObjectURL(blob);
      currentKey = key;
      audioEl = new Audio(currentUrl);
      audioEl.onended = () => {
        emit(false);
        teardownAudio();
      };
      audioEl.onpause = () => emit(isSpeaking());
      audioEl.onplay = () => emit(true);
      await audioEl.play();
      return true;
    }
  } catch {
    // fall through to Web Speech
  }
  return speakWebSpeech(text, dialect);
}

/** Pause whatever is playing (resumable via playScript with the same text). */
export function pause(): void {
  if (audioEl && !audioEl.paused) {
    audioEl.pause();
    emit(false);
    return;
  }
  const s = synth();
  if (s && s.speaking && !s.paused) {
    s.pause();
    emit(false);
  }
}

/** Toggle play/pause for a given script. Returns the new playing state. */
export async function toggle(scriptChinese: string, dialect: Dialect = "cantonese"): Promise<boolean> {
  if (isSpeaking()) {
    pause();
    return false;
  }
  return playScript(scriptChinese, dialect);
}

/** Stop and reset (used when switching channels/messages). */
export function stop(): void {
  teardownAudio();
  synth()?.cancel();
  emit(false);
}

/** Legacy name kept for existing callers. */
export const speakScript = (t: string, d: Dialect = "cantonese"): boolean => {
  void playScript(t, d);
  return true;
};
export const stopSpeaking = stop;
export function canSpeak(): boolean {
  // Server TTS is the primary path; assume available (route 404s -> Web Speech).
  return true;
}
