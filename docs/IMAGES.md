# Associer automatiquement les photos aux produits

Les photos sont reconnues par leur **nom de fichier = nom du produit ou de la catégorie**
(ex. `Tensiomètre de poignet.jpg`, `Mobilier médical.png`). Accents, majuscules et ponctuation sont ignorés.
Formats : `jpg`, `jpeg`, `png`, `webp`, `avif`.

## Étapes

1. Placez le dossier des photos à la racine du projet : `img` (à la racine du projet) (déjà ignoré par Git).
2. Depuis la racine du projet :

   ```powershell
   npm run db:images -w apps/api
   ```

   (ou `npm run db:images -w apps/api -- "C:\chemin\vers\un\autre\dossier"`)

   Le script copie chaque photo dans `apps/web/public/products/<slug>.<ext>` (ou `categories/`) et met à jour la base
   **indiquée par `DATABASE_URL`**. Il affiche les photos reconnues, celles qui ne correspondent à rien, et les produits restés sans photo.
3. Pour la base **Neon** (le site en ligne), refaites la commande avec l'URL Neon :

   ```powershell
   $env:DATABASE_URL = "URL-NEON"
   npm run db:images -w apps/api
   ```

4. Envoyez les photos sur GitHub, sinon Vercel ne les aura pas :

   ```powershell
   git add apps/web/public
   git commit -m "photos produits"
   git push origin main
   ```

## Bon à savoir

- Le seed (`db:seed`, `db:seed:fresh`) réutilise automatiquement les photos présentes dans `public/` : un re-seed ne les écrase plus.
- Renommer une photo = la mettre au même nom que le produit. Une photo non reconnue est simplement listée, rien n'est cassé.
- Une seule photo par produit : une 2e photo pour le même produit est ignorée (message « doublon »).
- Poids : pensez à réduire les photos (idéalement < 300 Ko chacune, ~800 px) pour un site rapide.
