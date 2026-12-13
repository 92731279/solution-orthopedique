// Generates neutral placeholder images so the shop renders before real photos exist.
// Replace public/products/<slug>.svg (or change `image` in the DB) with your own pictures.
import { mkdirSync, writeFileSync } from "node:fs";

const products = {
  "stethoscope-dual": "Stéthoscope", "tensiometre-bras": "Tensiomètre", "thermometre-ir": "Thermomètre",
  "oxymetre-doigt": "Oxymètre", "fauteuil-pliant": "Fauteuil roulant", "deambulateur-alu": "Déambulateur",
  "lit-electrique": "Lit médicalisé", "gants-nitrile": "Gants nitrile", "masques-ffp2": "Masques FFP2",
};

const defs = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6f4ec"/><stop offset="1" stop-color="#e3efe6"/></linearGradient>
<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#167045"/><stop offset="1" stop-color="#5fb67a"/></linearGradient></defs>`;
const cross = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" fill="#fff" d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>`;

mkdirSync("public/products", { recursive: true });
for (const [slug, label] of Object.entries(products)) {
  writeFileSync(`public/products/${slug}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${defs}
<rect width="400" height="400" rx="32" fill="url(#g)"/><circle cx="200" cy="170" r="88" fill="url(#b)"/>${cross(146, 116, 4.5)}
<text x="200" y="320" text-anchor="middle" font-family="system-ui,sans-serif" font-size="26" font-weight="700" fill="#167045">${label}</text></svg>`);
}
writeFileSync("public/hero.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">${defs}
<rect width="800" height="600" fill="url(#g)"/><circle cx="400" cy="270" r="150" fill="url(#b)"/>${cross(310, 180, 7.5)}
<text x="400" y="500" text-anchor="middle" font-family="system-ui,sans-serif" font-size="40" font-weight="800" fill="#167045">Solution Orthopédique</text></svg>`);
console.log("Generated", Object.keys(products).length + 1, "placeholders");
