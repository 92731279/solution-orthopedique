// Blocs « fiche officielle » d'un produit : données réglementaires, déclinaisons, zone de téléchargement.
// Composants serveur : aucune interactivité, tout est rendu en HTML (bon pour le référencement Google).
import Link from "next/link";
import { Award, BadgeCheck, BookOpen, ChevronRight, FileCheck, FileText, Globe2, Image as ImageIcon, ScrollText, type LucideIcon } from "lucide-react";
import { SafeImage } from "./SafeImage";
import { quoteHref } from "@/lib/quote";
import type { ProductDetail, ProductDocument } from "@/lib/types";

export function OfficialData({ product }: { product: ProductDetail }) {
  const rows: [string, string | null][] = [
    ["Code produit", product.supplierCode],
    ["Référence boutique", product.reference],
    ["Marque", product.brand],
    ["EAN", product.ean],
    ["Type", product.productType],
    ["Classe du dispositif médical", product.deviceClass],
    ["CND", product.cnd],
    ["RDM (NSIS)", product.rdm],
    ["PARAF", product.paraf],
    ["GMDN", product.gmdn],
    ["Unité de vente", product.saleUnit],
    ["Commande minimum", product.minOrder],
  ];
  const shown = rows.filter((r): r is [string, string] => Boolean(r[1]));
  const regulatory = Boolean(product.ean || product.cnd || product.rdm || product.paraf);
  return (
    <section className="mt-10 rounded-3xl border border-border bg-card p-6 sm:p-8" aria-labelledby="official-title">
      <h2 id="official-title" className="text-xl font-extrabold">Données officielles</h2>
      <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
        {shown.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4 border-b border-border py-2.5 text-sm"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold break-words">{v}</dd></div>
        ))}
      </dl>
      {!regulatory && <p className="mt-4 rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">Les données réglementaires (EAN, CND, RDM, PARAF) de ce produit s'afficheront ici dès qu'elles seront fournies par le fabricant.</p>}
    </section>
  );
}

/** Liste verticale des articles d'une famille, regroupés (Glucomètres, Bandelettes…). Chaque article ouvre sa fiche complète. */
export function ArticlesList({ product, current }: { product: ProductDetail; current?: string }) {
  const items = product.variants.filter((v) => v.code !== current);
  if (!items.length) return null;
  const groups = [...new Set(items.map((v) => v.group))];
  return (
    <section className="mt-10 rounded-3xl border border-border bg-card p-6 sm:p-8" aria-labelledby="articles-title">
      <h2 id="articles-title" className="text-xl font-extrabold">{current ? "Autres articles de cette famille" : "Articles de cette famille"} <span className="text-base font-semibold text-muted-foreground">({items.length})</span></h2>
      {groups.map((g) => (
        <div key={g || "all"} className="mt-6">
          {g && <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-accent">{g}</h3>}
          <ul className="divide-y divide-border rounded-2xl border border-border">
            {items.filter((v) => v.group === g).map((v) => (
              <li key={v.code} className="relative flex items-center gap-4 p-3 transition hover:bg-secondary/50 sm:p-4">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-white sm:size-20">
                  <SafeImage src={v.images[0] ?? "/logo.png"} alt="" loading="lazy" className="size-full object-contain p-1" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs font-semibold text-muted-foreground">Code {v.code}</p>
                  <Link href={`/produits/${product.slug}/${v.code}`} className="block font-bold leading-snug text-primary after:absolute after:inset-0">{v.label}</Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">{[...v.attrs.map(([k, val]) => `${k} : ${val}`), v.minOrder ? `Commande min. : ${v.minOrder}` : ""].filter(Boolean).join(" · ")}</p>
                </div>
                <Link href={quoteHref(product, { code: v.code, label: v.label })} className="relative z-10 hidden shrink-0 rounded-full border border-border px-3 py-1 text-xs font-bold text-primary transition hover:border-primary sm:inline-flex">Devis</Link>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

// Les 8 emplacements de la zone de téléchargement. Un emplacement sans fichier est grisé
// et propose de demander le document (pré-remplit le formulaire de contact).
const SLOTS: { kind: string; label: string; icon: LucideIcon }[] = [
  { kind: "DATASHEET", label: "Fiche produit", icon: FileText },
  { kind: "IMAGE", label: "Télécharger l'image", icon: ImageIcon },
  { kind: "MANUAL", label: "Manuel", icon: BookOpen },
  { kind: "CATALOGUE", label: "Page Catalogue", icon: ScrollText },
  { kind: "CERTIFICATE", label: "Certificat", icon: Award },
  { kind: "CE", label: "Certificat CE + lettre de prolongation", icon: BadgeCheck },
  { kind: "DECLARATION", label: "Déclaration de conformité", icon: FileCheck },
  { kind: "ISO", label: "ISO 9001/13485 Certificats", icon: Globe2 },
];

export function DownloadArea({ product }: { product: ProductDetail }) {
  const byKind = new Map<string, ProductDocument>();
  for (const d of product.documents) if (!byKind.has(d.kind)) byKind.set(d.kind, d);
  return (
    <section className="mt-10" aria-labelledby="dl-title">
      <div className="flex items-center gap-4"><h2 id="dl-title" className="text-xl font-extrabold text-primary">Documents à télécharger</h2><span className="h-0.5 flex-1 bg-accent/60" /></div>
      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
        {SLOTS.map(({ kind, label, icon: Icon }) => {
          const doc = byKind.get(kind);
          const inner = (
            <>
              <Icon className="size-9" strokeWidth={1.5} />
              <span className="mt-2 text-center text-xs font-semibold leading-snug">{label}</span>
              {!doc && <span className="mt-1 text-[10px] font-bold uppercase tracking-wide">Sur demande</span>}
            </>
          );
          const base = "flex h-full flex-col items-center rounded-2xl border p-3 transition";
          return (
            <li key={kind}>
              {doc ? (
                <a href={doc.url} target="_blank" rel="noopener noreferrer" title={doc.label} className={`${base} border-border bg-card text-primary hover:border-primary hover:shadow-soft`}>{inner}</a>
              ) : (
                <Link href={quoteHref(product, { doc: label })} title={`Demander : ${label}`} className={`${base} border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary`}>{inner}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
