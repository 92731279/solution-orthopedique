import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function Page() {
  return (
    <LegalPage title="Conditions générales de vente">
      <h2>1. Objet</h2>
      <p>Les présentes conditions régissent les ventes de produits réalisées sur ce site par {site.legalName}, entre le vendeur et toute personne passant commande (le « client »).</p>
      <h2>2. Produits et prix</h2>
      <p>Les prix sont indiqués en dinars tunisiens (TND), toutes taxes comprises. Le vendeur peut modifier ses prix à tout moment ; le prix applicable est celui affiché au moment de la validation de la commande. Les stocks sont limités et un produit affiché comme disponible peut devenir indisponible avant le traitement de la commande.</p>
      <h2>3. Commande</h2>
      <p>La commande est enregistrée après validation du formulaire et acceptation des présentes conditions. Un e-mail de confirmation est envoyé à l&apos;adresse indiquée. Le vendeur peut contacter le client par téléphone pour confirmer la commande ; il peut l&apos;annuler en cas d&apos;indisponibilité d&apos;un produit ou d&apos;informations incomplètes.</p>
      <h2>4. Paiement</h2>
      <p>Le paiement s&apos;effectue en espèces à la livraison ou au retrait en magasin. Aucun paiement en ligne n&apos;est demandé.</p>
      <h2>5. Livraison et retrait</h2>
      <p>Les modalités, délais et frais sont décrits sur la page <a href="/livraison">Livraison &amp; retrait</a>.</p>
      <h2>6. Retours et réclamations</h2>
      <p>Pour des raisons d&apos;hygiène, les produits ouverts et les consommables ne sont ni repris ni échangés, sauf défaut constaté. Tout produit reçu endommagé ou non conforme doit être signalé sous 48 heures à {site.email} ou au {site.phone}, avec le numéro de commande. [Délai et conditions de retour à définir par le vendeur.]</p>
      <h2>7. Données personnelles</h2>
      <p>Le traitement des données est décrit dans la <a href="/confidentialite">politique de confidentialité</a>.</p>
      <h2>8. Droit applicable</h2>
      <p>Les présentes conditions sont soumises au droit tunisien. En cas de litige, les tribunaux compétents sont ceux du lieu du siège du vendeur, sous réserve des règles protégeant le consommateur.</p>
    </LegalPage>
  );
}
