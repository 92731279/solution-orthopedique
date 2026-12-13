import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/api";
import { site } from "@/lib/site";
import { PrintButton } from "./PrintButton";

type Props = { params: Promise<{ slug: string }> };

// Page d'impression : pas d'intérêt pour Google (le contenu est déjà sur la fiche produit).
export const metadata: Metadata = { title: "Fiche produit imprimable", robots: { index: false, follow: false } };

export default async function DatasheetPage({ params }: Props) {
  const slug = (await params).slug;
  const data = await getProduct(slug);
  if (!data) notFound();
  const p = data.product;
  const official: [string, string | null][] = [
    ["Code produit", p.supplierCode], ["Référence boutique", p.reference], ["Marque", p.brand], ["EAN", p.ean], ["Type", p.productType],
    ["Classe", p.deviceClass], ["CND", p.cnd], ["RDM (NSIS)", p.rdm], ["PARAF", p.paraf], ["GMDN", p.gmdn],
    ["Unité de vente", p.saleUnit], ["Commande minimum", p.minOrder],
  ];
  const groups = [...new Set(p.variants.map((v) => v.group))];
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 text-sm">
      {/* La barre du site et le pied de page ne s'impriment pas. */}
      <style>{`@media print { header, footer, nav, [data-no-print] { display: none !important; } body { background: #fff !important; } }`}</style>
      <div data-no-print className="mb-6 flex items-center justify-between gap-4">
        <Link href={`/produits/${p.slug}`} className="font-semibold text-primary hover:underline">← Retour à la fiche produit</Link>
        <PrintButton />
      </div>
      <header className="flex items-start justify-between gap-6 border-b-2 border-primary pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Fiche produit</p>
          <h1 className="mt-1 text-2xl font-extrabold">{p.name}</h1>
          <p className="mt-1 text-muted-foreground">{p.breadcrumb.map((c) => c.name).join(" › ")}</p>
        </div>
        <div className="text-end text-xs text-muted-foreground">
          <p className="font-bold text-foreground">{site.name}</p>
          <p dir="ltr">{site.phone} / {site.phone2}</p>
          <p>{site.email}</p>
        </div>
      </header>
      <div className="mt-6 grid gap-6 sm:grid-cols-[200px_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.image} alt={p.name} referrerPolicy="no-referrer" className="aspect-square w-full rounded-xl border border-border object-contain p-3" />
        <div>
          <p className="leading-relaxed">{p.description}</p>
          <p className="mt-3 font-bold text-primary">{p.priceOnRequest ? "Prix sur demande" : `${p.price.toFixed(3)} TND`}</p>
        </div>
      </div>
      <h2 className="mt-8 border-b border-border pb-1 text-base font-extrabold">Données officielles</h2>
      <dl className="mt-2 grid gap-x-8 sm:grid-cols-2">
        {official.filter((r): r is [string, string] => Boolean(r[1])).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-border py-1.5"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>
        ))}
      </dl>
      {p.specs.length > 0 && (<>
        <h2 className="mt-8 border-b border-border pb-1 text-base font-extrabold">Caractéristiques techniques</h2>
        <dl className="mt-2">{p.specs.map(([k, v]) => <div key={k} className="grid grid-cols-[12rem_1fr] gap-4 border-b border-border py-1.5"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
      </>)}
      {p.variants.length > 0 && (<>
        <h2 className="mt-8 border-b border-border pb-1 text-base font-extrabold">Références et déclinaisons</h2>
        {groups.map((g) => (
          <div key={g || "all"} className="mt-3">
            {g && <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{g}</h3>}
            <table className="mt-1 w-full">
              <tbody>
                {p.variants.filter((v) => v.group === g).map((v) => (
                  <tr key={v.code} className="border-b border-border align-top"><td className="py-1 pe-3 font-mono font-semibold">{v.code}</td><td className="py-1 pe-3">{v.label}</td><td className="py-1 pe-3 text-muted-foreground">{v.attrs.map(([k, val]) => `${k} : ${val}`).join(" · ")}</td><td className="py-1 whitespace-nowrap">{v.minOrder ?? ""}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </>)}
      <p className="mt-10 border-t border-border pt-3 text-xs text-muted-foreground">Document généré par {site.name}. Les informations sont données à titre indicatif ; contactez-nous pour un devis et pour confirmer la disponibilité.</p>
    </div>
  );
}
