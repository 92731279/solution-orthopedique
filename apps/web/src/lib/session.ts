import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const COOKIE = "ms_admin";
const MAX_AGE = 60 * 60 * 8; // keep in sync with JWT_EXPIRES_IN (8h)

export async function setAdminToken(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: MAX_AGE,
  });
}

export async function clearAdminToken() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

/** Returns the admin JWT or redirects to the login page. */
export async function requireAdminToken() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) redirect("/admin/login");
  return token;
}

// ---- Session client : cookie distinct (et jeton signé avec un secret distinct) de celui de l'administrateur.
export const CUSTOMER_COOKIE = "ms_customer";

export async function setCustomerToken(token: string) {
  (await cookies()).set(CUSTOMER_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30,
  });
}
export async function clearCustomerToken() { (await cookies()).delete({ name: CUSTOMER_COOKIE, path: "/" }); }
export async function getCustomerToken() { return (await cookies()).get(CUSTOMER_COOKIE)?.value; }
export async function requireCustomerToken() {
  const t = await getCustomerToken();
  if (!t) redirect("/compte/connexion");
  return t;
}
