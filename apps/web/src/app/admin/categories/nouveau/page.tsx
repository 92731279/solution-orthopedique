import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminToken } from "@/lib/session";
import { CategoryForm } from "@/components/site/CategoryForm";

export default async function NewCategoryPage() {
  await requireAdminToken();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link href="/admin?tab=categories" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" />Retour aux catégories</Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Nouvelle catégorie</h1>
      <CategoryForm />
    </div>
  );
}
