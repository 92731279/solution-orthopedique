// Shapes returned by the NestJS API (see apps/api/src/common/serializers.ts).
export type StockStatus = "IN" | "LOW" | "ON_ORDER";
export type OrderStatus = "PENDING" | "PREPARING" | "DELIVERED" | "CANCELLED";
export type Fulfillment = "DELIVERY" | "PICKUP";

export type Category = { id: number; slug: string; name: string; description: string; image: string; productCount: number; distinctCount?: number; parentId: number | null };

export type Product = {
  id: string; slug: string; reference: string; name: string; brand: string; category: string; categoryName: string;
  price: number; oldPrice: number | null; image: string; stock: StockStatus; rating: number;
  short: string; description: string; featured: boolean; isActive: boolean; specs: [string, string][];
  // Données officielles (fiche fabricant / distributeur) : null quand elles ne sont pas connues.
  priceOnRequest: boolean; supplierCode: string | null; ean: string | null; deviceClass: string | null; productType: string | null;
  cnd: string | null; rdm: string | null; paraf: string | null; gmdn: string | null; saleUnit: string | null; minOrder: string | null;
  catalogPage: number | null; sourceUrl: string | null;
};

export type ProductVariant = { code: string; group: string; label: string; minOrder: string | null; image: string | null; images: string[]; attrs: [string, string][] };
export type ProductDocument = { kind: string; label: string; url: string };
export type PriceOffer = { seller: string; url: string | null; price: number; currency: string; availability: string; isOwn: boolean; isDemo: boolean; checkedAt: string };
export type ProductDetail = Product & { breadcrumb: { slug: string; name: string }[]; images: string[]; variants: ProductVariant[]; documents: ProductDocument[]; priceComparison?: PriceOffer[] };

export type Order = {
  number: string; status: OrderStatus; fulfillment: Fulfillment; createdAt: string;
  customer: { name: string; phone: string; email: string; address: string | null; city: string | null; postalCode: string | null };
  items: { productId: string | null; name: string; unitPrice: number; quantity: number }[];
  subtotal: number; deliveryFee: number; discount: number; promoCode: string | null; total: number;
};

export type AdminStats = { orders: number; pending: number; delivered: number; revenue: number; products: number };
export type AdminInsights = {
  days: { date: string; orders: number; revenue: number }[];
  topProducts: { name: string; quantity: number }[];
  lowStock: { slug: string; name: string; quantity: number }[];
};
export type ShopSettings = { deliveryFee: number; freeDeliveryFrom: number };

// ---- Admin
export type AdminProduct = Product & { categoryId: number; quantity: number };
export type AdminCategory = { id: number; slug: string; name: string; description: string; image: string; sortOrder: number; productCount: number; parentId: number | null };

export type ProductInput = {
  name: string; brand: string; categoryId: number; slug?: string; reference?: string; short: string; description: string;
  price: number; oldPrice: number | null; image: string; quantity: number; featured: boolean; isActive: boolean;
  specs: { label: string; value: string }[];
};
export type CategoryInput = { name: string; slug?: string; description: string; image: string; sortOrder: number };

export type Announcement = {
  id: number; kind: "BANNER" | "EVENT"; title: string; text: string; linkUrl: string | null; linkLabel: string | null;
  startsAt: string | null; endsAt: string | null; isActive: boolean;
};
export type PromoCode = {
  id: number; code: string; type: "PERCENT" | "FIXED"; value: number; minSubtotal: number;
  startsAt: string | null; endsAt: string | null; maxUses: number | null; usedCount: number; isActive: boolean;
};
export type PromoCheck = { code: string; discount: number; label: string };

export type Address = { id: number; label: string; governorate: string; city: string; address: string; postalCode: string; isDefault: boolean };
export type Customer = { id: string; email: string; phone: string; firstName: string; lastName: string };
export type CustomerProfile = Customer & { addresses: Address[] };
export type AddressInput = Omit<Address, "id" | "isDefault"> & { isDefault?: boolean };
