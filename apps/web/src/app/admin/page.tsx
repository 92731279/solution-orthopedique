import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Clock, LogOut, Package, Pencil, Plus, ShoppingBag, TrendingUp } from "lucide-react";
import { adminCategories, adminInsights, adminOrders, adminProducts, adminStats, ApiError } from "@/lib/api";
import { requireAdminToken } from "@/lib/session";
import { formatTND, statusLabel } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { AdminCharts } from "@/components/site/AdminCharts";
import { MessageCircle } from "lucide-react";
import { customerStatusLink } from "@/lib/whatsapp";
import { OrderStatusSelect, ProductEditRow } from "@/components/site/AdminControls";
import { logoutAction } from "./actions";

type SP = { tab?: string; status?: string };
const isStatus = (s?: string): s is OrderStatus => !!s && s in statusLabel;

export default async function AdminPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const token = await requireAdminToken();
  const tab = sp.tab === "produits" ? "produits" : sp.tab === "categories" ? "categories" : "commandes";
  const status = isStatus(sp.status) ? sp.status : undefined;

  let data;
  try {
    data = await Promise.all([
      adminStats(token),
      adminInsights(token),
      tab === "commandes" ? adminOrders(token, status) : Promise.resolve([]),
      tab === "produits" ? adminProducts(token) : Promise.resolve([]),
      tab === "categories" ? adminCategories(token) : Promise.resolve([]),
    ]);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/admin/login"); // expired session
    throw e;
  }
  const [stats, insights, orders, products, categories] = data;

  const cards = [
    { label: "Commandes totales", value: String(stats.orders), Icon: ShoppingBag },
    { label: "Produits au catalogue", value: String(stats.products), Icon: Package },
    { label: "En attente / préparation", value: String(stats.pending), Icon: Clock },
    { label: "Livrées", value: String(stats.delivered), Icon: CheckCircle2 },
  ];
  const href = (q: SP) => {
    const p = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
    return p.size ? `/admin?${p}` : "/admin";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-widest text-accent">Espace administrateur</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Tableau de bord</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/" className="rounded-full border border-border bg-card px-4 py-2 text-sm font-bold transition hover:border-primary hover:text-primary">Voir la boutique</Link>
          <form action={logoutAction}><button aria-label="Se déconnecter" title="Se déconnecter" className="grid size-10 place-items-center rounded-full border border-border bg-card transition hover:border-primary hover:text-primary"><LogOut className="size-4" /></button></form>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, Icon }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5 transition hover:shadow-soft">
            <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-5" /></span>
            <p className="mt-4 text-3xl font-extrabold">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-brand px-6 py-5 text-primary-foreground">
        <TrendingUp className="size-6 shrink-0" />
        <p className="min-w-0"><span className="font-bold">Chiffre d&apos;affaires (hors annulations) :</span> {formatTND(stats.revenue)}</p>
      </div>

      <AdminCharts data={insights} />

      <div role="tablist" className="mt-10 inline-flex rounded-full border border-border bg-card p-1">
        {([["commandes", "Commandes récentes"], ["produits", "Produits"], ["categories", "Catégories"]] as const).map(([t, label]) => (
          <Link key={t} role="tab" aria-selected={tab === t} href={href({ tab: t === "commandes" ? "" : t })} className={`rounded-full px-5 py-2 text-sm font-bold transition ${tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-primary"}`}>{label}</Link>
        ))}
      </div>

      {tab === "commandes" ? (
        <section className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap gap-2 border-b border-border p-4">
            {([["", "Toutes"], ...Object.entries(statusLabel)] as [string, string][]).map(([k, v]) => (
              <Link key={k || "all"} href={href({ status: k })} className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${(status ?? "") === k ? "bg-secondary text-primary" : "text-muted-foreground hover:bg-muted"}`}>{v}</Link>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr><th className="px-4 py-3">N°</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Client</th><th className="px-4 py-3">Ville</th><th className="px-4 py-3">Mode</th><th className="px-4 py-3 text-right">Total</th><th className="px-4 py-3">Statut</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.number} className="border-t border-border transition hover:bg-muted/30">
                    <td className="px-4 py-3 font-bold text-primary">{o.number}</td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(o.createdAt).toLocaleDateString("fr-TN")}</td>
                    <td className="px-4 py-3"><p className="font-semibold">{o.customer.name}</p><p className="text-xs text-muted-foreground">{o.customer.phone} · {o.items.reduce((s, i) => s + i.quantity, 0)} article(s)</p></td>
                    <td className="px-4 py-3">{o.customer.city ?? "—"}</td>
                    <td className="px-4 py-3">{o.fulfillment === "DELIVERY" ? "Livraison" : "Retrait"}</td>
                    <td className="px-4 py-3 text-right font-bold">{formatTND(o.total)}</td>
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><OrderStatusSelect number={o.number} status={o.status} /><a href={customerStatusLink(o)} target="_blank" rel="noopener noreferrer" title="Prévenir le client sur WhatsApp" aria-label={`Prévenir le client de la commande ${o.number} sur WhatsApp`} className="grid size-8 place-items-center rounded-full text-[#25D366] hover:bg-muted"><MessageCircle className="size-4" /></a></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!orders.length && <p className="p-10 text-center text-muted-foreground">Aucune commande{status ? " avec ce statut" : " pour le moment"}.</p>}
          </div>
        </section>
      ) : tab === "produits" ? (
        <section className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
            <p className="text-sm text-muted-foreground">{products.length} produit(s)</p>
            <Link href="/admin/promos" className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-bold hover:border-primary hover:text-primary">Codes promo</Link>
            <Link href="/admin/annonces" className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-bold hover:border-primary hover:text-primary">Annonces</Link>
            <Link href="/admin/produits/nouveau" className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"><Plus className="size-4" />Nouveau produit</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr><th className="px-4 py-3">Produit</th><th className="px-4 py-3">Prix</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Affichage</th><th className="px-4 py-3" /></tr>
              </thead>
              <tbody>{products.map((p) => <ProductEditRow key={`${p.id}-${p.price}-${p.quantity}-${p.featured}-${p.isActive}-${p.name}-${p.image}`} product={p} />)}</tbody>
            </table>
            {!products.length && <p className="p-10 text-center text-muted-foreground">Aucun produit pour le moment.</p>}
          </div>
        </section>
      ) : (
        <section className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
            <p className="text-sm text-muted-foreground">{categories.length} catégorie(s)</p>
            <Link href="/admin/categories/nouveau" className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"><Plus className="size-4" />Nouvelle catégorie</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr><th className="px-4 py-3">Catégorie</th><th className="px-4 py-3">Adresse</th><th className="px-4 py-3 text-right">Produits</th><th className="px-4 py-3 text-right">Ordre</th><th className="px-4 py-3" /></tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id} className="border-t border-border transition hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={c.image} alt="" loading="lazy" className="size-11 shrink-0 rounded-lg bg-muted object-contain p-1" />
                        <div className="min-w-0"><Link href={`/admin/categories/${c.id}`} className="font-semibold hover:text-primary hover:underline">{c.name}</Link><p className="max-w-md truncate text-xs text-muted-foreground">{c.description}</p></div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{c.slug}</td>
                    <td className="px-4 py-3 text-right font-bold">{c.productCount}</td>
                    <td className="px-4 py-3 text-right">{c.sortOrder}</td>
                    <td className="px-4 py-3 text-right"><Link href={`/admin/categories/${c.id}`} aria-label={`Modifier ${c.name}`} className="inline-grid size-9 place-items-center rounded-full border border-border transition hover:border-primary hover:text-primary"><Pencil className="size-4" /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!categories.length && <p className="p-10 text-center text-muted-foreground">Aucune catégorie pour le moment.</p>}
          </div>
        </section>
      )}
    </div>
  );
}
