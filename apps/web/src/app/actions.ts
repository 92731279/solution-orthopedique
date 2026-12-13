"use server";
import { redirect } from "next/navigation";
import { getCustomerToken } from "@/lib/session";
import { ApiError, checkPromo, createOrder, getProducts, sendContact, subscribeStockAlert } from "@/lib/api";
import type { Product } from "@/lib/types";

/** Refreshes cart lines from the catalogue (current prices, removed products). */
export async function syncCart(slugs: string[]): Promise<Pick<Product, "slug" | "name" | "brand" | "price" | "image">[]> {
  if (!slugs.length) return [];
  const products = await getProducts({ slugs: slugs.slice(0, 50).join(",") });
  return products.map(({ slug, name, brand, price, image }) => ({ slug, name, brand, price, image }));
}

export async function favoriteProducts(slugs: string[]) {
  if (!slugs.length) return [];
  return getProducts({ slugs: slugs.slice(0, 50).join(",") });
}

// `values` is echoed back on error: React resets uncontrolled inputs after a form action,
// so without it customers would lose everything they typed.
export type OrderFormState = { error?: string; values?: Record<string, string> };

export async function placeOrder(_prev: OrderFormState, form: FormData): Promise<OrderFormState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const values = Object.fromEntries(["prenom", "nom", "tel", "email", "adresse", "ville", "cp"].map((k) => [k, get(k)]));
  let items: { slug: string; quantity: number }[];
  try {
    items = JSON.parse(get("items"));
  } catch {
    return { error: "Panier invalide, veuillez recharger la page.", values };
  }
  if (form.get("cgv") !== "on") return { error: "Veuillez accepter les conditions générales de vente.", values };
  const fulfillment = get("mode") === "PICKUP" ? "PICKUP" : "DELIVERY";

  let number: string;
  try {
    const order = await createOrder({
      firstName: get("prenom"), lastName: get("nom"), phone: get("tel"), email: get("email"), fulfillment, acceptTerms: form.get("cgv") === "on", ...(get("promo") && { promoCode: get("promo") }),
      ...(fulfillment === "DELIVERY" && { address: get("adresse"), city: get("ville"), postalCode: get("cp") }),
      items,
    }, await getCustomerToken());
    number = order.number;
  } catch (e) {
    if (e instanceof ApiError && e.status < 500) return { error: e.message, values };
    console.error("placeOrder failed", e);
    return { error: "Une erreur est survenue, veuillez réessayer dans un instant.", values };
  }
  redirect(`/confirmation/${number}`);
}

export type ContactState = { ok?: boolean; error?: string; values?: Record<string, string> };

export async function submitContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const values = Object.fromEntries(["name", "email", "subject", "message"].map((k) => [k, get(k)]));
  // Champ piège : invisible pour les humains, rempli par les robots.
  if (get("website")) return { ok: true };
  try {
    await sendContact({ name: values.name, email: values.email, subject: values.subject, message: values.message });
    return { ok: true };
  } catch (e) {
    if (e instanceof ApiError && e.status < 500) return { error: e.message, values };
    console.error("submitContact failed", e);
    return { error: "Le message n'a pas pu être envoyé. Réessayez dans un instant ou appelez-nous.", values };
  }
}

export type PromoResult = { ok: true; code: string; discount: number; label: string } | { ok: false; error: string };

export async function validatePromo(code: string, subtotal: number): Promise<PromoResult> {
  try {
    return { ok: true, ...(await checkPromo(code.trim(), subtotal)) };
  } catch (e) {
    if (e instanceof ApiError && e.status < 500) return { ok: false, error: e.status === 429 ? "Trop d'essais, patientez une minute." : e.message };
    return { ok: false, error: "Service indisponible, réessayez." };
  }
}

export async function stockAlert(slug: string, email: string): Promise<{ ok: boolean; error?: string }> {
  try {
    await subscribeStockAlert(slug, email.trim());
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof ApiError && e.status < 500 ? e.message : "Service indisponible, réessayez." };
  }
}
