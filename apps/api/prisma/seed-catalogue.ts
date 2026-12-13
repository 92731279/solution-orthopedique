// Importe le catalogue réel : arbre de catégories GIMA (3 niveaux, noms français) + 1 code = 1 produit.
//   npm run db:seed:catalogue -w apps/api
// Relançable sans risque : les prix, stocks et produits créés dans /admin ne sont jamais écrasés.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

type Cat = { gimaId: number; parentGimaId: number | null; name: string; slug: string };
type Prod = { code: string; gimaCat: number; name: string; brand: string; short: string; description: string; specs: [string, string][]; saleUnit: string | null; visible: boolean; images: string[]; extraCats?: number[] };
const data: { categories: Cat[]; products: Prod[] } = JSON.parse(readFileSync(join(__dirname, "gima", "catalogue.json"), "utf8"));

// Photos installées avec installer_images_gima.py : code -> chemins (elles priment sur celles du catalogue)
let IMGS: Record<string, string[]> = {};
try { IMGS = JSON.parse(readFileSync(join(__dirname, "gima", "images.json"), "utf8")); } catch { /* pas encore de photos */ }
for (const p of data.products) if (IMGS[p.code]?.length) p.images = IMGS[p.code];

// Produits mis en avant sur la bannière d'accueil (ils ont des photos contrôlées)
const FEATURED = ["24128", "25015", "44840", "25612", "31011", "43127", "27558"];

// Documents (CE, ISO, manuels...) : déposez les fichiers dans apps/web/public/documents
//   documents/communs/*.pdf  -> proposés sur TOUTES les fiches (certificats de l'entreprise, ex. ISO 9001, déclaration CE)
//   documents/<code>/*.pdf   -> uniquement sur la fiche du produit <code>
// Le type est déduit du nom du fichier : iso, ce, declaration, manuel/manual, catalogue, certificat/certificate.
const DOCS_DIR = join(__dirname, "..", "..", "web", "public", "documents");
const kindOf = (file: string): { kind: string; label: string } | null => {
  const n = file.toLowerCase();
  if (/iso|13485|9001/.test(n)) return { kind: "ISO", label: "Certificats ISO 9001 / 13485" };
  if (/declaration|conformit|dichiarazione|doc/.test(n)) return { kind: "DECLARATION", label: "Déclaration de conformité" };
  if (/(^|[^a-z])ce([^a-z]|$)|marquage/.test(n)) return { kind: "CE", label: "Certificat CE" };
  if (/manuel|manual|notice|instruction/.test(n)) return { kind: "MANUAL", label: "Manuel d'utilisation" };
  if (/catalog/.test(n)) return { kind: "CATALOGUE", label: "Page du catalogue" };
  if (/certif/.test(n)) return { kind: "CERTIFICATE", label: "Certificat" };
  if (/fiche|datasheet|scheda/.test(n)) return { kind: "DATASHEET", label: "Fiche technique" };
  return null;
};
const listDocs = (dir: string) => {
  if (!existsSync(dir)) return [] as { kind: string; label: string; url: string }[];
  return readdirSync(dir).filter((f) => /\.(pdf|docx?|jpe?g|png)$/i.test(f)).flatMap((f) => {
    const k = kindOf(f);
    return k ? [{ ...k, url: `/documents/${dir.endsWith("communs") ? "communs" : dir.split(/[\\/]/).pop()}/${encodeURIComponent(f)}` }] : [];
  });
};
const COMMON_DOCS = listDocs(join(DOCS_DIR, "communs"));

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const PLACEHOLDER = "/logo.png";
const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);

