"use client";
import { useState } from "react";
import { SafeImage } from "./SafeImage";

/** Galerie : grande photo + vignettes cliquables (une vignette par photo réelle, sans doublon). */
export function PhotoGallery({ images, name }: { images: string[]; name: string }) {
  const list = [...new Set(images.filter(Boolean))];
  const [i, setI] = useState(0);
  const current = list[Math.min(i, list.length - 1)] ?? "/logo.png";
  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-3xl border border-border bg-card">
        <SafeImage src={current} alt={name} className="size-full object-contain p-6" />
      </div>
      {list.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {list.slice(0, 10).map((src, n) => (
            <button key={src} type="button" onClick={() => setI(n)} aria-label={`Photo ${n + 1}`} className={`aspect-square overflow-hidden rounded-2xl border-2 bg-card ${n === i ? "border-primary" : "border-border"}`}>
              <SafeImage src={src} alt="" className="size-full object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
