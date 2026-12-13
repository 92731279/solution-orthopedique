"use client";
import Link from "next/link";
import { ArrowRight, BadgeCheck, FileText, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { productName } from "@/lib/catalog-i18n";
import { useI18n } from "@/lib/i18n-client";
import type { Product } from "@/lib/types";

const COUNT = 14;
const SEC_PER_TILE = 1.6; // plus petit = défilement plus rapide

/**
 * Bannière paysage : un bandeau d'images de produits qui défilent en continu, avec une légende discrète.
 * Pause au survol / focus ; sans animation si l'utilisateur a demandé « réduire les animations » (défilement manuel).
 */
export function HeroBanner({ products: pool, images = [] }: { products: Product[]; images?: { src: string; href: string }[] }) {
  const { lang } = useI18n();
  const [items, setItems] = useState<Product[]>(() => pool.slice(0, COUNT));
  useEffect(() => {
    const a = pool.filter((p) => p.image && p.image !== "/logo.png");
    for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
    setItems(a.slice(0, COUNT));
  }, [pool]);

  const tiles = [
    ...images.map((x) => ({ key: x.src, href: x.href, src: x.src, title: "", sub: "", wide: true })),
    ...items.map((p) => ({ key: p.id, href: `/produits/${p.slug}`, src: p.image, title: productName(lang, p.slug, p.name), sub: p.brand, wide: false })),
  ];
  const duration = Math.max(20, tiles.length * SEC_PER_TILE);
  const row = (hidden: boolean) => tiles.map((x) => (
    <Link key={`${hidden ? "b" : "a"}-${x.key}`} href={x.href} tabIndex={hidden ? -1 : 0} aria-hidden={hidden || undefined}
      className={`group relative h-32 shrink-0 overflow-hidden rounded-xl bg-white shadow-lg shadow-black/25 ring-1 ring-white/40 sm:h-36 ${x.wide ? "w-80 max-w-[80vw]" : "w-40 sm:w-44"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={x.src} alt={hidden ? "" : x.title} loading="lazy" className={`size-full transition duration-500 group-hover:scale-110 ${x.wide ? "object-cover" : "object-contain p-2 pb-8"}`} />
      {x.title && (
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 pb-1.5 pt-5 text-white">
          <span className="block truncate text-[11px] font-semibold">{x.title}</span>
        </span>
      )}
    </Link>
  ));
  const pill = "absolute flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold shadow-xl shadow-black/20 sm:text-sm";

  return (
    <section aria-label="Accueil" className="relative overflow-hidden bg-gradient-to-br from-primary via-[oklch(0.5_0.09_185)] to-[oklch(0.6_0.1_205)] text-white">
      {/* formes lumineuses animées */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -start-24 -top-24 size-96 rounded-full bg-[oklch(0.85_0.12_170)]/30 blur-3xl motion-safe:animate-[drift_14s_ease-in-out_infinite]" />
        <div className="absolute -bottom-32 end-1/4 size-[28rem] rounded-full bg-white/15 blur-3xl motion-safe:animate-[drift_18s_ease-in-out_infinite_reverse]" />
        <div className="absolute end-0 top-0 size-72 rounded-full bg-[oklch(0.8_0.12_190)]/30 blur-3xl motion-safe:animate-[drift_16s_ease-in-out_infinite]" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-end gap-4 px-4 pt-10 sm:px-6 md:grid-cols-[0.9fr_1.1fr] md:pt-14">
        <div className="pb-6 md:pb-14 motion-safe:animate-[rise_.7s_ease-out_both]">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest ring-1 ring-white/30"><Sparkles className="size-3.5 text-[oklch(0.88_0.13_165)]" /> Matériel médical &amp; orthopédie</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Le matériel médical que vos patients <span className="text-[oklch(0.88_0.13_165)]">méritent</span>.
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/85 sm:text-lg">Des milliers de références pour cabinets, cliniques et particuliers en Tunisie. Réponse rapide à votre demande de devis.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/produits" className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-bold text-primary shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:brightness-110">Voir le catalogue <ArrowRight className="size-4 rtl:rotate-180" /></Link>
            <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-white/15 px-7 py-3.5 font-bold ring-1 ring-white/50 backdrop-blur transition hover:bg-white/25"><FileText className="size-4" /> Demander un devis</Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl self-end md:max-w-none motion-safe:animate-[rise_.9s_.15s_ease-out_both]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hero/medecins.png" alt="Équipe de professionnels de santé" className="relative z-10 w-full drop-shadow-[0_20px_30px_rgba(0,0,0,.25)]" />
          <span className={`${pill} bg-white text-primary start-[6%] -top-3 z-20 motion-safe:animate-[float_6s_ease-in-out_infinite]`}><BadgeCheck className="size-4 text-accent" /> Qualité ISO · CE</span>
          <span className={`${pill} bg-white text-primary end-[2%] -top-1 z-20 motion-safe:animate-[float_7s_.8s_ease-in-out_infinite]`}>+9 000 produits</span>
          <span className={`${pill} bottom-[7%] start-[34%] z-20 bg-[oklch(0.3_0.07_165)] text-white motion-safe:animate-[float_5.5s_.4s_ease-in-out_infinite]`}>Devis rapide</span>
        </div>
      </div>

      {/* bande de produits qui défilent */}
      <div className="relative z-10 border-t border-white/25 bg-black/15 py-5 backdrop-blur-sm sm:py-6">
        <div className="overflow-x-auto motion-safe:overflow-hidden" dir="ltr">
          <div className="flex w-max gap-3 pe-3 motion-safe:animate-[marquee_var(--d)_linear_infinite] motion-safe:hover:[animation-play-state:paused] motion-safe:focus-within:[animation-play-state:paused]" style={{ "--d": `${duration}s` } as React.CSSProperties}>
            {row(false)}
            <div className="contents motion-reduce:hidden">{row(true)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
