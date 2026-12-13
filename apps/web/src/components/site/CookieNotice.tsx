"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n-client";

const KEY = "ms_notice_ok";

// Le site n'utilise que des stockages strictement nécessaires (panier, session admin) : pas de traceur publicitaire ni de mesure d'audience.
// Ce bandeau est donc une information, pas une demande de consentement.
export function CookieNotice() {
  const { t } = useI18n();
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { setShow(!localStorage.getItem(KEY)); } catch { setShow(true); }
  }, []);
  if (!show) return null;
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch {} setShow(false); };
  return (
    <div role="region" aria-label={t.cookieAria} className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-border bg-card p-4 text-sm shadow-soft">
      <p className="text-muted-foreground">{t.cookieText} <Link href="/confidentialite" className="font-semibold text-primary underline">{t.cookieMore}</Link></p>
      <button onClick={close} className="mt-3 rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90">{t.cookieOk}</button>
    </div>
  );
}
