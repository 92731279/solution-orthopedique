/** Données structurées (schema.org) lues par Google : prix, disponibilité, organisation… */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" est échappé pour qu'un texte du catalogue ne puisse jamais fermer la balise <script>.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
