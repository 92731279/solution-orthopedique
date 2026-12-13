"use client";
import { BellRing, Loader2 } from "lucide-react";
import { useState } from "react";
import { stockAlert } from "@/app/actions";
import { useI18n } from "@/lib/i18n-client";

/** Pour un produit épuisé ou « sur commande » : le visiteur laisse son e-mail et sera prévenu au réapprovisionnement. */
export function StockAlertForm({ slug }: { slug: string }) {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  if (state === "done") return <p role="status" className="mt-4 rounded-xl bg-secondary p-3 text-sm font-semibold">{t.alertDone}</p>;
  return (
    <form
      className="mt-4 rounded-2xl border border-border bg-card p-4"
      onSubmit={async (e) => {
        e.preventDefault(); setState("busy"); setError(null);
        const r = await stockAlert(slug, email);
        if (r.ok) setState("done"); else { setError(r.error ?? t.errorGeneric); setState("idle"); }
      }}
    >
      <p className="flex items-center gap-2 text-sm font-bold"><BellRing className="size-4 text-accent" />{t.alertTitle}</p>
      <div className="mt-3 flex gap-2">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.alertPlaceholder} aria-label={t.alertEmailAria} maxLength={120} className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-card px-3 text-sm outline-hidden focus:border-ring" />
        <button disabled={state === "busy"} className="inline-flex h-10 items-center gap-1 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground disabled:opacity-60">{state === "busy" && <Loader2 className="size-4 animate-spin" />}{t.alertBtn}</button>
      </div>
      {error && <p role="alert" className="mt-2 text-xs font-semibold text-destructive">{error}</p>}
    </form>
  );
}
