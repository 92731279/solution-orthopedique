"use client";
import { useState } from "react";

/** Photo produit : si l'image distante (catalogue du fournisseur) ne charge pas, on affiche le logo de la boutique. */
export function SafeImage({ src, alt, className, loading }: { src: string; alt: string; className?: string; loading?: "lazy" | "eager" }) {
  const [failed, setFailed] = useState(false);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={failed ? "/logo.png" : src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={failed ? `${className ?? ""} opacity-40 grayscale` : className}
    />
  );
}
