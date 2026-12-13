// Importe l'échantillon réel du catalogue GIMA (pages 3 à 10) : catégories à 3 niveaux, produits, déclinaisons, documents.
//   npm run db:seed:gima -w apps/api                  -> ajoute / met à jour l'échantillon
//   npm run db:seed:gima -w apps/api -- --reset       -> supprime d'abord les produits d'exemple (13 produits SO-001...)
// Relançable sans risque : les prix, stocks et produits créés dans /admin ne sont jamais écrasés.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { categories, products } from "./gima-sample";

// Photos officielles déjà téléchargées dans apps/web/public/produits (code -> fichier). Sinon : photo distante du catalogue GIMA.
// Base d'images validée : code -> liste de chemins (apps/web/public/produits/<code>/<code>_n.jpg).
const IMGS: Record<string, string[]> = JSON.parse(readFileSync(join(__dirname, "gima", "images.json"), "utf8"));

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const RESET = process.argv.includes("--reset");
const IMG = "https://www.gimaitaly.com/images/prodotti";
const PLACEHOLDER = "/logo.png";

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100);

async function main() {
  try {
    const u = new URL(process.env.DATABASE_URL ?? "");
    console.log(`Base de données cible : ${u.hostname}${u.pathname}`);
  } catch {
    throw new Error("DATABASE_URL manquant ou invalide : vérifiez apps/api/.env");
  }
  if (RESET) {
    const old = await prisma.product.deleteMany({ where: { supplierCode: null } });
    console.log(`Reset : ${old.count} produit(s) d'exemple supprimé(s)`);
  }

  // 1. Catégories (parents d'abord)
  const ids = new Map<string, number>();
  for (const [i, c] of categories.entries()) {
    const slug = c.key;
    const parentId = c.parent ? ids.get(c.parent) ?? null : null;
    const row = await prisma.category.upsert({
      where: { slug },
      update: { name: c.name, description: c.description, parentId, sortOrder: i },
      create: { slug, name: c.name, description: c.description, image: PLACEHOLDER, parentId, sortOrder: i },
    });
    ids.set(c.key, row.id);
  }
  if (RESET) {
    const keep = categories.map((c) => c.key);
    const gone = await prisma.category.deleteMany({ where: { slug: { notIn: keep }, products: { none: {} }, children: { none: {} } } });
    console.log(`Reset : ${gone.count} catégorie(s) vide(s) supprimée(s)`);
  }

  // 2. Produits
  for (const [i, p] of products.entries()) {
    const slug = slugify(p.name);
        // Galerie de la famille = les images de son code principal. Sans image, on prend celles du premier article qui en a (jamais un mélange).
    const famImgs = IMGS[p.code] ?? IMGS[p.variants?.find((v) => IMGS[v.code]?.length)?.code ?? ""] ?? [];
    const local = famImgs[0];
    // Base d'images en cours de reconstruction : sans photo validée, on affiche le logo de la boutique (jamais d'image distante).
    const photo = local ?? "/logo.png";
    const cat = categories.find((c) => c.key === p.category)!;
    const specs: [string, string][] = [["Marque", p.brand], ["Code produit", p.code], ...(p.specs ?? [])];
    const docs: { kind: string; label: string; url: string }[] = [
      { kind: "DATASHEET", label: "Fiche produit", url: `/produits/${slug}/fiche` },
      ...(local ? [{ kind: "IMAGE", label: "Télécharger l'image", url: photo }] : []),
      ...(p.docs ?? []),
    ];

    // Champs catalogue : écrits à chaque import. Prix / stock / visibilité : seulement à la création.
    const official = {
      slug, name: p.name, brand: p.brand, short: p.short, description: p.description,
      image: photo, images: famImgs, specs, categoryId: ids.get(p.category)!,
      supplierCode: p.code, ean: p.ean ?? null, deviceClass: p.deviceClass ?? null, productType: p.productType ?? null,
      cnd: p.cnd ?? null, rdm: p.rdm ?? null, paraf: p.paraf ?? null, gmdn: p.gmdn ?? null,
      saleUnit: p.saleUnit ?? null, minOrder: p.minOrder ?? null, catalogPage: p.page ?? null, sourceUrl: p.sourceUrl ?? null,
    };
    const row = await prisma.product.upsert({
      where: { supplierCode: p.code },
      update: official,
      create: {
        ...official, reference: `SO-${p.code}`, price: "0.000", quantity: 0, stock: "ON_ORDER",
        priceOnRequest: true, featured: !!p.featured, sortOrder: i,
      },
    });

    await prisma.productVariant.deleteMany({ where: { productId: row.id } });
    await prisma.productVariant.createMany({
      data: (p.variants ?? []).map((v, n) => ({
        productId: row.id, group: v.group ?? "", code: v.code, label: v.label, minOrder: v.minOrder ?? null, image: IMGS[v.code]?.[0] ?? null, images: IMGS[v.code] ?? [], attrs: v.attrs ?? [], sortOrder: n,
      })),
    });
    await prisma.productDocument.deleteMany({ where: { productId: row.id } });
    await prisma.productDocument.createMany({ data: docs.map((d, n) => ({ productId: row.id, ...d, sortOrder: n })) });
    console.log(`  ${p.code}  ${p.name}  (${(p.variants ?? []).length} codes, ${cat.name})`);
  }
  const [nProd, nCat] = await Promise.all([prisma.product.count(), prisma.category.count()]);
  console.log(`OK : ${categories.length} catégories et ${products.length} familles importées. La base contient maintenant ${nCat} catégories et ${nProd} produits.`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
