import type { Prisma } from "../generated/prisma/client";

export const productInclude = { category: true } satisfies Prisma.ProductInclude;
export type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

/** Fiche produit complète : fil d'Ariane (3 niveaux), déclinaisons et documents officiels. */
export const productDetailInclude = {
  category: { include: { parent: { include: { parent: true } } } },
  variants: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
  documents: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
  competitorPrices: { orderBy: [{ competitorPrice: "asc" }] },
} satisfies Prisma.ProductInclude;
export type ProductDetailRow = Prisma.ProductGetPayload<{ include: typeof productDetailInclude }>;

export function toProductDetailDto(p: ProductDetailRow) {
  const trail: { slug: string; name: string }[] = [];
  for (let c: { slug: string; name: string; parent?: unknown } | null | undefined = p.category; c; c = c.parent as typeof c) {
    trail.unshift({ slug: c.slug, name: c.name });
  }
  return {
    ...toProductDto(p),
    breadcrumb: trail,
    images: (p.images as string[]) ?? [],
    variants: p.variants.map((v) => ({
      code: v.code,
      group: v.group,
      label: v.label,
      minOrder: v.minOrder,
      image: v.image,
      images: (v.images as string[]) ?? [],
      attrs: v.attrs as [string, string][],
    })),
    documents: p.documents.map((d) => ({ kind: d.kind, label: d.label, url: d.url })),
    priceComparison: p.competitorPrices.map((c) => ({
      seller: c.competitorName,
      url: c.competitorProductUrl,
      price: Number(c.competitorPrice),
      currency: c.currency,
      availability: c.availability,
      isOwn: c.isOwn,
      isDemo: c.isDemo,
      checkedAt: c.lastCheckedAt.toISOString(),
    })),
  };
}

export function toProductDto(p: ProductRow) {
  return {
    id: p.id,
    slug: p.slug,
    reference: p.reference,
    name: p.name,
    brand: p.brand,
    category: p.category.slug,
    categoryName: p.category.name,
    price: Number(p.price),
    oldPrice: p.oldPrice ? Number(p.oldPrice) : null,
    image: p.image,
    stock: p.stock,
    rating: Number(p.rating),
    short: p.short,
    description: p.description,
    featured: p.featured,
    isActive: p.isActive,
    specs: p.specs as [string, string][],
    priceOnRequest: p.priceOnRequest,
    supplierCode: p.supplierCode,
    ean: p.ean,
    deviceClass: p.deviceClass,
    productType: p.productType,
    cnd: p.cnd,
    rdm: p.rdm,
    paraf: p.paraf,
    gmdn: p.gmdn,
    saleUnit: p.saleUnit,
    minOrder: p.minOrder,
    catalogPage: p.catalogPage,
    sourceUrl: p.sourceUrl,
  };
}

/** Admin view: adds the exact quantity and the category id (never exposed publicly). */
export function toAdminProductDto(p: ProductRow) {
  return { ...toProductDto(p), categoryId: p.categoryId, quantity: p.quantity };
}

export const orderInclude = { items: true } satisfies Prisma.OrderInclude;
export type OrderRow = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

export function toOrderDto(o: OrderRow) {
  return {
    number: o.number,
    status: o.status,
    fulfillment: o.fulfillment,
    createdAt: o.createdAt.toISOString(),
    customer: {
      name: o.customerName,
      phone: o.phone,
      email: o.email,
      address: o.address,
      city: o.city,
      postalCode: o.postalCode,
    },
    items: o.items.map((i) => ({
      productId: i.productId,
      name: i.name,
      unitPrice: Number(i.unitPrice),
      quantity: i.quantity,
    })),
    subtotal: Number(o.subtotal),
    deliveryFee: Number(o.deliveryFee),
    discount: Number(o.discount),
    promoCode: o.promoCode,
    total: Number(o.total),
  };
}
