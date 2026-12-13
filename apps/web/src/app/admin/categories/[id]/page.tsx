import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { adminCategories, ApiError } from "@/lib/api";
import { requireAdminToken } from "@/lib/session";
import { CategoryForm } from "@/components/site/CategoryForm";

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await requireAdminToken();
  let categories;
  try {
    categories = await adminCategories(token);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/admin/login");
    throw e;
  }
  const category = categories.find((c) => String(c.id) === id);
  if (!category) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link href="/admin?tab=categories" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" />Retour aux catégories</Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Modifier la catégorie</h1>
      <p className="mt-1 text-sm text-muted-foreground">{category.productCount} produit(s) dans cette catégorie</p>
      <CategoryForm key={category.id} category={category} />
    </div>
  );
}
