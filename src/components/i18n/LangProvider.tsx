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
  // Default to Traditional Chinese (繁體): the project targets dialect-first
  // elderly, who grew up reading Traditional characters, and Cantonese is
  // conventionally written Traditional. Phone-native family can switch to
  // English or Simplified; the box voice is Cantonese either way.
  const [lang, setLangState] = useState<ChromeLang>("tw");

  // Read the saved choice after mount (localStorage is client-only).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved === "en" || saved === "cn" || saved === "tw") setLangState(saved);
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

  // Cycle English → 简体字 → 繁体字 → English.
  const toggle = useCallback(() => {
    setLang(lang === "en" ? "cn" : lang === "cn" ? "tw" : "en");
  }, [lang, setLang]);

  return <Ctx.Provider value={{ lang, t: strings(lang), setLang, toggle }}>{children}</Ctx.Provider>;
}

export function useLang(): LangApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLang must be used inside <LangProvider>");
  return v;
}
