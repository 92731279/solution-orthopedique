import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/compte", "/commande", "/confirmation", "/suivi", "/panier", "/favoris"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
