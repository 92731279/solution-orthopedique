import { Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "../generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { productDetailInclude, productInclude, toProductDetailDto, toProductDto } from "../common/serializers";
import type { ProductQueryDto } from "./dto";

const ORDER_BY: Record<string, Prisma.ProductOrderByWithRelationInput[]> = {
  pertinence: [{ sortOrder: "asc" }, { name: "asc" }],
  "prix-asc": [{ price: "asc" }],
  "prix-desc": [{ price: "desc" }],
  note: [{ rating: "desc" }, { name: "asc" }],
};

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  /** Arbre complet à plat. `productCount` inclut les produits des sous-catégories. */
  async categories() {
    const [rows, primary, extra] = await Promise.all([
      this.prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
      this.prisma.product.findMany({ where: { isActive: true }, select: { id: true, categoryId: true } }),
      this.prisma.productCategory.findMany({ where: { product: { isActive: true } }, select: { productId: true, categoryId: true } }),
    ]);
    // Produits distincts par catégorie (principale + supplémentaires), puis réunion le long de l'arbre
    const own = new Map<number, Set<string>>();
    const add = (cat: number, id: string) => { (own.get(cat) ?? own.set(cat, new Set()).get(cat)!).add(id); };
    for (const p of primary) add(p.categoryId, p.id);
    for (const e of extra) add(e.categoryId, e.productId);
    const kids = new Map<number | null, typeof rows>();
    for (const r of rows) kids.set(r.parentId, [...(kids.get(r.parentId) ?? []), r]);
    const memo = new Map<number, Set<string>>();
    const subtree = (id: number): Set<string> => {
      const hit = memo.get(id);
      if (hit) return hit;
      const s = new Set(own.get(id) ?? []);
      for (const k of kids.get(id) ?? []) for (const x of subtree(k.id)) s.add(x);
      memo.set(id, s);
      return s;
    };
    const total = (id: number): number => subtree(id).size;
    // Nombre affiché = somme de ce que montrent les sous-catégories (un produit rangé dans 2 sous-catégories compte 2 fois, comme chez GIMA)
    const shown = (id: number): number => (own.get(id)?.size ?? 0) + (kids.get(id) ?? []).reduce((n, k) => n + shown(k.id), 0);
    return rows.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      image: c.image,
      parentId: c.parentId,
      productCount: shown(c.id),
      distinctCount: total(c.id),
    }));
  }

  /** Id d'une catégorie et de toutes ses descendantes. */
  private async subtreeIds(slug: string): Promise<number[]> {
    const rows = await this.prisma.category.findMany({ select: { id: true, slug: true, parentId: true } });
    const root = rows.find((r) => r.slug === slug);
    if (!root) return [];
    const ids = [root.id];
    for (let i = 0; i < ids.length; i++) for (const r of rows) if (r.parentId === ids[i]) ids.push(r.id);
    return ids;
  }

  async brands() {
    const rows = await this.prisma.product.findMany({
      where: { isActive: true },
      distinct: ["brand"],
      select: { brand: true },
      orderBy: { brand: "asc" },
    });
    return rows.map((r) => r.brand);
  }

  async list(q: ProductQueryDto) {
    const categoryIds = q.category ? await this.subtreeIds(q.category) : undefined;
    const where: Prisma.ProductWhereInput = {
      isActive: true,
      ...(categoryIds && { OR: [{ categoryId: { in: categoryIds } }, { extraCategories: { some: { categoryId: { in: categoryIds } } } }] }),
      ...(q.brand && { brand: q.brand }),
      ...(q.inStock && { stock: { not: "ON_ORDER" } }),
      ...(q.featured && { featured: true }),
      ...(q.slugs && { slug: { in: q.slugs.split(",").slice(0, 100) } }),
      ...(q.q && {
        AND: [{ OR: [
          { name: { contains: q.q, mode: "insensitive" } },
          { brand: { contains: q.q, mode: "insensitive" } },
          { short: { contains: q.q, mode: "insensitive" } },
          { supplierCode: { contains: q.q } },
          { reference: { contains: q.q, mode: "insensitive" } },
          { variants: { some: { code: { contains: q.q } } } },
        ] }],
      }),
    };
    const rows = await this.prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: ORDER_BY[q.sort ?? "pertinence"],
      take: q.limit ?? 100,
      skip: q.skip ?? 0,
    });
    return rows.map(toProductDto);
  }

  /** Tous les produits actifs (slug + date) pour le sitemap : léger, sans jointure. */
  async sitemapProducts() {
    const rows = await this.prisma.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true }, orderBy: { id: "asc" } });
    return rows.map((r) => ({ slug: r.slug, updatedAt: r.updatedAt }));
  }

  async bySlug(slug: string) {
    const p = await this.prisma.product.findFirst({ where: { slug, isActive: true }, include: productDetailInclude });
    if (!p) throw new NotFoundException("Produit introuvable");
    const related = await this.prisma.product.findMany({
      where: { isActive: true, categoryId: p.categoryId, id: { not: p.id } },
      include: productInclude,
      orderBy: { sortOrder: "asc" },
      take: 3,
    });
    return { product: toProductDetailDto(p), related: related.map(toProductDto) };
  }
}
