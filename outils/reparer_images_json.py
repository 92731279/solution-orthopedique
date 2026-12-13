"""Retire de images.json les photos dont le fichier n'existe pas sur le disque (évite les images cassées).
   py -3.11 outils\\reparer_images_json.py --projet .      puis relancer le seed."""
import argparse, json
from pathlib import Path
ap = argparse.ArgumentParser(); ap.add_argument("--projet", default="."); a = ap.parse_args()
p = Path(a.projet); f = p / "apps/api/prisma/gima/images.json"; pub = p / "apps/web/public"
d = json.loads(f.read_text(encoding="utf-8")); out = {}; manque = 0
for code, lst in d.items():
    ok = [u for u in lst if (pub / u.lstrip("/")).exists()]
    manque += len(lst) - len(ok)
    if ok: out[code] = ok
f.write_text(json.dumps(out, ensure_ascii=False, indent=0), encoding="utf-8")
print(f"{len(d)} produits avant, {len(out)} après ; {manque} chemins de photos sans fichier retirés.")
