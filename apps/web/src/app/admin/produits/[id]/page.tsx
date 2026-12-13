import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { adminCategories, adminProduct, adminProducts, ApiError } from "@/lib/api";
import { requireAdminToken } from "@/lib/session";
import { ProductForm } from "@/components/site/ProductForm";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await requireAdminToken();
  let product, categories, products;
  try {
    [product, categories, products] = await Promise.all([adminProduct(token, id), adminCategories(token), adminProducts(token)]);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/admin/login");
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
  const brands = [...new Set(products.map((p) => p.brand))].sort();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link href="/admin?tab=produits" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" />Retour aux produits</Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Modifier le produit</h1>
      <p className="mt-1 text-sm text-muted-foreground">{product.reference} · <Link href={`/produits/${product.slug}`} className="font-semibold hover:text-primary hover:underline">voir la fiche publique</Link></p>
      <ProductForm key={product.id} product={product} categories={categories} brands={brands} />
    </div>
  );
}
