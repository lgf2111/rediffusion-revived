// Generated sound effects (Web Audio). No recorded or copyrighted audio.
// Every function is a no-op when audio isn't available.

type Ctx = AudioContext;
let ctx: Ctx | null = null;

function getCtx(): Ctx | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const w = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const C = w.AudioContext || w.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.25) {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Mechanical detent click for the channel knob. */
export function playClick() {
  const c = getCtx();
  if (!c) return;
  const len = Math.floor(c.sampleRate * 0.03);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 2200;
  const gain = c.createGain();
  gain.gain.value = 0.9;
  src.connect(filter).connect(gain).connect(c.destination);
  src.start();
  tone(180, 0, 0.06, "square", 0.05);
}

/** Two-note "ding-dong" before a family message. */
export function playChime() {
  tone(988, 0, 0.9, "sine", 0.3);
  tone(784, 0.45, 1.2, "sine", 0.3);
}

/** Warm rising triad for "I'm OK". */
export function playOk() {
  tone(523, 0, 0.35, "triangle", 0.25);
  tone(659, 0.12, 0.35, "triangle", 0.25);
  tone(784, 0.24, 0.6, "triangle", 0.25);
}

/** Soft valve-radio warm-up hum, stand-in for broadcast audio. */
export function playTuneIn() {
  tone(220, 0, 0.5, "sine", 0.08);
  tone(330, 0.05, 0.4, "sine", 0.05);
}

/** Brief two-note station ident between looping News/Stories items, so the loop
 *  reads as scheduled programming rather than a tape restart. Shorter and
 *  softer than the family chime. */
export function playIdent() {
  tone(659, 0, 0.5, "sine", 0.16);
  tone(880, 0.18, 0.6, "sine", 0.14);
}

/** Speak a Cantonese script with the browser's zh-HK voice, if one exists. */
export function speakCantonese(text: string): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const voice =
    voices.find((v) => v.lang === "zh-HK") ||
    voices.find((v) => /yue|HK|Cantonese|粵/i.test(v.lang + v.name));
  if (!voice) return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.9;
  synth.speak(u);
  return true;
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
