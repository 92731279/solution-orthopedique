// Commandes FICTIVES pour remplir le tableau de bord en démonstration.
//   npm run db:seed:demo          crée les commandes (sans toucher au stock, sans envoyer d'e-mail)
//   npm run db:seed:demo:reset    supprime uniquement les commandes dont le numéro commence par MS-DEMO
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { computeTotals, fromMillimes } from "../src/common/pricing";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const PREFIX = "MS-DEMO";
const settings = { deliveryFee: Number(process.env.DELIVERY_FEE ?? 8), freeDeliveryFrom: Number(process.env.FREE_DELIVERY_FROM ?? 300) };

type Demo = {
  name: string; phone: string; city?: string; address?: string; postalCode?: string; status: "PENDING" | "PREPARING" | "DELIVERED" | "CANCELLED";
  daysAgo: number; items: [string, number][];
};

const orders: Demo[] = [
  { name: "Amira Ben Salah", phone: "+216 20 000 001", city: "Tunis", address: "15 rue de Marseille", postalCode: "1001", status: "PENDING", daysAgo: 0, items: [["oxymetre-doigt", 1], ["thermometre-infrarouge", 1]] },
  { name: "Mohamed Gharbi", phone: "+216 20 000 002", city: "La Soukra", address: "Résidence Les Jasmins, Bloc B", postalCode: "2036", status: "PENDING", daysAgo: 1, items: [["fauteuil-roulant-pliant", 1]] },
  { name: "Salma Jebali", phone: "+216 20 000 003", status: "PENDING", daysAgo: 2, items: [["gants-nitrile", 3], ["masques-ffp2", 2]] },
  { name: "Karim Mansouri", phone: "+216 20 000 004", city: "Ariana", address: "8 avenue de l'Environnement", postalCode: "2080", status: "PREPARING", daysAgo: 3, items: [["tensiometre-bras", 2]] },
  { name: "Ines Trabelsi", phone: "+216 20 000 005", city: "Sousse", address: "22 rue Hédi Chaker", postalCode: "4000", status: "PREPARING", daysAgo: 4, items: [["deambulateur-aluminium", 1], ["cannes-reglables", 1]] },
  { name: "Walid Ayari", phone: "+216 20 000 006", city: "Sfax", address: "5 route de Gabès", postalCode: "3000", status: "DELIVERED", daysAgo: 8, items: [["deambulateur-aluminium", 1]] },
  { name: "Rania Khelifi", phone: "+216 20 000 007", status: "DELIVERED", daysAgo: 11, items: [["glucometre-connecte", 1], ["compresses-steriles", 2]] },
  { name: "Slim Bouaziz", phone: "+216 20 000 008", city: "Tunis", address: "3 rue de Palestine", postalCode: "1002", status: "CANCELLED", daysAgo: 6, items: [["cannes-reglables", 1]] },
];

async function main() {
  if (process.argv.includes("--reset")) {
    const r = await prisma.order.deleteMany({ where: { number: { startsWith: PREFIX } } });
    console.log(`${r.count} commande(s) de démonstration supprimée(s)`);
    return;
  }
  const bySlug = new Map((await prisma.product.findMany()).map((p) => [p.slug, p]));
  let created = 0;
  for (const [i, o] of orders.entries()) {
    const number = `${PREFIX}${String(i + 1).padStart(4, "0")}`;
    if (await prisma.order.findUnique({ where: { number } })) continue;
    const lines = o.items.map(([slug, quantity]) => {
      const product = bySlug.get(slug);
      if (!product) throw new Error(`Produit introuvable : ${slug}. Lancez d'abord « npm run db:seed ».`);
      return { product, quantity, unitPrice: Number(product.price) };
    });
    const pickup = !o.city;
    const t = computeTotals(lines, pickup ? "PICKUP" : "DELIVERY", settings);
    const createdAt = new Date(Date.now() - o.daysAgo * 86_400_000 - i * 3_600_000);
    await prisma.order.create({
      data: {
        number, status: o.status, fulfillment: pickup ? "PICKUP" : "DELIVERY", createdAt,
        customerName: o.name, phone: o.phone, email: `client${i + 1}@exemple.invalid`,
        address: o.address ?? null, city: o.city ?? null, postalCode: o.postalCode ?? null,
        subtotal: fromMillimes(t.subtotal), deliveryFee: fromMillimes(t.delivery), total: fromMillimes(t.total),
        // deducted: 0 → these demo orders never move the stock.
        items: { create: lines.map((l) => ({ productId: l.product.id, name: l.product.name, unitPrice: l.product.price, quantity: l.quantity, deducted: 0 })) },
      },
    });
    created++;
  }
  console.log(`${created} commande(s) de démonstration créée(s)`);

  // Codes promo et annonces d'exemple (créés seulement s'ils n'existent pas : à gérer ensuite depuis /admin).
  const inDays = (n: number) => new Date(Date.now() + n * 86_400_000);
  await prisma.promoCode.upsert({ where: { code: "BIENVENUE10" }, update: {}, create: { code: "BIENVENUE10", type: "PERCENT", value: "10.000", minSubtotal: "50.000" } });
  await prisma.promoCode.upsert({ where: { code: "SANTE20" }, update: {}, create: { code: "SANTE20", type: "FIXED", value: "20.000", minSubtotal: "200.000", endsAt: inDays(30) } });
  if ((await prisma.announcement.count()) === 0) {
    await prisma.announcement.createMany({ data: [
      { kind: "BANNER", title: "Code BIENVENUE10", text: "-10 % sur votre première commande dès 50 DT.", linkUrl: "/produits", linkLabel: "Voir le catalogue" },
      { kind: "EVENT", title: "Semaine parapharmacie", text: "Tensiomètres, oxymètres et thermomètres : conseils et offres sur toute la gamme.", linkUrl: "/produits?category=parapharmacie", linkLabel: "Découvrir", endsAt: inDays(14) },
      { kind: "EVENT", title: "Journée portes ouvertes", text: "Venez essayer le matériel de mobilité en magasin (annonce d'exemple à modifier).", endsAt: inDays(21) },
    ] });
  }
  console.log("Codes promo (BIENVENUE10, SANTE20) et annonces d'exemple prêts.");
}

main().finally(() => prisma.$disconnect());
