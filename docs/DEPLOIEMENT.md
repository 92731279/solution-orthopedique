# Déployer Solution Orthopédique en ligne (gratuit)

Objectif : avoir un **lien public** à montrer (CV, recruteurs, clients).

```
Navigateur ──► Vercel (site Next.js) ──► Render (API NestJS) ──► Neon (PostgreSQL)
```

| Brique | Service | Offre gratuite (vérifiée en décembre 2026) |
|---|---|---|
| Base de données | **Neon** | 1 Go par projet, 100 h de calcul/mois, mise en veille après 5 min, sans carte bancaire |
| API | **Render** (Web Service) | Mise en veille après 15 min sans visite (redémarrage ≈ 1 min), disque **non persistant** |
| Site | **Vercel** (Hobby) | Réservé à un usage **personnel / non commercial** : parfait pour une démo ou un portfolio |

> Pourquoi pas la base Render ? Sa base gratuite est supprimée au bout de 30 jours. Neon n'expire pas.
> Les limites changent : vérifiez les pages de prix avant de vous engager.

Durée : ~30 minutes. Ordre obligatoire : **Neon → Render → Vercel → retour sur Render**.

---

## 0. Préparer deux secrets

Dans PowerShell (ou Git Bash) :

```bash
openssl rand -base64 48   # → JWT_SECRET
openssl rand -base64 32   # → INTERNAL_API_KEY
```

Sans `openssl` (PowerShell pur) :

```powershell
[Convert]::ToBase64String((1..48 | % { Get-Random -Max 256 }) -as [byte[]])
```

Gardez-les dans un bloc-notes. **Ne les mettez jamais dans GitHub.**

## 1. Neon — la base de données

1. Créez un compte sur <https://neon.com> et un projet (région Europe, ex. Frankfurt).
2. Dans **Connect**, copiez deux URL :
   - **Direct** (sans `-pooler`) → pour les migrations et le seed depuis votre PC ;
   - **Pooled** (avec `-pooler`) → à mettre dans Render (optionnel : la direct marche aussi pour une démo).
3. Elles ressemblent à `postgresql://user:motdepasse@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require`.

### Remplir la base depuis votre PC (une seule fois)

Render gratuit n'a pas de terminal : on charge donc les données **depuis votre ordinateur**.

```powershell
cd solution-orthopedique
$env:DATABASE_URL = "postgresql://...URL-DIRECTE-NEON...?sslmode=require"
$env:ADMIN_EMAIL = "admin@solution-orthopedique.tn"
$env:ADMIN_PASSWORD = "UnMotDePasseLong2026!"        # 10 caractères minimum
npm run db:deploy -w apps/api          # crée les tables (migrations)
npm run db:seed:fresh -w apps/api      # catalogue (16 produits) + compte admin
npm run db:seed:demo -w apps/api       # commandes, codes promo et annonces d'exemple
```

(Les variables `$env:` ne vivent que dans cette fenêtre PowerShell.)

## 2. Render — l'API

1. Poussez le projet sur GitHub.
2. <https://render.com> → **New + → Blueprint** → choisissez le dépôt. Render lit `render.yaml`.
   (Ou **New + → Web Service** et recopiez les commandes de `render.yaml`.)
3. Renseignez les variables demandées :

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | URL Neon |
| `JWT_SECRET` | secret généré à l'étape 0 |
| `INTERNAL_API_KEY` | secret généré à l'étape 0 |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | comme à l'étape 1 |
| `WEB_ORIGIN`, `WEB_URL` | laissez vide pour l'instant, on les remplit à l'étape 4 |
| `SMTP_USER`, `SMTP_PASS`, `ORDER_NOTIFY_EMAIL` | Gmail + « mot de passe d'application » (facultatif) |

4. Attendez le déploiement, puis ouvrez `https://solution-orthopedique-api-xxxx.onrender.com/api/health` → `{"status":"ok"}`.
   Notez cette adresse.

## 3. Vercel — le site

1. <https://vercel.com> → **Add New → Project** → importez le dépôt.
2. **Root Directory : `apps/web`** (Framework : Next.js, détecté automatiquement).
3. Variables d'environnement :

| Variable | Valeur |
|---|---|
| `API_URL` | `https://solution-orthopedique-api-xxxx.onrender.com/api` (avec `/api` à la fin) |
| `INTERNAL_API_KEY` | **la même** valeur que sur Render |
| `NEXT_PUBLIC_DEMO` | `true` (garde le bandeau « site de démonstration ») |
| `NEXT_PUBLIC_SITE_URL` | l'adresse du site, ex. `https://votre-site.vercel.app` (sitemap et aperçus de partage ; redéployer après l'avoir ajoutée) |

4. **Deploy**. Vous obtenez `https://solution-orthopedique-xxx.vercel.app`.

## 4. Boucler la configuration

Retournez sur Render → *Environment* et renseignez :

- `WEB_ORIGIN` = `https://solution-orthopedique-xxx.vercel.app`
- `WEB_URL` = `https://solution-orthopedique-xxx.vercel.app`

Render redéploie tout seul. Testez : catalogue, panier, commande, `/admin`.

## 5. Éviter le « réveil » de 1 minute (recommandé)

Créez un moniteur gratuit sur <https://uptimerobot.com> (type HTTP) qui appelle
`https://solution-orthopedique-api-xxxx.onrender.com/api/health` **toutes les 10 minutes** : l'API ne s'endort plus aux heures de visite.
Neon se met en veille après 5 min, mais se réveille en moins d'une seconde.

---

## Pourquoi `INTERNAL_API_KEY` ?

Le site (Vercel) appelle l'API (Render) côté serveur : l'API ne voit donc que **l'adresse de Vercel**, pas celle du visiteur.
Sans précaution, la limite « 5 tentatives de connexion par minute » serait partagée par **tous** les visiteurs.
Le site transmet donc l'IP réelle dans `x-client-ip`, et l'API ne la croit que si la requête porte la clé secrète.
Un attaquant qui falsifie `x-client-ip` sans la clé est ignoré.

## Limites connues (à connaître avant un entretien)

- **Images ajoutées depuis l'admin** : stockées sur le disque de Render, effacées à chaque redémarrage/déploiement. Les 16 produits du catalogue
  utilisent des images du dépôt (`apps/web/public/products`), donc la démo n'est pas touchée. Solution durable : stockage externe
  (Cloudinary, S3, Cloudflare R2) ou disque persistant (offre payante), puis `UPLOAD_DIR` pointant dessus.
- **Premier chargement lent** si l'API dormait (≈ 1 min) : voir étape 5.
- **Vercel Hobby = non commercial** : pour une vraie boutique, passer à l'offre Pro ou à un autre hébergeur.
- **E-mails** : sans `SMTP_USER`/`SMTP_PASS`, ils s'affichent dans les logs Render au lieu d'être envoyés.

## Dépannage

| Symptôme | Cause probable |
|---|---|
| Le site n'affiche aucun produit ou une erreur | `API_URL` faux (oubli de `/api`) ou API en train de se réveiller |
| `JWT_SECRET must be set…` dans les logs Render | secret absent ou < 32 caractères |
| Build Render : `prisma: not found` | commande de build sans `--include=dev` |
| Connexion admin impossible | seed non exécuté sur Neon, ou mauvais `ADMIN_PASSWORD` au moment du seed |
| Erreur 429 immédiate pour tout le monde | `INTERNAL_API_KEY` différente entre Render et Vercel |
| `P1001` pendant `db:deploy` | URL Neon sans `?sslmode=require`, ou base en cours de réveil : réessayez |
