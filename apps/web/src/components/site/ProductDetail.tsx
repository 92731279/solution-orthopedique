"use client";
import Link from "next/link";
import { FileText, Minus, Plus, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { flyToCart } from "@/lib/fly-to-cart";
import { fmt } from "@/lib/i18n";
import { productDescription, productName, productShort } from "@/lib/catalog-i18n";
import { useI18n } from "@/lib/i18n-client";
import { quoteHref } from "@/lib/quote";
import type { Product } from "@/lib/types";
import { SafeImage } from "./SafeImage";

// The prototype shows three "views" of the same photo (zoom levels); with real galleries,
// replace this with an `images: string[]` field on Product.
const views = ["object-contain p-10", "object-contain p-2 scale-125", "object-contain p-16"];

export function ProductGallery({ image, name }: { image: string; name: string }) {
  const [view, setView] = useState(0);
  const { t } = useI18n();
  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-3xl border border-border bg-card">
        <SafeImage src={image} alt={name} className={`size-full transition ${views[view]}`} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {views.map((v, i) => (
          <button key={i} onClick={() => setView(i)} aria-label={fmt(t.viewN, { n: i + 1 })} className={`aspect-square overflow-hidden rounded-2xl border-2 bg-card ${view === i ? "border-primary" : "border-border"}`}>
            <SafeImage src={image} alt="" className={`size-full ${v}`} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProductPurchase({ product }: { product: Product }) {
  const { add, notifyAdded } = useCart();
  const { t } = useI18n();
  const [qty, setQty] = useState(1);
  if (product.priceOnRequest) {
    return (
      <div className="mt-6">
        <Link href={quoteHref(product)} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 font-bold text-primary-foreground shadow-soft transition hover:bg-primary/90">
          <FileText className="size-5" />Demander un devis
        </Link>
        <p className="mt-2 text-xs text-muted-foreground">Réponse rapide par e-mail ou par téléphone. Aucun paiement en ligne pour ce produit.</p>
      </div>
    );
  }
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-full border border-border bg-card">
        <button aria-label={t.decrease} onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-11 place-items-center hover:text-primary"><Minus className="size-4" /></button>
        <span className="w-8 text-center font-bold" aria-label={t.quantity}>{qty}</span>
        <button aria-label={t.increase} onClick={() => setQty((q) => Math.min(99, q + 1))} className="grid size-11 place-items-center hover:text-primary"><Plus className="size-4" /></button>
      </div>
      <button
        onClick={(e) => { add(product, qty); flyToCart(e.currentTarget, product.image).then(notifyAdded); }}
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 font-bold text-primary-foreground shadow-soft transition hover:bg-primary/90 sm:flex-none"
      >
        <ShoppingCart className="size-5" />{t.addToCart}
      </button>
    </div>
  );
}

export function ProductTabs({ product }: { product: Product }) {
  const [tab, setTab] = useState<"desc" | "specs">("desc");
  const { t, lang } = useI18n();
  return (
    <section className="mt-16 rounded-3xl border border-border bg-card p-6 sm:p-8">
      <div role="tablist" className="flex gap-6 border-b border-border">
        {([["desc", t.tabDesc], ["specs", t.tabSpecs]] as const).map(([k, v]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`-mb-px border-b-2 pb-3 text-sm font-bold transition ${tab === k ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{v}</button>
        ))}
      </div>
      {tab === "desc" ? (
        <div className="mt-6 max-w-3xl space-y-4 leading-relaxed text-muted-foreground"><p>{productDescription(lang, product)}</p><p>{productShort(lang, product)}</p></div>
      ) : (
        <dl className="mt-6 grid gap-x-10 sm:grid-cols-2">
          {product.specs.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4 border-b border-border py-3 text-sm"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>
          ))}
        </dl>
      )}
    </section>
  );
}
