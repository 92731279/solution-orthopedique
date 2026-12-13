"use client";
import Link from "next/link";
import { Check, Home, Pause, Play, Search, ShoppingCart, Store, Truck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { productName } from "@/lib/catalog-i18n";
import { formatTND } from "@/lib/format";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n-client";
import type { Product } from "@/lib/types";

const STEP_MS = 5000;

/**
 * Parcours animé « Choisir → Commander → Recevoir » (remplace la vidéo d'accueil) : 100 % code, donc traduit,
 * léger et sans son. Avance seul, se met en pause au survol / au focus / hors écran, et respecte « réduire les animations ».
 */
export function JourneyBand({ products }: { products: Product[] }) {
  const { t, lang } = useI18n();
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [hover, setHover] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    if (root.current) io.observe(root.current);
    return () => { mq.removeEventListener("change", on); io.disconnect(); };
  }, []);

  const running = visible && !hover && !userPaused && !reduced;
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => setStep((s) => (s + 1) % 3), STEP_MS);
    return () => clearTimeout(id);
  }, [running, step]);

  const shown = products.slice(0, 4);
  const cartLines = shown.slice(0, 3);
  const total = cartLines.reduce((s, p) => s + p.price, 0);
  const steps = [
    { title: t.j1t, text: t.j1d, Icon: Search },
    { title: t.j2t, text: t.j2d, Icon: ShoppingCart },
    { title: t.j3t, text: t.j3d, Icon: Truck },
  ];

  return (
    <section ref={root} aria-label={t.jTitle} className="border-y border-border bg-secondary/40 py-12 sm:py-16"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-accent">{t.jEyebrow}</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t.jTitle}</h2>
          <ol className="mt-8 space-y-3">
            {steps.map(({ title, text, Icon }, i) => {
              const active = i === step;
              return (
                <li key={title}>
                  <button type="button" onClick={() => setStep(i)} aria-current={active ? "step" : undefined} aria-label={fmt(t.jStepAria, { n: i + 1, title })}
                    className={`relative w-full overflow-hidden rounded-2xl border p-4 text-start transition ${active ? "border-primary bg-card shadow-soft" : "border-border bg-card/60 hover:border-accent"}`}>
                    <span className="flex items-start gap-4">
                      <span className={`grid size-11 shrink-0 place-items-center rounded-full transition ${active ? "bg-primary text-primary-foreground" : i < step ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
                        {i < step ? <Check className="size-5" /> : <Icon className="size-5" />}
                      </span>
                      <span className="min-w-0"><span className="block font-extrabold">{i + 1}. {title}</span><span className="mt-0.5 block text-sm text-muted-foreground">{text}</span></span>
                    </span>
                    {active && (
                      <span className="absolute inset-x-0 bottom-0 h-1 bg-border" aria-hidden="true">
                        <span key={`${step}-${running}`} className="block h-full origin-left bg-accent rtl:origin-right" style={{ animation: running ? `bar ${STEP_MS}ms linear forwards` : "none", transform: running ? undefined : "scaleX(0)" }} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/produits" className="inline-flex rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-soft hover:bg-primary/90">{t.exploreProducts}</Link>
            <button type="button" onClick={() => setUserPaused((p) => !p)} aria-pressed={userPaused} aria-label={userPaused ? t.jPlay : t.jPause}
              className="grid size-11 place-items-center rounded-full border border-border bg-card text-muted-foreground transition hover:border-primary hover:text-primary">
              {userPaused ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>
          </div>
        </div>

        {/* Scène : change à chaque étape (la clé relance les animations d'entrée) */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-secondary via-card to-muted p-5 shadow-soft sm:p-8" aria-hidden="true">
          <div key={step} className="size-full">
            {step === 0 && (
              <div className="grid size-full grid-cols-2 grid-rows-2 gap-3 sm:gap-4">
                {shown.map((p, i) => (
                  <div key={p.slug} className="relative flex min-h-0 flex-col rounded-2xl border border-border bg-card p-2 shadow-soft sm:p-3" style={{ animation: `pop .55s ease ${i * 0.14}s both` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt="" className="min-h-0 flex-1 object-contain" />
                    <p className="mt-2 truncate text-xs font-bold sm:text-sm">{productName(lang, p.slug, p.name)}</p>
                    <p className="text-xs font-extrabold text-primary sm:text-sm">{p.priceOnRequest ? "Sur devis" : formatTND(p.price)}</p>
                    {i === 1 && <span className="absolute -end-2 -top-2 grid size-8 place-items-center rounded-full bg-accent text-accent-foreground shadow-soft" style={{ animation: "pop .5s ease 1.2s both" }}><ShoppingCart className="size-4" /></span>}
                  </div>
                ))}
              </div>
            )}
            {step === 1 && (
              <div className="flex size-full flex-col justify-center gap-3">
                {cartLines.map((p, i) => (
                  <div key={p.slug} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-soft" style={{ animation: `fade-up .5s ease ${i * 0.25}s both` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt="" className="size-12 rounded-lg bg-muted/40 object-contain p-1 sm:size-14" />
                    <span className="min-w-0 flex-1 truncate text-sm font-bold">{productName(lang, p.slug, p.name)}</span>
                    <span className="text-sm font-extrabold text-primary">{p.priceOnRequest ? "Sur devis" : formatTND(p.price)}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between rounded-2xl bg-primary px-4 py-3 text-primary-foreground shadow-soft" style={{ animation: "fade-up .5s ease .9s both" }}>
                  <span className="text-sm font-bold">{t.total}</span><span className="text-lg font-extrabold">{cartLines.some((p) => p.priceOnRequest) ? "Sur devis" : formatTND(total)}</span>
                </div>
                <div className="flex items-center gap-2 self-start rounded-full bg-accent/15 px-4 py-2 text-sm font-bold text-accent" style={{ animation: "pop .5s ease 1.3s both" }}>
                  <Check className="size-4" />{t.payOnDelivery}
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="flex size-full flex-col justify-center">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span className="inline-flex items-center gap-2"><span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground"><Store className="size-5" /></span>{t.jShop}</span>
                  <span className="inline-flex items-center gap-2">{t.jHome}<span className="grid size-10 place-items-center rounded-full bg-accent text-accent-foreground"><Home className="size-5" /></span></span>
                </div>
                <div className="relative mt-8 h-14">
                  <div className="absolute inset-x-0 bottom-0 h-3 rounded-full bg-muted" style={{ backgroundImage: "repeating-linear-gradient(90deg, transparent 0 12px, var(--color-border) 12px 20px)", animation: "road 1s linear infinite" }} />
                  <span className="absolute bottom-3 grid size-12 place-items-center text-primary rtl:-scale-x-100" style={{ animation: "drive 3.6s ease-in-out forwards" }}>
                    <Truck className="size-11" strokeWidth={1.6} />
                  </span>
                </div>
                <div className="mt-8 flex items-center justify-center gap-3">
                  <span className="rounded-full bg-card px-4 py-2 text-sm font-extrabold shadow-soft" style={{ animation: "pop .5s ease .3s both" }}>{t.jHours}</span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-extrabold text-accent-foreground shadow-soft" style={{ animation: "pop .5s ease 3.4s both" }}><Check className="size-4" />{t.jDelivered}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
