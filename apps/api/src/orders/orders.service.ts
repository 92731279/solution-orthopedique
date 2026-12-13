import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { MailService } from "../mail/mail.service";
import { SettingsService } from "../common/settings.service";
import { PromoService } from "../promo/promo.service";
import { computeTotals, fromMillimes } from "../common/pricing";
import { stockFromQuantity } from "../common/stock";
import { orderInclude, toOrderDto } from "../common/serializers";
import type { CreateOrderDto } from "./dto";

// Crockford-style alphabet: no 0/O/1/I/L. 8 chars ≈ 40 bits, so numbers are not guessable.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const newOrderNumber = () =>
  "MS-" + Array.from(randomBytes(8), (b) => ALPHABET[b % ALPHABET.length]).join("");

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService, private readonly settings: SettingsService, private readonly mail: MailService, private readonly promos: PromoService) {}

  async create(dto: CreateOrderDto, customerId: string | null = null) {
    // Merge duplicate lines; never trust prices coming from the client.
    const qty = new Map<string, number>();
    for (const i of dto.items) qty.set(i.slug, Math.min(99, (qty.get(i.slug) ?? 0) + i.quantity));

    const products = await this.prisma.product.findMany({ where: { slug: { in: [...qty.keys()] }, isActive: true } });
    if (products.length !== qty.size) throw new BadRequestException("Un ou plusieurs produits ne sont plus disponibles");
    // Produits sans prix public : jamais commandables en ligne (le prix en base vaut 0).
    const onRequest = products.find((p) => p.priceOnRequest);
    if (onRequest) throw new BadRequestException(`« ${onRequest.name} » est vendu sur devis : utilisez « Demander un devis ».`);

    const lines = products.map((p) => ({ product: p, quantity: qty.get(p.slug)!, unitPrice: Number(p.price) }));
    const rawSubtotal = computeTotals(lines, dto.fulfillment, this.settings.get()).subtotal;
    // Le code est revérifié ICI, côté serveur : le montant envoyé par le navigateur n'est jamais cru.
    const promo = dto.promoCode ? await this.promos.evaluate(dto.promoCode, rawSubtotal) : null;
    const totals = computeTotals(lines, dto.fulfillment, this.settings.get(), promo?.discount ?? 0);
    const pickup = dto.fulfillment === "PICKUP";

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        // One transaction: stock is taken out and the order is created together, or neither happens.
        const order = await this.prisma.$transaction(async (tx) => {
          const deducted = new Map<string, number>();
          for (const l of lines) {
            // Atomic: only succeeds while enough units remain.
            const taken = await tx.product.updateMany({
              where: { id: l.product.id, quantity: { gte: l.quantity } },
              data: { quantity: { decrement: l.quantity } },
            });
            const fresh = await tx.product.findUniqueOrThrow({ where: { id: l.product.id }, select: { quantity: true } });
            if (taken.count === 1) {
              deducted.set(l.product.id, l.quantity);
              await tx.product.update({ where: { id: l.product.id }, data: { stock: stockFromQuantity(fresh.quantity) } });
            } else if (fresh.quantity > 0) {
              throw new BadRequestException(`Stock insuffisant pour « ${l.product.name} » : ${fresh.quantity} disponible(s)`);
            } // quantity 0 = "sur commande": the order goes through without touching stock.
          }
          if (promo) {
            // Atomique : le compteur n'augmente que s'il reste des utilisations (deux clients simultanés ne dépassent pas la limite).
            const used = await tx.$executeRaw`UPDATE "PromoCode" SET "usedCount" = "usedCount" + 1 WHERE "id" = ${promo.promo.id} AND "isActive" = true AND ("maxUses" IS NULL OR "usedCount" < "maxUses")`;
            if (used !== 1) throw new BadRequestException("Ce code promo n'est plus disponible.");
          }
          return tx.order.create({
            data: {
              number: newOrderNumber(),
              customerId,
              fulfillment: dto.fulfillment,
              customerName: `${dto.firstName.trim()} ${dto.lastName.trim()}`,
              phone: dto.phone.trim(),
              email: dto.email.trim().toLowerCase(),
              address: pickup ? null : dto.address?.trim(),
              city: pickup ? null : dto.city?.trim(),
              postalCode: pickup ? null : dto.postalCode?.trim(),
              subtotal: fromMillimes(totals.subtotal),
              deliveryFee: fromMillimes(totals.delivery),
              discount: fromMillimes(totals.discount),
              promoCode: promo?.promo.code ?? null,
              total: fromMillimes(totals.total),
              items: {
                create: lines.map((l) => ({
                  productId: l.product.id,
                  name: l.product.name,
                  unitPrice: l.product.price,
                  quantity: l.quantity,
                  deducted: deducted.get(l.product.id) ?? 0,
                })),
              },
            },
            include: orderInclude,
          });
        });
        const dto2 = toOrderDto(order);
        this.mail.orderCreated(dto2); // fire-and-forget
        return dto2;
      } catch (e) {
        // Unique violation on `number`: extremely unlikely, retry with a new number.
        if ((e as { code?: string }).code === "P2002" && attempt < 2) continue;
        throw e;
      }
    }
    throw new BadRequestException("Impossible de créer la commande");
  }

  async byNumber(number: string) {
    const order = await this.prisma.order.findUnique({ where: { number }, include: orderInclude });
    if (!order) throw new NotFoundException("Commande introuvable");
    return toOrderDto(order);
  }
}
