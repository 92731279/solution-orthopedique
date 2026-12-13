import { site } from "./site";

/** Lien WhatsApp avec message prérempli (wa.me). */
export const whatsappLink = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

/** Numéro tunisien saisi librement → format international sans « + » (« 20 123 456 » → 21620123456). */
export function toInternational(phone: string) {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 8) d = "216" + d;
  return d;
}

const STATUS_TEXT = {
  PENDING: (n: string) => `nous avons bien reçu votre commande ${n}. Nous la confirmons très vite.`,
  PREPARING: (n: string) => `votre commande ${n} est en cours de préparation.`,
  DELIVERED: (n: string, pickup: boolean) => (pickup ? `votre commande ${n} est prête : vous pouvez venir la retirer en agence.` : `votre commande ${n} a été livrée. Merci de votre confiance !`),
  CANCELLED: (n: string) => `votre commande ${n} a été annulée. Contactez-nous si besoin.`,
} as const;

/** Lien WhatsApp vers le client avec un message prêt à envoyer (c'est l'administrateur qui appuie sur « envoyer »). */
export function customerStatusLink(o: { number: string; status: keyof typeof STATUS_TEXT; fulfillment: string; customer: { name: string; phone: string } }) {
  const text = `Bonjour ${o.customer.name.split(" ")[0]}, ${STATUS_TEXT[o.status](o.number, o.fulfillment === "PICKUP")} — ${site.name}`;
  return `https://wa.me/${toInternational(o.customer.phone)}?text=${encodeURIComponent(text)}`;
}
