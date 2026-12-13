import type { StockStatus } from "../generated/prisma/client";

/** En dessous (ou égal) à ce seuil, le produit s'affiche « Stock limité ». */
export const LOW_STOCK_THRESHOLD = 5;

/** Statut de disponibilité affiché au public, déduit de la quantité en stock. */
export function stockFromQuantity(quantity: number): StockStatus {
  if (quantity <= 0) return "ON_ORDER";
  if (quantity <= LOW_STOCK_THRESHOLD) return "LOW";
  return "IN";
}
