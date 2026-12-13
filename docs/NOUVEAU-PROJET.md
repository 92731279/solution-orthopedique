# Checklist avant la mise en ligne — Solution Orthopédique

Ce dossier contient **tout** Solution Orthopédique (boutique, panier, commandes, comptes, mot de passe oublié, recherche Ctrl+K, admin, mails, SEO, FR/EN/AR, tests, guides). Il ne contient **aucun secret**.

## 1. Dépôt GitHub
1. github.com → New repository → nom `solution-orthopedique` (Private conseillé) → **sans** README.
2. Dans le dossier dézippé :
```
git init
git add .
git commit -m "Version initiale"
git branch -M main
git remote add origin https://github.com/TON-COMPTE/solution-orthopedique.git
git push -u origin main
```
(Pas de lien avec l'ancien dépôt : l'historique de la démo ne suit pas.)

## 2. Lancer en local
> La base doit être **vide** (nouvelle base). Si une tentative a échoué, supprimez-la et recréez-la (`DROP DATABASE solution_orthopedique; CREATE DATABASE solution_orthopedique;`).

```
npm install --include=dev
copy apps\api\.env.example apps\api\.env          (puis remplir)
copy apps\web\.env.local.example apps\web\.env.local
npm run db:deploy -w apps/api
npm run db:seed -w apps/api
npm run dev
```

## 3. Ordre de travail conseillé
1. Renommer la marque (nom, logo, couleurs, adresse, téléphone, matricule fiscal, WhatsApp).
2. Remplacer les produits/catégories/prix/images par les vrais (admin ou seed).
3. Pages légales avec les vraies informations de la société.
4. Comptes **au nom de la société** : GitHub, Vercel (Pro), Render (payant), Neon, Brevo.
5. Nom de domaine + e-mail expéditeur authentifié.
6. Images sur un stockage externe, paiement en ligne, sauvegardes.
7. Déploiement : voir `docs/DEPLOIEMENT.md` (mêmes étapes que Solution Orthopédique) et `docs/MOT-DE-PASSE-OUBLIE.md` (Brevo).

## Ne jamais mettre sur GitHub
`.env`, `.env.local`, mots de passe, URL de base de données, clés API (Brevo, JWT_SECRET, INTERNAL_API_KEY).
