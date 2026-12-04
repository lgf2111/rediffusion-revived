"use client";

import { useState } from "react";
import { useDemo } from "@/components/demo/DemoStore";
import { useLang } from "@/components/i18n/LangProvider";
import { LangToggle } from "@/components/i18n/LangToggle";
import {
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
const IconClock = (p: IconProps) => (
  <svg {...stroke(p.className)}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 7.5v4.8l3 1.7" />
  </svg>
);
const IconLink = (p: IconProps) => (
  <svg {...stroke(p.className)}>
    <path d="M9.5 14.5 14.5 9.5" />
    <path d="M8 12 6.5 13.5a3 3 0 0 0 4.2 4.2L12 16.5" />
    <path d="M16 12l1.5-1.5a3 3 0 0 0-4.2-4.2L12 7.5" />
  </svg>
);

const CHANNEL_ICON: Record<string, (p: IconProps) => React.ReactElement> = {
  news: IconNews,
  stories: IconStory,
  family: IconFamily,
};

/* Soft card shared by the composer, message list, schedule and pairing. One
   elevation declared in one place (craft floor: declare elevation once). */
const card =
  "rounded-2xl border border-oxblood-100 bg-white shadow-[0_1px_2px_rgba(74,37,15,0.05),0_10px_28px_rgba(74,37,15,0.06)]";

export function FamilyApp() {
  const { checkedInAt, channel, nowPlaying, sendMessage, sending, messages, boxListening, boxLastSeen } = useDemo();
  const { t } = useLang();
  const [text, setText] = useState("");
  const preview = mockDialectPreview(text);
  const NowIcon = CHANNEL_ICON[channel];
  const dialect = LISTENER.dialect;

  function send() {
    const english = text.trim();
    if (!english) return;
    sendMessage(english);
    setText("");
  }

  return (
    <div className="min-h-full bg-paper font-sans text-ink">
      {/* Masthead: teak bar tying the phone to the box, with the on-air chip
          and the one-tap language toggle. */}
      <header className="bg-teak-900 px-5 pb-4 pt-4 text-amber-50">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-xl font-medium uppercase tracking-wide">
            {LISTENER.nameEn}&apos;s radio <span className="text-brass-300">{LISTENER.nameZh}</span>
          </h1>
          <LangToggle tone="dark" />
        </div>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-black/25 px-3 py-1.5 text-xs text-amber-100 ring-1 ring-brass-500/25">
          <span className="relative inline-flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-lamp opacity-70 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lamp shadow-[0_0_8px_2px_rgba(255,180,0,0.6)]" />
          </span>
          <NowIcon className="h-4 w-4 text-brass-300" />
          <span className="font-medium tracking-wide">{nowPlaying.titleEn}</span>
          <span className="text-amber-200/55">·</span>
          <span className="text-amber-200/70">{nowPlaying.titleZh}</span>
        </div>
      </header>

      {/* Two-phone build: live presence of Ah Ma's box. null = single-tab demo. */}
      {boxListening !== null ? <BoxPresence listening={boxListening} lastSeen={boxLastSeen} /> : null}

      <div className="space-y-4 p-5">
        {/* Check-in status: the one thing family opens this for. Largest type,
            a full-tint card, warm not clinical. */}
        <section
          className={
            "rounded-2xl p-5 " +
            (checkedInAt
              ? "bg-[#e9f6ec] ring-1 ring-emerald-600/20"
              : "bg-[#fdf1dd] ring-1 ring-amber-600/25")
          }
          aria-live="polite"
        >
          <p
            className={
              "text-[11px] font-semibold uppercase tracking-[0.16em] " +
              (checkedInAt ? "text-emerald-700/80" : "text-amber-800/80")
            }
          >
            {t.famCheckinKicker}
          </p>
          <div className="mt-3 flex items-start gap-3.5">
            <span
              className={
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-[0_2px_6px_rgba(0,0,0,0.12)] " +
                (checkedInAt ? "bg-emerald-600" : "bg-amber-500")
              }
            >
              {checkedInAt ? <IconCheck className="h-6 w-6" /> : <IconWaiting className="h-6 w-6" />}
            </span>
            {checkedInAt ? (
              <div>
                <p className="text-xl font-semibold leading-snug text-emerald-900">
                  {t.famCheckedIn(LISTENER.nameEn, checkedInAt)}
                </p>
                <p className="mt-0.5 text-sm text-emerald-800/80">{t.famFine}</p>
              </div>
            ) : (
              <div>
                <p className="text-xl font-semibold leading-snug text-amber-950">{t.famNotYet}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-amber-900/80">{t.famNotYetBody(LISTENER.nameEn)}</p>
              </div>
            )}
          </div>
        </section>

        {/* Composer */}
        <section className={card + " p-5"}>
          <h2 className="text-lg font-semibold tracking-tight">{t.famComposerTitle(LISTENER.nameEn)}</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-500">{t.famComposerHint(dialect)}</p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder={t.famPlaceholder}
            className="mt-3.5 w-full resize-none rounded-xl border border-oxblood-200 bg-paper px-3.5 py-3 text-base leading-relaxed text-ink outline-none transition placeholder:text-ink-400 focus:border-oxblood-500 focus:bg-white focus:ring-2 focus:ring-oxblood-500/25"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {FAMILY_MESSAGES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setText(m.scriptEn)}
                className="rounded-full border border-oxblood-200 bg-oxblood-50 px-3 py-1.5 text-xs font-medium text-oxblood-800 transition hover:border-oxblood-300 hover:bg-oxblood-100"
              >
                {m.scriptEn.length > 34 ? m.scriptEn.slice(0, 32) + "…" : m.scriptEn}
              </button>
            ))}
          </div>
          {preview && (
            <div className="mt-4 overflow-hidden rounded-xl bg-teak-900 p-3.5 text-amber-50 ring-1 ring-brass-500/20">
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-brass-300">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-lamp" />
                {t.famPreviewLabel(dialect)}
              </p>
              <p className="mt-1.5 text-lg leading-snug">{preview}</p>
            </div>
          )}
          <button
            type="button"
            onClick={send}
            disabled={!text.trim() || sending}
            className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-xl bg-oxblood-600 py-3.5 text-base font-semibold text-white shadow-[0_2px_8px_rgba(157,36,26,0.3)] transition hover:bg-oxblood-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-oxblood-100 disabled:text-oxblood-400 disabled:shadow-none"
          >
            {sending ? (
              <>
                <IconClock className="h-5 w-5 motion-safe:animate-spin" />
                {t.famSending(dialect)}
              </>
            ) : (
              <>
                <IconSend className="h-5 w-5" />
                {t.famSend(LISTENER.nameEn)}
              </>
            )}
          </button>
        </section>

        {/* Recent family messages */}
        <section className={card + " p-5"}>
          <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <IconFamily className="h-5 w-5 text-oxblood-600" />
            {t.famChannelTitle} <span className="text-ink-400">家人</span>
          </h2>
          <ul className="mt-3.5 space-y-3">
            {messages.slice(0, 3).map((m, i) => (
              <li
                key={m.id}
                className={
                  i === 0
                    ? "rounded-xl bg-[#fdf1dd] p-3.5 ring-1 ring-amber-500/20"
                    : "px-0.5"
                }
              >
                <p className="text-sm leading-relaxed">
                  <span className="font-semibold text-ink">{m.from}:</span>{" "}
                  <span className="text-ink-600">{m.scriptEn}</span>
                </p>
                <p
                  className={
                    "mt-1 leading-snug " +
                    (i === 0 ? "text-base font-medium text-amber-950" : "text-sm text-ink-500")
                  }
                >
                  {m.scriptZh}
                </p>
                {i === 0 && (
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-700">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-lamp" />
                    {t.famPlayingOnBox(dialect)}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Schedule */}
        <section className={card + " p-5"}>
          <h2 className="text-lg font-semibold tracking-tight">{t.famScheduleTitle}</h2>
          <ul className="mt-3.5 space-y-2">
            {SCHEDULE.map((s) => {
              const Icon = CHANNEL_ICON[s.channel];
              return (
                <li key={s.time} className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teak-900/5 text-oxblood-600 ring-1 ring-oxblood-100">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="w-20 font-display text-base font-medium tabular-nums text-ink">{s.time}</span>
                  <span className="text-sm text-ink-600">
                    {s.labelEn} <span className="text-ink-400">{s.labelZh}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Pairing */}
        <section className={card + " p-5"}>
          <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <IconLink className="h-5 w-5 text-oxblood-600" />
            {t.famPairTitle}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-500">{t.famPairHint}</p>
          <div className="mt-4 flex items-center gap-4">
            <QrPlaceholder seed={PAIRING_CODE} />
            <div>
              <p className="font-display text-3xl font-semibold tracking-[0.22em] tabular-nums text-ink">{PAIRING_CODE}</p>
              <p className="mt-1.5 text-xs text-ink-400">{t.famPairExpires}</p>
            </div>
          </div>
        </section>

        <p className="pb-2 text-center text-xs text-ink-400">{t.famFooter}</p>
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
      className="grid h-24 w-24 shrink-0 gap-px rounded-xl bg-white p-1.5 ring-1 ring-oxblood-200"
      style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}
      aria-label="QR code placeholder"
    >
      {cells.map((on, i) => (
        <span key={i} className={on ? "bg-teak-900" : "bg-white"} />
      ))}
    </div>
  );
}

/** Live presence of Ah Ma's box, for the two-phone build: a green "listening
 *  now" bar while the box is on air, or a muted "last on …" when it's off. */
function BoxPresence({ listening, lastSeen }: { listening: boolean; lastSeen: number }) {
  const last = lastSeen
    ? new Date(lastSeen).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : null;
  return (
    <div
      className={
        "flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium " +
        (listening ? "bg-emerald-50 text-emerald-800" : "bg-stone-100 text-ink-500")
      }
      role="status"
      aria-live="polite"
    >
      <span className="relative inline-flex h-2.5 w-2.5">
        {listening && (
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-70 motion-safe:animate-ping" />
        )}
        <span
          className={
            "relative inline-flex h-2.5 w-2.5 rounded-full " +
            (listening ? "bg-emerald-500 shadow-[0_0_8px_2px_rgba(16,185,129,0.5)]" : "bg-stone-400")
          }
        />
      </span>
      {listening ? (
        <span>阿嫲正在听收音机 · Ah Ma is listening now</span>
      ) : (
        <span>收音机未开 · Box is off{last ? " · last on " + last : ""}</span>
      )}
    </div>
  );
}
