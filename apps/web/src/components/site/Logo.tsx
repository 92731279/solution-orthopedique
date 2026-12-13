import Link from "next/link";
import { site } from "@/lib/site";

/** Logo : uniquement le sigle officiel (S et O entrelacés). Le nom complet reste lisible par les lecteurs d'écran. */
export function Logo() {
  return (
    <Link href="/" className="flex items-center" aria-label={site.name}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-sigle.png" alt={site.name} width={345} height={411} className="h-12 w-auto shrink-0 rounded-md bg-white px-1.5 py-0.5 sm:h-14" />
    </Link>
  );
}
