import type { Dict } from "./i18n";
import type { OrderStatus, StockStatus } from "./types";

export const formatTND = (n: number) =>
  new Intl.NumberFormat("fr-TN", { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(n) + " DT";

export const stockLabel: Record<StockStatus, string> = { IN: "En stock", LOW: "Stock limité", ON_ORDER: "Sur commande" };

export const statusLabel: Record<OrderStatus, string> = {
  PENDING: "En attente", PREPARING: "En préparation", DELIVERED: "Livrée", CANCELLED: "Annulée",
};

export const discountPercent = (price: number, oldPrice: number) => Math.round((1 - price / oldPrice) * 100);

/** Same rule as the API (apps/api/src/common/stock.ts): shown to the admin as a live preview. */
export const LOW_STOCK_THRESHOLD = 5;
export const stockFromQuantity = (q: number): StockStatus => (q <= 0 ? "ON_ORDER" : q <= LOW_STOCK_THRESHOLD ? "LOW" : "IN");

/** Libellés traduits (les tables ci-dessus restent utilisées par l'admin, en français). */
export const stockText = (t: Dict, s: StockStatus) => (s === "IN" ? t.inStock : s === "LOW" ? t.lowStock : t.onOrder);
export const statusText = (t: Dict, s: OrderStatus) => t[`st${s}` as "stPENDING"];
