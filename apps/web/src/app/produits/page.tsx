import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, PackageSearch } from "lucide-react";
import { getBrands, getCategories, getProducts } from "@/lib/api";
import { getDict } from "@/lib/i18n-server";
import { plural } from "@/lib/i18n";
import { categoryDescription, categoryName } from "@/lib/catalog-i18n";
import { ProductCard } from "@/components/site/ProductCard";
import { CatalogueSidebar, CatalogueToolbar, ResetFiltersButton } from "@/components/site/CatalogueControls";

type SP = { q?: string; category?: string; brand?: string; sort?: string; inStock?: string; page?: string };
const PER_PAGE = 48;

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const sp = await searchParams;
  const category = sp.category ? (await getCategories().catch(() => [])).find((c) => c.slug === sp.category) : undefined;
  // Recherches et filtres : utiles pour le visiteur, mais pas à indexer (contenu dupliqué).
  const filtered = !!(sp.q || sp.brand || sp.sort || sp.inStock);
  return {
    title: category ? category.name : "Catalogue",
    description: category
      ? `${category.name} : ${category.description}. Livraison en Tunisie, paiement à la livraison.`
      : "Parcourez notre catalogue : consommables médicaux, accessoires orthopédiques et produits de parapharmacie.",
    alternates: { canonical: category ? `/produits?category=${category.slug}` : "/produits" },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}


export default async function CataloguePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const { t, lang } = await getDict();
  const page = Math.max(1, Math.min(2000, Number(sp.page) || 1));
  const [categories, brands, fetched] = await Promise.all([
    getCategories(),
    getBrands(),
    getProducts({ q: sp.q, category: sp.category, brand: sp.brand, sort: sp.sort, inStock: sp.inStock === "1", limit: PER_PAGE + 1, skip: (page - 1) * PER_PAGE }),
  ]);
  const hasNext = fetched.length > PER_PAGE;
  const list = fetched.slice(0, PER_PAGE);
  const pageHref = (n: number) => { const p = new URLSearchParams(); for (const [k, v] of Object.entries(sp)) if (v && k !== "page") p.set(k, v); if (n > 1) p.set("page", String(n)); const q = p.toString(); return q ? `/produits?${q}` : "/produits"; };
  const current = categories.find((c) => c.slug === sp.category);
  const total = categories.filter((c) => c.parentId === null).reduce((s, c) => s + (c.distinctCount ?? c.productCount), 0);
  // Navigation comme sur gimaitaly.com : tant qu'une catégorie a des sous-catégories on les liste, les produits n'apparaissent qu'au dernier niveau
  // (ou dès qu'on cherche / filtre).
  const filtering = Boolean(sp.q || sp.brand || sp.inStock || sp.sort);
  const children = categories.filter((c) => c.parentId === (current?.id ?? null));
  const showSubcats = !filtering && children.length > 0;
  const trail: typeof categories = [];
  for (let c = current; c; c = c.parentId ? categories.find((x) => x.id === c!.parentId) : undefined) trail.unshift(c);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav aria-label="Fil d'Ariane" className="text-sm text-muted-foreground"><Link href="/" className="hover:text-primary">{t.breadcrumbHome}</Link> / {trail.length ? <Link href="/produits" className="hover:text-primary">{t.breadcrumbCatalogue}</Link> : <span className="text-foreground">{t.breadcrumbCatalogue}</span>}{trail.map((c, i) => <span key={c.slug}> / {i === trail.length - 1 ? <span className="text-foreground">{categoryName(lang, c.slug, c.name)}</span> : <Link href={`/produits?category=${c.slug}`} className="hover:text-primary">{categoryName(lang, c.slug, c.name)}</Link>}</span>)}</nav>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{current ? categoryName(lang, current.slug, current.name) : t.allProducts}</h1>
      {(!current || current.description !== current.name) && <p className="mt-2 max-w-2xl text-muted-foreground">{current ? categoryDescription(lang, current) : t.catalogueSub}</p>}
      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <CatalogueSidebar categories={categories} brands={brands} total={total} />
        <div>
          <CatalogueToolbar />
          {showSubcats && (
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {children.map((c) => (
                <li key={c.slug}>
                  <Link href={`/produits?category=${c.slug}`} className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition hover:border-primary hover:shadow-soft">
                    <span><span className="block font-bold leading-snug group-hover:text-primary">{categoryName(lang, c.slug, c.name)}</span><span className="text-xs text-muted-foreground">{plural(t.productsOne, t.productsMany, c.productCount)}</span></span>
                    <ChevronRight className="size-5 shrink-0 text-accent rtl:rotate-180" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {!showSubcats && <p className="mt-4 text-sm text-muted-foreground">{current && !filtering && current.productCount > 0 ? plural(t.productsOne, t.productsMany, current.productCount) : plural(t.productsOne, t.productsMany, list.length)}{page > 1 && ` · page ${page}`}</p>}
          {showSubcats ? null : list.length ? (
            <>
              <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
              {(page > 1 || hasNext) && (
                <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-3">
                  {page > 1 ? <Link href={pageHref(page - 1)} rel="prev" className="rounded-full border border-border px-5 py-2 text-sm font-bold hover:border-primary hover:text-primary">← Précédent</Link> : <span />}
                  <span className="text-sm text-muted-foreground">Page {page}</span>
                  {hasNext ? <Link href={pageHref(page + 1)} rel="next" className="rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground">Suivant →</Link> : <span />}
                </nav>
              )}
            </>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-primary"><PackageSearch className="size-6" /></span>
              <p className="mt-4 font-bold">{t.noResultTitle}</p>
              <p className="mt-1 text-sm text-muted-foreground">{current && !filtering ? "Les produits de cette catégorie seront bientôt disponibles. Contactez-nous pour un devis." : t.noResultText}</p>
              {current && !filtering ? <Link href="/contact" className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground">Nous contacter</Link> : <ResetFiltersButton />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
