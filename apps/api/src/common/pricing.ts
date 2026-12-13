// Pure pricing rules. Amounts are handled in millimes (integers) to avoid float drift:
// 1 TND = 1000 millimes.
export type ShopSettings = { deliveryFee: number; freeDeliveryFrom: number };
export type Fulfillment = "DELIVERY" | "PICKUP";

export const toMillimes = (tnd: number) => Math.round(tnd * 1000);
export const fromMillimes = (m: number) => (m / 1000).toFixed(3);

export function deliveryFeeMillimes(subtotalMillimes: number, fulfillment: Fulfillment, s: ShopSettings) {
  if (fulfillment === "PICKUP" || subtotalMillimes >= toMillimes(s.freeDeliveryFrom)) return 0;
  return toMillimes(s.deliveryFee);
}

export function computeTotals(
  lines: { unitPrice: number; quantity: number }[],
  fulfillment: Fulfillment,
  settings: ShopSettings,
  discount = 0,
) {
  const subtotal = lines.reduce((sum, l) => sum + toMillimes(l.unitPrice) * l.quantity, 0);
  // La livraison offerte se juge sur le sous-total AVANT remise : un code promo ne fait pas perdre la gratuité.
  const delivery = deliveryFeeMillimes(subtotal, fulfillment, settings);
  const off = Math.min(Math.max(0, discount), subtotal);
  return { subtotal, delivery, discount: off, total: subtotal - off + delivery };
}

/** Remise d'un code promo, en millimes (jamais plus que le sous-total). */
export function promoDiscountMillimes(promo: { type: "PERCENT" | "FIXED"; value: number }, subtotal: number) {
  const raw = promo.type === "PERCENT" ? Math.round((subtotal * promo.value) / 100) : toMillimes(promo.value);
  return Math.min(raw, subtotal);
}
