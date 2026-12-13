import type { toOrderDto } from "../common/serializers";

export type OrderDto = ReturnType<typeof toOrderDto>;
export type Shop = { name: string; phone: string; address: string; webUrl: string };
export type Mail = { subject: string; html: string; text: string };

const BRAND = "#167045";

/** Everything that comes from a customer must go through this before landing in HTML. */
export const esc = (s: string | null | undefined) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const dt = (n: number) => n.toFixed(3).replace(".", ",") + " DT";

const firstName = (o: OrderDto) => o.customer.name.split(" ")[0];
const deliveryText = (o: OrderDto) =>
  o.fulfillment === "PICKUP" ? "Retrait en agence" : `Livraison : ${o.customer.address}, ${o.customer.postalCode} ${o.customer.city}`;

function itemsRows(o: OrderDto) {
  return o.items
    .map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #e3ece6">${i.quantity} × ${esc(i.name)}</td><td style="padding:8px 0;border-bottom:1px solid #e3ece6;text-align:right;white-space:nowrap">${dt(i.unitPrice * i.quantity)}</td></tr>`)
    .join("");
}
const itemsText = (o: OrderDto) => o.items.map((i) => `- ${i.quantity} x ${i.name} : ${dt(i.unitPrice * i.quantity)}`).join("\n");

function totalsHtml(o: OrderDto) {
  return `<table width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;font-size:14px">
<tr><td style="color:#667">Sous-total</td><td style="text-align:right">${dt(o.subtotal)}</td></tr>
${o.discount > 0 ? `<tr><td style="color:#667">Code ${esc(o.promoCode)}</td><td style="text-align:right">-${dt(o.discount)}</td></tr>` : ""}
<tr><td style="color:#667">${o.fulfillment === "PICKUP" ? "Retrait" : "Livraison"}</td><td style="text-align:right">${o.deliveryFee ? dt(o.deliveryFee) : "Gratuit"}</td></tr>
<tr><td style="padding-top:8px;font-weight:700">Total à payer à la réception</td><td style="padding-top:8px;text-align:right;font-weight:800;color:${BRAND}">${dt(o.total)}</td></tr></table>`;
}
const totalsText = (o: OrderDto) =>
  `Sous-total : ${dt(o.subtotal)}\n${o.discount > 0 ? `Code ${o.promoCode} : -${dt(o.discount)}\n` : ""}${o.fulfillment === "PICKUP" ? "Retrait" : "Livraison"} : ${o.deliveryFee ? dt(o.deliveryFee) : "Gratuit"}\nTotal à payer à la réception : ${dt(o.total)}`;

function layout(shop: Shop, title: string, body: string) {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f3f8f5;font-family:Arial,Helvetica,sans-serif;color:#1c2540">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:${BRAND};color:#fff;padding:20px 28px;font-size:20px;font-weight:800">${esc(shop.name)}</td></tr>
<tr><td style="padding:28px"><h1 style="margin:0 0 16px;font-size:20px">${esc(title)}</h1>${body}</td></tr>
<tr><td style="padding:16px 28px;background:#f3f8f5;color:#667;font-size:12px">${esc(shop.name)} · ${esc(shop.address)} · ${esc(shop.phone)}</td></tr>
</table></td></tr></table></body></html>`;
}

export function customerConfirmation(o: OrderDto, shop: Shop): Mail {
  const body = `<p style="line-height:1.5">Bonjour ${esc(firstName(o))}, nous avons bien reçu votre commande <strong>${esc(o.number)}</strong>. Un conseiller vous appellera au ${esc(o.customer.phone)} pour confirmer ${o.fulfillment === "PICKUP" ? "le retrait" : "la livraison"}.</p>
<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${itemsRows(o)}</table>${totalsHtml(o)}
<p style="margin-top:20px;font-size:14px;line-height:1.5"><strong>${o.fulfillment === "PICKUP" ? "Retrait" : "Adresse de livraison"} :</strong><br>${esc(o.fulfillment === "PICKUP" ? shop.address : `${o.customer.address}, ${o.customer.postalCode} ${o.customer.city}`)}</p>
<p style="font-size:14px"><strong>Paiement :</strong> à la livraison ou au retrait.</p>`;
  const text = `Bonjour ${firstName(o)},\n\nNous avons bien reçu votre commande ${o.number}.\n\n${itemsText(o)}\n\n${totalsText(o)}\n\n${deliveryText(o)}\nPaiement : à la livraison ou au retrait.\n\n${shop.name} - ${shop.phone}`;
  return { subject: `Votre commande ${o.number} est bien reçue`, html: layout(shop, "Merci pour votre commande !", body), text };
}

export function shopNewOrder(o: OrderDto, shop: Shop): Mail {
  const c = o.customer;
  const body = `<p style="line-height:1.6;font-size:14px"><strong>${esc(c.name)}</strong><br>Tél : ${esc(c.phone)}<br>E-mail : ${esc(c.email)}<br>${esc(deliveryText(o))}</p>
<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${itemsRows(o)}</table>${totalsHtml(o)}
<p style="margin-top:24px"><a href="${esc(shop.webUrl)}/admin" style="background:${BRAND};color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:700;font-size:14px">Ouvrir l'administration</a></p>`;
  const text = `Nouvelle commande ${o.number}\n\n${c.name}\nTél : ${c.phone}\nE-mail : ${c.email}\n${deliveryText(o)}\n\n${itemsText(o)}\n\n${totalsText(o)}\n\nAdministration : ${shop.webUrl}/admin`;
  return { subject: `Nouvelle commande ${o.number} - ${dt(o.total)}`, html: layout(shop, `Nouvelle commande ${o.number}`, body), text };
}

