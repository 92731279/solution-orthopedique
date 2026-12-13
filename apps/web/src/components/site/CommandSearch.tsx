"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatTND } from "@/lib/format";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n-client";

type Hit = { slug: string; name: string; brand: string; category: string; price: number; image: string };
export const OPEN_SEARCH_EVENT = "so:open-search";

/** Fenêtre de recherche instantanée : Ctrl/⌘ + K (ou clic sur la barre de recherche), flèches + Entrée au clavier. */
export function CommandSearch() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false); // la réponse correspond bien à la saisie courante
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const trimmed = q.trim();

  const close = useCallback(() => { setOpen(false); setQ(""); setHits([]); setDone(false); }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener(OPEN_SEARCH_EVENT, onOpen); };
  }, []);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // Recherche avec délai (250 ms) ; une réponse tardive d'une ancienne saisie est ignorée.
  useEffect(() => {
    if (!open || trimmed.length < 2) return;
    const ctrl = new AbortController();
    setLoading(true); setDone(false);
    const id = setTimeout(async () => {
      try {
        const res = await fetch(`/recherche-rapide?q=${encodeURIComponent(trimmed)}`, { signal: ctrl.signal });
        const data = (await res.json()) as { results: Hit[] };
        setHits(data.results); setActive(0); setDone(true); setLoading(false);
      } catch (e) { if ((e as Error).name !== "AbortError") { setHits([]); setDone(true); setLoading(false); } }
    }, 250);
    return () => { clearTimeout(id); ctrl.abort(); };
  }, [trimmed, open]);

  if (!open) return null;
  const shown = trimmed.length >= 2 ? hits : [];
  const go = (href: string) => { close(); router.push(href); };
  const seeAll = `/produits?q=${encodeURIComponent(trimmed)}`;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowDown" && shown.length) { e.preventDefault(); setActive((a) => (a + 1) % shown.length); }
    else if (e.key === "ArrowUp" && shown.length) { e.preventDefault(); setActive((a) => (a - 1 + shown.length) % shown.length); }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (shown[active]) go(`/produits/${shown[active].slug}`);
      else if (trimmed) go(seeAll);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-foreground/40 p-4 pt-[12vh] backdrop-blur-xs" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div role="dialog" aria-modal="true" aria-label={t.searchAria} dir={lang === "ar" ? "rtl" : "ltr"} onKeyDown={onKeyDown} className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input
            ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.cmdPlaceholder} aria-label={t.searchAria}
            role="combobox" aria-expanded={shown.length > 0} aria-controls="cmd-results" aria-activedescendant={shown[active] ? `cmd-${active}` : undefined}
            autoComplete="off" maxLength={60} className="h-14 w-full bg-transparent text-base outline-hidden placeholder:text-muted-foreground"
          />
          {loading ? <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" /> : null}
          <button type="button" onClick={close} aria-label={t.cmdClose} className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted"><X className="size-4" /></button>
        </div>
        <div className="max-h-[55vh] overflow-y-auto">
          {trimmed.length < 2 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">{t.cmdHint}</p>
          ) : done && shown.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">{fmt(t.cmdNone, { q: trimmed })}</p>
          ) : (
            <ul id="cmd-results" role="listbox" className="p-2">
              {shown.map((h, i) => (
                <li key={h.slug} id={`cmd-${i}`} role="option" aria-selected={i === active}>
                  <Link href={`/produits/${h.slug}`} onClick={close} onMouseEnter={() => setActive(i)} className={`flex items-center gap-3 rounded-xl p-2 ${i === active ? "bg-primary/10" : ""}`}>
                    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted">
                      <img src={h.image} alt="" className="size-full object-contain p-1" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">{h.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{h.brand} · {h.category}</span>
                    </span>
                    <span className="shrink-0 text-sm font-extrabold text-primary" dir="ltr">{formatTND(h.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {trimmed.length >= 2 && done && shown.length > 0 && (
            <Link href={seeAll} onClick={close} className="block border-t border-border px-5 py-3 text-center text-sm font-bold text-primary hover:bg-muted">{fmt(t.cmdAll, { q: trimmed })}</Link>
          )}
        </div>
        <p className="hidden border-t border-border bg-muted/50 px-4 py-2 text-xs text-muted-foreground sm:block">{t.cmdNav}</p>
      </div>
    </div>
  );
}
