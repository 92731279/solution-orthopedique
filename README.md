# Solution Orthopédique — boutique en ligne

Site e-commerce de **Solution Orthopédique** (matériels médicaux, accessoires orthopédiques, parapharmacie), en français, anglais et arabe.

**Technique :** Next.js 16 (React 19, Tailwind 4) · NestJS 11 · Prisma 7 · PostgreSQL.

## Fonctions
- Catalogue (25 catégories), recherche instantanée **Ctrl + K**, filtres, favoris, alertes de retour en stock
- Panier, codes promo, commande avec livraison ou retrait en magasin, suivi de commande
- Comptes clients (adresses, historique), **mot de passe oublié par e-mail**
- Espace administrateur : produits, catégories, commandes, promos, annonces, statistiques, export CSV
- E-mails automatiques (confirmation, statut, contact), bouton WhatsApp
- SEO (sitemap, données structurées, partage), FR / EN / AR (RTL), mode sombre
- Sécurité : mots de passe hachés, limites anti-abus, jetons séparés client / admin

## Démarrer en local
```
npm install --include=dev
copy apps\api\.env.example apps\api\.env            (puis remplir les valeurs)
copy apps\web\.env.local.example apps\web\.env.local
npm run db:deploy -w apps/api
npm run db:seed -w apps/api
npm run dev
```
Site : http://localhost:3000 · API : http://localhost:4000/api · Admin : /admin

## Documentation (`docs/`)
- `NOUVEAU-PROJET.md` : checklist avant la mise en ligne réelle
- `DEPLOIEMENT.md` : Neon + Render + Vercel
- `MOT-DE-PASSE-OUBLIE.md` : e-mails (Brevo) et recherche
- `SEO.md`, `IMAGES.md`

Les données du catalogue fournies (13 produits) sont des **exemples** à remplacer. Ne jamais publier `.env`, mots de passe ni clés API.
