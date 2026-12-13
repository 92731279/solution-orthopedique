import { BadRequestException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { unlink, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

export type UploadedImage = { buffer: Buffer; size: number };

/** Where uploaded images live. Override with UPLOAD_DIR (e.g. a mounted volume in production). */
export const uploadDir = () => resolve(process.env.UPLOAD_DIR ?? join(process.cwd(), "uploads"));
export const ensureUploadDir = () => mkdirSync(uploadDir(), { recursive: true });

/** The real type is read from the file's first bytes, never from the name or the declared MIME type. */
function detectExtension(b: Buffer): "png" | "jpg" | "webp" | null {
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

export async function saveImage(file: UploadedImage | undefined): Promise<string> {
  if (!file?.buffer?.length) throw new BadRequestException("Aucun fichier reçu");
  if (file.size > MAX_IMAGE_BYTES) throw new BadRequestException("Image trop lourde (3 Mo maximum)");
  const ext = detectExtension(file.buffer);
  if (!ext) throw new BadRequestException("Format non pris en charge (JPG, PNG ou WebP)");
  ensureUploadDir();
  const name = `${randomUUID()}.${ext}`;
  await writeFile(join(uploadDir(), name), file.buffer);
  return `/uploads/${name}`;
}

/** Deletes a file that was uploaded through the admin; ignores any other kind of image path. */
export async function removeUpload(url: string | null | undefined): Promise<void> {
  if (!url?.startsWith("/uploads/")) return;
  try {
    await unlink(join(uploadDir(), basename(url)));
  } catch {
    /* already gone */
  }
}
