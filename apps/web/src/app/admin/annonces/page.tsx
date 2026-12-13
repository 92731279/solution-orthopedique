import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { AnnouncementManager } from "@/components/site/AdminResources";
import { adminAnnouncements, ApiError } from "@/lib/api";
import { requireAdminToken } from "@/lib/session";

export const metadata = { title: "Annonces" };

export default async function Page() {
  const token = await requireAdminToken();
  const data = await adminAnnouncements(token).catch((e) => { if (e instanceof ApiError && e.status === 401) redirect("/admin/login"); throw e; });
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-semibold text-primary"><ArrowLeft className="size-4" />Tableau de bord</Link>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Annonces</h1>
      <p className="mt-1 mb-6 text-muted-foreground">Le bandeau affiche la plus récente annonce active ; les événements apparaissent sur l’accueil. Les textes ne sont pas traduits automatiquement.</p>
      <AnnouncementManager items={data} />
    </div>
  );
}
