"use client";
import Link from "next/link";
import { Megaphone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n-client";
import type { Announcement } from "@/lib/types";

/** Bandeau d'annonce du moment. Fermable : on retient la dernière annonce fermée (par identifiant). */
export function AnnouncementBar({ items }: { items: Announcement[] }) {
  const a = items[0];
  const { t } = useI18n();
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    if (!a) return;
    try { setHidden(localStorage.getItem("so-ann-closed") === String(a.id)); } catch { setHidden(false); }
  }, [a]);
  if (!a || hidden) return null;
  const close = () => { try { localStorage.setItem("so-ann-closed", String(a.id)); } catch {} setHidden(true); };
  const external = a.linkUrl?.startsWith("https://");
  return (
    <div role="region" aria-label={a.title} className="flex items-center justify-center gap-3 bg-primary px-4 py-2 text-center text-sm text-primary-foreground">
      <Megaphone className="hidden size-4 shrink-0 sm:block" />
      <p className="min-w-0"><strong>{a.title}</strong>{a.text && <span className="opacity-90"> — {a.text}</span>}
        {a.linkUrl && <> <Link href={a.linkUrl} {...(external && { target: "_blank", rel: "noopener noreferrer" })} className="font-bold underline">{a.linkLabel || t.annMore}</Link></>}
      </p>
      <button onClick={close} aria-label={t.annClose} className="shrink-0 rounded-full p-1 hover:bg-white/15"><X className="size-4" /></button>
    </div>
  );
}
