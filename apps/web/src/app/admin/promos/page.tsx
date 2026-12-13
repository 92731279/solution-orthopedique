import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { PromoManager } from "@/components/site/AdminResources";
import { adminPromos, ApiError } from "@/lib/api";
import { requireAdminToken } from "@/lib/session";

export const metadata = { title: "Codes promo" };

export default async function Page() {
  const token = await requireAdminToken();
  const data = await adminPromos(token).catch((e) => { if (e instanceof ApiError && e.status === 401) redirect("/admin/login"); throw e; });
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-semibold text-primary"><ArrowLeft className="size-4" />Tableau de bord</Link>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Codes promo</h1>
      <p className="mt-1 mb-6 text-muted-foreground">La remise est recalculée côté serveur à chaque commande. La livraison offerte se juge avant remise.</p>
      <PromoManager promos={data} />
    </div>
  );
}
