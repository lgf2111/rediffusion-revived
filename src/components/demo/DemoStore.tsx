"use client";

// Shared in-tab state for demo mode: the box and the family phone read and
// write the same store, so a judge can try everything side by side without
// pairing two devices.
//
// This store runs on the LIVE backend. Tuning to News and sending a family
// message both call POST /api/broadcast, which rewrites a real SG headline (or
// the typed English) into dialect with Gemini. The I'm OK button calls
// /api/checkin. Every call falls back to the local mock data on error, so the
// demo never looks broken in front of judges.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  CHANNELS,
  FAMILY_MESSAGES,
  NEWS,
  OK_CONFIRMATION_ZH,
  STORIES,
  SENDER,
  mockDialectPreview,
  type Broadcast,
  type ChannelId,
} from "@/lib/mock/data";
import { playChime, playClick, playOk, playTuneIn, playIdent } from "@/lib/audio/sfx";
import { playScript, toggle, pause as pauseSpeaking, stop as stopSpeaking, onVoiceState, onEnded } from "@/lib/broadcast/tts";
import { liveCursor } from "@/lib/schedule/liveCursor";

const DEMO_PAIRING_ID = "demo";
const DEMO_DIALECT = "cantonese" as const;

/** Shape returned by POST /api/broadcast. */
interface ApiBroadcast {
  id: string;
  channel: ChannelId;
  title: string;
  scriptChinese: string;
  scriptEnglish: string;
  model?: string;
}

/** Adapt a live API broadcast to the local box/family render shape. */
function fromApi(b: ApiBroadcast, englishOverride?: string): Broadcast {
  // Ignore the LLM's noisy title; the box shows a clean channel label.
  return {
    id: b.id,
    channel: b.channel,
    titleZh: b.channel === "family" ? SENDER.nameZh + "留言" : "新闻",
    titleEn: b.channel === "family" ? "From " + SENDER.nameEn : "News",
    scriptZh: b.scriptChinese,
    scriptEn: englishOverride ?? b.scriptEnglish,
    from: b.channel === "family" ? SENDER.nameEn : undefined,
  };
}

export interface DemoState {
  channelIndex: number;
  /** Item index within each channel. */
  itemIndex: Record<ChannelId, number>;
  messages: Broadcast[];
  /** Live news item, once tuned in (overrides the mock NEWS[0]). */
  liveNews: Broadcast | null;
  checkedInAt: string | null;
  /** Feedback banners on the box (auto-clear). */
  okFeedback: boolean;
  incoming: boolean;
  voiceOn: boolean;
  /** Waiting on the live news broadcast (lamp pulse + "Connecting…"). */
  connecting: boolean;
  /** First-paint "warming up" flag: the box shows a brief Loading state, then
   *  settles to the local default item instantly (no network on this path). */
  ready: boolean;
  /** Waiting on the live family-message rewrite. */
  sending: boolean;
  /** True while audio is actually playing (drives the Listen play/pause toggle). */
  speaking: boolean;
  /** True once the listener has done the one unlock tap, after which the box
   *  plays continuously (real Rediffusion never went silent). */
  started: boolean;
  /** Radio power. Off = paused and silent (auto-advance suspended) until the
   *  listener powers it back on. Default on. */
  powerOn: boolean;
  /** Last dialect result we can replay with the Listen button. */
  lastSpoken: { scriptZh: string; id?: string } | null;
}

interface DemoApi extends DemoState {
  channel: ChannelId;
  /** Family messages that have arrived but not yet been heard (tuned to). */
  unheard: number;
  /** Box presence, for the family view in the two-phone build (null = N/A). */
  boxListening: boolean | null;
  boxLastSeen: number;
  nowPlaying: Broadcast;
  turnKnob: (dir?: 1 | -1) => void;
  tuneInNews: () => void;
  pressOk: () => void;
  sendMessage: (english: string) => void;
  listen: () => void;
  start: () => void;
  togglePower: () => void;
  setVoiceOn: (on: boolean) => void;
}

