"use client";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n-client";

export function HeroSearch() {
  const router = useRouter();
  const { t } = useI18n();
  const [q, setQ] = useState("");
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); router.push(q.trim() ? `/produits?q=${encodeURIComponent(q.trim())}` : "/produits"); }}
      className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-border bg-card p-1.5 shadow-soft focus-within:ring-3 focus-within:ring-ring/20"
    >
      <Search className="ms-3 size-5 shrink-0 text-muted-foreground" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.heroSearchPlaceholder} aria-label={t.searchProductAria} className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
      <button type="submit" className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground transition hover:bg-accent/85">{t.searchBtn}</button>
    </form>
  );
}
