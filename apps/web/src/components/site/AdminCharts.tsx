import Link from "next/link";
import { AlertTriangle, Download } from "lucide-react";
import { formatTND } from "@/lib/format";
import type { AdminInsights } from "@/lib/types";

const dayLabel = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

/** Graphiques en SVG/CSS pur (rendu serveur, aucune dépendance). */
export function AdminCharts({ data }: { data: AdminInsights }) {
  const { days, topProducts, lowStock } = data;
  const maxRevenue = Math.max(1, ...days.map((d) => d.revenue));
  const totalWeek = days.reduce((s, d) => s + d.revenue, 0);
  const totalOrders = days.reduce((s, d) => s + d.orders, 0);
  const maxQty = Math.max(1, ...topProducts.map((p) => p.quantity));
  const W = 560, H = 180, barW = W / days.length;

  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-3">
      <section className="rounded-2xl border border-border bg-card p-5 lg:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-extrabold">Ventes des 14 derniers jours</h2>
            <p className="text-sm text-muted-foreground">{formatTND(totalWeek)} · {totalOrders} commande{totalOrders > 1 ? "s" : ""} (hors annulations)</p>
          </div>
          <a href="/admin/export" className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-bold transition hover:border-primary hover:text-primary"><Download className="size-4" />Exporter les commandes (CSV)</a>
        </div>
        <svg viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label="Chiffre d'affaires par jour" className="mt-4 w-full">
          {days.map((d, i) => {
            const h = (d.revenue / maxRevenue) * H;
            return (
              <g key={d.date}>
                <rect x={i * barW + 4} y={H - h} width={barW - 8} height={Math.max(h, d.revenue ? 2 : 0)} rx={4} className="fill-primary/80"><title>{`${dayLabel(d.date)} : ${formatTND(d.revenue)} · ${d.orders} commande(s)`}</title></rect>
                {(i % 2 === 0 || i === days.length - 1) && <text x={i * barW + barW / 2} y={H + 16} textAnchor="middle" className="fill-muted-foreground text-[10px]">{dayLabel(d.date)}</text>}
              </g>
            );
          })}
          <line x1="0" x2={W} y1={H} y2={H} className="stroke-border" />
        </svg>
      </section>

      <div className="space-y-4">
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-extrabold">Produits les plus vendus</h2>
          {topProducts.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Pas encore de ventes.</p> : (
            <ul className="mt-3 space-y-3">
              {topProducts.map((p) => (
                <li key={p.name} className="text-sm">
                  <div className="flex justify-between gap-2"><span className="truncate">{p.name}</span><span className="font-bold">{p.quantity}</span></div>
                  <div className="mt-1 h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-accent" style={{ width: `${(p.quantity / maxQty) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 font-extrabold"><AlertTriangle className="size-4 text-coral" />Stock faible</h2>
          {lowStock.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Tous les stocks sont corrects.</p> : (
            <ul className="mt-3 divide-y divide-border text-sm">
              {lowStock.map((p) => (
                <li key={p.slug} className="flex justify-between gap-2 py-2"><Link href={`/produits/${p.slug}`} className="truncate hover:text-primary">{p.name}</Link><span className={`shrink-0 font-bold ${p.quantity === 0 ? "text-destructive" : "text-coral"}`}>{p.quantity === 0 ? "Épuisé" : `${p.quantity} restant${p.quantity > 1 ? "s" : ""}`}</span></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
