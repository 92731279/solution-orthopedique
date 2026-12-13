// Adresse publique du site, utilisée pour les liens absolus (sitemap, aperçus de partage, données structurées).
// Définir NEXT_PUBLIC_SITE_URL sur Vercel (ex. https://so-vert.vercel.app) ; à défaut, Vercel fournit son propre domaine.
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const absoluteUrl = (path: string) => siteUrl() + (path.startsWith("/") ? path : `/${path}`);

export const NO_INDEX = { index: false, follow: false } as const;
