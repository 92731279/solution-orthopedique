"use client";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteProductAction, saveProductAction } from "@/app/admin/actions";
import { stockFromQuantity } from "@/lib/format";
import { stockLabel } from "@/lib/format";
import type { AdminProduct, Category } from "@/lib/types";
import { ImageUploader } from "./ImageUploader";

const field = "mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-4 text-sm outline-hidden focus:border-ring focus:ring-3 focus:ring-ring/20";
const area = "mt-1.5 w-full rounded-xl border border-input bg-card px-4 py-3 text-sm outline-hidden focus:border-ring focus:ring-3 focus:ring-ring/20";
const num = (s: string) => Number(s.trim().replace(",", "."));

type Spec = { label: string; value: string };

export function ProductForm({ product, categories, brands }: { product?: AdminProduct; categories: Category[]; brands: string[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [name, setName] = useState(product?.name ?? "");
  const [brand, setBrand] = useState(product?.brand ?? "");
  const [categoryId, setCategoryId] = useState(String(product?.categoryId ?? categories[0]?.id ?? ""));
  const [short, setShort] = useState(product?.short ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [oldPrice, setOldPrice] = useState(product?.oldPrice != null ? String(product.oldPrice) : "");
  const [quantity, setQuantity] = useState(product ? String(product.quantity) : "0");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [image, setImage] = useState(product?.image ?? "/placeholder.svg");
  const [specs, setSpecs] = useState<Spec[]>(product?.specs.map(([label, value]) => ({ label, value })) ?? []);
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [reference, setReference] = useState(product?.reference ?? "");

  const priceN = num(price);
  const oldN = oldPrice.trim() ? num(oldPrice) : null;
  const qtyN = num(quantity);
  const errors = [
    !name.trim() && "Le nom est obligatoire.",
    !brand.trim() && "La marque est obligatoire.",
    !categoryId && "Choisissez une catégorie.",
    !short.trim() && "La description courte est obligatoire.",
    !description.trim() && "La description détaillée est obligatoire.",
    !(Number.isFinite(priceN) && priceN >= 0 && price.trim()) && "Le prix est invalide.",
    oldN !== null && !(Number.isFinite(oldN) && oldN > priceN) && "L'ancien prix doit être supérieur au prix actuel (ou laissé vide).",
    !(Number.isInteger(qtyN) && qtyN >= 0) && "La quantité doit être un nombre entier positif ou nul.",
    specs.some((s) => !s.label.trim() !== !s.value.trim()) && "Chaque caractéristique doit avoir un nom et une valeur.",
  ].filter(Boolean) as string[];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (errors.length) return void toast.error(errors[0]);
    start(async () => {
      const r = await saveProductAction(product?.id ?? null, {
        name: name.trim(), brand: brand.trim(), categoryId: Number(categoryId), slug, reference,
        short: short.trim(), description: description.trim(),
        price: Math.round(priceN * 1000) / 1000, oldPrice: oldN === null ? null : Math.round(oldN * 1000) / 1000,
        image, quantity: qtyN, featured, isActive,
        specs: specs.filter((s) => s.label.trim() && s.value.trim()),
      });
      if (!r.ok) return void toast.error(r.error);
      toast.success(product ? "Produit enregistré" : "Produit créé", { description: name.trim() });
      router.push("/admin?tab=produits");
    });
  };

  const remove = () => {
    if (!product || !window.confirm(`Supprimer définitivement « ${product.name} » ? L'historique des commandes est conservé.`)) return;
    start(async () => {
      const r = await deleteProductAction(product.id);
      if (!r.ok) return void toast.error(r.error);
      toast.success("Produit supprimé");
      router.push("/admin?tab=produits");
    });
  };

  const setSpec = (i: number, patch: Partial<Spec>) => setSpecs((all) => all.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const card = "rounded-2xl border border-border bg-card p-6";

  return (
    <form onSubmit={submit} className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <section className={card}>
          <h2 className="text-lg font-extrabold">Informations</h2>
          <label className="mt-4 block text-sm font-semibold">Nom du produit<input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} className={field} /></label>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">Marque
              <input value={brand} onChange={(e) => setBrand(e.target.value)} list="brands" maxLength={60} className={field} />
              <datalist id="brands">{brands.map((b) => <option key={b} value={b} />)}</datalist>
            </label>
            <label className="block text-sm font-semibold">Catégorie
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={field}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          </div>
          <label className="mt-4 block text-sm font-semibold">Description courte <span className="font-normal text-muted-foreground">({short.length}/200)</span>
            <input value={short} onChange={(e) => setShort(e.target.value)} maxLength={200} className={field} />
          </label>
          <label className="mt-4 block text-sm font-semibold">Description détaillée
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={6} maxLength={5000} className={area} />
          </label>
        </section>

        <section className={card}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Caractéristiques</h2>
            <button type="button" onClick={() => setSpecs((s) => [...s, { label: "", value: "" }])} disabled={specs.length >= 30} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-bold transition hover:border-primary hover:text-primary disabled:opacity-50"><Plus className="size-4" />Ajouter</button>
          </div>
          {!specs.length && <p className="mt-3 text-sm text-muted-foreground">Aucune caractéristique (ex. Précision : ±0,1 °C).</p>}
          <div className="mt-3 space-y-2">
            {specs.map((s, i) => (
              <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] gap-2">
                <input aria-label="Nom de la caractéristique" placeholder="Nom" value={s.label} onChange={(e) => setSpec(i, { label: e.target.value })} maxLength={80} className="h-10 rounded-xl border border-input bg-card px-3 text-sm outline-hidden focus:border-ring" />
                <input aria-label="Valeur" placeholder="Valeur" value={s.value} onChange={(e) => setSpec(i, { value: e.target.value })} maxLength={200} className="h-10 rounded-xl border border-input bg-card px-3 text-sm outline-hidden focus:border-ring" />
                <button type="button" aria-label="Retirer cette caractéristique" onClick={() => setSpecs((all) => all.filter((_, j) => j !== i))} className="grid size-10 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-destructive"><X className="size-4" /></button>
              </div>
            ))}
          </div>
        </section>

        <details className={card}>
          <summary className="cursor-pointer text-sm font-bold">Options avancées (adresse et référence)</summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">Adresse (slug)
              <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="générée à partir du nom" className={field} />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">Minuscules, chiffres et tirets. La modifier change l&apos;URL du produit.</span>
            </label>
            <label className="block text-sm font-semibold">Référence
              <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="générée automatiquement" maxLength={40} className={field} />
            </label>
          </div>
        </details>
      </div>

      <aside className="space-y-6">
        <section className={card}><ImageUploader value={image} onChange={setImage} label="Photo du produit" /></section>

        <section className={card}>
          <h2 className="text-lg font-extrabold">Prix et stock</h2>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <label className="block text-sm font-semibold">Prix (DT)<input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.000" className={field} /></label>
            <label className="block text-sm font-semibold">Ancien prix<input inputMode="decimal" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} placeholder="optionnel" className={field} /></label>
          </div>
          <label className="mt-4 block text-sm font-semibold">Quantité en stock<input inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value)} className={field} /></label>
          <p className="mt-2 text-xs text-muted-foreground">
            Affiché aux clients : <span className="font-bold text-foreground">{Number.isInteger(qtyN) && qtyN >= 0 ? stockLabel[stockFromQuantity(qtyN)] : "—"}</span>. À 0, le produit passe « Sur commande » et reste commandable.
          </p>
          <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="accent-primary" />Visible dans la boutique</label>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-primary" />Produit phare (page d&apos;accueil)</label>
        </section>

        {errors.length > 0 && <ul role="alert" className="space-y-1 rounded-xl bg-destructive/10 p-3 text-xs font-semibold text-destructive">{errors.map((m) => <li key={m}>{m}</li>)}</ul>}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60">
            {pending && <Loader2 className="size-4 animate-spin" />}{product ? "Enregistrer" : "Créer le produit"}
          </button>
          <button type="button" onClick={() => router.push("/admin?tab=produits")} className="rounded-full border border-border px-5 py-3 text-sm font-bold transition hover:border-primary hover:text-primary">Annuler</button>
          {product && <button type="button" onClick={remove} disabled={pending} className="ml-auto inline-flex items-center gap-1.5 text-sm font-bold text-destructive hover:underline disabled:opacity-60"><Trash2 className="size-4" />Supprimer</button>}
        </div>
      </aside>
    </form>
  );
}
