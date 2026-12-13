import { NextResponse } from "next/server";
import { getProducts } from "@/lib/api";
import { categoryName, categorySearchNames, productName, productSearchNames } from "@/lib/catalog-i18n";
import { getLang } from "@/lib/i18n-server";

/** Retire accents / diacritiques arabes et met en minuscules : « Thermomètre » == « thermometre ». */
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ًͯ-ٰٟ]/g, "").toLowerCase().trim();

export async function GET(req: Request) {
  const raw = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 60);
  const q = norm(raw);
  if (q.length < 2) return NextResponse.json({ results: [] });
  const lang = await getLang();
  let all;
  try { all = await getProducts({ q: raw, limit: 24 }); } catch { return NextResponse.json({ results: [] }, { status: 503 }); }
  const words = q.split(/\s+/);
  const scored = all
    .filter((p) => p.isActive !== false)
    .map((p) => {
      const names = norm([p.name, ...productSearchNames(p.slug)].join(" "));
      const rest = norm([p.brand, p.categoryName, p.reference, p.short, ...categorySearchNames(p.category)].join(" "));
      if (!words.every((w) => names.includes(w) || rest.includes(w))) return null;
      // Un nom qui commence par la requête passe devant, puis un nom qui la contient, puis le reste.
      const score = names.startsWith(q) ? 0 : words.every((w) => names.includes(w)) ? 1 : 2;
      return { p, score };
    })
    .filter((x): x is { p: (typeof all)[number]; score: number } => x !== null)
    .sort((a, b) => a.score - b.score)
    .slice(0, 6);
  return NextResponse.json({
    results: scored.map(({ p }) => ({
      slug: p.slug, name: productName(lang, p.slug, p.name), brand: p.brand, category: categoryName(lang, p.category, p.categoryName),
      price: p.price, image: p.image,
    })),
  });
}
