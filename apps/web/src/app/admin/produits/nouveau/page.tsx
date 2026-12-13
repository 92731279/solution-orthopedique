import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { adminCategories, adminProducts, ApiError } from "@/lib/api";
import { requireAdminToken } from "@/lib/session";
import { ProductForm } from "@/components/site/ProductForm";

export default async function NewProductPage() {
  const token = await requireAdminToken();
  let categories, products;
  try {
    [categories, products] = await Promise.all([adminCategories(token), adminProducts(token)]);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/admin/login");
    throw e;
  }
  const brands = [...new Set(products.map((p) => p.brand))].sort();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link href="/admin?tab=produits" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" />Retour aux produits</Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Nouveau produit</h1>
      {categories.length
        ? <ProductForm categories={categories} brands={brands} />
        : <p className="mt-8 rounded-2xl border border-border bg-card p-6 text-sm">Créez d&apos;abord une <Link href="/admin/categories/nouveau" className="font-bold text-primary hover:underline">catégorie</Link> pour pouvoir ajouter un produit.</p>}
    </div>
  );
}
