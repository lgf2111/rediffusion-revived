"use client";

import { useState } from "react";
import { useDemo } from "@/components/demo/DemoStore";
import {
  CHANNELS,
  FAMILY_MESSAGES,
  LISTENER,
  PAIRING_CODE,
  SCHEDULE,
  mockDialectPreview,
} from "@/lib/mock/data";

const CHANNEL_ICON: Record<string, string> = { news: "📰", stories: "📖", family: "💌" };

export function FamilyApp() {
  const { checkedInAt, channel, nowPlaying, sendMessage, messages } = useDemo();
  const [text, setText] = useState("");
  const [sentFlash, setSentFlash] = useState(false);
  const preview = mockDialectPreview(text);
  const currentChannel = CHANNELS.find((c) => c.id === channel)!;

  function send() {
    if (!preview) return;
    sendMessage(text.trim(), preview);
    setText("");
    setSentFlash(true);
    setTimeout(() => setSentFlash(false), 2500);
  }

  return (
    <div className="min-h-full bg-stone-50 font-sans text-stone-900">
      <header className="flex items-center justify-between bg-teak-900 px-5 py-4 text-amber-50">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass-300">Rediffusion Revived</p>
          <h1 className="text-lg font-semibold">
            {LISTENER.nameEn}&apos;s radio <span className="text-brass-300">{LISTENER.nameZh}</span>
          </h1>
        </div>
        <div className="text-right text-xs text-amber-100/80">
          <p className="flex items-center justify-end gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-lamp shadow-[0_0_8px_2px_rgba(255,180,0,.7)]" />
            On air
          </p>
          <p>
            {CHANNEL_ICON[channel]} {currentChannel.en}: {nowPlaying.titleEn}
          </p>
        </div>
      </header>

      <div className="space-y-4 p-4">
        {/* Check-in status */}
        <section
          className={
            "rounded-2xl p-4 shadow-sm ring-1 transition-colors " +
            (checkedInAt ? "bg-emerald-50 ring-emerald-200" : "bg-red-50 ring-red-200")
          }
          aria-live="polite"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">Today&apos;s check-in</p>
          {checkedInAt ? (
            <div className="mt-1 flex items-center gap-3">
              <span className="text-3xl">✅</span>
              <div>
                <p className="text-lg font-semibold text-emerald-800">
                  {LISTENER.nameEn} pressed I&apos;m OK at {checkedInAt}
                </p>
                <p className="text-sm text-emerald-700">我好好 · She&apos;s fine today.</p>
              </div>
            </div>
          ) : (
            <div className="mt-1 flex items-center gap-3">
              <span className="text-3xl">⏳</span>
              <div>
                <p className="text-lg font-semibold text-red-700">Not yet</p>
                <p className="text-sm text-red-600">
                  {LISTENER.nameEn} hasn&apos;t pressed I&apos;m OK. We&apos;ll alert you if there&apos;s no check-in by 11:00am.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Composer */}
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200">
          <h2 className="font-semibold">Send a message to {LISTENER.nameEn}&apos;s radio</h2>
          <p className="text-sm text-stone-500">Type in English. She hears it in {LISTENER.dialect} after a chime.</p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="e.g. I'll visit you this Sunday!"
            className="mt-3 w-full resize-none rounded-xl border border-stone-300 p-3 text-base outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-200"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {FAMILY_MESSAGES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setText(m.scriptEn)}
                className="rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
              >
                {m.scriptEn.length > 34 ? m.scriptEn.slice(0, 32) + "…" : m.scriptEn}
              </button>
            ))}
          </div>
          {preview && (
            <div className="mt-3 rounded-xl bg-teak-900 p-3 text-amber-50">
              <p className="text-[11px] uppercase tracking-wider text-brass-300">Preview · 广东话 Cantonese (mock)</p>
              <p className="mt-1 text-lg leading-snug">{preview}</p>
            </div>
          )}
          <button
            type="button"
            onClick={send}
            disabled={!preview}
            className="mt-3 w-full rounded-xl bg-red-700 py-3 font-semibold text-white shadow transition hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            {sentFlash ? "📻 Sent! Playing on the box…" : "Send to " + LISTENER.nameEn + "'s radio"}
          </button>
        </section>

        {/* Recent family messages */}
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200">
          <h2 className="font-semibold">On the Family channel 家人</h2>
          <ul className="mt-2 divide-y divide-stone-100">
            {messages.slice(0, 3).map((m) => (
              <li key={m.id} className="py-2">
                <p className="text-sm">
                  <span className="font-medium">{m.from}:</span> {m.scriptEn}
                </p>
                <p className="text-sm text-stone-500">{m.scriptZh}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Schedule */}
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200">
          <h2 className="font-semibold">Daily schedule</h2>
          <ul className="mt-2 space-y-2">
            {SCHEDULE.map((s) => (
              <li key={s.time} className="flex items-center gap-3 rounded-xl bg-stone-50 px-3 py-2">
                <span className="text-xl">{CHANNEL_ICON[s.channel]}</span>
                <span className="w-16 font-mono text-sm font-semibold">{s.time}</span>
                <span className="text-sm">
                  {s.labelEn} <span className="text-stone-500">{s.labelZh}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Pairing */}
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200">
          <h2 className="font-semibold">Pair a box</h2>
          <p className="text-sm text-stone-500">Open the box once and enter this code, or scan the QR.</p>
          <div className="mt-3 flex items-center gap-4">
            <QrPlaceholder seed={PAIRING_CODE} />
            <div>
              <p className="font-mono text-3xl font-bold tracking-[0.25em]">{PAIRING_CODE}</p>
              <p className="text-xs text-stone-500">Expires in 10 min (mock)</p>
            </div>
          </div>
        </section>

        <p className="pb-4 text-center text-xs text-stone-400">Mockup · fake data · no account needed</p>
      </div>
    </div>
  );
}

/** Deterministic fake QR pattern from the code (placeholder only). */
function QrPlaceholder({ seed }: { seed: string }) {
  const n = 11;
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const cells: boolean[] = [];
  for (let i = 0; i < n * n; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    const x = i % n;
    const y = Math.floor(i / n);
    const finder = (x < 3 && y < 3) || (x > n - 4 && y < 3) || (x < 3 && y > n - 4);
    cells.push(finder ? !(x === 1 && y === 1) && !(x === n - 2 && y === 1) && !(x === 1 && y === n - 2) : ((h >> 16) & 1) === 1);
  }
  return (
    <div
      className="grid h-24 w-24 shrink-0 gap-px rounded-lg bg-white p-1.5 ring-1 ring-stone-300"
      style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}
      aria-label="QR code placeholder"
    >
      {cells.map((on, i) => (
        <span key={i} className={on ? "bg-stone-900" : "bg-white"} />
      ))}
    </div>
  );
}
