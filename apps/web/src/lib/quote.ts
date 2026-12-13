import type { Product } from "./types";

/** Lien vers le formulaire de contact, pré-rempli pour une demande de devis (ou de document). */
export function quoteHref(product: Pick<Product, "name" | "supplierCode" | "reference">, opts: { code?: string; label?: string; doc?: string } = {}) {
  const code = opts.code ?? product.supplierCode ?? product.reference;
  const what = opts.label ?? product.name;
  const sujet = opts.doc ? `Demande de document : ${opts.doc} (code ${code})` : `Demande de devis : ${what} (code ${code})`;
  const message = opts.doc
    ? `Bonjour,\n\nPouvez-vous m'envoyer le document « ${opts.doc} » pour le produit « ${what} » (code ${code}) ?\n\nMerci.`
    : `Bonjour,\n\nJe souhaite recevoir un devis pour :\n- ${what} (code ${code})\nQuantité souhaitée : \n\nMerci de m'indiquer le prix, la disponibilité et le délai de livraison.`;
  return `/contact?${new URLSearchParams({ sujet, message })}`;
}
