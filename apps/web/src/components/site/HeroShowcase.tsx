"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Star, Truck } from "lucide-react";
import { AddToCartButton } from "./AddToCartButton";
import { discountPercent, formatTND } from "@/lib/format";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n-client";
import { productName } from "@/lib/catalog-i18n";
import type { Product } from "@/lib/types";

/**
 * Hero (colonne de droite) : « produit du moment ».
 * Les produits phares défilent toutes les 3,5 s (pause au survol / au focus), léger effet de parallaxe
 * à la souris, pastilles flottantes, et bouton « Ajouter » relié au panier en tiroir.
 */
export function HeroShowcase({ products }: { products: Product[] }) {
  const { t, lang } = useI18n();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paused || products.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % products.length), 3500);
    return () => clearInterval(id);
  }, [paused, products.length, i]); // `i` : le minuteur repart de zéro après un choix manuel

  if (!products.length) {
    return (
      <div className="relative">
        <div className="absolute -inset-6 rounded-[3rem] bg-accent/15 blur-3xl" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Solution Orthopédique" fetchPriority="high" className="relative aspect-[4/3] w-full rounded-[2rem] bg-white object-contain p-8 shadow-soft" />
      </div>
    );
  }

  const p = products[i];

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = root.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", String(((e.clientX - r.left) / r.width - 0.5) * 2));
    el.style.setProperty("--my", String(((e.clientY - r.top) / r.height - 0.5) * 2));
  };
  const reset = () => { root.current?.style.setProperty("--mx", "0"); root.current?.style.setProperty("--my", "0"); setPaused(false); };

  return (
    <div
      ref={root}
      role="region" aria-roledescription="carrousel" aria-label={t.showcaseLabel}
      onMouseMove={onMove} onMouseEnter={() => setPaused(true)} onMouseLeave={reset}
      onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}
      className="relative"
    >
      <div className="absolute -inset-6 rounded-[3rem] bg-accent/20 blur-3xl" />

      <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card shadow-soft">
        {/* Scène : photo du produit + pastilles flottantes */}
        <div className="relative aspect-[4/3] bg-gradient-to-br from-secondary via-card to-muted">
          <div className="absolute inset-0" style={{ transform: "translate(calc(var(--mx,0) * 14px), calc(var(--my,0) * 10px))", transition: "transform .25s ease-out" }}>
            {products.map((x, idx) => (
              <div key={x.id} aria-hidden={idx !== i} className={`absolute inset-0 transition-all duration-700 ease-out ${idx === i ? "scale-100 opacity-100" : "pointer-events-none scale-90 opacity-0"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.image} alt={idx === i ? productName(lang, x.slug, x.name) : ""} fetchPriority={idx === 0 ? "high" : "auto"} className="size-full animate-[float_5s_ease-in-out_infinite] object-contain p-10 drop-shadow-xl" />
              </div>
            ))}
          </div>

          <div className="absolute start-4 top-4 flex animate-[float_6s_ease-in-out_infinite] items-center gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-soft backdrop-blur">
            <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Truck className="size-5" /></span>
            <div><p className="text-sm font-bold">{t.payOnDelivery}</p><p className="text-xs text-muted-foreground">{t.pickupFree}</p></div>
          </div>

          <div key={p.id} className="absolute end-4 top-4 flex animate-[float_7s_ease-in-out_infinite_.8s] flex-col items-end gap-2">
            {p.oldPrice && <span className="rounded-full bg-coral px-3 py-1 text-sm font-bold text-coral-foreground shadow-soft">-{discountPercent(p.price, p.oldPrice)}%</span>}
            <span className="rounded-full bg-card/95 px-3 py-1 text-xs font-bold text-primary shadow-soft backdrop-blur">{({ IN: t.inStock, LOW: t.lowStock, ON_ORDER: t.onOrder } as Record<string, string>)[p.stock] ?? p.stock}</span>
          </div>

          {products.length > 1 && (
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
              {products.map((x, idx) => (
                <button key={x.id} type="button" onClick={() => setI(idx)} aria-label={fmt(t.seeProduct, { name: productName(lang, x.slug, x.name) })} aria-current={idx === i}
                  className={`h-2 rounded-full transition-all duration-300 ${idx === i ? "w-8 bg-primary" : "w-2 bg-primary/30 hover:bg-primary/60"}`} />
              ))}
            </div>
          )}
        </div>

        {/* Infos du produit affiché */}
        <div key={p.id} className="flex animate-[fade-up_.45s_ease] items-center justify-between gap-4 border-t border-border bg-card px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">{p.brand} · {t.productOfTheMoment}</p>
            <Link href={`/produits/${p.slug}`} className="mt-0.5 block truncate font-bold leading-snug hover:text-primary">{productName(lang, p.slug, p.name)}</Link>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-primary">{formatTND(p.price)}</span>
              {p.oldPrice && <span className="text-xs text-muted-foreground line-through">{formatTND(p.oldPrice)}</span>}
              {p.rating > 0 && <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Star className="size-3.5 fill-current text-coral" />{p.rating}</span>}
            </div>
          </div>
          <AddToCartButton product={p} />
        </div>
      </div>
    </div>
  );
}
