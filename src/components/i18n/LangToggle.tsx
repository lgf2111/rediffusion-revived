"use client";

// One-tap EN ⇄ 中文 chrome toggle. Authored segmented control (not a browser
// <select>): two pill segments, the active one lit in brass. Tuned small so it
// reads as a deliberate masthead control, not a form field.

import { useLang } from "@/components/i18n/LangProvider";

export function LangToggle({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { lang, setLang, t } = useLang();
  const active = lang === "zh" ? "zh" : "en";

  const base =
    "relative inline-flex select-none items-center rounded-full p-0.5 text-sm font-medium " +
    (tone === "dark"
      ? "bg-black/30 ring-1 ring-brass-500/30"
      : "bg-stone-200/80 ring-1 ring-stone-300");

  const seg = (on: boolean) =>
    "min-w-[3.25rem] rounded-full px-3 py-1 text-center transition-colors " +
    (on
      ? "bg-brass-500 text-teak-950 shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
      : tone === "dark"
        ? "text-amber-100/70 hover:text-amber-50"
        : "text-stone-500 hover:text-stone-800");

  return (
    <div
      className={base}
      role="group"
      aria-label={t.langLabel}
    >
      <button type="button" onClick={() => setLang("en")} className={seg(active === "en")} aria-pressed={active === "en"}>
        EN
      </button>
      <button type="button" onClick={() => setLang("zh")} className={seg(active === "zh")} aria-pressed={active === "zh"}>
        中文
      </button>
    </div>
  );
}
