"use client";
import { ShoppingCart } from "lucide-react";
import { useCart, type CartProduct } from "@/lib/cart";
import { flyToCart } from "@/lib/fly-to-cart";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n-client";
import { productName } from "@/lib/catalog-i18n";

export function AddToCartButton({ product }: { product: CartProduct }) {
  const { add, notifyAdded } = useCart();
  const { t, lang } = useI18n();
  return (
    <button
      onClick={(e) => { add(product); flyToCart(e.currentTarget, product.image).then(notifyAdded); }}
      aria-label={fmt(t.addAria, { name: productName(lang, product.slug, product.name) })}
      className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90 active:scale-95"
    >
      <ShoppingCart className="size-4" />{t.add}
    </button>
  );
}
