"use client";

// Shared in-tab state for the mockup: the box and the family phone read and
// write the same store, so demo mode works without pairing two devices.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  CHANNELS,
  FAMILY_MESSAGES,
  NEWS,
  OK_CONFIRMATION_ZH,
  STORIES,
  SENDER,
  type Broadcast,
  type ChannelId,
} from "@/lib/mock/data";
import { playChime, playClick, playOk, playTuneIn, speakCantonese, stopSpeaking } from "@/lib/audio/sfx";

export interface DemoState {
  channelIndex: number;
  /** Item index within each channel. */
  itemIndex: Record<ChannelId, number>;
  messages: Broadcast[];
  checkedInAt: string | null;
  /** Feedback banners on the box (auto-clear). */
  okFeedback: boolean;
  incoming: boolean;
  voiceOn: boolean;
}

interface DemoApi extends DemoState {
  channel: ChannelId;
  nowPlaying: Broadcast;
  turnKnob: (dir?: 1 | -1) => void;
  pressOk: () => void;
  sendMessage: (english: string, dialect: string) => void;
  setVoiceOn: (on: boolean) => void;
  resetCheckIn: () => void;
}

const Ctx = createContext<DemoApi | null>(null);

function itemsFor(channel: ChannelId, messages: Broadcast[]): Broadcast[] {
  if (channel === "news") return NEWS;
  if (channel === "stories") return STORIES;
  return messages;
}

function formatTime(d: Date): string {
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return h + ":" + (m < 10 ? "0" : "") + m + ampm;
}

export function DemoProvider({
  children,
  initialCheckedInAt = null,
}: {
  children: React.ReactNode;
  initialCheckedInAt?: string | null;
}) {
  const [state, setState] = useState<DemoState>({
    channelIndex: 0,
    itemIndex: { news: 0, stories: 0, family: 0 },
    messages: FAMILY_MESSAGES,
    checkedInAt: initialCheckedInAt,
    okFeedback: false,
    incoming: false,
    voiceOn: true,
  });
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const later = useCallback((key: string, ms: number, fn: () => void) => {
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(fn, ms);
  }, []);

  useEffect(() => {
    const t = timers.current;
    return () => {
      Object.values(t).forEach(clearTimeout);
      stopSpeaking();
    };
  }, []);

  const speak = useCallback((text: string, delay = 350) => {
    if (!stateRef.current.voiceOn) return;
    later("speak", delay, () => {
      if (!speakCantonese(text)) playTuneIn();
    });
  }, [later]);

  const turnKnob = useCallback((dir: 1 | -1 = 1) => {
    playClick();
    const s = stateRef.current;
    const n = CHANNELS.length;
    const channelIndex = (s.channelIndex + dir + n) % n;
    const ch = CHANNELS[channelIndex].id;
    const items = itemsFor(ch, s.messages);
    // Each visit to a channel moves on to its next item.
    const itemIndex = { ...s.itemIndex, [ch]: (s.itemIndex[ch] + (s.channelIndex === channelIndex ? 0 : 1)) % items.length };
    if (ch === "family") itemIndex.family = 0; // newest message first
    const next = { ...s, channelIndex, itemIndex, okFeedback: false, incoming: false };
    stateRef.current = next; // allow fast repeated turns before the effect runs
    setState(next);
    speak(items[itemIndex[ch]].scriptZh);
  }, [speak]);

  const pressOk = useCallback(() => {
    playOk();
    setState((s) => ({ ...s, okFeedback: true, checkedInAt: formatTime(new Date()) }));
    speak(OK_CONFIRMATION_ZH, 700);
    later("ok", 5000, () => setState((s) => ({ ...s, okFeedback: false })));
  }, [later, speak]);

  const sendMessage = useCallback((english: string, dialect: string) => {
    const msg: Broadcast = {
      id: "msg-" + Date.now(),
      channel: "family",
      from: SENDER.nameEn,
      titleZh: SENDER.nameZh + "留言",
      titleEn: "From " + SENDER.nameEn,
      scriptZh: dialect,
      scriptEn: english,
    };
    playChime();
    setState((s) => ({
      ...s,
      messages: [msg, ...s.messages],
      channelIndex: 2,
      itemIndex: { ...s.itemIndex, family: 0 },
      incoming: true,
      okFeedback: false,
    }));
    speak(dialect, 1700);
    later("incoming", 6000, () => setState((s) => ({ ...s, incoming: false })));
  }, [later, speak]);

  const setVoiceOn = useCallback((on: boolean) => {
    if (!on) stopSpeaking();
    setState((s) => ({ ...s, voiceOn: on }));
  }, []);

  const resetCheckIn = useCallback(() => setState((s) => ({ ...s, checkedInAt: null })), []);

  const api = useMemo<DemoApi>(() => {
    const channel = CHANNELS[state.channelIndex].id;
    const items = itemsFor(channel, state.messages);
    return {
      ...state,
      channel,
      nowPlaying: items[state.itemIndex[channel] % items.length],
      turnKnob,
      pressOk,
      sendMessage,
      setVoiceOn,
      resetCheckIn,
    };
  }, [state, turnKnob, pressOk, sendMessage, setVoiceOn, resetCheckIn]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useDemo(): DemoApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemo must be used inside <DemoProvider>");
  return v;
}
