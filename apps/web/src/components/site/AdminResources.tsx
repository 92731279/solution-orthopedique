"use client";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { saveResourceAction } from "@/app/admin/actions";
import { formatTND } from "@/lib/format";
import type { Announcement, PromoCode } from "@/lib/types";

const input = "mt-1 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm outline-hidden focus:border-ring";
// Dates saisies en jour calendaire, interprétées à l'heure de Tunis (UTC+1) : début à 00:00, fin à 23:59.
const start = (d: string) => (d ? `${d}T00:00:00+01:00` : null);
const end = (d: string) => (d ? `${d}T23:59:59+01:00` : null);
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "—");

function useSave() {
  const [pending, run] = useTransition();
  const save = (path: string, method: "POST" | "PATCH" | "DELETE", body: unknown, ok: string, after?: () => void) =>
    run(async () => {
      const r = await saveResourceAction(path, method, body);
      if (r.ok) { toast.success(ok); after?.(); } else toast.error(r.error);
    });
  return { pending, save };
}

export function PromoManager({ promos }: { promos: PromoCode[] }) {
  const { pending, save } = useSave();
  const form = useRef<HTMLFormElement>(null);
  const [type, setType] = useState<"PERCENT" | "FIXED">("PERCENT");
  return (
    <div>
      <form ref={form} className="grid gap-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget); const g = (k: string) => String(f.get(k) ?? "").trim();
          save("promos", "POST", {
            code: g("code"), type, value: Number(g("value")), minSubtotal: Number(g("min") || 0),
            startsAt: start(g("from")), endsAt: end(g("to")), maxUses: g("max") ? Number(g("max")) : null,
          }, "Code créé", () => form.current?.reset());
        }}>
        <label className="text-sm font-semibold">Code<input name="code" required maxLength={30} placeholder="BIENVENUE10" className={`${input} uppercase`} /></label>
        <label className="text-sm font-semibold">Type
          <select value={type} onChange={(e) => setType(e.target.value as "PERCENT" | "FIXED")} className={input}><option value="PERCENT">Pourcentage (%)</option><option value="FIXED">Montant fixe (DT)</option></select></label>
        <label className="text-sm font-semibold">Valeur<input name="value" type="number" step="0.001" min="0.001" max={type === "PERCENT" ? 100 : undefined} required className={input} /></label>
        <label className="text-sm font-semibold">Achat minimum (DT)<input name="min" type="number" step="0.001" min="0" className={input} /></label>
        <label className="text-sm font-semibold">Début<input name="from" type="date" className={input} /></label>
        <label className="text-sm font-semibold">Fin (inclus)<input name="to" type="date" className={input} /></label>
        <label className="text-sm font-semibold">Utilisations max.<input name="max" type="number" min="1" placeholder="illimité" className={input} /></label>
        <div className="flex items-end"><button disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-60">{pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}Créer le code</button></div>
      </form>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr>{["Code", "Remise", "Minimum", "Période", "Utilisé", "Actif", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-border">
            {promos.length === 0 && <tr><td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">Aucun code pour le moment.</td></tr>}
            {promos.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-bold">{p.code}</td>
                <td className="px-4 py-3">{p.type === "PERCENT" ? `${p.value} %` : formatTND(p.value)}</td>
                <td className="px-4 py-3">{p.minSubtotal ? formatTND(p.minSubtotal) : "—"}</td>
                <td className="px-4 py-3">{day(p.startsAt)} → {day(p.endsAt)}</td>
                <td className="px-4 py-3">{p.usedCount}{p.maxUses ? ` / ${p.maxUses}` : ""}</td>
                <td className="px-4 py-3"><input type="checkbox" aria-label={`Activer ${p.code}`} defaultChecked={p.isActive} disabled={pending} onChange={(e) => save(`promos/${p.id}`, "PATCH", { isActive: e.target.checked }, "Mis à jour")} className="size-4 accent-[var(--color-primary)]" /></td>
                <td className="px-4 py-3"><button aria-label={`Supprimer ${p.code}`} disabled={pending} onClick={() => confirm(`Supprimer le code ${p.code} ?`) && save(`promos/${p.id}`, "DELETE", undefined, "Code supprimé")} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AnnouncementManager({ items }: { items: Announcement[] }) {
  const { pending, save } = useSave();
  const form = useRef<HTMLFormElement>(null);
  return (
    <div>
      <form ref={form} className="grid gap-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget); const g = (k: string) => String(f.get(k) ?? "").trim();
          save("announcements", "POST", {
            kind: g("kind"), title: g("title"), text: g("text"), linkUrl: g("url") || null, linkLabel: g("label") || null,
            startsAt: start(g("from")), endsAt: end(g("to")),
          }, "Annonce créée", () => form.current?.reset());
        }}>
        <label className="text-sm font-semibold">Où l&apos;afficher ?
          <select name="kind" className={input}><option value="BANNER">Bandeau en haut du site</option><option value="EVENT">Section « Promos &amp; événements » (accueil)</option></select></label>
        <label className="text-sm font-semibold">Titre<input name="title" required maxLength={120} className={input} /></label>
        <label className="text-sm font-semibold sm:col-span-2">Texte<textarea name="text" maxLength={600} rows={2} className={`${input} h-auto py-2`} /></label>
        <label className="text-sm font-semibold">Lien (optionnel)<input name="url" placeholder="/produits ou https://…" maxLength={300} className={input} /></label>
        <label className="text-sm font-semibold">Texte du lien<input name="label" placeholder="En savoir plus" maxLength={40} className={input} /></label>
        <label className="text-sm font-semibold">Début<input name="from" type="date" className={input} /></label>
        <label className="text-sm font-semibold">Fin (inclus)<input name="to" type="date" className={input} /></label>
        <div><button disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-60">{pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}Publier</button></div>
      </form>
      <ul className="mt-6 divide-y divide-border rounded-2xl border border-border bg-card">
        {items.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted-foreground">Aucune annonce.</li>}
        {items.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold">{a.kind === "BANNER" ? "Bandeau" : "Événement"}</span>
            <div className="min-w-0 flex-1"><p className="font-bold">{a.title}</p><p className="text-xs text-muted-foreground">{day(a.startsAt)} → {day(a.endsAt)}</p></div>
            <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" defaultChecked={a.isActive} disabled={pending} onChange={(e) => save(`announcements/${a.id}`, "PATCH", { isActive: e.target.checked }, "Mis à jour")} className="size-4 accent-[var(--color-primary)]" />Active</label>
            <button aria-label={`Supprimer ${a.title}`} disabled={pending} onClick={() => confirm("Supprimer cette annonce ?") && save(`announcements/${a.id}`, "DELETE", undefined, "Annonce supprimée")} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
