"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { syncCart, validatePromo } from "@/app/actions";
import type { Product, ShopSettings } from "./types";

export type CartProduct = Pick<Product, "slug" | "name" | "brand" | "price" | "image">;
export type CartLine = { product: CartProduct; qty: number };

type CartCtx = {
  lines: CartLine[]; count: number; subtotal: number; ready: boolean; settings: ShopSettings;
  add: (p: CartProduct, qty?: number) => void; setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void; clear: () => void;
  deliveryFee: (subtotal: number, mode: "DELIVERY" | "PICKUP") => number;
  drawerOpen: boolean; openDrawer: () => void; closeDrawer: () => void;
  bump: number; notifyAdded: () => void;
  promo: { code: string; label: string } | null; discount: number;
  applyPromo: (code: string) => Promise<string | null>; clearPromo: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "so-cart-v2";
const PROMO_KEY = "so-promo";
const snap = ({ slug, name, brand, price, image }: CartProduct): CartProduct => ({ slug, name, brand, price, image });

export function CartProvider({ children, settings }: { children: ReactNode; settings: ShopSettings }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const synced = useRef(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [promo, setPromo] = useState<{ code: string; label: string; discount: number } | null>(null);

  // Load from localStorage after mount (avoids SSR hydration mismatch).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) setLines(parsed.filter((l) => l?.product?.slug && l.qty > 0));
      }
    } catch { /* corrupted storage: start empty */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  // Once per page load, refresh prices and drop products that no longer exist.
  useEffect(() => {
    if (!ready || synced.current || !lines.length) return;
    synced.current = true;
    syncCart(lines.map((l) => l.product.slug))
      .then((fresh) => {
        const bySlug = new Map(fresh.map((p) => [p.slug, p]));
        setLines((cur) => cur.flatMap((l) => (bySlug.has(l.product.slug) ? [{ ...l, product: bySlug.get(l.product.slug)! }] : [])));
      })
      .catch(() => { /* offline: keep local snapshot, the server recomputes prices on order */ });
  }, [ready, lines]);

  const subtotalNow = lines.reduce((s, l) => s + l.qty * l.product.price, 0);

  // Le code promo est mémorisé, puis revérifié par le serveur à chaque changement du panier (le montant de la remise en dépend).
  useEffect(() => { try { const c = localStorage.getItem(PROMO_KEY); if (c) setPromo({ code: c, label: "", discount: 0 }); } catch {} }, []);
  useEffect(() => {
    if (!ready || !promo) return;
    if (subtotalNow <= 0) return;
    let stale = false;
    validatePromo(promo.code, subtotalNow).then((r) => {
      if (stale) return;
      if (r.ok) setPromo((p) => (p && p.code === r.code && p.discount === r.discount && p.label === r.label ? p : { code: r.code, label: r.label, discount: r.discount }));
      else { setPromo(null); try { localStorage.removeItem(PROMO_KEY); } catch {} }
    });
    return () => { stale = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, subtotalNow, promo?.code]);

  const applyPromo = useCallback(async (code: string) => {
    const r = await validatePromo(code, subtotalNow);
    if (!r.ok) return r.error;
    setPromo({ code: r.code, label: r.label, discount: r.discount });
    try { localStorage.setItem(PROMO_KEY, r.code); } catch {}
    return null;
  }, [subtotalNow]);
  const clearPromo = useCallback(() => { setPromo(null); try { localStorage.removeItem(PROMO_KEY); } catch {} }, []);

  const add = useCallback((p: CartProduct, qty = 1) => {
    setLines((cur) => {
      const i = cur.findIndex((l) => l.product.slug === p.slug);
      if (i === -1) return [...cur, { product: snap(p), qty }];
      return cur.map((l, j) => (j === i ? { product: snap(p), qty: Math.min(99, l.qty + qty) } : l));
    });
  }, []);
  const setQty = useCallback((slug: string, qty: number) =>
    setLines((cur) => cur.map((l) => (l.product.slug === slug ? { ...l, qty: Math.min(99, Math.max(1, qty)) } : l))), []);
  const remove = useCallback((slug: string) => setLines((cur) => cur.filter((l) => l.product.slug !== slug)), []);
  const clear = useCallback(() => { setLines([]); setPromo(null); try { localStorage.removeItem(PROMO_KEY); } catch {} }, []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  // Appelé quand l'animation d'ajout arrive sur l'icône : rebond de l'icône + ouverture du tiroir.
  const notifyAdded = useCallback(() => { setBump((b) => b + 1); setDrawerOpen(true); }, []);

  const value = useMemo<CartCtx>(() => ({
    lines, ready, settings, add, setQty, remove, clear,
    drawerOpen, openDrawer, closeDrawer, bump, notifyAdded, applyPromo, clearPromo,
    promo: promo && promo.label ? { code: promo.code, label: promo.label } : null,
    discount: promo?.label ? promo.discount : 0,
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + l.qty * l.product.price, 0),
    deliveryFee: (subtotal, mode) => (mode === "PICKUP" || subtotal >= settings.freeDeliveryFrom ? 0 : settings.deliveryFee),
  }), [lines, ready, settings, add, setQty, remove, clear, drawerOpen, openDrawer, closeDrawer, bump, notifyAdded, promo, applyPromo, clearPromo]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
