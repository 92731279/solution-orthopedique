"use client";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatTND } from "@/lib/format";
import { PromoField } from "@/components/site/PromoField";
import { productName } from "@/lib/catalog-i18n";
import { fmt, plural } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n-client";

export default function CartPage() {
  const { lines, subtotal, setQty, remove, count, ready, settings, deliveryFee, discount } = useCart();
  const { t, lang } = useI18n();
  const fee = deliveryFee(subtotal, "DELIVERY");

  if (!ready) return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6"><div className="h-9 w-56 animate-pulse rounded-lg bg-muted" /></div>;

  if (!lines.length)
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-secondary text-primary"><ShoppingBag className="size-7" /></span>
        <h1 className="mt-6 text-2xl font-extrabold">{t.cartEmpty}</h1>
        <p className="mt-2 text-muted-foreground">{t.cartEmptyText}</p>
        <Link href="/produits" className="mt-6 inline-flex rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground">{t.explore}</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">{t.cartTitle} <span className="text-lg font-semibold text-muted-foreground">({plural(t.itemsOne, t.itemsMany, count)})</span></h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-4">
          {lines.map(({ product: p, qty }) => (
            <li key={p.slug} className="grid grid-cols-[80px_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={productName(lang, p.slug, p.name)} className="size-20 rounded-xl bg-muted/40 object-contain p-2 sm:size-24" />
              <div className="min-w-0">
                <Link href={`/produits/${p.slug}`} className="font-bold hover:text-primary">{productName(lang, p.slug, p.name)}</Link>
                <p className="text-sm text-muted-foreground">{fmt(t.perUnit, { price: formatTND(p.price) })}</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-border">
                    <button aria-label={t.decrease} onClick={() => setQty(p.slug, qty - 1)} className="grid size-9 place-items-center"><Minus className="size-3.5" /></button>
                    <span className="w-7 text-center text-sm font-bold">{qty}</span>
                    <button aria-label={t.increase} onClick={() => setQty(p.slug, qty + 1)} className="grid size-9 place-items-center"><Plus className="size-3.5" /></button>
                  </div>
                  <button onClick={() => remove(p.slug)} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive"><Trash2 className="size-4" />{t.remove}</button>
                </div>
              </div>
              <p className="col-start-2 text-lg font-extrabold text-primary sm:col-start-3">{formatTND(p.price * qty)}</p>
            </li>
          ))}
        </ul>
        <aside className="h-fit rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-32">
          <h2 className="text-lg font-extrabold">{t.summary}</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">{t.subtotal}</dt><dd className="font-semibold">{formatTND(subtotal)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-accent"><dt>{t.promoCode}</dt><dd className="font-semibold">-{formatTND(discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted-foreground">{t.estDelivery}</dt><dd className="font-semibold">{fee ? formatTND(fee) : t.offered}</dd></div>
            <div className="flex justify-between border-t border-border pt-3 text-base"><dt className="font-bold">{t.total}</dt><dd className="font-extrabold text-primary">{formatTND(subtotal - discount + fee)}</dd></div>
          </dl>
          <PromoField />
          {fee > 0 && <p className="mt-4 rounded-xl bg-secondary p-3 text-xs text-secondary-foreground">{fmt(t.freeLeft, { amount: formatTND(settings.freeDeliveryFrom - subtotal) })}</p>}
          <Link href="/commande" className="mt-6 flex w-full justify-center rounded-full bg-primary py-3.5 font-bold text-primary-foreground shadow-soft hover:bg-primary/90">{t.orderBtn}</Link>
          <Link href="/produits" className="mt-3 block text-center text-sm font-semibold text-primary">{t.keepShopping}</Link>
        </aside>
      </div>
    </div>
  );
}
