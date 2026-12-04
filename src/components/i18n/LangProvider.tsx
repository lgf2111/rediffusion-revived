"use client";

// Chrome-language choice (EN / 中文) for the demo landing and family phone,
// persisted in localStorage so it sticks on refresh. The box face stays
// bilingual regardless of this choice (senior-ux rule).

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { strings, type ChromeLang, type Strings } from "@/lib/i18n/strings";

const KEY = "rd-chrome-lang";

interface LangApi {
  lang: ChromeLang;
  t: Strings;
  setLang: (l: ChromeLang) => void;
  toggle: () => void;
}

const Ctx = createContext<LangApi | null>(null);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<ChromeLang>("both");

  // Read the saved choice after mount (localStorage is client-only).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved === "zh" || saved === "en" || saved === "both") setLangState(saved);
    } catch {
      /* private mode / no storage: fall back to default */
    }
  }, []);

  const setLang = useCallback((l: ChromeLang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  // One-tap switch between the two states the toggle exposes: English and 中文.
  const toggle = useCallback(() => {
    setLang(lang === "zh" ? "en" : "zh");
  }, [lang, setLang]);

  return <Ctx.Provider value={{ lang, t: strings(lang), setLang, toggle }}>{children}</Ctx.Provider>;
}

export function useLang(): LangApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLang must be used inside <LangProvider>");
  return v;
}
