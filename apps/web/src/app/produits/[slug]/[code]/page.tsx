import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { getProduct } from "@/lib/api";
import { JsonLd } from "@/components/site/JsonLd";
import { PhotoGallery } from "@/components/site/PhotoGallery";
import { ArticlesList, DownloadArea, OfficialData } from "@/components/site/ProductCatalogue";
import { absoluteUrl } from "@/lib/seo";
import { quoteHref } from "@/lib/quote";
import { whatsappLink } from "@/lib/whatsapp";
import { getDict } from "@/lib/i18n-server";
import { categoryName, productName } from "@/lib/catalog-i18n";

type Props = { params: Promise<{ slug: string; code: string }> };

async function load(params: Props["params"]) {
  const { slug, code } = await params;
  const data = await getProduct(slug);
  const variant = data?.product.variants.find((v) => v.code === code);
  return data && variant ? { product: data.product, variant } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load(params);
  if (!d) return { title: "Article introuvable", robots: { index: false } };
  const { product, variant } = d;
  const title = `${variant.label} – code ${variant.code} · ${product.name}`;
  const description = `${variant.label} (code ${variant.code}), ${product.name}. ${product.short}`.slice(0, 160);
  const photo = variant.images[0] ?? "/logo.png";
  const images = /\.svg$/i.test(photo) ? [] : [{ url: photo, alt: variant.label }];
  const url = `/produits/${product.slug}/${variant.code}`;
  return { title, description, alternates: { canonical: url }, openGraph: { type: "website", title, description, url, images }, twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) } };
}

export default async function ArticlePage({ params }: Props) {
  const d = await load(params);
  if (!d) notFound();
  const { product, variant } = d;
  const { t, lang } = await getDict();
  const famName = productName(lang, product.slug, product.name);
  const photo = variant.images[0] ?? "/logo.png";
  // Uniquement les photos de CET article (jamais celles d'autres articles).
  const images = variant.images.length ? variant.images : ["/logo.png"];
  const attrs = [...(variant.group ? [["Catégorie", variant.group] as [string, string]] : []), ...variant.attrs, ...(variant.minOrder ? [["Commande minimum", variant.minOrder] as [string, string]] : [])];
  // Les données officielles affichées sont celles de l'article : on remplace le code de la famille par le sien.
  const asArticle = { ...product, supplierCode: variant.code, reference: `SO-${variant.code}`, minOrder: variant.minOrder ?? product.minOrder };
  const url = `/produits/${product.slug}/${variant.code}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Product", name: variant.label, description: `${variant.label} (code ${variant.code}) – ${product.short}`, sku: `SO-${variant.code}`, mpn: variant.code, image: absoluteUrl(photo), brand: { "@type": "Brand", name: product.brand }, category: product.categoryName, ...(product.ean && { gtin13: product.ean }) },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: absoluteUrl("/") },
          ...product.breadcrumb.map((c, i) => ({ "@type": "ListItem", position: i + 2, name: c.name, item: absoluteUrl(`/produits?category=${c.slug}`) })),
          { "@type": "ListItem", position: product.breadcrumb.length + 2, name: product.name, item: absoluteUrl(`/produits/${product.slug}`) },
          { "@type": "ListItem", position: product.breadcrumb.length + 3, name: variant.label, item: absoluteUrl(url) },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={jsonLd} />
      <nav aria-label="Fil d'Ariane" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">{t.breadcrumbHome}</Link>
        {product.breadcrumb.map((c) => <span key={c.slug}> / <Link href={`/produits?category=${c.slug}`} className="hover:text-primary">{categoryName(lang, c.slug, c.name)}</Link></span>)}
        {" / "}<Link href={`/produits/${product.slug}`} className="hover:text-primary">{famName}</Link>
        {" / "}<span className="text-foreground">{variant.code}</span>
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <PhotoGallery images={images} name={variant.label} />
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-accent">{product.brand}<span className="ms-3 font-mono normal-case tracking-normal text-muted-foreground">Code {variant.code}</span></p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{variant.label}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Famille : <Link href={`/produits/${product.slug}`} className="font-semibold text-primary hover:underline">{famName}</Link></p>
          <p className="mt-6 text-2xl font-extrabold text-primary">Prix sur demande</p>
          <p className="mt-6 leading-relaxed text-muted-foreground">{product.short}</p>
          {attrs.length > 0 && (
            <dl className="mt-6 rounded-2xl border border-border bg-card px-4">
              {attrs.map(([k, v]) => <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-4 border-b border-border py-2.5 text-sm last:border-0"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
            </dl>
          )}
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-bold text-primary"><span className="size-2 rounded-full bg-coral" />Disponibilité : nous consulter</p>
          <div className="mt-6">
            <Link href={quoteHref(product, { code: variant.code, label: variant.label })} className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:opacity-90">Demander un devis</Link>
            <p className="mt-2 text-xs text-muted-foreground">Réponse rapide par e-mail ou par téléphone. Aucun paiement en ligne pour cet article.</p>
          </div>
          <a href={whatsappLink(`Bonjour, je souhaite des informations sur « ${variant.label} » (code ${variant.code}).`)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"><MessageCircle className="size-4" />{t.askWhatsapp}</a>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="flex gap-3 rounded-2xl border border-border bg-card p-4 text-sm"><Truck className="size-5 shrink-0 text-accent" /><span>{t.deliveryNote}</span></div>
            <div className="flex gap-3 rounded-2xl border border-border bg-card p-4 text-sm"><ShieldCheck className="size-5 shrink-0 text-accent" /><span>Réf. SO-{variant.code}</span></div>
          </div>
        </div>
      </div>
      <section className="mt-10 rounded-3xl border border-border bg-card p-6 sm:p-8">
        <h2 className="text-xl font-extrabold">Description</h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">{product.description}</p>
        {product.specs.length > 0 && (
          <dl className="mt-6 grid gap-x-10 sm:grid-cols-2">
            {product.specs.map(([k, v]) => <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4 border-b border-border py-2.5 text-sm"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold break-words">{v}</dd></div>)}
          </dl>
        )}
      </section>
      <OfficialData product={asArticle} />
      <DownloadArea product={asArticle} />
      <ArticlesList product={product} current={variant.code} />
    </div>
  );
}
