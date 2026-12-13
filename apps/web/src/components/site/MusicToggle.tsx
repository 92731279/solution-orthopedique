"use client";
import { Music, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AmbientPlayer } from "@/lib/ambient";
import { useI18n } from "@/lib/i18n-client";

const KEY = "so-music";

/**
 * Bouton « musique douce » : éteint par défaut. Les navigateurs interdisent le son avant un geste du visiteur,
 * donc la musique démarre au clic sur le bouton ; si le visiteur l'avait activée lors d'une visite précédente,
 * elle reprend au premier clic/toucher sur la page. Elle se met en pause quand l'onglet est caché.
 */
export function MusicToggle() {
  const { t } = useI18n();
  const player = useRef<AmbientPlayer | null>(null);
  const [on, setOn] = useState(false);
  const [waiting, setWaiting] = useState(false); // préférence « activée » en attente d'un premier geste
  const wanted = useRef(false);

  const get = () => (player.current ??= new AmbientPlayer());
  const play = useCallback(() => { wanted.current = true; setOn(true); setWaiting(false); get().start().catch(() => { setOn(false); }); }, []);
  const pause = useCallback(() => { wanted.current = false; setOn(false); setWaiting(false); player.current?.stop(); }, []);

  useEffect(() => {
    let saved = false;
    try { saved = localStorage.getItem(KEY) === "1"; } catch {}
    if (!saved) return;
    setWaiting(true);
    const go = () => { cleanup(); if (!wanted.current) play(); };
    const events = ["pointerdown", "keydown", "touchend"] as const;
    const cleanup = () => events.forEach((e) => window.removeEventListener(e, go));
    events.forEach((e) => window.addEventListener(e, go, { passive: true }));
    return cleanup;
  }, [play]);

  useEffect(() => {
    const onVis = () => { if (document.hidden) player.current?.stop(); else if (wanted.current) get().start().catch(() => {}); };
    document.addEventListener("visibilitychange", onVis);
    return () => { document.removeEventListener("visibilitychange", onVis); player.current?.stop(); };
  }, []);

  function toggle() {
    const next = !(on || waiting);
    try { localStorage.setItem(KEY, next ? "1" : "0"); } catch {}
    if (next) play(); else pause();
  }
  const active = on;
  return (
    <button type="button" onClick={toggle} aria-pressed={active} aria-label={active ? t.musicOff : t.musicOn} title={active ? t.musicOff : t.musicOn}
      className="fixed bottom-5 start-5 z-40 grid size-12 place-items-center rounded-full border border-border bg-card/95 text-primary shadow-soft backdrop-blur transition hover:scale-105">
      {active && <span className="absolute inset-0 animate-ping rounded-full bg-accent/25 [animation-duration:2.4s]" aria-hidden="true" />}
      {active ? <Music className="relative size-5" /> : <VolumeX className="relative size-5 text-muted-foreground" />}
    </button>
  );
}
