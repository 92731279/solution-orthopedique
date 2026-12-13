import { ChevronDown, Store } from "lucide-react";
import { formatTND } from "@/lib/format";
import type { ProductDetail } from "@/lib/types";

/** Carte déroulante : le même produit chez d'autres entreprises (nom + prix), du moins cher au plus cher. */
export function PriceComparison({ product }: { product: ProductDetail }) {
  const all = product.priceComparison ?? [];
  const others = all.filter((o) => !o.isOwn).sort((a, b) => a.price - b.price);
  if (others.length === 0) return null;
  const demo = all.some((o) => o.isDemo);
  const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });

  return (
    <details className="group sm:col-span-2 rounded-2xl border border-border bg-card open:shadow-soft">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Store className="size-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">Ce produit chez d&apos;autres entreprises</span>
          <span className="block text-xs text-muted-foreground">{others.length} offres · à partir de {formatTND(others[0].price)}</span>
        </span>
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition group-open:rotate-180" />
      </summary>
      <div className="border-t border-border px-4 pb-4 pt-2">
        <ul className="divide-y divide-border">
          {others.map((o) => (
            <li key={o.seller} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="min-w-0">
                {o.url ? <a href={o.url} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold hover:text-primary">{o.seller}</a> : <span className="font-semibold">{o.seller}</span>}
                <span className="block text-xs text-muted-foreground">{o.availability} · vérifié le {fmtDate(o.checkedAt)}</span>
              </span>
              <span className="shrink-0 font-extrabold text-primary">{formatTND(o.price)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">{demo ? "Démonstration : entreprises et prix fictifs. " : ""}Prix indicatifs, non contractuels.</p>
      </div>
    </details>
  );
}
