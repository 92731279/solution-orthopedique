"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  adminCreateCategory, adminCreateProduct, adminDeleteCategory, adminDeleteProduct, adminSetOrderStatus, adminUpdateCategory,
  adminSave, adminUpdateProduct, ApiError, login,
} from "@/lib/api";
import { clearAdminToken, requireAdminToken, setAdminToken } from "@/lib/session";
import type { CategoryInput, OrderStatus, ProductInput } from "@/lib/types";

export type LoginState = { error?: string; email?: string };

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "");
  try {
    const { accessToken } = await login(email, String(form.get("password") ?? ""));
    await setAdminToken(accessToken);
  } catch (e) {
    if (e instanceof ApiError && e.status === 429) return { error: "Trop de tentatives, réessayez dans une minute.", email };
    if (e instanceof ApiError && e.status < 500) return { error: "Identifiants invalides.", email };
    return { error: "Service indisponible, réessayez plus tard.", email };
  }
  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminToken();
  redirect("/admin/login");
}

export type ActionResult = { ok: true } | { ok: false; error: string };

const guard = async (fn: (token: string) => Promise<unknown>): Promise<ActionResult> => {
  const token = await requireAdminToken();
  try {
    await fn(token);
    revalidatePath("/admin");
    revalidatePath("/", "layout"); // public catalogue pages show prices and stock
    return { ok: true };
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/admin/login");
    return { ok: false, error: e instanceof ApiError ? e.message : "Erreur inattendue" };
  }
};

export async function setOrderStatusAction(number: string, status: OrderStatus) {
  return guard((t) => adminSetOrderStatus(t, number, status));
}

/** Quick edit from the product list. */
export async function updateProductAction(id: string, patch: { price: number; quantity: number; featured: boolean; isActive: boolean }) {
  return guard((t) => adminUpdateProduct(t, id, patch));
}

const clean = <T extends { slug?: string; reference?: string }>(input: T) => ({
  ...input,
  slug: input.slug?.trim() || undefined,
  reference: input.reference?.trim() || undefined,
});

export async function saveProductAction(id: string | null, input: ProductInput) {
  return guard((t) => (id ? adminUpdateProduct(t, id, clean(input)) : adminCreateProduct(t, clean(input))));
}

export async function deleteProductAction(id: string) {
  return guard((t) => adminDeleteProduct(t, id));
}

export async function saveCategoryAction(id: number | null, input: CategoryInput) {
  return guard((t) => (id ? adminUpdateCategory(t, id, clean(input)) : adminCreateCategory(t, clean(input))));
}

export async function deleteCategoryAction(id: number) {
  return guard((t) => adminDeleteCategory(t, id));
}

/** Création / modification / suppression des codes promo et annonces (chemins limités à ces deux ressources). */
export async function saveResourceAction(path: string, method: "POST" | "PATCH" | "DELETE", body?: unknown) {
  if (!/^(promos|announcements)(\/\d+)?$/.test(path)) return { ok: false, error: "Requête invalide" } as ActionResult;
  const r = await guard((t) => adminSave(t, path, method, body));
  if (r.ok) { revalidatePath("/admin/promos"); revalidatePath("/admin/annonces"); }
  return r;
}