async function main() {
  try {
    const u = new URL(process.env.DATABASE_URL ?? "");
    console.log(`Base de données cible : ${u.hostname}${u.pathname}`);
  } catch {
    throw new Error("DATABASE_URL manquant ou invalide : vérifiez apps/api/.env");
  }

  // 1. Anciennes familles : tout produit à code GIMA qui n'est plus dans le catalogue est retiré (ou masqué s'il a des commandes).
  const codes = data.products.map((p) => p.code);
  const old = await prisma.product.findMany({ where: { supplierCode: { notIn: codes } }, select: { id: true, _count: { select: { items: true } } } });
  const removable = old.filter((o) => o._count.items === 0).map((o) => o.id);
  await prisma.product.deleteMany({ where: { id: { in: removable } } });
  await prisma.product.updateMany({ where: { id: { in: old.filter((o) => o._count.items > 0).map((o) => o.id) } }, data: { isActive: false } });
  console.log(`Anciens produits : ${removable.length} supprimé(s), ${old.length - removable.length} masqué(s)`);

  // 2. Catégories (parents d'abord : l'ordre du fichier suit l'arbre GIMA)
  const ids = new Map<number, number>();
  const byParent = (p: number | null) => data.categories.filter((c) => c.parentGimaId === p);
  const walk = async (parent: number | null, depth: number) => {
    for (const [i, c] of byParent(parent).entries()) {
      const parentId = parent === null ? null : ids.get(parent) ?? null;
      const row = await prisma.category.upsert({
        where: { slug: c.slug },
        update: { name: c.name, description: c.name, parentId, sortOrder: i },
        create: { slug: c.slug, name: c.name, description: c.name, image: PLACEHOLDER, parentId, sortOrder: i },
      });
      ids.set(c.gimaId, row.id);
      await walk(c.gimaId, depth + 1);
    }
  };
  await walk(null, 0);
  // 3. Produits : un code = un produit (upsert un par un, documents en lot)
  const allExtra: { productId: string; categoryId: number }[] = [];
  const allDocs: { productId: string; kind: string; label: string; url: string; sortOrder: number }[] = [];
  const doneIds: string[] = [];
  for (const [i, p] of data.products.entries()) {
    const slug = `${slugify(p.name)}-${p.code}`;
    const photo = p.images[0] ?? PLACEHOLDER;
    const official = {
      slug, name: p.name, brand: p.brand, short: p.short || p.name, description: p.description || p.name,
      image: photo, images: p.images, specs: [["Code produit", p.code], ...p.specs], categoryId: ids.get(p.gimaCat)!,
      supplierCode: p.code, saleUnit: p.saleUnit,
    };
    const row = await prisma.product.upsert({
      where: { supplierCode: p.code },
      update: official,
      create: { ...official, reference: `SO-${p.code}`, price: "0.000", quantity: 0, stock: "ON_ORDER", priceOnRequest: true, isActive: p.visible, sortOrder: i },
      select: { id: true },
    });
    doneIds.push(row.id);
    for (const g of p.extraCats ?? []) { const cid = ids.get(g); if (cid && cid !== official.categoryId) allExtra.push({ productId: row.id, categoryId: cid }); }
    allDocs.push({ productId: row.id, kind: "DATASHEET", label: "Fiche produit", url: `/produits/${slug}/fiche`, sortOrder: 0 });
    if (p.images[0]) allDocs.push({ productId: row.id, kind: "IMAGE", label: "Télécharger l'image", url: photo, sortOrder: 1 });
    // Documents propres au produit, puis documents communs pour les types qu'il n'a pas
    const own = listDocs(join(DOCS_DIR, p.code));
    const kinds = new Set<string>(["DATASHEET", "IMAGE"]);
    for (const d of [...own, ...COMMON_DOCS]) {
      if (kinds.has(d.kind)) continue;
      kinds.add(d.kind);
      allDocs.push({ productId: row.id, ...d, sortOrder: 2 + kinds.size });
    }
    if ((i + 1) % 500 === 0) console.log(`  ${i + 1} / ${data.products.length}`);
  }
  for (let i = 0; i < doneIds.length; i += 2000) await prisma.productDocument.deleteMany({ where: { productId: { in: doneIds.slice(i, i + 2000) }, kind: { in: ["DATASHEET", "IMAGE", "ISO", "CE", "DECLARATION", "MANUAL", "CATALOGUE", "CERTIFICATE"] } } });
  for (let i = 0; i < allDocs.length; i += 2000) await prisma.productDocument.createMany({ data: allDocs.slice(i, i + 2000) });
  for (let i = 0; i < doneIds.length; i += 2000) await prisma.productCategory.deleteMany({ where: { productId: { in: doneIds.slice(i, i + 2000) } } });
  for (let i = 0; i < allExtra.length; i += 2000) await prisma.productCategory.createMany({ data: allExtra.slice(i, i + 2000), skipDuplicates: true });
  await prisma.product.updateMany({ where: { supplierCode: { in: FEATURED }, isActive: true }, data: { featured: true } });
  console.log(`  ${allExtra.length} rangements supplémentaires (produits présents dans plusieurs catégories)`);
  const n = doneIds.length;

  // 4. Anciennes catégories d'exemple devenues vides
  const keep = data.categories.map((c) => c.slug);
  for (let pass = 0; pass < 3; pass++) await prisma.category.deleteMany({ where: { slug: { notIn: keep }, products: { none: {} }, children: { none: {} } } });

  const [nProd, nCat] = await Promise.all([prisma.product.count(), prisma.category.count()]);
  console.log(`OK : ${data.categories.length} catégories et ${n} produits importés. La base contient ${nCat} catégories et ${nProd} produits.`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
