"use client";
import Link from "next/link";
import { FileText, Star } from "lucide-react";
import { FavoriteButton } from "./FavoriteButton";
import { AddToCartButton } from "./AddToCartButton";
import { discountPercent, formatTND, stockText } from "@/lib/format";
import { productName } from "@/lib/catalog-i18n";
import { quoteHref } from "@/lib/quote";
import { SafeImage } from "./SafeImage";
import { useI18n } from "@/lib/i18n-client";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { t, lang } = useI18n();
  const name = productName(lang, product.slug, product.name);
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-soft">
      <Link href={`/produits/${product.slug}`} className="relative block aspect-square overflow-hidden bg-muted/40">
        <SafeImage src={product.image} alt={name} loading="lazy" className="size-full object-contain p-6 transition duration-500 group-hover:scale-105" />
        <FavoriteButton slug={product.slug} name={name} className="absolute end-3 top-3" />
        {product.oldPrice && <span className="absolute start-3 top-3 rounded-full bg-coral px-2.5 py-1 text-xs font-bold text-coral-foreground">-{discountPercent(product.price, product.oldPrice)}%</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">{product.brand}</p>
        <Link href={`/produits/${product.slug}`} className="mt-1 font-bold leading-snug hover:text-primary">{name}</Link>
        {product.supplierCode && <p className="mt-1 text-xs text-muted-foreground">Code <span className="font-mono font-semibold text-foreground">{product.supplierCode}</span>{product.saleUnit && <> · {product.saleUnit}</>}</p>}
        <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">{product.rating > 0 && <><Star className="size-3.5 fill-current text-coral" />{product.rating} · </>}{product.priceOnRequest ? "Disponibilité : nous consulter" : stockText(t, product.stock)}</div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          {product.priceOnRequest ? (
            <>
              <p className="text-sm font-extrabold text-primary">Prix sur demande</p>
              <Link href={quoteHref(product)} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90 active:scale-95"><FileText className="size-4" />Devis</Link>
            </>
          ) : (
            <>
              <div>
                <p className="text-lg font-extrabold text-primary">{formatTND(product.price)}</p>
                {product.oldPrice && <p className="text-xs text-muted-foreground line-through">{formatTND(product.oldPrice)}</p>}
              </div>
              <AddToCartButton product={product} />
            </>
          )}
        </div>
      </div>
    </article>
  );
}
