import { computeTotals, promoDiscountMillimes } from "./pricing";

const settings = { deliveryFee: 8, freeDeliveryFrom: 300 };

describe("computeTotals", () => {
  it("adds the delivery fee under the free-delivery threshold", () => {
    const t = computeTotals([{ unitPrice: 59, quantity: 2 }], "DELIVERY", settings);
    expect(t).toEqual({ subtotal: 118000, delivery: 8000, discount: 0, total: 126000 });
  });

  it("offers delivery from the threshold (inclusive)", () => {
    const t = computeTotals([{ unitPrice: 150, quantity: 2 }], "DELIVERY", settings);
    expect(t.delivery).toBe(0);
  });

  it("never charges delivery for pickup", () => {
    expect(computeTotals([{ unitPrice: 10, quantity: 1 }], "PICKUP", settings).delivery).toBe(0);
  });

  it("does not drift on 3-decimal prices", () => {
    const t = computeTotals([{ unitPrice: 0.1, quantity: 3 }, { unitPrice: 0.2, quantity: 1 }], "PICKUP", settings);
    expect(t.subtotal).toBe(500);
  });
});

describe("promo codes", () => {
  const s = { deliveryFee: 8, freeDeliveryFrom: 300 };
  it("applies a percentage and keeps free delivery based on the pre-discount subtotal", () => {
    const sub = 320_000;
    const d = promoDiscountMillimes({ type: "PERCENT", value: 10 }, sub);
    expect(d).toBe(32_000);
    const t = computeTotals([{ unitPrice: 320, quantity: 1 }], "DELIVERY", s, d);
    expect(t).toEqual({ subtotal: 320_000, delivery: 0, discount: 32_000, total: 288_000 });
  });
  it("never discounts more than the subtotal", () => {
    expect(promoDiscountMillimes({ type: "FIXED", value: 500 }, 40_000)).toBe(40_000);
    expect(computeTotals([{ unitPrice: 40, quantity: 1 }], "PICKUP", s, 999_999).total).toBe(0);
  });
});
