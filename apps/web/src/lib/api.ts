import "server-only";
import type { Address, AddressInput, Customer, CustomerProfile, Announcement, PromoCheck, PromoCode, AdminCategory, AdminInsights, AdminProduct, AdminStats, Category, CategoryInput, Order, OrderStatus, Product, ProductDetail, ProductInput, ShopSettings } from "./types";

const API_URL = process.env.API_URL ?? "http://localhost:4000/api";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function apiError(res: Response) {
  let message = `Erreur ${res.status}`;
  try {
    const body = await res.json();
    message = Array.isArray(body.message) ? body.message[0] : (body.message ?? message);
  } catch { /* non-JSON error body */ }
  return new ApiError(res.status, message);
}

type Opts = RequestInit & { revalidate?: number; token?: string };

/**
 * En production, le site appelle l'API depuis ses serveurs : on lui transmet l'IP réelle du visiteur (avec une clé secrète)
 * pour que les limites anti-abus s'appliquent par visiteur et non pour tout le monde à la fois.
 */
async function clientHeaders(method?: string): Promise<Record<string, string>> {
  const key = process.env.INTERNAL_API_KEY;
  if (!key || !method || method === "GET") return {};
  try {
    const { headers } = await import("next/headers");
    const h = await headers();
    const ip = (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "").split(",")[0].trim();
    return ip ? { "x-internal-key": key, "x-client-ip": ip } : { "x-internal-key": key };
  } catch { return {}; } // hors requête (génération statique) : rien à transmettre
}

async function request<T>(path: string, { revalidate, token, ...init }: Opts = {}): Promise<T> {
  const res = await fetch(API_URL + path, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(await clientHeaders(init.method)),
      ...(token && { authorization: `Bearer ${token}` }),
      ...init.headers,
    },
    ...(revalidate !== undefined ? { next: { revalidate } } : { cache: "no-store" as const }),
  });
  if (!res.ok) throw await apiError(res);
  return res.json() as Promise<T>;
}

const qs = (params: Record<string, string | number | boolean | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "" && v !== false) p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

// Public catalogue (cached briefly; admin edits call revalidatePath).
export const getSettings = () => request<ShopSettings>("/settings", { revalidate: 60 });
export const getCategories = () => request<Category[]>("/categories", { revalidate: 60 });
export const getBrands = () => request<string[]>("/brands", { revalidate: 60 });
export const getProducts = (q: { q?: string; category?: string; brand?: string; sort?: string; inStock?: boolean; featured?: boolean; slugs?: string; limit?: number; skip?: number }) =>
  request<Product[]>(`/products${qs(q)}`, { revalidate: 60 });
