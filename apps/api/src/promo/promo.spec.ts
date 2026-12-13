import { BadRequestException } from "@nestjs/common";
import { PromoService } from "./promo.service";

const base = { id: 1, code: "BIENVENUE10", type: "PERCENT", value: 10, minSubtotal: 50, startsAt: null, endsAt: null, maxUses: null, usedCount: 0, isActive: true, createdAt: new Date() };
const svc = (row: unknown) => new PromoService({ promoCode: { findUnique: async () => row } } as never);
const day = 86_400_000;

describe("PromoService.evaluate", () => {
  it("accepts a valid code, case/space-insensitive", async () => {
    const r = await svc(base).evaluate("  bienvenue10 ", 200_000);
    expect(r.discount).toBe(20_000);
  });
  it.each([
    ["unknown code", null],
    ["inactive", { ...base, isActive: false }],
    ["not started", { ...base, startsAt: new Date(Date.now() + day) }],
    ["expired", { ...base, endsAt: new Date(Date.now() - day) }],
    ["used up", { ...base, maxUses: 5, usedCount: 5 }],
  ])("rejects %s with the same generic message", async (_n, row) => {
    await expect(svc(row).evaluate("X", 200_000)).rejects.toThrow("Ce code promo n'est pas valide ou a expiré.");
  });
  it("rejects a cart below the minimum", async () => {
    await expect(svc(base).evaluate("BIENVENUE10", 20_000)).rejects.toBeInstanceOf(BadRequestException);
  });
  it("caps a fixed discount at the subtotal", async () => {
    const r = await svc({ ...base, type: "FIXED", value: 500, minSubtotal: 0 }).evaluate("X", 40_000);
    expect(r.discount).toBe(40_000);
  });
});
