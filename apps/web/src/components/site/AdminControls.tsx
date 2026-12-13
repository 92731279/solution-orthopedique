"use client";
import { Pencil, Save } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setOrderStatusAction, updateProductAction } from "@/app/admin/actions";
import { statusLabel, stockFromQuantity, stockLabel } from "@/lib/format";
import type { AdminProduct, OrderStatus } from "@/lib/types";

const statusStyle: Record<OrderStatus, string> = {
  PENDING: "bg-coral/15 text-coral",
  PREPARING: "bg-secondary text-primary",
  DELIVERED: "bg-accent/15 text-accent-foreground",
  CANCELLED: "bg-muted text-muted-foreground",
};

export function OrderStatusSelect({ number, status }: { number: string; status: OrderStatus }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label={`Statut de la commande ${number}`}
      defaultValue={status}
      disabled={pending}
      onChange={(e) => start(async () => {
        const r = await setOrderStatusAction(number, e.target.value as OrderStatus);
        r.ok ? toast.success(`Commande ${number} mise à jour`) : toast.error(r.error);
      })}
      className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold outline-hidden disabled:opacity-60 ${statusStyle[status]}`}
    >
      {(Object.keys(statusLabel) as OrderStatus[]).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
    </select>
  );
}

export function ProductEditRow({ product }: { product: AdminProduct }) {
  const [price, setPrice] = useState(String(product.price));
  const [quantity, setQuantity] = useState(String(product.quantity));
  const [featured, setFeatured] = useState(product.featured);
  const [isActive, setIsActive] = useState(product.isActive);
  const [pending, start] = useTransition();
  const parsed = Number(price.replace(",", "."));
  const qty = Number(quantity);
  const valid = Number.isFinite(parsed) && parsed >= 0 && Number.isInteger(qty) && qty >= 0;
  const dirty = parsed !== product.price || qty !== product.quantity || featured !== product.featured || isActive !== product.isActive;

  const save = () => start(async () => {
    const r = await updateProductAction(product.id, { price: Math.round(parsed * 1000) / 1000, quantity: qty, featured, isActive });
    r.ok ? toast.success("Produit enregistré", { description: product.name }) : toast.error(r.error);
  });

  return (
    <tr className={`border-t border-border transition hover:bg-muted/30 ${isActive ? "" : "opacity-60"}`}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.image} alt="" loading="lazy" className="size-11 shrink-0 rounded-lg bg-muted object-contain p-1" />
          <div className="min-w-0"><Link href={`/admin/produits/${product.id}`} className="font-semibold hover:text-primary hover:underline">{product.name}</Link><p className="text-xs text-muted-foreground">{product.brand} · {product.categoryName}</p></div>
        </div>
      </td>
      <td className="px-4 py-3"><input aria-label={`Prix de ${product.name}`} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={`h-9 w-28 rounded-lg border bg-card px-2 text-right font-bold outline-hidden focus:ring-3 focus:ring-ring/20 ${Number.isFinite(parsed) && parsed >= 0 ? "border-input" : "border-destructive"}`} /> <span className="text-xs text-muted-foreground">DT</span></td>
      <td className="px-4 py-3">
        <input aria-label={`Quantité de ${product.name}`} inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value)} className={`h-9 w-20 rounded-lg border bg-card px-2 text-right font-bold outline-hidden focus:ring-3 focus:ring-ring/20 ${Number.isInteger(qty) && qty >= 0 ? "border-input" : "border-destructive"}`} />
        <p className="mt-1 text-xs text-muted-foreground">{Number.isInteger(qty) && qty >= 0 ? stockLabel[stockFromQuantity(qty)] : "Quantité invalide"}</p>
      </td>
      <td className="px-4 py-3">
        <label className="flex cursor-pointer items-center gap-2 text-xs"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-primary" />Phare</label>
        <label className="mt-1 flex cursor-pointer items-center gap-2 text-xs"><input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="accent-primary" />Visible</label>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          <Link href={`/admin/produits/${product.id}`} aria-label={`Modifier ${product.name}`} title="Modifier la fiche" className="grid size-9 place-items-center rounded-full border border-border transition hover:border-primary hover:text-primary"><Pencil className="size-4" /></Link>
          <button onClick={save} disabled={!dirty || !valid || pending} aria-label={`Enregistrer ${product.name}`} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"><Save className="size-4" />Enregistrer</button>
        </div>
      </td>
    </tr>
  );
}
