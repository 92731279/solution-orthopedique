import type { Metadata } from "next";
import { CheckoutForm } from "@/components/site/CheckoutForm";
import { customerMe } from "@/lib/api";
import { getCustomerToken } from "@/lib/session";

export const metadata: Metadata = { title: "Finaliser la commande", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const token = await getCustomerToken();
  // Un jeton expiré ou invalide ne bloque jamais la commande : on retombe simplement sur le formulaire vide.
  const me = token ? await customerMe(token).catch(() => null) : null;
  return <CheckoutForm me={me} />;
}
