import type { Metadata } from "next";
import { Toaster } from "sonner";
import { CartProvider } from "@/lib/cart";
import { languages } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";
import { I18nProvider } from "@/lib/i18n-client";
import { getAnnouncements, getCategories, getSettings } from "@/lib/api";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/seo";
import { getCustomerToken } from "@/lib/session";
import { SiteHeader } from "@/components/site/SiteHeader";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { DemoBanner } from "@/components/site/DemoBanner";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { MusicToggle } from "@/components/site/MusicToggle";
import { CommandSearch } from "@/components/site/CommandSearch";
import { CookieNotice } from "@/components/site/CookieNotice";
import { CartDrawer } from "@/components/site/CartDrawer";
import { SiteFooter } from "@/components/site/SiteFooter";
import "./globals.css";

// Data comes from the API at request time (cached briefly via fetch), so `next build` does not need the API.
export const dynamic = "force-dynamic";

const description = "Matériels médicaux, consommables, accessoires orthopédiques et parapharmacie. Livraison partout en Tunisie, paiement à la livraison.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${site.name} — Matériels médicaux & orthopédie en Tunisie`, template: `%s — ${site.name}` },
  description,
  applicationName: site.name,
  alternates: { canonical: "./" },
  icons: { icon: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }, { url: "/icon-512.png", sizes: "512x512", type: "image/png" }], apple: "/apple-touch-icon.png" },
  openGraph: { type: "website", siteName: site.name, locale: "fr_TN", title: `${site.name} — Matériels médicaux & orthopédie en Tunisie`, description },
  twitter: { card: "summary_large_image", title: `${site.name} — Matériels médicaux & orthopédie en Tunisie`, description },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The shell must still render if the API is briefly unavailable.
  const lang = await getLang();
  const dir = languages.find((l) => l.code === lang)!.dir;
  const loggedIn = !!(await getCustomerToken());
  const [settings, categories, announcements] = await Promise.all([
    getSettings().catch(() => ({ deliveryFee: 8, freeDeliveryFrom: 300 })),
    getCategories().catch(() => []),
    getAnnouncements().catch(() => []),
  ]);
  return (
    <html lang={lang} dir={dir} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Cairo:wght@400;500;600;700;800&display=swap" />
        {/* Applique le thème sombre avant le premier affichage (pas de flash blanc) */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("so-theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}` }} />
      </head>
      <body>
        <I18nProvider lang={lang}>
        <CartProvider settings={settings}>
          <div className="flex min-h-screen flex-col font-sans">
            <DemoBanner />
            <AnnouncementBar items={announcements.filter((a) => a.kind === "BANNER")} />
            <SiteHeader settings={settings} loggedIn={loggedIn} />
            <main className="flex-1">{children}</main>
            <SiteFooter categories={categories} />
          </div>
          <CartDrawer />
          <WhatsAppButton />
          <MusicToggle />
          <CommandSearch />
          <CookieNotice />
          <Toaster position="top-center" />
        </CartProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
