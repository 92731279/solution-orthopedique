"use client";
import { Heart } from "lucide-react";
import { useFavorites } from "@/lib/favorites";
import { useI18n } from "@/lib/i18n-client";

export function FavoriteButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const { has, toggle } = useFavorites();
  const { t } = useI18n();
  const on = has(slug);
  return (
    <button
      type="button" aria-pressed={on} aria-label={`${on ? t.favRemove : t.favAdd} : ${name}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(slug); }}
      className={`grid size-9 place-items-center rounded-full bg-card/90 shadow-soft backdrop-blur transition hover:scale-110 ${className}`}
    >
      <Heart className={`size-5 ${on ? "fill-coral text-coral" : "text-foreground/70"}`} />
    </button>
  );
}
