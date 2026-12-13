"use client";
import { Loader2, Tag, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n-client";

/** Champ « code promo » : la remise affichée vient du serveur, qui la recalcule de toute façon à la commande. */
export function PromoField() {
  const { promo, applyPromo, clearPromo } = useCart();
  const { t } = useI18n();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (promo)
    return (
      <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-accent/10 px-3 py-2 text-sm">
        <span className="flex items-center gap-2 font-semibold"><Tag className="size-4 text-accent" />{promo.code} <span className="text-muted-foreground">({promo.label})</span></span>
        <button type="button" onClick={clearPromo} aria-label={t.promoRemove} className="text-muted-foreground hover:text-destructive"><X className="size-4" /></button>
      </div>
    );

  async function submit() {
    if (!code.trim()) return;
    setBusy(true); setError(null);
    setError(await applyPromo(code));
    setBusy(false);
  }
  return (
    <div className="mt-4">
      <div className="flex gap-2">
        <input
          value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-label={t.promoCode} placeholder={t.promoCode} maxLength={30}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void submit(); } }}
          className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-card px-3 text-sm uppercase outline-hidden focus:border-ring"
        />
        <button type="button" onClick={submit} disabled={busy} className="inline-flex h-10 items-center gap-1 rounded-xl bg-secondary px-4 text-sm font-bold text-secondary-foreground hover:bg-secondary/80 disabled:opacity-60">
          {busy && <Loader2 className="size-4 animate-spin" />}{t.promoApply}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-xs font-semibold text-destructive">{error}</p>}
    </div>
  );
}
