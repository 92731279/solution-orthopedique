"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Globe } from "lucide-react";
import { languages } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n-client";

export function LanguageSwitcher() {
  const { lang, setLang, t, switching } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = languages.find((l) => l.code === lang)!;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}
        aria-label={`${t.language} : ${current.label}`}
        className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-foreground/80 transition hover:bg-muted ${switching ? "opacity-60" : ""}`}>
        <Globe className="size-4" /><span className="uppercase">{lang}</span>
      </button>
      {open && (
        <ul role="listbox" aria-label={t.language} className="absolute end-0 top-full z-50 mt-2 w-44 animate-[fade-up_.2s_ease] overflow-hidden rounded-2xl border border-border bg-card p-1 shadow-soft">
          {languages.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button type="button" lang={l.code} onClick={() => { setLang(l.code); setOpen(false); }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-muted ${l.code === lang ? "text-primary" : "text-foreground"}`}>
                {l.label}{l.code === lang && <Check className="size-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
