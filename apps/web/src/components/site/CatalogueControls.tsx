"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { categoryName } from "@/lib/catalog-i18n";
import { useI18n } from "@/lib/i18n-client";
import type { Category } from "@/lib/types";

const sortKeys = { pertinence: "sortRelevance", "prix-asc": "sortPriceAsc", "prix-desc": "sortPriceDesc", note: "sortRated" } as const;

// Filters live in the URL so catalogue pages are shareable and rendered on the server.
function useCatalogueParams() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const set = (patch: Record<string, string>) => {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) (v ? p.set(k, v) : p.delete(k));
    start(() => router.replace(p.size ? `${pathname}?${p}` : pathname, { scroll: false }));
  };
  const reset = () => start(() => router.replace(pathname, { scroll: false }));
  return { sp, set, reset, pending };
}

export function CatalogueSidebar({ categories, brands, total }: { categories: Category[]; brands: string[]; total: number }) {
  const { sp, set, reset } = useCatalogueParams();
  const { t, lang } = useI18n();
  const cat = sp.get("category") ?? "";
  const brand = sp.get("brand") ?? "";
  const inStock = sp.get("inStock") === "1";
  const hasFilters = Boolean(sp.get("q") || cat || brand || inStock);
  // Arbre : on affiche les familles, et seulement les enfants de la branche ouverte (la catégorie choisie et ses parents).
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const open = new Set<number>();
  for (let c = bySlug.get(cat); c; c = c.parentId ? categories.find((x) => x.id === c!.parentId) : undefined) open.add(c.id);
  const renderLevel = (parentId: number | null, depth: number): React.ReactNode =>
    categories.filter((c) => c.parentId === parentId).map((c) => (
      <li key={c.slug}>
        <button onClick={() => set({ category: c.slug })} style={{ paddingInlineStart: `${0.75 + depth * 0.9}rem` }} className={`w-full rounded-lg py-2 pe-3 text-start transition ${depth === 0 ? "font-semibold" : "text-[0.8rem]"} ${cat === c.slug ? "bg-secondary font-bold text-primary" : "hover:bg-muted"}`}>
          {categoryName(lang, c.slug, c.name)} <span className="float-end text-muted-foreground">{c.productCount}</span>
        </button>
        {open.has(c.id) && categories.some((x) => x.parentId === c.id) && <ul className="space-y-0.5">{renderLevel(c.id, depth + 1)}</ul>}
      </li>
    ));

  return (
    <aside className="h-fit space-y-6 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-32">
      <div className="flex items-center gap-2 font-bold"><SlidersHorizontal className="size-4 text-accent" />{t.filters}</div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t.categoriesLabel}</p>
        <ul className="mt-3 space-y-1 text-sm">
          <li><button onClick={() => set({ category: "" })} className={`w-full rounded-lg px-3 py-2 text-left font-semibold transition ${!cat ? "bg-secondary text-primary" : "hover:bg-muted"}`}>{t.allCategories} <span className="float-right text-muted-foreground">{total}</span></button></li>
          {renderLevel(null, 0)}
        </ul>
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t.brandsLabel}</p>
        <ul className="mt-3 space-y-1 text-sm">
          {brands.map((b) => (
            <li key={b}><label className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 hover:bg-muted"><input type="radio" name="brand" checked={brand === b} onChange={() => set({ brand: b })} className="accent-primary" />{b}</label></li>
          ))}
          {brand && <li><button onClick={() => set({ brand: "" })} className="px-3 py-1 text-xs font-bold text-primary hover:underline">{t.allBrands}</button></li>}
        </ul>
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t.availability}</p>
        <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-sm hover:bg-muted"><input type="checkbox" checked={inStock} onChange={(e) => set({ inStock: e.target.checked ? "1" : "" })} className="accent-primary" />{t.availableNow}</label>
      </div>
      {hasFilters && <button onClick={reset} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border py-2 text-sm font-bold transition hover:border-primary hover:text-primary"><RotateCcw className="size-4" />{t.resetBtn}</button>}
    </aside>
  );
}

export function CatalogueToolbar() {
  const { sp, set, pending } = useCatalogueParams();
  const { t } = useI18n();
  const urlQ = sp.get("q") ?? "";
  const [q, setQ] = useState(urlQ);

  // Keep the box in sync when the URL changes elsewhere (reset, header search).
  useEffect(() => setQ(urlQ), [urlQ]);
  // Debounce typing into the URL.
  useEffect(() => {
    if (q === urlQ) return;
    const t = setTimeout(() => set({ q: q.trim() }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center" aria-busy={pending}>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.searchCatalogue} aria-label={t.searchCatalogue} className="h-11 w-full rounded-full border border-input bg-card ps-9 pe-4 text-sm outline-hidden focus:ring-3 focus:ring-ring/20" />
      </div>
      <select aria-label={t.sortLabel} value={sp.get("sort") ?? "pertinence"} onChange={(e) => set({ sort: e.target.value === "pertinence" ? "" : e.target.value })} className="h-11 rounded-full border border-input bg-card px-4 text-sm font-semibold outline-hidden">
        {Object.entries(sortKeys).map(([k, v]) => <option key={k} value={k}>{t[v]}</option>)}
      </select>
    </div>
  );
}

export function ResetFiltersButton() {
  const { reset } = useCatalogueParams();
  const { t } = useI18n();
  return <button onClick={reset} className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">{t.resetFilters}</button>;
}
