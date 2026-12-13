import { existsSync } from "node:fs";
import { join } from "node:path";

export const IMAGE_EXTS = ["webp", "jpg", "jpeg", "png", "avif"];
const PUBLIC = join(__dirname, "..", "..", "web", "public");

/** Retourne "/products/<slug>.<ext>" si une vraie photo existe dans apps/web/public, sinon le visuel provisoire. */
export function imageUrl(folder: "products" | "categories", slug: string, fallback: string): string {
  for (const ext of IMAGE_EXTS) {
    if (existsSync(join(PUBLIC, folder, `${slug}.${ext}`))) return `/${folder}/${slug}.${ext}`;
  }
  return fallback;
}
