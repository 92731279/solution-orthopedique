"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, User, Search, ShoppingCart, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { OPEN_SEARCH_EVENT } from "./CommandSearch";
import { useFavorites } from "@/lib/favorites";
import { useCart } from "@/lib/cart";
import { formatTND } from "@/lib/format";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n-client";
import type { ShopSettings } from "@/lib/types";

const nav = [
  { href: "/", key: "navHome", exact: true },
  { href: "/produits", key: "navCatalogue", exact: false },
] as const;

export function SiteHeader({ settings, loggedIn = false }: { settings: ShopSettings; loggedIn?: boolean }) {
  const { slugs: favs } = useFavorites();
  const { count, ready, openDrawer, bump } = useCart();
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/produits?q=${encodeURIComponent(q.trim())}` : "/produits");
    setOpen(false);
  };
  const active = (n: (typeof nav)[number]) => (n.exact ? pathname === n.href : pathname.startsWith(n.href));
  const searchInput = "h-10 w-full rounded-full border border-input bg-muted/60 ps-9 pe-4 text-sm outline-hidden transition focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/20";

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-lg">
      <div className="bg-primary text-primary-foreground">
        <p className="mx-auto max-w-7xl px-4 py-1.5 text-center text-xs font-medium sm:px-6">{fmt(t.freeShipBar, { amount: formatTND(settings.freeDeliveryFrom).replace(",000", "") })}</p>
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:gap-8">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm font-semibold text-foreground/80 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={`transition-colors hover:text-primary ${active(n) ? "text-primary" : ""}`}>{t[n.key]}</Link>
          ))}
          <Link href="/contact" className="transition-colors hover:text-primary">{t.navContact}</Link>
        </nav>
        <form onSubmit={submit} className="relative ms-auto hidden max-w-sm flex-1 md:block">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={(e) => { e.currentTarget.blur(); window.dispatchEvent(new Event(OPEN_SEARCH_EVENT)); }} placeholder={t.search} aria-label={t.searchAria} className={searchInput} />
          <kbd className="pointer-events-none absolute end-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground lg:block" dir="ltr">Ctrl K</kbd>
        </form>
        <div className="ms-auto flex items-center gap-1 md:ms-0">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link href={loggedIn ? "/compte" : "/compte/connexion"} aria-label={loggedIn ? "Mon compte" : "Se connecter"} className="relative grid size-10 place-items-center rounded-full text-foreground/80 hover:bg-muted">
            <User className="size-5" />
            {loggedIn && <span className="absolute end-2 top-2 size-2 rounded-full bg-accent" />}
          </Link>
          <Link href="/favoris" aria-label={`Favoris (${favs.length})`} className="relative grid size-10 place-items-center rounded-full text-foreground/80 hover:bg-muted">
            <Heart className="size-5" />
            {favs.length > 0 && <span className="absolute -end-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-coral px-1 text-[11px] font-bold text-coral-foreground">{favs.length}</span>}
          </Link>
          <button id="cart-icon" type="button" onClick={openDrawer} aria-label={fmt(t.openCart, { count })} className="relative grid size-10 place-items-center rounded-full text-foreground/80 hover:bg-muted">
            <span key={`bump-${bump}`} className={bump ? "animate-[cart-bump_.5s_ease]" : ""}><ShoppingCart className="size-5" /></span>
            {ready && count > 0 && <span key={`count-${count}`} className="absolute -end-0.5 -top-0.5 grid min-w-5 animate-[pop_.35s_ease] place-items-center rounded-full bg-coral px-1 text-[11px] font-bold text-coral-foreground">{count}</span>}
          </button>
          <button aria-label={t.menu} onClick={() => setOpen((o) => !o)} className="grid size-10 place-items-center rounded-full hover:bg-muted lg:hidden">{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border px-4 pb-4 lg:hidden">
          <form onSubmit={submit} className="relative mt-3 md:hidden">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} aria-label={t.searchAria} className={searchInput} />
          </form>
          <nav className="mt-3 grid gap-1 text-sm font-semibold">
            {nav.map((n) => <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-muted">{t[n.key]}</Link>)}
            <Link href="/contact" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 hover:bg-muted">{t.navContact}</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
