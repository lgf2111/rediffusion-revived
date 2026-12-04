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

/* One authored icon set: a single 24-grid, 1.8 stroke, round caps. Replaces
   the emoji that read as a borrowed system rather than a designed product. */
type IconProps = { className?: string };
function stroke(className?: string) {
  return {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
}
const IconNews = (p: IconProps) => (
  <svg {...stroke(p.className)}>
    <path d="M4 5h11v14H5a1 1 0 0 1-1-1V5Z" />
    <path d="M15 8h4a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-4" />
    <path d="M7 8h5M7 11h5M7 14h3" />
  </svg>
);
const IconStory = (p: IconProps) => (
  <svg {...stroke(p.className)}>
    <path d="M12 6c-1.6-1.2-3.6-1.5-6-1v12c2.4-.5 4.4-.2 6 1 1.6-1.2 3.6-1.5 6-1V5c-2.4-.5-4.4-.2-6 1Z" />
    <path d="M12 6v13" />
  </svg>
);
const IconFamily = (p: IconProps) => (
  <svg {...stroke(p.className)}>
    <path d="M4 7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Z" />
    <path d="m5 7 7 5 7-5" />
  </svg>
);
const IconCheck = (p: IconProps) => (
  <svg {...stroke(p.className)}>
    <path d="m5 13 4 4 10-11" />
  </svg>
);
const IconWaiting = (p: IconProps) => (
  <svg {...stroke(p.className)}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 8v4l3 2" />
  </svg>
);
const IconSend = (p: IconProps) => (
  <svg {...stroke(p.className)}>
    <path d="M4 12 20 4l-4 16-4-6-8-2Z" />
    <path d="m12 14 4-6" />
  </svg>
);

const CHANNEL_ICON: Record<string, (p: IconProps) => React.ReactElement> = {
  news: IconNews,
  stories: IconStory,
  family: IconFamily,
};

export function FamilyApp() {
  const { checkedInAt, channel, nowPlaying, sendMessage, sending, messages } = useDemo();
  const [text, setText] = useState("");
  const preview = mockDialectPreview(text);
  const NowIcon = CHANNEL_ICON[channel];

  function send() {
    const english = text.trim();
    if (!english) return;
    sendMessage(english);
    setText("");
  }

  return (
    <div className="min-h-full bg-[#f6f0e6] font-sans text-stone-900">
      <header className="flex items-center justify-between bg-teak-900 px-5 py-4 text-amber-50">
        <h1 className="text-xl font-semibold leading-tight">
          {LISTENER.nameEn}&apos;s radio <span className="text-brass-300">{LISTENER.nameZh}</span>
        </h1>
        <div className="flex items-center gap-2 rounded-full bg-black/25 px-3 py-1.5 text-xs text-amber-100">
          <span className="inline-block h-2 w-2 rounded-full bg-lamp shadow-[0_1px_3px_rgba(0,0,0,0.5),0_0_8px_2px_rgba(255,180,0,0.65)]" />
          <NowIcon className="h-4 w-4 text-brass-300" />
          <span className="font-medium">{nowPlaying.titleEn}</span>
        </div>
      </header>

      <div className="space-y-5 p-5">
        {/* Check-in status */}
        <section
          className={
            "rounded-2xl border p-4 transition-colors " +
            (checkedInAt
              ? "border-emerald-200 bg-emerald-50"
              : "border-amber-300 bg-amber-50")
          }
          aria-live="polite"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Today&apos;s check-in</p>
          {checkedInAt ? (
            <div className="mt-2 flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                <IconCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-lg font-semibold leading-tight text-emerald-800">
                  {LISTENER.nameEn} pressed I&apos;m OK at {checkedInAt}
                </p>
                <p className="text-sm text-emerald-700">我好好 · She&apos;s fine today.</p>
              </div>
            </div>
          ) : (
            <div className="mt-2 flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white">
                <IconWaiting className="h-5 w-5" />
              </span>
              <div>
                <p className="text-lg font-semibold leading-tight text-amber-900">Not yet</p>
                <p className="text-sm text-amber-800">
                  {LISTENER.nameEn} hasn&apos;t pressed I&apos;m OK. We&apos;ll alert you if there&apos;s no check-in by 11:00am.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Composer */}
        <section className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(60,30,10,0.06),0_8px_24px_rgba(60,30,10,0.07)]">
          <h2 className="text-base font-semibold">Send a message to {LISTENER.nameEn}&apos;s radio</h2>
          <p className="mt-1 text-sm text-stone-500">Type in English. She hears it in {LISTENER.dialect} after a chime.</p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="e.g. I'll visit you this Sunday!"
            className="mt-3 w-full resize-none rounded-xl border border-stone-300 bg-stone-50 p-3 text-base text-stone-900 outline-none transition focus:border-amber-700 focus:bg-white focus:ring-2 focus:ring-amber-300/60"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {FAMILY_MESSAGES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setText(m.scriptEn)}
                className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 transition hover:border-amber-300 hover:bg-amber-100"
              >
                {m.scriptEn.length > 34 ? m.scriptEn.slice(0, 32) + "…" : m.scriptEn}
              </button>
            ))}
          </div>
          {preview && (
            <div className="mt-4 rounded-xl bg-teak-900 p-3 text-amber-50">
              <p className="text-[11px] font-medium uppercase tracking-wider text-brass-300">
                Preview · {LISTENER.dialect} (the box speaks the AI version)
              </p>
              <p className="mt-1.5 text-lg leading-snug">{preview}</p>
            </div>
          )}
          <button
            type="button"
            onClick={send}
            disabled={!text.trim() || sending}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-red-700 py-3 font-semibold text-white shadow-sm transition hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-amber-100 disabled:text-amber-800/70"
          >
            <IconSend className="h-5 w-5" />
            {sending ? "Rewriting in " + LISTENER.dialect + "…" : "Send to " + LISTENER.nameEn + "'s radio"}
          </button>
        </section>

        {/* Recent family messages */}
        <section className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(60,30,10,0.06),0_8px_24px_rgba(60,30,10,0.07)]">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <IconFamily className="h-5 w-5 text-amber-700" />
            On the Family channel 家人
          </h2>
          <ul className="mt-3 divide-y divide-stone-100">
            {messages.slice(0, 3).map((m, i) => (
              <li
                key={m.id}
                className={
                  "py-2.5 first:pt-0 last:pb-0" +
                  (i === 0 ? " -mx-1 rounded-xl bg-amber-50/70 px-2 py-3 ring-1 ring-amber-200" : "")
                }
              >
                <p className="text-sm">
                  <span className="font-semibold text-stone-800">{m.from}:</span>{" "}
                  <span className="text-stone-700">{m.scriptEn}</span>
                </p>
                <p className={"mt-0.5 " + (i === 0 ? "text-base font-medium leading-snug text-amber-900" : "text-sm text-amber-800/80")}>
                  {m.scriptZh}
                </p>
                {i === 0 && (
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-amber-700">
                    Playing on the box · {LISTENER.dialect}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Schedule */}
        <section className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(60,30,10,0.06),0_8px_24px_rgba(60,30,10,0.07)]">
          <h2 className="text-base font-semibold">Daily schedule</h2>
          <ul className="mt-3 space-y-2">
            {SCHEDULE.map((s) => {
              const Icon = CHANNEL_ICON[s.channel];
              return (
                <li key={s.time} className="flex items-center gap-3 rounded-xl bg-[#f6f0e6] px-3 py-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-amber-700 shadow-[0_1px_2px_rgba(60,30,10,0.08)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="w-16 font-mono text-sm font-semibold tabular-nums text-stone-700">{s.time}</span>
                  <span className="text-sm text-stone-700">
                    {s.labelEn} <span className="text-stone-500">{s.labelZh}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Pairing */}
        <section className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(60,30,10,0.06),0_8px_24px_rgba(60,30,10,0.07)]">
          <h2 className="text-base font-semibold">Pair a box</h2>
          <p className="mt-1 text-sm text-stone-500">Open the box once and enter this code, or scan the QR.</p>
          <div className="mt-3 flex items-center gap-4">
            <QrPlaceholder seed={PAIRING_CODE} />
            <div>
              <p className="font-mono text-3xl font-bold tracking-[0.25em] tabular-nums text-stone-900">{PAIRING_CODE}</p>
              <p className="mt-1 text-xs text-stone-500">Expires in 10 min (mock)</p>
            </div>
          </div>
        </section>

        <p className="pb-2 text-center text-xs text-stone-400">Mockup · fake data · no account needed</p>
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