const STATUS_COPY: Record<string, { subject: string; title: string; text: string }> = {
  PREPARING: { subject: "est en préparation", title: "Votre commande est en préparation", text: "Notre équipe prépare votre commande." },
  DELIVERED: { subject: "est terminée", title: "Votre commande est terminée", text: "Votre commande est livrée ou prête à être retirée. Merci de votre confiance !" },
  CANCELLED: { subject: "a été annulée", title: "Votre commande a été annulée", text: `Votre commande a été annulée. Si vous n'êtes pas à l'origine de cette annulation, contactez-nous.` },
};

/** Returns null for statuses that don't warrant an e-mail (e.g. back to "PENDING"). */
export function customerStatusUpdate(o: OrderDto, shop: Shop): Mail | null {
  const copy = STATUS_COPY[o.status];
  if (!copy) return null;
  const body = `<p style="line-height:1.5">Bonjour ${esc(firstName(o))},</p><p style="line-height:1.5">${esc(copy.text)}</p><p style="font-size:14px;color:#667">Commande ${esc(o.number)} · Total ${dt(o.total)}</p>`;
  return {
    subject: `Votre commande ${o.number} ${copy.subject}`,
    html: layout(shop, copy.title, body),
    text: `Bonjour ${firstName(o)},\n\n${copy.text}\n\nCommande ${o.number} - Total ${dt(o.total)}\n\n${shop.name} - ${shop.phone}`,
  };
}

export function contactMessage(m: { name: string; email: string; subject: string; message: string }, shop: Shop): Mail {
  const subject = `[${shop.name}] Message de ${m.name.replace(/[\r\n]+/g, " ")} : ${m.subject.replace(/[\r\n]+/g, " ")}`;
  return {
    subject,
    text: `Nouveau message depuis le formulaire de contact\n\nDe : ${m.name} <${m.email}>\nSujet : ${m.subject}\n\n${m.message}`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:560px"><h2 style="color:${BRAND}">Nouveau message de contact</h2><p><b>De :</b> ${esc(m.name)} &lt;${esc(m.email)}&gt;<br><b>Sujet :</b> ${esc(m.subject)}</p><p style="white-space:pre-wrap;border-left:3px solid #e3ece6;padding-left:12px">${esc(m.message)}</p><p style="color:#667;font-size:12px">Répondez directement à cet e-mail pour écrire au visiteur.</p></div>`,
  };
}

export function backInStock(p: { name: string; slug: string }, shop: Shop): Mail {
  const url = `${shop.webUrl}/produits/${p.slug}`;
  return {
    subject: `[${shop.name}] « ${p.name} » est de nouveau disponible`,
    text: `Bonne nouvelle : « ${p.name} » est de nouveau en stock.\n\n${url}\n\n${shop.name} - ${shop.phone}`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:560px"><h2 style="color:${BRAND}">Il est de retour !</h2><p style="line-height:1.5">« ${esc(p.name)} » est de nouveau disponible chez ${esc(shop.name)}.</p><p><a href="${esc(url)}" style="background:${BRAND};color:#fff;padding:10px 20px;border-radius:999px;text-decoration:none;font-weight:700">Voir le produit</a></p></div>`,
  };
}

export function passwordReset(link: string, firstName: string, shop: Shop): Mail {
  const name = firstName || "";
  return {
    subject: `[${shop.name}] Réinitialisation de votre mot de passe`,
    text: `Bonjour ${name},\n\nVous avez demandé à changer votre mot de passe. Ce lien est valable 1 heure et ne peut servir qu'une fois :\n\n${link}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez simplement ce message : votre mot de passe reste inchangé.\n\n${shop.name} - ${shop.phone}`,
    html: layout(shop, "Changer votre mot de passe", `<p style="line-height:1.5">Bonjour ${esc(name)},</p><p style="line-height:1.5">Vous avez demandé à changer votre mot de passe. Ce lien est valable <b>1 heure</b> et ne peut servir qu'une fois.</p><p><a href="${esc(link)}" style="background:${BRAND};color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:700;display:inline-block">Choisir un nouveau mot de passe</a></p><p style="color:#667;font-size:13px;line-height:1.5">Si le bouton ne fonctionne pas, copiez cette adresse dans votre navigateur :<br>${esc(link)}</p><p style="color:#667;font-size:13px">Vous n'êtes pas à l'origine de cette demande ? Ignorez ce message : votre mot de passe reste inchangé.</p>`),
  };
}
