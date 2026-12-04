"use client";

import { RediffusionBox } from "@/components/box/RediffusionBox";
import { FamilyApp } from "@/components/family/FamilyApp";
import { useDemo } from "@/components/demo/DemoStore";

/** Box on the left, family phone on the right, one shared state. */
export function DemoStage() {
  const { nowPlaying, voiceOn, setVoiceOn, okFeedback } = useDemo();

  return (
    <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-start lg:justify-center">
      {/* The box */}
      <figure className="flex flex-col items-center">
        <figcaption className="mb-3 text-center">
          <p className="font-display text-lg font-medium uppercase tracking-wide text-brass-300">Ah Ma&apos;s Rediffusion box</p>
          <p className="text-xs text-amber-100/60">Tap or twist the knob · press 我好好</p>
        </figcaption>
        <div className="relative">
          <div
            className="motion-safe-anim pointer-events-none absolute -inset-10 rounded-[48px] bg-[radial-gradient(circle,rgba(255,170,40,0.22),transparent_65%)]"
            style={{ animation: "lamp-glow 4s ease-in-out infinite" }}
          />
          <div className="relative h-[600px] w-[340px] overflow-hidden rounded-[36px] border-[10px] border-[#1b120c] bg-black shadow-[0_30px_80px_rgba(0,0,0,0.7)]">
            <RediffusionBox framed />
          </div>
        </div>
        <div className="mt-4 w-[340px] rounded-xl bg-black/40 p-3 text-sm ring-1 ring-amber-200/10" aria-live="polite">
          <p className="text-[11px] uppercase tracking-wider text-brass-300">What Ah Ma hears 佢听到嘅</p>
          <p className="mt-1 text-amber-50">{okFeedback ? "收到！我同屋企人讲咗，你今日好好。" : nowPlaying.scriptZh}</p>
          <p className="mt-1 text-amber-100/60">
            {okFeedback ? "Got it! I've told the family you're fine today." : nowPlaying.scriptEn}
          </p>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-amber-100/70">
            <input type="checkbox" checked={voiceOn} onChange={(e) => setVoiceOn(e.target.checked)} />
            Speak in Cantonese (uses your browser&apos;s zh-HK voice if it has one)
          </label>
        </div>
      </figure>

      {/* The family phone */}
      <figure className="flex flex-col items-center">
        <figcaption className="mb-3 text-center">
          <p className="font-display text-lg font-medium uppercase tracking-wide text-brass-300">Grandchild&apos;s phone</p>
          <p className="text-xs text-amber-100/60">Send a message and watch the box</p>
        </figcaption>
        <div className="h-[720px] w-[360px] overflow-y-auto rounded-[40px] border-[10px] border-[#111] bg-stone-50 shadow-[0_30px_80px_rgba(0,0,0,0.7)]">
          <FamilyApp />
        </div>
      </figure>
    </div>
  );
}