export const getSitemapProducts = () => request<{ slug: string; updatedAt: string }[]>("/sitemap-products", { revalidate: 3600 });
export async function getProduct(slug: string) {
  try {
    const d = await request<{ product: ProductDetail; related: Product[] }>(`/products/${encodeURIComponent(slug)}`, { revalidate: 60 });
    // Tolère une API qui n'a pas encore été mise à jour (anciennes fiches sans fil d'Ariane ni déclinaisons).
    return { ...d, product: { ...d.product, breadcrumb: d.product.breadcrumb ?? [], images: d.product.images ?? [], variants: (d.product.variants ?? []).map((v) => ({ ...v, image: v.image ?? null, images: v.images ?? [] })), documents: d.product.documents ?? [] } };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

// Orders
export type OrderPayload = {
  firstName: string; lastName: string; phone: string; email: string; fulfillment: "DELIVERY" | "PICKUP";
  address?: string; city?: string; postalCode?: string; acceptTerms: boolean; promoCode?: string; items: { slug: string; quantity: number }[];
};
export const createOrder = (payload: OrderPayload, token?: string) => request<Order>("/orders", { method: "POST", token, body: JSON.stringify(payload) });

// ---- Compte client
type Session = { accessToken: string; customer: Customer };
export const customerRegister = (b: { firstName: string; lastName: string; email: string; phone: string; password: string }) =>
  request<Session>("/account/register", { method: "POST", body: JSON.stringify(b) });
export const customerLogin = (identifier: string, password: string) =>
  request<Session>("/account/login", { method: "POST", body: JSON.stringify({ identifier, password }) });
export const customerForgot = (email: string) =>
  request<{ ok: true }>("/account/forgot", { method: "POST", body: JSON.stringify({ email }) });
export const customerReset = (token: string, password: string) =>
  request<{ ok: true }>("/account/reset", { method: "POST", body: JSON.stringify({ token, password }) });
export const customerMe = (token: string) => request<CustomerProfile>("/account/me", { token });
export const customerOrders = (token: string) => request<Order[]>("/account/orders", { token });
export const customerUpdate = (token: string, b: { firstName: string; lastName: string; phone: string }) =>
  request<Customer>("/account/me", { method: "PATCH", token, body: JSON.stringify(b) });
export const customerPassword = (token: string, current: string, next: string) =>
  request<{ ok: true }>("/account/password", { method: "PUT", token, body: JSON.stringify({ current, next }) });
export const customerAddAddress = (token: string, a: AddressInput) => request<Address>("/account/addresses", { method: "POST", token, body: JSON.stringify(a) });
export const customerUpdateAddress = (token: string, id: number, a: AddressInput) => request<Address>(`/account/addresses/${id}`, { method: "PATCH", token, body: JSON.stringify(a) });
export const customerDeleteAddress = (token: string, id: number) => request<{ deleted: true }>(`/account/addresses/${id}`, { method: "DELETE", token });
export const getAnnouncements = () => request<Announcement[]>("/announcements", { revalidate: 30 });
export const checkPromo = (code: string, subtotal: number) =>
  request<PromoCheck>("/promo/validate", { method: "POST", body: JSON.stringify({ code, subtotal }) });
export const subscribeStockAlert = (slug: string, email: string) =>
  request<{ ok: true }>("/stock-alerts", { method: "POST", body: JSON.stringify({ slug, email }) });
export const adminAnnouncements = (token: string) => request<Announcement[]>("/admin/announcements", { token });
export const adminPromos = (token: string) => request<PromoCode[]>("/admin/promos", { token });
export const adminSave = (token: string, path: string, method: "POST" | "PATCH" | "DELETE", body?: unknown) =>
  request<unknown>(`/admin/${path}`, { method, token, ...(body !== undefined && { body: JSON.stringify(body) }) });
export const sendContact = (p: { name: string; email: string; subject: string; message: string }) =>
  request<{ ok: true }>("/contact", { method: "POST", body: JSON.stringify(p) });
export async function getOrder(number: string) {
  try {
    return await request<Order>(`/orders/${encodeURIComponent(number)}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

// Admin
export const login = (email: string, password: string) =>
  request<{ accessToken: string }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
export const adminStats = (token: string) => request<AdminStats>("/admin/stats", { token });
export const adminInsights = (token: string) => request<AdminInsights>("/admin/insights", { token });
export async function adminOrdersCsv(token: string) {
  const res = await fetch(API_URL + "/admin/export/orders.csv", { headers: { authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!res.ok) throw await apiError(res);
  return res.text();
}
export const adminOrders = (token: string, status?: OrderStatus) => request<Order[]>(`/admin/orders${qs({ status })}`, { token });
export const adminProducts = (token: string) => request<AdminProduct[]>("/admin/products", { token });
export const adminProduct = (token: string, id: string) => request<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`, { token });
export const adminSetOrderStatus = (token: string, number: string, status: OrderStatus) =>
  request<Order>(`/admin/orders/${encodeURIComponent(number)}/status`, { method: "PATCH", token, body: JSON.stringify({ status }) });
export const adminCreateProduct = (token: string, input: Partial<ProductInput>) =>
  request<AdminProduct>("/admin/products", { method: "POST", token, body: JSON.stringify(input) });
export const adminUpdateProduct = (token: string, id: string, patch: Partial<ProductInput>) =>
  request<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`, { method: "PATCH", token, body: JSON.stringify(patch) });
export const adminDeleteProduct = (token: string, id: string) =>
  request<{ deleted: true }>(`/admin/products/${encodeURIComponent(id)}`, { method: "DELETE", token });

export const adminCategories = (token: string) => request<AdminCategory[]>("/admin/categories", { token });
export const adminCreateCategory = (token: string, input: Partial<CategoryInput>) =>
  request<AdminCategory>("/admin/categories", { method: "POST", token, body: JSON.stringify(input) });
export const adminUpdateCategory = (token: string, id: number, patch: Partial<CategoryInput>) =>
  request<AdminCategory>(`/admin/categories/${id}`, { method: "PATCH", token, body: JSON.stringify(patch) });
export const adminDeleteCategory = (token: string, id: number) =>
  request<{ deleted: true }>(`/admin/categories/${id}`, { method: "DELETE", token });

/** Multipart upload: no JSON content-type, the boundary is set by fetch. */
export async function adminUpload(token: string, file: File) {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch(API_URL + "/admin/uploads", { method: "POST", headers: { authorization: `Bearer ${token}` }, body, cache: "no-store" });
  if (!res.ok) throw await apiError(res);
  return res.json() as Promise<{ url: string }>;
}
