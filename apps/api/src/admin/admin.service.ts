import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import type { OrderStatus, Prisma } from "../generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { MailService } from "../mail/mail.service";
import { orderInclude, productInclude, toAdminProductDto, toOrderDto } from "../common/serializers";
import { LOW_STOCK_THRESHOLD, stockFromQuantity } from "../common/stock";
import { slugify } from "../common/slug";
import { removeUpload } from "../common/uploads";
import type { CreateCategoryDto, CreateProductDto, SpecDto, UpdateCategoryDto, UpdateProductDto } from "./dto";

const PLACEHOLDER = "/placeholder.svg";
const toSpecs = (specs: SpecDto[]) => specs.map((s) => [s.label.trim(), s.value.trim()]);
const money = (n: number) => n.toFixed(3);
const isUniqueViolation = (e: unknown) => (e as { code?: string }).code === "P2002";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService, private readonly mail: MailService) {}

  async stats() {
    const [total, pending, delivered, revenue, products] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.count({ where: { status: { in: ["PENDING", "PREPARING"] } } }),
      this.prisma.order.count({ where: { status: "DELIVERED" } }),
      this.prisma.order.aggregate({ _sum: { total: true }, where: { status: { not: "CANCELLED" } } }),
      this.prisma.product.count({ where: { isActive: true } }),
    ]);
    return { orders: total, pending, delivered, revenue: Number(revenue._sum.total ?? 0), products };
  }

  /** Données des graphiques : ventes des 14 derniers jours, meilleurs produits, stock faible. */
  async insights() {
    const DAYS = 14;
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - (DAYS - 1));
    const [recent, top, low] = await Promise.all([
      this.prisma.order.findMany({ where: { createdAt: { gte: start }, status: { not: "CANCELLED" } }, select: { createdAt: true, total: true } }),
      this.prisma.orderItem.groupBy({ by: ["name"], _sum: { quantity: true }, where: { order: { status: { not: "CANCELLED" } } }, orderBy: { _sum: { quantity: "desc" } }, take: 5 }),
      this.prisma.product.findMany({ where: { isActive: true, quantity: { lte: LOW_STOCK_THRESHOLD } }, select: { slug: true, name: true, quantity: true }, orderBy: { quantity: "asc" }, take: 10 }),
    ]);
    const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const days = Array.from({ length: DAYS }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return { date: key(d), orders: 0, revenue: 0 }; });
    for (const o of recent) {
      const day = days.find((d) => d.date === key(o.createdAt));
      if (day) { day.orders++; day.revenue += Number(o.total); }
    }
    return { days, topProducts: top.map((t) => ({ name: t.name, quantity: t._sum.quantity ?? 0 })), lowStock: low };
  }

  /** Export des commandes en CSV (séparateur « ; » et BOM pour une ouverture directe dans Excel). */
  async ordersCsv() {
    const rows = await this.prisma.order.findMany({ include: orderInclude, orderBy: { createdAt: "desc" } });
    // Neutralise l'injection de formule (=, +, -, @) quand le fichier est ouvert dans Excel.
    const cell = (v: unknown) => {
      let s = String(v ?? "");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const head = ["Numéro", "Date", "Statut", "Mode", "Client", "Téléphone", "E-mail", "Ville", "Articles", "Sous-total", "Livraison", "Total"];
    const lines = rows.map((r) => {
      const o = toOrderDto(r);
      return [o.number, o.createdAt, o.status, o.fulfillment, o.customer.name, o.customer.phone, o.customer.email, o.customer.city ?? "",
        o.items.map((i) => `${i.quantity}x ${i.name}`).join(" | "), o.subtotal.toFixed(3), o.deliveryFee.toFixed(3), o.total.toFixed(3)].map(cell).join(";");
    });
    return "\uFEFF" + [head.map(cell).join(";"), ...lines].join("\r\n");
  }

  async orders(status?: OrderStatus) {
    const rows = await this.prisma.order.findMany({
      where: status ? { status } : undefined,
      include: orderInclude,
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return rows.map(toOrderDto);
  }

  /** Cancelling an order puts its units back in stock; reopening it takes them out again. */
  async setOrderStatus(number: string, status: OrderStatus) {
    const current = await this.prisma.order.findUnique({ where: { number }, include: orderInclude });
    if (!current) throw new NotFoundException("Commande introuvable");

    const o = await this.prisma.$transaction(async (tx) => {
      const wasCancelled = current.status === "CANCELLED";
      const nowCancelled = status === "CANCELLED";
      if (wasCancelled !== nowCancelled) {
        for (const item of current.items) {
          if (!item.productId || item.deducted <= 0) continue;
          const p = await tx.product.findUnique({ where: { id: item.productId }, select: { quantity: true } });
          if (!p) continue;
          const quantity = Math.max(0, p.quantity + (nowCancelled ? item.deducted : -item.deducted));
          await tx.product.update({ where: { id: item.productId }, data: { quantity, stock: stockFromQuantity(quantity) } });
        }
      }
      return tx.order.update({ where: { number }, data: { status }, include: orderInclude });
    });
    const dto = toOrderDto(o);
    if (current.status !== status) this.mail.orderStatusChanged(dto);
    return dto;
  }

  // ---- Products -------------------------------------------------------------------------------

  async products() {
    const rows = await this.prisma.product.findMany({ include: productInclude, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
    return rows.map(toAdminProductDto);
  }

  async product(id: string) {
    const p = await this.prisma.product.findUnique({ where: { id }, include: productInclude });
    if (!p) throw new NotFoundException("Produit introuvable");
    return toAdminProductDto(p);
  }

  private async uniqueSlug(base: string, ignoreId?: string) {
    const root = slugify(base) || "produit";
    for (let i = 1; i < 100; i++) {
      const slug = i === 1 ? root : `${root}-${i}`;
      const taken = await this.prisma.product.findFirst({ where: { slug, ...(ignoreId && { id: { not: ignoreId } }) }, select: { id: true } });
      if (!taken) return slug;
    }
    throw new ConflictException("Impossible de générer une adresse unique");
  }

  /** Auto references are built from the slug, so two similar names can collide: add a suffix until free. */
  private async uniqueReference(base: string) {
    for (let i = 1; i < 100; i++) {
      const reference = i === 1 ? base : `${base}-${i}`;
      if (!(await this.prisma.product.findUnique({ where: { reference }, select: { id: true } }))) return reference;
    }
    throw new ConflictException("Impossible de générer une référence unique");
  }

  private async assertCategory(id: number) {
    const c = await this.prisma.category.findUnique({ where: { id }, select: { id: true } });
    if (!c) throw new BadRequestException("Catégorie introuvable");
  }

  async createProduct(dto: CreateProductDto) {
    await this.assertCategory(dto.categoryId);
    const slug = dto.slug ?? (await this.uniqueSlug(dto.name));
    if (dto.slug && (await this.prisma.product.findUnique({ where: { slug }, select: { id: true } }))) {
      throw new ConflictException("Cette adresse (slug) est déjà utilisée par un autre produit");
    }
    const reference = dto.reference?.trim() || (await this.uniqueReference(`MS-${slug.toUpperCase().slice(0, 10)}`));
    const last = await this.prisma.product.aggregate({ _max: { sortOrder: true } });
    try {
      const p = await this.prisma.product.create({
        data: {
          slug,
          reference,
          name: dto.name.trim(),
          brand: dto.brand.trim(),
          short: dto.short.trim(),
          description: dto.description.trim(),
          price: money(dto.price),
          oldPrice: dto.oldPrice == null ? null : money(dto.oldPrice),
          image: dto.image ?? PLACEHOLDER,
          quantity: dto.quantity,
          stock: stockFromQuantity(dto.quantity),
          featured: dto.featured ?? false,
          isActive: dto.isActive ?? true,
          sortOrder: (last._max.sortOrder ?? 0) + 1,
          specs: toSpecs(dto.specs ?? []),
          priceOnRequest: dto.priceOnRequest ?? false,
          categoryId: dto.categoryId,
        },
        include: productInclude,
      });
      return toAdminProductDto(p);
    } catch (e) {
      if (isUniqueViolation(e)) throw new ConflictException("La référence ou l'adresse existe déjà");
      throw e;
    }
  }

  async updateProduct(id: string, dto: UpdateProductDto) {
    const existing = await this.prisma.product.findUnique({ where: { id }, select: { id: true, image: true, slug: true, quantity: true } });
    if (!existing) throw new NotFoundException("Produit introuvable");
    if (dto.categoryId !== undefined) await this.assertCategory(dto.categoryId);
    if (dto.slug && dto.slug !== existing.slug && (await this.prisma.product.findUnique({ where: { slug: dto.slug }, select: { id: true } }))) {
      throw new ConflictException("Cette adresse (slug) est déjà utilisée par un autre produit");
    }

    const data: Prisma.ProductUncheckedUpdateInput = {
      ...(dto.name !== undefined && { name: dto.name.trim() }),
      ...(dto.brand !== undefined && { brand: dto.brand.trim() }),
      ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }),
      ...(dto.slug !== undefined && { slug: dto.slug }),
      ...(dto.reference !== undefined && { reference: dto.reference.trim() }),
      ...(dto.short !== undefined && { short: dto.short.trim() }),
      ...(dto.description !== undefined && { description: dto.description.trim() }),
      ...(dto.price !== undefined && { price: money(dto.price) }),
      ...(dto.oldPrice !== undefined && { oldPrice: dto.oldPrice === null ? null : money(dto.oldPrice) }),
      ...(dto.image !== undefined && { image: dto.image }),
      ...(dto.quantity !== undefined && { quantity: dto.quantity, stock: stockFromQuantity(dto.quantity) }),
      ...(dto.featured !== undefined && { featured: dto.featured }),
      ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      ...(dto.specs !== undefined && { specs: toSpecs(dto.specs) }),
      ...(dto.priceOnRequest !== undefined && { priceOnRequest: dto.priceOnRequest }),
    };
    try {
      const p = await this.prisma.product.update({ where: { id }, data, include: productInclude });
      if (dto.image !== undefined && dto.image !== existing.image) await this.removeImageIfUnused(existing.image);
      // Retour en stock (0 → disponible) : on prévient les inscrits puis on supprime leurs demandes.
      if (existing.quantity <= 0 && p.quantity > 0 && p.isActive) {
        const alerts = await this.prisma.stockAlert.findMany({ where: { productId: p.id }, select: { email: true } });
        if (alerts.length) {
          this.mail.backInStock(alerts.map((a) => a.email), { name: p.name, slug: p.slug });
          await this.prisma.stockAlert.deleteMany({ where: { productId: p.id } });
        }
      }
      return toAdminProductDto(p);
    } catch (e) {
      if (isUniqueViolation(e)) throw new ConflictException("La référence ou l'adresse existe déjà");
      throw e;
    }
  }

  /** Order history keeps its own snapshot (name, price), so a product can be deleted safely. */
  async deleteProduct(id: string) {
    const p = await this.prisma.product.findUnique({ where: { id }, select: { image: true } });
    if (!p) throw new NotFoundException("Produit introuvable");
    await this.prisma.product.delete({ where: { id } });
    await this.removeImageIfUnused(p.image);
    return { deleted: true };
  }

  private async removeImageIfUnused(image: string) {
    if (!image.startsWith("/uploads/")) return;
    const [products, categories] = await Promise.all([
      this.prisma.product.count({ where: { image } }),
      this.prisma.category.count({ where: { image } }),
    ]);
    if (!products && !categories) await removeUpload(image);
  }

  // ---- Categories -----------------------------------------------------------------------------

  async categories() {
    const rows = await this.prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } },
    });
    return rows.map((c) => ({
      id: c.id, slug: c.slug, name: c.name, description: c.description, image: c.image, sortOrder: c.sortOrder, parentId: c.parentId, productCount: c._count.products,
    }));
  }

  async createCategory(dto: CreateCategoryDto) {
    const slug = dto.slug ?? (slugify(dto.name) || "categorie");
    if (await this.prisma.category.findUnique({ where: { slug }, select: { id: true } })) {
      throw new ConflictException("Cette adresse (slug) est déjà utilisée par une autre catégorie");
    }
    const last = await this.prisma.category.aggregate({ _max: { sortOrder: true } });
    const c = await this.prisma.category.create({
      data: {
        slug, name: dto.name.trim(), description: dto.description.trim(), image: dto.image ?? PLACEHOLDER,
        sortOrder: dto.sortOrder ?? (last._max.sortOrder ?? 0) + 1,
        parentId: dto.parentId ?? null,
      },
    });
    return { ...c, productCount: 0 };
  }

  async updateCategory(id: number, dto: UpdateCategoryDto) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Catégorie introuvable");
    if (dto.slug && dto.slug !== existing.slug && (await this.prisma.category.findUnique({ where: { slug: dto.slug }, select: { id: true } }))) {
      throw new ConflictException("Cette adresse (slug) est déjà utilisée par une autre catégorie");
    }
    if (dto.parentId) await this.assertParent(id, dto.parentId);
    const c = await this.prisma.category.update({
      where: { id },
      data: {
        ...(dto.parentId !== undefined && { parentId: dto.parentId }),
        ...(dto.name !== undefined && { name: dto.name.trim() }),
        ...(dto.slug !== undefined && { slug: dto.slug }),
        ...(dto.description !== undefined && { description: dto.description.trim() }),
        ...(dto.image !== undefined && { image: dto.image }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
      },
      include: { _count: { select: { products: true } } },
    });
    if (dto.image !== undefined && dto.image !== existing.image) await this.removeImageIfUnused(existing.image);
    return { id: c.id, slug: c.slug, name: c.name, description: c.description, image: c.image, sortOrder: c.sortOrder, parentId: c.parentId, productCount: c._count.products };
  }

  /** Le parent doit exister et ne pas être la catégorie elle-même ni l'un de ses descendants (pas de boucle). */
  private async assertParent(id: number, parentId: number) {
    const all = await this.prisma.category.findMany({ select: { id: true, parentId: true } });
    if (!all.some((c) => c.id === parentId)) throw new NotFoundException("Catégorie parente introuvable");
    for (let cur: number | null | undefined = parentId; cur != null; cur = all.find((c) => c.id === cur)?.parentId) {
      if (cur === id) throw new ConflictException("Une catégorie ne peut pas être placée dans elle-même ou dans l'une de ses sous-catégories");
    }
  }

  async deleteCategory(id: number) {
    const c = await this.prisma.category.findUnique({ where: { id }, include: { _count: { select: { products: true } } } });
    if (!c) throw new NotFoundException("Catégorie introuvable");
    if (await this.prisma.category.count({ where: { parentId: id } })) {
      throw new ConflictException("Cette catégorie contient des sous-catégories : déplacez-les ou supprimez-les d'abord");
    }
    if (c._count.products > 0) {
      throw new ConflictException(`Cette catégorie contient ${c._count.products} produit(s) : déplacez-les ou supprimez-les d'abord`);
    }
    await this.prisma.category.delete({ where: { id } });
    await this.removeImageIfUnused(c.image);
    return { deleted: true };
  }
}
