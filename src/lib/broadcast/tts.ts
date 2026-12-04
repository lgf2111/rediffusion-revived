// Client-side voice for broadcast scripts. Playback tiers, in order:
//   1. Pre-generated static clip in /audio/<id>.mp3 (INSTANT, offline, iOS-safe ,
//      the <audio> is created and played synchronously inside the user's tap, so
//      Safari doesn't block it). This is the demo's primary path.
//   2. Live /api/tts (Gemini WAV) for dynamically-generated content with no clip.
//   3. Browser Web Speech zh-HK (robotic fallback).
// Supports play / pause / resume / stop and reports playing state so the box's
// Listen control is a real play/pause toggle.

import type { Dialect } from "@/lib/broadcast/types";

type Listener = (playing: boolean) => void;
type EndListener = () => void;

let audioEl: HTMLAudioElement | null = null;
let currentUrl: string | null = null; // object URL to revoke (live tts only)
let currentKey: string | null = null;
const listeners = new Set<Listener>();
const endListeners = new Set<EndListener>();

// Ids that have a committed static clip in public/audio/. Keep in sync with
// scripts/pregenerate-audio.mjs.
const STATIC_CLIPS = new Set([
  "news-weather",
  "news-scam",
  "news-haze",
  "news-dengue",
  "news-heat",
  "news-kopi",
  "story-white-snake",
  "story-chang-e",
  "story-ox-boy",
  "msg-wei-sunday",
  "msg-mei-water",
  "ok-confirm",
]);

function emit(playing: boolean) {
  listeners.forEach((l) => l(playing));
}
export function onVoiceState(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
/** Fires when a clip plays all the way to its end (not on pause/stop), so the
 *  box can auto-advance to the next item and keep the station playing. */
export function onEnded(l: EndListener): () => void {
  endListeners.add(l);
  return () => endListeners.delete(l);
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

function play(el: HTMLAudioElement, key: string) {
  audioEl = el;
  currentKey = key;
  el.onended = () => {
    emit(false);
    teardownAudio();
    endListeners.forEach((l) => l());
  };
  el.onplay = () => emit(true);
  el.onpause = () => emit(isSpeaking());
  el.play().then(() => emit(true)).catch(() => emit(false));
}

/**
 * Play (or resume) a broadcast. If `id` has a pre-generated clip, play it
 * directly (created synchronously, so iOS allows it inside the tap). Otherwise
 * fall back to live /api/tts, then Web Speech.
 */
export function playScript(scriptChinese: string, dialect: Dialect = "cantonese", id?: string, offsetSec = 0): void {
  const text = scriptChinese.trim();
  const key = id || dialect + "::" + text;

  // Resume same clip if paused.
  if (audioEl && currentKey === key && audioEl.paused) {
    audioEl.play().then(() => emit(true)).catch(() => {});
    return;
  }
  stop();

  // Tier 1: static clip, played synchronously (no await before play()).
  if (id && STATIC_CLIPS.has(id)) {
    const el = new Audio(`/audio/${id}.mp3`);
    // Join mid-broadcast so the station feels live, not restarted. Seek once
    // metadata (duration) is known; clamp so we never seek past the end.
    if (offsetSec > 0) {
      const seek = () => {
        const d = el.duration;
        el.currentTime = Number.isFinite(d) && d > 0 ? Math.min(offsetSec, d - 0.25) : offsetSec;
      };
      if (el.readyState >= 1) seek();
      else el.addEventListener("loadedmetadata", seek, { once: true });
    }
    play(el, key);
    return;
  }

  // Tier 2: live /api/tts (ok off the critical iOS path; dynamic content only).
  if (text) {
    fetch("/api/tts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, dialect }),
    })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error("tts " + r.status))))
      .then((blob) => {
        currentUrl = URL.createObjectURL(blob);
        play(new Audio(currentUrl), key);
      })
      .catch(() => speakWebSpeech(text, dialect));
  }
}

function speakWebSpeech(text: string, dialect: Dialect): void {
  const s = synth();
  if (!s) return;
  const voice = pickVoice(s, dialect);
  if (!voice) return;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.9;
  u.onend = () => {
    emit(false);
    endListeners.forEach((l) => l());
  };
  u.onerror = () => emit(false);
  s.speak(u);
  emit(true);
}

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

/** Toggle play/pause. Returns nothing; state is reported via onVoiceState. */
export function toggle(scriptChinese: string, dialect: Dialect = "cantonese", id?: string): void {
  if (isSpeaking()) {
    pause();
    return;
  }
  playScript(scriptChinese, dialect, id);
}

export function stop(): void {
  teardownAudio();
  synth()?.cancel();
  emit(false);
}

export const stopSpeaking = stop;
export function canSpeak(): boolean {
  return true;
}
