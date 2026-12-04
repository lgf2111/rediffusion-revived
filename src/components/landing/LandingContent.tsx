"use client";

import { useState } from "react";
import Link from "next/link";
import { DemoProvider } from "@/components/demo/DemoStore";
import { DemoStage } from "@/components/demo/DemoStage";
import { useLang } from "@/components/i18n/LangProvider";
import { LangToggle } from "@/components/i18n/LangToggle";

const svg = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "h-6 w-6",
  "aria-hidden": true,
};
const PlayIcon = () => (
  <svg {...svg}>
    <circle cx="12" cy="12" r="8" />
    <path d="M10 9.2 15 12l-5 2.8V9.2Z" fill="currentColor" stroke="none" />
  </svg>
);
const DialIcon = () => (
  <svg {...svg}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 12 12 6.5" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);
const MailIcon = () => (
  <svg {...svg}>
    <path d="M4 7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Z" />
    <path d="m5 7 7 5 7-5" />
  </svg>
);
const BoxIcon = () => (
  <svg {...svg} className="h-5 w-5">
    <rect x="4" y="5" width="16" height="14" rx="2" />
    <circle cx="9" cy="14" r="2" />
    <path d="M14 11h4M14 14h4M14 17h2" />
  </svg>
);
const PhoneIcon = () => (
  <svg {...svg} className="h-5 w-5">
    <rect x="7" y="3" width="10" height="18" rx="2.5" />
    <path d="M11 18h2" />
  </svg>
);
const ArrowIcon = () => (
  <svg {...svg} className="h-5 w-5">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

export function LandingContent() {
  const { t } = useLang();

  return (
    <main className="relative min-h-screen overflow-hidden bg-teak-950 font-sans text-amber-50">
      {/* Night sky with a faint lamp glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,170,40,0.12),transparent_60%)]" />

      {/* Language toggle, top-right of the masthead */}
      <div className="relative mx-auto flex max-w-5xl justify-end px-6 pt-5">
        <LangToggle tone="dark" />
      </div>

      <section className="relative mx-auto max-w-5xl px-6 pb-10 pt-6 text-center">
        <h1 className="mt-2 font-display text-5xl font-medium uppercase leading-[0.95] tracking-tight sm:text-7xl">
          Rediffusion Revived <span className="mt-1 block text-brass-300 sm:mt-0 sm:inline">{t.brand}</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-amber-100/85 sm:text-xl">{t.tagline}</p>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-amber-100/60">{t.intro}</p>
        <p
          className="motion-safe-anim mt-6 font-serif text-sm italic text-amber-200/50"
          style={{ animation: "ghost-drift 6s ease-in-out infinite" }}
        >
          {t.ghost}
        </p>
      </section>

      {/* Two scenarios: demo mode vs set-it-up-yourself. */}
      <section className="relative mx-auto max-w-3xl px-6 pb-12" aria-label={t.scenarioTitle}>
        <div className="grid gap-4 sm:grid-cols-2">
          <a
            href="#demo"
            className="group flex flex-col rounded-2xl border border-brass-500/30 bg-gradient-to-b from-brass-500/12 to-transparent p-5 ring-1 ring-brass-500/10 transition hover:border-brass-400/60 hover:from-brass-500/20"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brass-500/20 text-brass-300 ring-1 ring-brass-500/30">
              <PlayIcon />
            </span>
            <p className="mt-4 font-display text-xl font-medium uppercase tracking-wide text-brass-200">{t.demoTitle}</p>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-amber-100/70">{t.demoBody}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brass-300 transition group-hover:gap-2.5">
              {t.demoCta} <ArrowIcon />
            </span>
          </a>

          <div className="flex flex-col rounded-2xl border border-amber-100/10 bg-black/20 p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-oxblood-500/20 text-oxblood-300 ring-1 ring-oxblood-500/30">
              <BoxIcon />
            </span>
            <p className="mt-4 font-display text-xl font-medium uppercase tracking-wide text-amber-100">{t.setupTitle}</p>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-amber-100/70">{t.setupBody}</p>
            <div className="mt-4 flex gap-2">
              <Link
                href="/box"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-brass-500/40 bg-brass-500/10 py-2.5 text-sm font-semibold text-brass-200 transition hover:bg-brass-500/20"
              >
                <BoxIcon /> {t.setupBox}
              </Link>
              <Link
                href="/family"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-brass-500/40 bg-brass-500/10 py-2.5 text-sm font-semibold text-brass-200 transition hover:bg-brass-500/20"
              >
                <PhoneIcon /> {t.setupPhone}
              </Link>
            </div>
            <TwoDeviceLinks />
          </div>
        </div>
      </section>

      <section id="demo" className="relative scroll-mt-6 px-4 pb-16" aria-label="Live demo">
        <DemoProvider>
          <DemoStage />
        </DemoProvider>
      </section>

      <section className="relative mx-auto grid max-w-5xl gap-5 px-6 pb-16 sm:grid-cols-3">
        {[
          [<PlayIcon key="i" />, t.feat1Title, t.feat1Body],
          [<DialIcon key="i" />, t.feat2Title, t.feat2Body],
          [<MailIcon key="i" />, t.feat3Title, t.feat3Body],
        ].map(([icon, title, body]) => (
          <div key={title as string} className="border-t border-brass-500/25 pt-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brass-500/15 text-brass-300 ring-1 ring-brass-500/25">
              {icon}
            </span>
            <p className="mt-4 font-display text-lg font-medium uppercase tracking-wide text-brass-300">{title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-100/70">{body}</p>
          </div>
        ))}
      </section>

      <footer className="relative pb-10 text-center text-xs text-amber-100/40">
        Mockup with sample data ·{" "}
        <Link href="/box" className="underline hover:text-amber-100">
          /box
        </Link>{" "}
        ·{" "}
        <Link href="/family" className="underline hover:text-amber-100">
          /family
        </Link>
      </footer>
    </main>
  );
}

/** Try it on two devices: generate one shared room and show the two paired
 *  links (box on one phone, family on another). Lets a judge see the live
 *  presence + cross-device message sync, not just the single-tab demo. */
function TwoDeviceLinks() {
  const [room, setRoom] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const boxUrl = room ? `${origin}/box?room=${room}` : "";
  const famUrl = room ? `${origin}/family?room=${room}` : "";

  function make() {
    setRoom(Math.random().toString(36).slice(2, 8));
    setCopied(null);
  }
  function copy(url: string, which: string) {
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(which);
      setTimeout(() => setCopied(null), 1500);
    });
  }

  return (
    <div className="mt-3 border-t border-amber-100/10 pt-3">
      {!room ? (
        <button
          type="button"
          onClick={make}
          className="text-xs font-medium text-brass-300 underline-offset-2 hover:underline"
        >
          Try it on two devices →
        </button>
      ) : (
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-wider text-amber-100/50">
            Same room — open each on a different phone
          </p>
          {[
            { label: "📻 Box (Ah Ma)", url: boxUrl, key: "box" },
            { label: "📱 Family", url: famUrl, key: "fam" },
          ].map((l) => (
            <button
              key={l.key}
              type="button"
              onClick={() => copy(l.url, l.key)}
              className="flex w-full items-center justify-between gap-2 rounded-lg bg-black/30 px-3 py-2 text-left text-xs ring-1 ring-amber-100/10 transition hover:ring-brass-400/40"
            >
              <span className="truncate text-amber-100/80">
                <span className="text-brass-300">{l.label}</span> {l.url}
              </span>
              <span className="shrink-0 text-brass-300">{copied === l.key ? "Copied!" : "Copy"}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
