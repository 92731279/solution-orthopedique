"use client";
import { useCallback, useSyncExternalStore } from "react";

const KEY = "so-favorites";
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function read(): string[] {
  if (cache) return cache;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 100) : [];
  } catch { cache = []; }
  return cache;
}
function write(next: string[]) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* stockage indisponible : favoris valables pour la session */ }
  listeners.forEach((l) => l());
}
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; cb(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
};
const EMPTY: string[] = [];

/** Favoris stockés dans le navigateur (aucun compte nécessaire). */
export function useFavorites() {
  const slugs = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = useCallback((slug: string) => { const cur = read(); write(cur.includes(slug) ? cur.filter((s) => s !== slug) : [slug, ...cur]); }, []);
  return { slugs, has: (s: string) => slugs.includes(s), toggle };
}