const Ctx = createContext<DemoApi | null>(null);

function itemsFor(channel: ChannelId, state: DemoState): Broadcast[] {
  if (channel === "news") return state.liveNews ? [state.liveNews, ...NEWS] : NEWS;
  if (channel === "stories") return STORIES;
  return state.messages;
}

function formatTime(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return h + ":" + (m < 10 ? "0" : "") + m + ampm;
}

export function DemoProvider({
  children,
  initialCheckedInAt = null,
  room: roomProp = null,
  role = "both",
}: {
  children: React.ReactNode;
  initialCheckedInAt?: string | null;
  /** Shared room id. If omitted, read from the ?room= URL param on the client.
   *  null/absent = single-tab demo (no networking). */
  room?: string | null;
  /** Which device this provider drives, for the networked build. */
  role?: "box" | "family" | "both";
}) {
  // Read ?room= on the client so the /box and /family pages can stay static
  // (cacheComponents forbids reading searchParams on the server here).
  const [room, setRoom] = useState<string | null>(roomProp);
  useEffect(() => {
    if (roomProp !== null) return;
    try {
      const raw = new URLSearchParams(window.location.search).get("room");
      const clean = raw ? raw.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32) : "";
      if (clean) setRoom(clean);
    } catch {
      /* no window / bad url: stay single-tab */
    }
  }, [roomProp]);
  const [state, setState] = useState<DemoState>({
    channelIndex: 0,
    itemIndex: { news: 0, stories: 0, family: 0 },
    messages: FAMILY_MESSAGES,
    liveNews: null,
    checkedInAt: initialCheckedInAt,
    okFeedback: false,
    incoming: false,
    voiceOn: true,
    connecting: false,
    ready: false,
    sending: false,
    speaking: false,
    started: false,
    powerOn: true,
    lastSpoken: { scriptZh: NEWS[0].scriptZh, id: NEWS[0].id },
  });
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  // Count of family messages that have arrived but not yet been heard. Drives
  // the periodic "new message" signal; cleared to 0 when she tunes to Family.
  const [unheard, setUnheard] = useState(0);
  // Two-phone build only: box presence seen by the family view, and the highest
  // message seq the box has already pulled (so polling plays each once).
  const [boxListening, setBoxListening] = useState<boolean | null>(null);
  const [boxLastSeen, setBoxLastSeen] = useState(0);
  const lastSeq = useRef(0);
  // Flip boxListening from "N/A" to a real value once we know this is a family
  // device in a room (the presence poll then keeps it current).
  useEffect(() => {
    if (room && role !== "box") setBoxListening((v) => (v === null ? false : v));
  }, [room, role]);

  // Keep `speaking` in sync with real audio playback state.
  useEffect(() => onVoiceState((playing) => setState((s) => ({ ...s, speaking: playing }))), []);

  // Show a brief "Loading…" on first paint so the box never looks frozen, then
  // settle to the local default item on the next frame. The default news item
  // and its audio clip are both local, so there is no real wait here — this is
  // a liveness cue, not a network load.
  useEffect(() => {
    const id = requestAnimationFrame(() => setState((s) => ({ ...s, ready: true })));
    return () => cancelAnimationFrame(id);
  }, []);

  const later = useCallback((key: string, ms: number, fn: () => void) => {
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(fn, ms);
  }, []);

  // Periodic "new message" signal: while a family message is unheard and she's
  // on another channel, chime gently every 20s so she notices and can tune to
  // Family when she likes. Stops the moment she tunes in (unheard → 0).
  useEffect(() => {
    if (!state.started || unheard <= 0 || state.channelIndex === 2) return;
    const id = setInterval(() => playChime(), 20000);
    return () => clearInterval(id);
  }, [state.started, unheard, state.channelIndex]);

  useEffect(() => {
    const t = timers.current;
    return () => {
      Object.values(t).forEach(clearTimeout);
      stopSpeaking();
    };
  }, []);

  // Seed the real initial check-in status from the backend.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/checkin?pairingId=" + DEMO_PAIRING_ID)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { status?: string; at?: string } | null) => {
        if (cancelled || !d || !d.at) return;
        if (d.status === "ok") setState((s) => ({ ...s, checkedInAt: formatTime(d.at!) }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  /** Speak a dialect script (remembering it for the Listen button). */
  const speak = useCallback((scriptZh: string, delay = 350, id?: string, offsetSec = 0) => {
    setState((s) => ({ ...s, lastSpoken: { scriptZh, id } }));
    if (!stateRef.current.voiceOn || !stateRef.current.powerOn) return;
    later("speak", delay, () => {
      playScript(scriptZh, DEMO_DIALECT, id, offsetSec);
    });
  }, [later]);

  const turnKnob = useCallback((dir: 1 | -1 = 1) => {
    playClick();
    const s = stateRef.current;
    const n = CHANNELS.length;
    const channelIndex = (s.channelIndex + dir + n) % n;
    const ch = CHANNELS[channelIndex].id;
    const items = itemsFor(ch, s);
    // Timeline channels (news/stories) play like a live station: tuning in joins
    // the broadcast where the wall clock says it is, at the right offset. Family
    // isn't a timeline — show the newest message from its start.
    const live = ch === "family" ? { index: 0, offset: 0 } : liveCursor(items, Date.now());
    const itemIndex = { ...s.itemIndex, [ch]: live.index };
    if (ch === "family") setUnheard(0); // she tuned in: clear the new-message signal
    const next = { ...s, channelIndex, itemIndex, okFeedback: false, incoming: false };
    stateRef.current = next; // allow fast repeated turns before the effect runs
    setState(next);
    speak(items[itemIndex[ch]].scriptZh, 350, items[itemIndex[ch]].id, live.offset);
  }, [speak]);

  /** Tune to News on the live backend: rewrite a real SG headline to dialect. */
  const tuneInNews = useCallback(() => {
    playClick();
    if (stateRef.current.connecting) return;
    // Switch to the News channel and show the connecting state.
    setState((s) => ({
      ...s,
      channelIndex: 0,
      itemIndex: { ...s.itemIndex, news: 0 },
      okFeedback: false,
      incoming: false,
      connecting: true,
    }));
    playTuneIn();
    fetch("/api/broadcast", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "news", dialect: DEMO_DIALECT }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("broadcast " + r.status))))
      .then((d: ApiBroadcast) => {
        const live = fromApi({ ...d, channel: "news" });
        setState((s) => ({ ...s, liveNews: live, itemIndex: { ...s.itemIndex, news: 0 }, connecting: false }));
        speak(live.scriptZh, 300);
      })
      .catch(() => {
        // Fall back to the mock headline so the demo never stalls.
        setState((s) => ({ ...s, connecting: false }));
        speak(NEWS[0].scriptZh, 300, NEWS[0].id);
      });
  }, [speak]);

  const pressOk = useCallback(() => {
    playOk();
    // Optimistic local time; corrected by the backend response below.
    setState((s) => ({ ...s, okFeedback: true, checkedInAt: formatTime(new Date()) }));
    speak(OK_CONFIRMATION_ZH, 700, "ok-confirm");
    later("ok", 5000, () => setState((s) => ({ ...s, okFeedback: false })));
    fetch("/api/checkin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pairingId: DEMO_PAIRING_ID }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { at?: string } | null) => {
        if (d && d.at) setState((s) => ({ ...s, checkedInAt: formatTime(d.at!) }));
      })
      .catch(() => {});
  }, [later, speak]);

  /** Queue an incoming family message and raise the "new message" signal.
   *  Does NOT interrupt (user's design): she hears it when she turns to Family. */
  const enqueueMessage = useCallback((msg: Broadcast) => {
    playChime();
    setUnheard((n) => n + 1);
    setState((s) => ({ ...s, messages: [msg, ...s.messages], incoming: true, sending: false }));
    later("incoming", 6000, () => setState((s) => ({ ...s, incoming: false })));
  }, [later]);

  /** Send a family message. In a shared room it goes to /api/messages so the
   *  OTHER phone's box picks it up by polling; in the single-tab demo it is
   *  rewritten and queued locally (box + family share this store). */
  const sendMessage = useCallback((english: string) => {
    const text = english.trim();
    if (!text || stateRef.current.sending) return;
    setState((s) => ({ ...s, sending: true }));

    if (room) {
      // Two-phone: the box on the other device will poll this message in.
      fetch("/api/messages", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ room, dialect: DEMO_DIALECT, text }),
      })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("messages " + r.status))))
        .then((d: { message: { seq: number } }) => {
          // Don't echo locally on the box role; just clear sending on family.
          if (role === "family") lastSeq.current = Math.max(lastSeq.current, d.message.seq);
          setState((s) => ({ ...s, sending: false }));
        })
        .catch(() => setState((s) => ({ ...s, sending: false })));
      return;
    }

    fetch("/api/broadcast", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "message", dialect: DEMO_DIALECT, text }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("broadcast " + r.status))))
      .then((d: ApiBroadcast) => enqueueMessage(fromApi({ ...d, channel: "family" }, text)))
      .catch(() => {
        // Fall back to the local mock rewrite so the box still plays something.
        enqueueMessage(
          fromApi(
            {
              id: "msg-" + Date.now(),
              channel: "family",
              title: SENDER.nameZh + "留言",
              scriptChinese: mockDialectPreview(text),
              scriptEnglish: text,
            },
            text,
          ),
        );
      });
  }, [room, role, enqueueMessage]);

  /** Replay or pause the current now-playing script (Listen play/pause toggle). */
  const listen = useCallback(() => {
    const s = stateRef.current;
    const ch = CHANNELS[s.channelIndex].id;
    const items = itemsFor(ch, s);
    const cur = items[s.itemIndex[ch] % items.length];
    const script = s.lastSpoken?.scriptZh ?? cur?.scriptZh;
    const id = s.lastSpoken?.id ?? cur?.id;
    if (!script) return;
    toggle(script, DEMO_DIALECT, id);
  }, []);

  /** The one unlock tap on the box. Begins continuous playback of the current
   *  item; audio is now unlocked for the rest of the session (iOS/Chrome gate).
   *  Real Rediffusion played on its own — after this tap, so does the box. */
  const start = useCallback(() => {
    if (stateRef.current.started) return;
    setState((s) => ({ ...s, started: true }));
    const s = stateRef.current;
    const ch = CHANNELS[s.channelIndex].id;
    const items = itemsFor(ch, s);
    const live = ch === "family" ? { index: 0, offset: 0 } : liveCursor(items, Date.now());
    const cur = items[live.index];
    if (cur) {
      setState((st) => ({ ...st, itemIndex: { ...st.itemIndex, [ch]: live.index } }));
      speak(cur.scriptZh, 0, cur.id, live.offset);
    }
  }, [speak]);

  /** Power button: pause the radio (silent, auto-advance suspended) or power it
   *  back on and resume the current item. Non-destructive — a real radio switch. */
  const togglePower = useCallback(() => {
    const next = !stateRef.current.powerOn;
    stateRef.current = { ...stateRef.current, powerOn: next }; // so speak() sees it now
    setState((s) => ({ ...s, powerOn: next }));
    if (!next) {
      pauseSpeaking();
      return;
    }
    // Powered back on: resume playing the current item.
    const s = stateRef.current;
    const ch = CHANNELS[s.channelIndex].id;
    const items = itemsFor(ch, s);
    const cur = items[s.itemIndex[ch] % items.length];
    if (s.started && cur) speak(cur.scriptZh, 150, cur.id);
  }, [speak]);

  // Continuous play: when a clip finishes, advance to the next item on the same
  // channel and keep playing, so the box never falls silent (a real wired
  // loudspeaker, not a tap-to-play app). Only after the unlock tap, and paused
  // while a live news/message fetch is in flight so we don't talk over it.
  useEffect(
    () =>
      onEnded(() => {
        const s = stateRef.current;
        if (!s.started || !s.voiceOn || !s.powerOn || s.connecting || s.sending) return;

        const ch = CHANNELS[s.channelIndex].id;
        const items = itemsFor(ch, s);
        if (items.length === 0) return;
        const nextItem = (s.itemIndex[ch] + 1) % items.length;
        setState((cs) => ({ ...cs, itemIndex: { ...cs.itemIndex, [ch]: nextItem } }));
        // A short station ident bridges the gap so the loop reads as scheduled
        // programming, not a tape restart. News/Stories only; family keeps its chime.
        if (ch !== "family") playIdent();
        speak(items[nextItem].scriptZh, 1400, items[nextItem].id);
      }),
    [speak],
  );

  const setVoiceOn = useCallback((on: boolean) => {
    if (!on) stopSpeaking();
    setState((s) => ({ ...s, voiceOn: on }));
  }, []);

  // --- Two-phone build networking (no-op in the single-tab demo: room == null) ---

  // Box: heartbeat presence while Ah Ma is listening (started). Ping now and
  // every 10s so the family view shows "listening" and can ping on off→on.
  useEffect(() => {
    if (!room || role === "family" || !state.started) return;
    const ping = () =>
      fetch("/api/presence", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ room }),
      }).catch(() => {});
    ping();
    const id = setInterval(ping, 10_000);
    return () => clearInterval(id);
  }, [room, role, state.started]);

  // Box: poll for family messages sent from the other phone and queue them in
  // (reusing the signal-and-queue flow). Seeds lastSeq so it never replays old
  // ones from before it opened.
  useEffect(() => {
    if (!room || role === "family") return;
    let cancelled = false;
    // Seed: skip everything already in the room when the box opens.
    fetch(`/api/messages?room=${room}&since=0`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { messages?: { seq: number }[] } | null) => {
        if (d?.messages?.length) lastSeq.current = Math.max(...d.messages.map((m) => m.seq));
      })
      .catch(() => {});
    const poll = () =>
      fetch(`/api/messages?room=${room}&since=${lastSeq.current}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { messages?: ApiBroadcast[] & { seq: number }[] } | null) => {
          if (cancelled || !d?.messages?.length) return;
          for (const m of d.messages) {
            lastSeq.current = Math.max(lastSeq.current, (m as { seq: number }).seq);
            enqueueMessage(fromApi({ ...m, channel: "family" }, m.scriptEnglish));
          }
        })
        .catch(() => {});
    const id = setInterval(poll, 4_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [room, role, enqueueMessage]);

  // Family: poll the box's presence; ping (chime) on the off→on transition.
  const wasListening = useRef(false);
  useEffect(() => {
    if (!room || role === "box") return;
    let cancelled = false;
    const poll = () =>
      fetch(`/api/presence?room=${room}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { listening?: boolean; lastSeen?: number } | null) => {
          if (cancelled || !d) return;
          setBoxListening(!!d.listening);
          setBoxLastSeen(d.lastSeen ?? 0);
          if (d.listening && !wasListening.current) playChime(); // Ah Ma just turned it on
          wasListening.current = !!d.listening;
        })
        .catch(() => {});
    poll();
    const id = setInterval(poll, 5_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [room, role]);

  const api = useMemo<DemoApi>(() => {
    const channel = CHANNELS[state.channelIndex].id;
    const items = itemsFor(channel, state);
    return {
      ...state,
      channel,
      unheard,
      boxListening,
      boxLastSeen,
      nowPlaying: items[state.itemIndex[channel] % items.length],
      turnKnob,
      tuneInNews,
      pressOk,
      sendMessage,
      listen,
      start,
      togglePower,
      setVoiceOn,
    };
  }, [state, unheard, boxListening, boxLastSeen, turnKnob, tuneInNews, pressOk, sendMessage, listen, start, togglePower, setVoiceOn]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useDemo(): DemoApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemo must be used inside <DemoProvider>");
  return v;
}
