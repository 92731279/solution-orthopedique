import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

// Image affichée quand on partage le lien du site (WhatsApp, Facebook, LinkedIn…).
export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logo = `data:image/png;base64,${(await readFile(path.join(process.cwd(), "public", "logo.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "white", padding: 60 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={900} height={371} alt="" />
        <div style={{ marginTop: 36, fontSize: 40, fontWeight: 700, color: "#167045" }}>Matériels médicaux, orthopédie et parapharmacie</div>
        <div style={{ marginTop: 12, fontSize: 30, color: "#d62020" }}>Livraison en Tunisie · Paiement à la livraison</div>
      </div>
    ),
    size,
  );
}
