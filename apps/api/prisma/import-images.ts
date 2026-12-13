// Associe automatiquement les photos d'un dossier aux produits et catégories d'après leur NOM.
//   Usage :  npm run db:images -w apps/api -- [dossier]        (défaut : ./img à la racine du projet)
// Pour chaque photo reconnue : copie vers apps/web/public/{products|categories}/<slug>.<ext> et met à jour la base
// (celle indiquée par DATABASE_URL : locale ou Neon).
import "dotenv/config";
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { IMAGE_EXTS } from "./image-files";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const ROOT = resolve(__dirname, "..", "..", "..");
const SRC = resolve(process.argv[2] ?? join(ROOT, "img"));
const PUBLIC = join(ROOT, "apps", "web", "public");

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/×/g, "x").replace(/[^a-z0-9]+/g, " ").trim();

type Target = { kind: "products" | "categories"; slug: string; name: string };

function find(targets: Target[], key: string): Target | undefined {
  const exact = targets.filter((t) => norm(t.name) === key);
  if (exact.length === 1) return exact[0];
  // Tolérance : nom de fichier raccourci ou un peu plus long (une seule correspondance possible)
  const loose = targets.filter((t) => norm(t.name).startsWith(key) || key.startsWith(norm(t.name)));
  return loose.length === 1 ? loose[0] : undefined;
}

async function main() {
  if (!existsSync(SRC)) throw new Error(`Dossier introuvable : ${SRC}`);
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ select: { slug: true, name: true } }),
    prisma.category.findMany({ select: { slug: true, name: true } }),
  ]);
  // Les catégories d'abord : « Mobilier médical » ne doit pas être confondu avec un produit.
  const cats: Target[] = categories.map((c) => ({ kind: "categories", ...c }));
  const prods: Target[] = products.map((p) => ({ kind: "products", ...p }));
  console.log(`Dossier : ${SRC}\nBase : ${(process.env.DATABASE_URL ?? "").replace(/\/\/.*@/, "//***@").split("?")[0]}\n`);

  const done = new Set<string>();
  const unmatched: string[] = [];
  for (const file of readdirSync(SRC).sort()) {
    const ext = extname(file).slice(1).toLowerCase();
    if (!IMAGE_EXTS.includes(ext)) continue;
    const key = norm(file.slice(0, file.length - ext.length - 1));
    const target = find(cats, key) ?? find(prods, key);
    if (!target) { unmatched.push(file); continue; }
    if (done.has(`${target.kind}/${target.slug}`)) { console.log(`⚠ doublon ignoré : ${file} (déjà pris pour ${target.name})`); continue; }
    done.add(`${target.kind}/${target.slug}`);

    const dir = join(PUBLIC, target.kind);
    mkdirSync(dir, { recursive: true });
    // Une seule version par slug : on retire les anciennes photos d'une autre extension
    for (const e of IMAGE_EXTS) if (e !== ext) { rmSync(join(dir, `${target.slug}.${e}`), { force: true }); }
    copyFileSync(join(SRC, file), join(dir, `${target.slug}.${ext}`));
    const url = `/${target.kind}/${target.slug}.${ext}`;
    if (target.kind === "products") await prisma.product.update({ where: { slug: target.slug }, data: { image: url } });
    else await prisma.category.update({ where: { slug: target.slug }, data: { image: url } });
    console.log(`✓ ${file}  →  ${url}`);
  }

  const missing = [...prods, ...cats].filter((t) => !done.has(`${t.kind}/${t.slug}`));
  console.log(`\n${done.size} image(s) associée(s).`);
  if (unmatched.length) console.log(`Non reconnues (aucun produit/catégorie de ce nom) :\n  - ${unmatched.join("\n  - ")}`);
  if (missing.length) console.log(`Sans photo (visuel provisoire conservé) :\n  - ${missing.map((m) => m.name).join("\n  - ")}`);
}

main().finally(() => prisma.$disconnect());
