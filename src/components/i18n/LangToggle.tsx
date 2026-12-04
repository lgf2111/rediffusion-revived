"use client";

// English / 简体字 / 繁体字 chrome toggle. Authored segmented control (not a
// browser <select>): three pill segments, the active one lit in brass. The box
// face stays bilingual regardless (senior-ux rule).

import { useLang } from "@/components/i18n/LangProvider";
import type { ChromeLang } from "@/lib/i18n/strings";

const OPTIONS: { id: ChromeLang; label: string }[] = [
  { id: "en", label: "EN" },
  { id: "cn", label: "简体" },
  { id: "tw", label: "繁體" },
];

export function LangToggle({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { lang, setLang, t } = useLang();

  const base =
    "relative inline-flex select-none items-center rounded-full p-0.5 text-sm font-medium " +
    (tone === "dark"
      ? "bg-black/30 ring-1 ring-brass-500/30"
      : "bg-stone-200/80 ring-1 ring-stone-300");

  const seg = (on: boolean) =>
    "min-w-[3rem] rounded-full px-3 py-1 text-center transition-colors " +
    (on
      ? "bg-brass-500 text-teak-950 shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
      : tone === "dark"
        ? "text-amber-100/70 hover:text-amber-50"
        : "text-stone-500 hover:text-stone-800");

  return (
    <div className={base} role="group" aria-label={t.langLabel}>
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => setLang(o.id)}
          className={seg(lang === o.id)}
          aria-pressed={lang === o.id}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
