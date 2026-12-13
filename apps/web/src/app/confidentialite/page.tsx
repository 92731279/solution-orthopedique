import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Confidentialité et cookies" };

export default function Page() {
  return (
    <LegalPage title="Confidentialité et cookies">
      <h2>Données collectées</h2>
      <p>Lors d&apos;une commande : nom, prénom, téléphone, e-mail et, pour une livraison, adresse. Via le formulaire de contact : nom, e-mail et message.</p>
      <h2>Finalités</h2>
      <p>Ces données servent uniquement à traiter et livrer votre commande, vous informer de son avancement et répondre à vos messages. Elles ne sont ni vendues ni utilisées pour de la publicité.</p>
      <h2>Destinataires et conservation</h2>
      <p>Les données sont accessibles à l&apos;éditeur du site et à son prestataire d&apos;envoi d&apos;e-mails. Elles sont conservées le temps nécessaire au suivi de la commande et aux obligations légales, puis supprimées. [Durée exacte à définir.]</p>
      <h2>Vos droits</h2>
      <p>Vous pouvez demander l&apos;accès, la rectification ou la suppression de vos données en écrivant à {site.email}. Vous pouvez également vous adresser à l&apos;Instance Nationale de Protection des Données Personnelles (INPDP).</p>
      <h2>Cookies et stockage local</h2>
      <p>Le site utilise uniquement le stockage local de votre navigateur pour conserver votre panier et mémoriser que vous avez lu l&apos;information sur les cookies. Un cookie technique est utilisé pour la session de l&apos;espace administrateur. Il n&apos;y a ni cookie publicitaire ni outil de mesure d&apos;audience.</p>
    </LegalPage>
  );
}
