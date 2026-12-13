import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Mentions légales" };

export default function Page() {
  return (
    <LegalPage title="Mentions légales">
      <h2>Éditeur du site</h2>
      <p>{site.legalName}<br />{site.address}<br />{site.taxId}<br />Téléphone : {site.phone} / {site.phone2}<br />Fax : {site.fax}<br />E-mail : {site.email}</p>
      <h2>Hébergement</h2>
      <p>{site.host}</p>
      <h2>Propriété intellectuelle</h2>
      <p>Les textes, images et éléments graphiques de ce site sont la propriété de l&apos;éditeur ou utilisés avec autorisation. Toute reproduction sans accord préalable est interdite.</p>
      <h2>Produits à usage médical</h2>
      <p>Les informations sur les produits sont données à titre indicatif et ne remplacent pas l&apos;avis d&apos;un professionnel de santé. En cas de doute sur l&apos;usage d&apos;un dispositif, consultez votre médecin ou votre pharmacien.</p>
    </LegalPage>
  );
}
