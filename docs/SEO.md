# SEO — ce qui est en place

| Élément | Où |
|---|---|
| Titre + description par page, adresse canonique | `generateMetadata` (accueil, catalogue, catégories, produits) |
| Aperçu de partage (WhatsApp, Facebook, LinkedIn) | `app/opengraph-image.tsx` (image du site) + photo du produit sur les fiches |
| `sitemap.xml` (accueil, pages, catégories, **tous les produits**, généré à la demande) | `app/sitemap.ts` |
| `robots.txt` (bloque admin, compte, panier, commande…) | `app/robots.ts` |
| Données structurées : Organisation + recherche (accueil), Produit (prix, stock, marque) + fil d'Ariane (fiches) | `components/site/JsonLd.tsx` |
| Pages privées ou filtrées en `noindex` | panier, favoris, compte, commande, suivi, recherches/filtres du catalogue |

## À faire une fois en ligne

1. Sur Vercel, ajouter la variable `NEXT_PUBLIC_SITE_URL` = `https://votre-site.vercel.app`, puis redéployer.
2. Vérifier : `/sitemap.xml` et `/robots.txt` s'ouvrent, et les adresses commencent bien par le domaine Vercel.
3. Google Search Console (<https://search.google.com/search-console>) : ajouter la propriété (méthode « Préfixe d'URL »), valider, puis envoyer `sitemap.xml` dans « Sitemaps ».
4. Tester un produit sur <https://search.google.com/test/rich-results> : le « Produit » doit être détecté.
5. Tester le partage : coller le lien dans WhatsApp, l'image et le titre doivent apparaître (WhatsApp garde l'ancien aperçu en cache quelques heures).

## À savoir

- Le site est une **démo** (société fictive) : Google peut mettre des semaines à l'indexer, et ce n'est pas un problème pour un portfolio.
- Les produits sans vraie photo (SVG provisoires) utilisent l'image de partage du site, car WhatsApp/Facebook n'affichent pas les SVG.
- Aucune note d'avis n'est publiée dans les données structurées : il n'y a pas d'avis clients réels, et en inventer serait sanctionné par Google.
- Pour une vraie boutique : un nom de domaine à soi (`medstore.tn`), des textes de catégories plus riches et de vraies descriptions produit comptent beaucoup plus que n'importe quelle balise.
