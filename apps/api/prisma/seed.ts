import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import * as bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { stockFromQuantity } from "../src/common/stock";
import { categories, products } from "./seed-data";
import { imageUrl } from "./image-files";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const RESET = process.argv.includes("--reset-catalogue");

async function main() {
  const cats = new Map<string, number>();
  for (const [i, c] of categories.entries()) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, image: imageUrl("categories", c.slug, c.image), sortOrder: i },
      create: { ...c, image: imageUrl("categories", c.slug, c.image), sortOrder: i },
    });
    cats.set(c.slug, row.id);
  }

  if (RESET) {
    // Demo only: removes every product that is not part of the demo catalogue (including ones created in /admin).
    // Past orders are kept: their lines are snapshots and just lose the link to the product.
    const gone = await prisma.product.deleteMany({ where: { slug: { notIn: products.map((p) => p.slug) } } });
    const emptied = await prisma.category.deleteMany({ where: { slug: { notIn: categories.map((c) => c.slug) }, products: { none: {} } } });
    console.log(`Reset: ${gone.count} produit(s) et ${emptied.count} catégorie(s) supprimés`);
  }

  for (const [i, p] of products.entries()) {
    const categoryName = categories.find((c) => c.slug === p.category)!.name;
    const specs = [["Marque", p.brand], ["Référence", p.reference], ["Catégorie", categoryName], ...p.specs];
    // Prices and quantities are only written on creation: re-running the seed must not overwrite edits made in /admin.
    const base = {
      name: p.name, brand: p.brand, short: p.short, description: p.description, image: imageUrl("products", p.slug, `/products/${p.slug}.svg`),
      rating: "0", featured: !!p.featured, sortOrder: i, specs, categoryId: cats.get(p.category)!, reference: p.reference,
    };
    const money = { price: p.price.toFixed(3), oldPrice: p.oldPrice?.toFixed(3) ?? null, quantity: p.quantity, stock: stockFromQuantity(p.quantity) };
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: RESET ? { ...base, ...money } : base, // --reset-catalogue also restores demo prices and stock
      create: { slug: p.slug, ...base, ...money },
    });
  }

  const email = (process.env.ADMIN_EMAIL ?? "admin@solution-orthopedique.tn").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 10) throw new Error("Set ADMIN_PASSWORD (min. 10 characters) in apps/api/.env");
  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, name: "Administrateur", passwordHash: await bcrypt.hash(password, 12) },
  });
  console.log(`Seeded ${categories.length} categories, ${products.length} products, admin ${email}`);
}

main().finally(() => prisma.$disconnect());
