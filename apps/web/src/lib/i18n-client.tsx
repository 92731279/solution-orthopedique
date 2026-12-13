"use client";
import { createContext, useCallback, useContext, useMemo, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { dictionaries, LANG_COOKIE, type Dict, type Lang } from "./i18n";

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void; switching: boolean };
const I18nCtx = createContext<Ctx | null>(null);

/** `lang` vient du serveur (cookie). Changer de langue = écrire le cookie puis rafraîchir les composants serveur. */
export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const router = useRouter();
  const [switching, start] = useTransition();
  const setLang = useCallback((l: Lang) => {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    start(() => router.refresh());
  }, [router]);
  const value = useMemo<Ctx>(() => ({ lang, t: dictionaries[lang], setLang, switching }), [lang, setLang, switching]);
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n() {
  const c = useContext(I18nCtx);
  if (!c) throw new Error("useI18n must be used inside I18nProvider");
  return c;
}
