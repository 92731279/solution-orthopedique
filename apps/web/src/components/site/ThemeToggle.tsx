"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/lib/i18n-client";

/** Bascule clair / sombre. Le choix est mémorisé (localStorage) ; le script du <head> applique la classe avant l'affichage. */
export function ThemeToggle() {
  const { t } = useI18n();
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    setMounted(true);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("so-theme", next ? "dark" : "light"); } catch { /* stockage indisponible */ }
  };

  return (
    <button type="button" onClick={toggle} aria-pressed={dark} aria-label={mounted && dark ? t.themeToLight : t.themeToDark}
      className="grid size-10 place-items-center rounded-full text-foreground/80 transition hover:bg-muted">
      {mounted && dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
