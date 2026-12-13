"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Check, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatTND } from "@/lib/format";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n-client";
import { productName } from "@/lib/catalog-i18n";

export function CartDrawer() {
  const { drawerOpen: open, closeDrawer, lines, count, subtotal, settings, setQty, remove, deliveryFee, discount, promo } = useCart();
  const { t, lang } = useI18n();
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Ferme le tiroir à chaque changement de page.
  useEffect(() => { closeDrawer(); }, [pathname, closeDrawer]);

  // Échap pour fermer, scroll de la page bloqué, focus géré (rendu au bouton d'origine à la fermeture).
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeDrawer(); };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      opener?.focus?.();
    };
  }, [open, closeDrawer]);

  const free = settings.freeDeliveryFrom;
  const remaining = Math.max(0, free - subtotal);
  const pct = Math.min(100, (subtotal / free) * 100);
  const reached = lines.length > 0 && remaining === 0;
  const fee = deliveryFee(subtotal, "DELIVERY");

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div onClick={closeDrawer} className={`absolute inset-0 bg-foreground/40 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <aside
        role="dialog" aria-modal="true" aria-label={t.cartTitle}
        className={`absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-card shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "ltr:translate-x-full rtl:-translate-x-full"}`}
      >
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-lg font-extrabold">{t.cartTitle} <span className="text-sm font-semibold text-muted-foreground">({count})</span></h2>
          <button ref={closeRef} onClick={closeDrawer} aria-label={t.closeCart} className="grid size-9 place-items-center rounded-full hover:bg-muted"><X className="size-5" /></button>
        </header>

        {lines.length > 0 && (
          <div className="border-b border-border bg-secondary/50 px-5 py-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-secondary-foreground">
              {reached ? (
                <><span className="grid size-5 animate-[pop_.4s_ease] place-items-center rounded-full bg-accent text-accent-foreground"><Check className="size-3.5" /></span>{t.freeReached}</>
              ) : (
                <><Truck className="size-4 text-primary" />{t.freeLeft.split("{amount}")[0]}<strong className="text-primary">{formatTND(remaining)}</strong>{t.freeLeft.split("{amount}")[1]}</>
              )}
            </p>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuemin={0} aria-valuemax={free} aria-valuenow={Math.min(subtotal, free)} aria-label={t.progressAria}>
              <div className={`h-full rounded-full transition-all duration-700 ease-out ${reached ? "bg-accent" : "bg-brand"}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        {lines.length === 0 ? (
          <div className="grid flex-1 place-items-center px-6 text-center">
            <div>
              <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-secondary text-primary"><ShoppingBag className="size-7" /></span>
              <p className="mt-5 text-lg font-extrabold">{t.cartEmpty}</p>
              <p className="mt-1 text-sm text-muted-foreground">{fmt(t.freeFrom, { amount: formatTND(free).replace(",000", "") })}</p>
              <Link href="/produits" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">{t.explore}</Link>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {lines.map(({ product: p, qty }) => (
                <li key={p.slug} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt={productName(lang, p.slug, p.name)} className="size-16 rounded-xl bg-muted/40 object-contain p-1.5" />
                  <div className="min-w-0">
                    <Link href={`/produits/${p.slug}`} className="line-clamp-2 text-sm font-bold leading-snug hover:text-primary">{productName(lang, p.slug, p.name)}</Link>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex items-center rounded-full border border-border">
                        <button aria-label={t.decrease} onClick={() => setQty(p.slug, qty - 1)} className="grid size-7 place-items-center"><Minus className="size-3" /></button>
                        <span className="w-6 text-center text-xs font-bold">{qty}</span>
                        <button aria-label={t.increase} onClick={() => setQty(p.slug, qty + 1)} className="grid size-7 place-items-center"><Plus className="size-3" /></button>
                      </div>
                      <button onClick={() => remove(p.slug)} aria-label={fmt(t.removeItem, { name: productName(lang, p.slug, p.name) })} className="grid size-7 place-items-center rounded-full text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
                    </div>
                  </div>
                  <p className="text-sm font-extrabold text-primary">{formatTND(p.price * qty)}</p>
                </li>
              ))}
            </ul>
            <footer className="border-t border-border bg-card px-5 py-4">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">{t.subtotal}</dt><dd className="font-semibold">{formatTND(subtotal)}</dd></div>
                {discount > 0 && <div className="flex justify-between text-accent"><dt>{promo?.code}</dt><dd className="font-semibold">-{formatTND(discount)}</dd></div>}
                <div className="flex justify-between"><dt className="text-muted-foreground">{t.delivery}</dt><dd className="font-semibold">{fee ? formatTND(fee) : t.offered}</dd></div>
                <div className="flex justify-between border-t border-border pt-2 text-base"><dt className="font-bold">{t.total}</dt><dd className="font-extrabold text-primary">{formatTND(subtotal - discount + fee)}</dd></div>
              </dl>
              <Link href="/commande" className="mt-4 flex w-full justify-center rounded-full bg-primary py-3.5 font-bold text-primary-foreground shadow-soft transition hover:bg-primary/90">{t.checkout}</Link>
              <Link href="/panier" className="mt-2 block text-center text-sm font-semibold text-primary">{t.viewCart}</Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
