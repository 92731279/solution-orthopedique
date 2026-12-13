/**
 * Prototype du comparateur de prix : remplit des prix FICTIFS (isDemo = true) pour quelques produits de la 1re catégorie.
 *   npm run db:seed:comparateur -w apps/api              -> crée / rafraîchit les données de démonstration
 *   npm run db:seed:comparateur -w apps/api -- --supprimer -> efface toutes les données de démonstration
 * Notre prix est toujours le plus bas. Les « boutiques » sont inventées (aucun vrai concurrent).
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const N = 15;
const SHOPS = ["Boutique A", "Boutique B", "Boutique C"];

async function main() {
  await prisma.competitorPrice.deleteMany({ where: { isDemo: true } });
  if (process.argv.includes("--supprimer")) { console.log("Données de démonstration supprimées."); return; }

  const root = await prisma.category.findFirst({ where: { parentId: null }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  if (!root) throw new Error("Aucune catégorie");
  const ids = [root.id];
  for (let level = 0; level < 3; level++) {
    const kids = await prisma.category.findMany({ where: { parentId: { in: ids } }, select: { id: true } });
    for (const k of kids) if (!ids.includes(k.id)) ids.push(k.id);
  }
  const all = await prisma.product.findMany({
    where: { isActive: true, categoryId: { in: ids } },
    orderBy: { sortOrder: "asc" }, select: { id: true, supplierCode: true, image: true },
  });
  // d'abord ceux qui ont une vraie photo, puis les autres
  const products = [...all.filter((p) => p.image !== "/logo.png"), ...all.filter((p) => p.image === "/logo.png")].slice(0, N);
  const now = Date.now();
  const rows = products.flatMap((p, i) => {
    const seed = Number(p.supplierCode ?? i) || i + 1;
    const own = 40 + ((seed * 37) % 860) + (seed % 7) * 0.5;       // prix de base fictif, 40–900 DT
    const ours = Math.round(own * 2) / 2;
    const mk = (name: string, price: number, isOwn: boolean, days: number, avail: string) => ({
      productId: p.id, competitorName: name, competitorPrice: price.toFixed(3), isOwn, isDemo: true, availability: avail,
      lastCheckedAt: new Date(now - days * 86400000),
    });
    return [
      mk("Solution Orthopédique", ours, true, 0, "En stock"),
      ...SHOPS.map((s, k) => mk(s, Math.round(ours * (1.04 + 0.05 * (k + 1) + ((seed + k) % 5) / 100)), false, 1 + ((seed + k) % 6), k === 2 && seed % 3 === 0 ? "Sur commande" : "En stock")),
    ];
  });
  await prisma.competitorPrice.createMany({ data: rows });
  console.log(`OK : prix de démonstration (fictifs) pour ${products.length} produits de « ${root.name} ».`);
}
main().finally(() => prisma.$disconnect());
