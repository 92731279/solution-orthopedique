import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { promoDiscountMillimes, toMillimes } from "../common/pricing";
import type { PromoCode } from "../generated/prisma/client";

export const normalizeCode = (c: string) => c.trim().toUpperCase();

const toDto = (p: PromoCode) => ({
  id: p.id, code: p.code, type: p.type, value: Number(p.value), minSubtotal: Number(p.minSubtotal),
  startsAt: p.startsAt?.toISOString() ?? null, endsAt: p.endsAt?.toISOString() ?? null,
  maxUses: p.maxUses, usedCount: p.usedCount, isActive: p.isActive,
});

@Injectable()
export class PromoService {
  constructor(private readonly prisma: PrismaService) {}

  /** Vérifie le code pour un sous-total donné (en millimes). Messages volontairement génériques pour ne pas révéler les codes existants. */
  async evaluate(codeRaw: string, subtotal: number) {
    const promo = await this.prisma.promoCode.findUnique({ where: { code: normalizeCode(codeRaw) } });
    const now = new Date();
    if (!promo || !promo.isActive || (promo.startsAt && promo.startsAt > now) || (promo.endsAt && promo.endsAt < now) || (promo.maxUses !== null && promo.usedCount >= promo.maxUses)) {
      throw new BadRequestException("Ce code promo n'est pas valide ou a expiré.");
    }
    if (subtotal < toMillimes(Number(promo.minSubtotal))) {
      throw new BadRequestException(`Ce code est valable à partir de ${Number(promo.minSubtotal).toFixed(0)} DT d'achats.`);
    }
    const discount = promoDiscountMillimes({ type: promo.type, value: Number(promo.value) }, subtotal);
    return { promo, discount };
  }

  async validate(code: string, subtotal: number) {
    const { promo, discount } = await this.evaluate(code, subtotal);
    return { code: promo.code, discount: discount / 1000, label: promo.type === "PERCENT" ? `-${Number(promo.value)} %` : `-${Number(promo.value)} DT` };
  }

  // ---- Admin
  list = async () => (await this.prisma.promoCode.findMany({ orderBy: { createdAt: "desc" } })).map(toDto);

  async create(d: PromoInput) {
    try {
      return toDto(await this.prisma.promoCode.create({ data: this.data(d) as never }));
    } catch (e) {
      if ((e as { code?: string }).code === "P2002") throw new ConflictException("Ce code existe déjà");
      throw e;
    }
  }

  async update(id: number, d: Partial<PromoInput>) {
    if (!(await this.prisma.promoCode.findUnique({ where: { id }, select: { id: true } }))) throw new NotFoundException("Code introuvable");
    try {
      return toDto(await this.prisma.promoCode.update({ where: { id }, data: this.data(d) }));
    } catch (e) {
      if ((e as { code?: string }).code === "P2002") throw new ConflictException("Ce code existe déjà");
      throw e;
    }
  }

  async remove(id: number) {
    await this.prisma.promoCode.delete({ where: { id } }).catch(() => { throw new NotFoundException("Code introuvable"); });
    return { deleted: true };
  }

  private data(d: Partial<PromoInput>) {
    return {
      ...(d.code !== undefined && { code: normalizeCode(d.code) }),
      ...(d.type !== undefined && { type: d.type }),
      ...(d.value !== undefined && { value: d.value.toFixed(3) }),
      ...(d.minSubtotal !== undefined && { minSubtotal: d.minSubtotal.toFixed(3) }),
      ...(d.startsAt !== undefined && { startsAt: d.startsAt ? new Date(d.startsAt) : null }),
      ...(d.endsAt !== undefined && { endsAt: d.endsAt ? new Date(d.endsAt) : null }),
      ...(d.maxUses !== undefined && { maxUses: d.maxUses }),
      ...(d.isActive !== undefined && { isActive: d.isActive }),
    };
  }
}

export type PromoInput = {
  code: string; type: "PERCENT" | "FIXED"; value: number; minSubtotal?: number;
  startsAt?: string | null; endsAt?: string | null; maxUses?: number | null; isActive?: boolean;
};
