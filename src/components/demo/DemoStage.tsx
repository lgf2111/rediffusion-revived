"use client";

import { useEffect, useRef, useState } from "react";
import { RediffusionBox } from "@/components/box/RediffusionBox";
import { FamilyApp } from "@/components/family/FamilyApp";
import { useDemo } from "@/components/demo/DemoStore";
import { useLang } from "@/components/i18n/LangProvider";

const BOX_DESIGN_W = 760; // the box renders at this fixed width, then scales to fit

/**
 * Demo stage. On desktop: box and family phone side by side, one shared state.
 * On mobile: a Box / Family switch shows one device at a time, each sized to fit
 * the screen so every control is reachable by thumb (the side-by-side layout is
 * far too tall for a phone and pushes controls off-screen).
 */
export function DemoStage() {
  const { nowPlaying, voiceOn, setVoiceOn, okFeedback, connecting, ready, tuneInNews, unheard } = useDemo();
  const { t } = useLang();
  const [mobileView, setMobileView] = useState<"box" | "family">("box");

  // Scale the fixed-size landscape box to fit its frame width (never crop).
  const fitRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const inner = el.querySelector<HTMLElement>(".rb-fit-inner");
    const apply = () => {
      const scale = el.clientWidth / BOX_DESIGN_W;
      if (inner) inner.style.setProperty("--rb-scale", String(scale));
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    window.addEventListener("resize", apply);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", apply);
    };
  }, [mobileView]);

  return (
    <div>
      {/* Mobile-only switch between the two devices */}
      <div className="mb-6 flex justify-center lg:hidden">
        <div className="inline-flex rounded-full bg-black/40 p-1 ring-1 ring-amber-200/15">
          <button
            type="button"
            onClick={() => setMobileView("box")}
            className={
              "rounded-full px-5 py-2 text-sm font-medium transition " +
              (mobileView === "box" ? "bg-brass-500 text-black" : "text-amber-100/70")
            }
            aria-pressed={mobileView === "box"}
          >
            📻 {t.boxCaption}
          </button>
          <button
            type="button"
            onClick={() => setMobileView("family")}
            className={
              "relative rounded-full px-5 py-2 text-sm font-medium transition " +
              (mobileView === "family" ? "bg-brass-500 text-black" : "text-amber-100/70")
            }
            aria-pressed={mobileView === "family"}
          >
            {t.phoneCaption}
            {unheard > 0 && mobileView !== "family" && (
              <span className="absolute right-2 top-1 h-2 w-2 rounded-full bg-lamp" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile: one device at a time, stacked. Desktop: box and family phone
          side by side, box wider (landscape cabinet), phone a normal portrait. */}
      <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-start lg:justify-center lg:gap-12">
        {/* The box */}
        <figure
          className={
            "w-full max-w-[560px] flex-col items-center " +
            (mobileView === "box" ? "flex" : "hidden lg:flex")
          }
        >
          <figcaption className="mb-3 text-center">
            <p className="font-display text-lg font-medium uppercase tracking-wide text-brass-300">{t.boxCaption}</p>
            <p className="text-xs text-amber-100/60">{t.boxHint}</p>
          </figcaption>
          <div className="relative w-full">
            <div
              className="motion-safe-anim pointer-events-none absolute -inset-8 rounded-[48px] bg-[radial-gradient(circle,rgba(255,170,40,0.22),transparent_65%)]"
              style={{ animation: "lamp-glow 4s ease-in-out infinite" }}
            />
            {/* The box renders at a fixed landscape design size and scales to fit
                the frame width, so the whole cabinet is always visible (never
                cropped) on any screen, portrait phones included. */}
            <div ref={fitRef} className="relative mx-auto aspect-[760/489] w-full max-w-full overflow-hidden rounded-[28px] border-[10px] border-[#1b120c] bg-black shadow-[0_30px_80px_rgba(0,0,0,0.7)]">
              <div className="rb-fit">
                <div className="rb-fit-inner">
                  <RediffusionBox framed />
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 w-full rounded-xl bg-black/40 p-3 text-sm ring-1 ring-amber-200/10" aria-live="polite">
            <p className="text-[11px] uppercase tracking-wider text-brass-300">{t.hearsLabel} 佢听到嘅</p>
            {connecting ? (
              <p className="mt-1 flex items-center gap-2 text-amber-50">
                <span
                  className="motion-safe-anim inline-block h-2.5 w-2.5 rounded-full bg-lamp"
                  style={{ animation: "lamp-glow 1.1s ease-in-out infinite" }}
                />
                连接中…正在为阿嫲准备今日新闻 {t.connecting}
              </p>
            ) : !ready ? (
              <p className="mt-1 flex items-center gap-2 text-amber-50">
                <span
                  className="motion-safe-anim inline-block h-2.5 w-2.5 rounded-full bg-lamp"
                  style={{ animation: "lamp-glow 1.1s ease-in-out infinite" }}
                />
                载入中… Loading…
              </p>
            ) : (
              <>
                <p className="mt-1 text-amber-50">{okFeedback ? "收到！我同屋企人讲咗，你今日好好。" : nowPlaying.scriptZh}</p>
                <p className="mt-1 text-amber-100/60">
                  {okFeedback ? "Got it! I've told the family you're fine today." : nowPlaying.scriptEn}
                </p>
              </>
            )}
            <button
              type="button"
              onClick={tuneInNews}
              disabled={connecting}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-brass-500/20 px-4 py-2 text-sm font-medium text-brass-200 ring-1 ring-brass-400/40 transition hover:bg-brass-500/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {connecting ? "连接中… " + t.connecting : "▶ 收听新闻 " + t.tuneIn}
            </button>
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-amber-100/70">
              <input type="checkbox" checked={voiceOn} onChange={(e) => setVoiceOn(e.target.checked)} />
              {t.speakToggle}
            </label>
          </div>
        </figure>

        {/* The family phone */}
        <figure
          className={
            "w-full max-w-[360px] flex-col items-center lg:flex " +
            (mobileView === "family" ? "flex" : "hidden")
          }
        >
          <figcaption className="mb-3 text-center">
            <p className="font-display text-lg font-medium uppercase tracking-wide text-brass-300">{t.phoneCaption}</p>
            <p className="text-xs text-amber-100/60">{t.phoneHint}</p>
          </figcaption>
          <div className="aspect-[360/720] max-h-[72vh] w-auto max-w-full overflow-y-auto rounded-[40px] border-[10px] border-[#111] bg-paper shadow-[0_30px_80px_rgba(0,0,0,0.7)]">
            <FamilyApp />
          </div>
        </figure>
      </div>
    </div>
  );
}
