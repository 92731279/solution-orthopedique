"use client";
import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteCategoryAction, saveCategoryAction } from "@/app/admin/actions";
import type { AdminCategory } from "@/lib/types";
import { ImageUploader } from "./ImageUploader";

const field = "mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-4 text-sm outline-hidden focus:border-ring focus:ring-3 focus:ring-ring/20";

export function CategoryForm({ category }: { category?: AdminCategory }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [image, setImage] = useState(category?.image ?? "/placeholder.svg");
  const [sortOrder, setSortOrder] = useState(String(category?.sortOrder ?? 0));
  const [slug, setSlug] = useState(category?.slug ?? "");
  const order = Number(sortOrder);
  const error = !name.trim() ? "Le nom est obligatoire." : !description.trim() ? "La description est obligatoire." : !(Number.isInteger(order) && order >= 0) ? "L'ordre doit être un entier positif ou nul." : null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (error) return void toast.error(error);
    start(async () => {
      const r = await saveCategoryAction(category?.id ?? null, { name: name.trim(), description: description.trim(), image, sortOrder: order, slug });
      if (!r.ok) return void toast.error(r.error);
      toast.success(category ? "Catégorie enregistrée" : "Catégorie créée", { description: name.trim() });
      router.push("/admin?tab=categories");
    });
  };

  const remove = () => {
    if (!category || !window.confirm(`Supprimer la catégorie « ${category.name} » ?`)) return;
    start(async () => {
      const r = await deleteCategoryAction(category.id);
      if (!r.ok) return void toast.error(r.error);
      toast.success("Catégorie supprimée");
      router.push("/admin?tab=categories");
    });
  };

  return (
    <form onSubmit={submit} className="mt-8 max-w-2xl space-y-6 rounded-2xl border border-border bg-card p-6">
      <label className="block text-sm font-semibold">Nom<input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className={field} /></label>
      <label className="block text-sm font-semibold">Description <span className="font-normal text-muted-foreground">({description.length}/300)</span>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={300} className="mt-1.5 w-full rounded-xl border border-input bg-card px-4 py-3 text-sm outline-hidden focus:border-ring focus:ring-3 focus:ring-ring/20" />
      </label>
      <ImageUploader value={image} onChange={setImage} label="Image de la catégorie" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Ordre d&apos;affichage<input inputMode="numeric" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className={field} /></label>
        <label className="block text-sm font-semibold">Adresse (slug)<input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="générée à partir du nom" className={field} /></label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60">
          {pending && <Loader2 className="size-4 animate-spin" />}{category ? "Enregistrer" : "Créer la catégorie"}
        </button>
        <button type="button" onClick={() => router.push("/admin?tab=categories")} className="rounded-full border border-border px-5 py-3 text-sm font-bold transition hover:border-primary hover:text-primary">Annuler</button>
        {category && <button type="button" onClick={remove} disabled={pending} className="ml-auto inline-flex items-center gap-1.5 text-sm font-bold text-destructive hover:underline disabled:opacity-60"><Trash2 className="size-4" />Supprimer</button>}
      </div>
    </form>
  );
}
