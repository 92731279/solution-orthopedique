import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { getDict } from "@/lib/i18n-server";

export const metadata: Metadata = { title: "Suivre ma commande", robots: { index: false, follow: false } };

async function track(form: FormData) {
  "use server";
  const n = String(form.get("number") ?? "").trim().toUpperCase().replace(/\s+/g, "");
  if (/^MS-[A-Z0-9]{8}$/.test(n)) redirect(`/confirmation/${n}`);
  redirect("/suivi?erreur=1");
}

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  const { t } = await getDict();
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center sm:px-6">
      <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-secondary text-primary"><PackageSearch className="size-7" /></span>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight">{t.trackPageTitle}</h1>
      <p className="mt-2 text-muted-foreground">{t.trackText}</p>
      <form action={track} className="mt-6 flex gap-2">
        <input name="number" required placeholder="MS-XXXXXXXX" aria-label={t.trackAria} dir="ltr" maxLength={14} className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-card px-4 text-sm uppercase outline-hidden focus:border-ring" />
        <button className="rounded-full bg-primary px-6 font-bold text-primary-foreground hover:bg-primary/90">{t.trackBtn}</button>
      </form>
      {erreur && <p role="alert" className="mt-3 text-sm font-semibold text-destructive">{t.trackError}</p>}
    </div>
  );
}
