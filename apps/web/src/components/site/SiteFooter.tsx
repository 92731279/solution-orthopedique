import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { site } from "@/lib/site";
import { fmt } from "@/lib/i18n";
import { categoryName } from "@/lib/catalog-i18n";
import { getDict } from "@/lib/i18n-server";
import type { Category } from "@/lib/types";

export async function SiteFooter({ categories }: { categories: Category[] }) {
  const { t, lang } = await getDict();
  return (
    <footer id="contact" className="mt-24 border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t.footTagline}</p>
        </div>
        <div>
          <h3 className="text-sm font-bold">{t.catEyebrow}</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {categories.filter((c) => c.parentId === null).map((c) => <li key={c.slug}><Link href={`/produits?category=${c.slug}`} className="hover:text-primary">{categoryName(lang, c.slug, c.name)}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold">{t.footLinks}</h3>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/produits" className="hover:text-primary">{t.navCatalogue}</Link></li>
            <li><Link href="/panier" className="hover:text-primary">{t.cartTitle}</Link></li>
            <li><Link href="/admin" className="hover:text-primary">{t.footAdmin}</Link></li>
            <li><Link href="/suivi" className="hover:text-primary">{t.trackPageTitle}</Link></li>
            <li><Link href="/livraison" className="hover:text-primary">{t.footDelivery}</Link></li>
            <li><Link href="/conditions-generales-de-vente" className="hover:text-primary">{t.footCgv}</Link></li>
            <li><Link href="/mentions-legales" className="hover:text-primary">{t.footLegal}</Link></li>
            <li><Link href="/confidentialite" className="hover:text-primary">{t.footPrivacy}</Link></li>
            <li><Link href="/contact" className="hover:text-primary">{t.footContactUs}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold">{t.navContact}</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-2"><MapPin className="size-4 shrink-0 text-accent" />{site.address}</li>
            <li className="flex gap-2"><Phone className="size-4 shrink-0 text-accent" /><span dir="ltr">{site.phone} / {site.phone2.replace("+216 ", "")}</span></li>
            <li className="flex gap-2"><Mail className="size-4 shrink-0 text-accent" />{site.email}</li>
          </ul>
        </div>
      </div>
      <p className="border-t border-border py-5 text-center text-xs text-muted-foreground">{fmt(t.footCopyright, { year: new Date().getFullYear(), name: site.name })}</p>
    </footer>
  );
}
