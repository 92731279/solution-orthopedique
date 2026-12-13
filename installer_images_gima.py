"""
Installe les images GIMA téléchargées (dossier images_gima) dans le projet.

  py -3.11 -m pip install pillow numpy opencv-python
  py -3.11 installer_images_gima.py --images "C:\\...\\images_gima" --rapport rapport_images_gima.csv --reprise rapport_images_gima_reprise.csv --projet "C:\\...\\solution-orthopedique"

Ce que fait le script (rien n'est supprimé, rien n'est écrasé) :
  1. associe chaque code du catalogue à son fichier image (les rapports de téléchargement) ;
  2. ignore les « picture_nd.jpg » (image absente chez GIMA) : le produit gardera le logo de la boutique ;
  3. ne touche pas aux 284 codes déjà installés et contrôlés ;
  4. copie chaque image en apps/web/public/produits/<code>/<code>_1.jpg (JPEG, fond conservé) ;
  5. met de côté dans « a_verifier » toute image où une bannière rouge/blanche (logo GIMA) est détectée : elle n'est PAS installée ;
  6. met à jour apps/api/prisma/gima/images.json et écrit rapport_installation.csv.
"""
import argparse, csv, json, os, shutil, sys
from pathlib import Path

try:
    import cv2, numpy as np
    from PIL import Image
except ImportError:
    sys.exit("Installez d'abord : py -3.11 -m pip install pillow numpy opencv-python")


def lire_csv(p):
    txt = Path(p).read_text(encoding="utf-8-sig")
    return list(csv.DictReader(txt.splitlines(), delimiter=";" if txt.count(";") > txt.count(",") else ","))


def banniere_rouge(path):
    """True si l'image contient une bannière rouge à texte blanc (logo GIMA)."""
    im = cv2.imdecode(np.fromfile(str(path), dtype=np.uint8), cv2.IMREAD_COLOR)
    if im is None:
        return False
    H, W = im.shape[:2]
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    m = (((hsv[..., 0] < 8) | (hsv[..., 0] > 172)) & (hsv[..., 1] > 140) & (hsv[..., 2] > 120)).astype(np.uint8)
    md = cv2.dilate(m, np.ones((9, 9), np.uint8))
    n, _, st, _ = cv2.connectedComponentsWithStats(md)
    for i in range(1, n):
        x, y, w, h, _a = st[i]
        if w < 30 or h < 8 or w > W * 0.7 or not 2.2 < w / h < 7:
            continue
        red = m[y:y + h, x:x + w].mean()
        white = ((hsv[y:y + h, x:x + w, 1] < 40) & (hsv[y:y + h, x:x + w, 2] > 200)).mean()
        if red > 0.25 and white > 0.12:
            return True
    return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--images", required=True)
    ap.add_argument("--rapport", required=True)
    ap.add_argument("--reprise")
    ap.add_argument("--projet", required=True)
    a = ap.parse_args()
    projet = Path(a.projet)
    cat = json.loads((projet / "apps/api/prisma/gima/catalogue.json").read_text(encoding="utf-8"))
    codes = [p["code"] for p in cat["products"]]
    out_dir = projet / "apps/web/public/produits"
    img_json = projet / "apps/api/prisma/gima/images.json"
    imgs = json.loads(img_json.read_text(encoding="utf-8")) if img_json.exists() else {}
    verif = Path("a_verifier"); verif.mkdir(exist_ok=True)

    fichiers = {}  # code -> nom de fichier
    for rows in (lire_csv(a.rapport), lire_csv(a.reprise) if a.reprise else []):
        for r in rows:
            f = (r.get("Filename") or "").strip()
            if r.get("Status") == "TELECHARGEE" and f and f.lower() != "picture_nd.jpg":
                fichiers[r["SKU"].strip()] = f
    index = {p.name.lower(): p for p in Path(a.images).iterdir() if p.is_file()}
    # Le téléchargement a enregistré chaque image sous le code du produit (23514.jpg), même pour les photos de groupe (23510-14.jpg)
    par_code = {}
    for p in index.values():
        par_code.setdefault(p.stem.lower(), p)
    usage = {}
    for c, f in fichiers.items():
        usage[f.lower()] = usage.get(f.lower(), 0) + 1

    rapport = []
    for c in codes:
        f = fichiers.get(c)
        if c in imgs and imgs[c]:
            rapport.append((c, "", "DEJA_INSTALLEE")); continue
        if not f:
            rapport.append((c, "", "SANS_IMAGE_CHEZ_GIMA")); continue
        src = par_code.get(c.lower()) or index.get(f.lower())
        if not src:
            rapport.append((c, f, "FICHIER_ABSENT_DU_DOSSIER")); continue
        try:
            with Image.open(src) as im:
                im = im.convert("RGB")
                if min(im.size) < 60:
                    rapport.append((c, f, "TROP_PETITE")); continue
                tmp = verif / f"{c}_1.jpg"
                im.save(tmp, "JPEG", quality=92)
        except Exception as e:
            rapport.append((c, f, f"ILLISIBLE {e}")); continue
        if banniere_rouge(tmp):
            rapport.append((c, f, "A_VERIFIER_LOGO")); continue  # reste dans a_verifier
        dst = out_dir / c / f"{c}_1.jpg"
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(tmp), dst)
        imgs[c] = [f"/produits/{c}/{c}_1.jpg"]
        rapport.append((c, f, "PHOTO_PARTAGEE" if usage[f.lower()] > 1 else "INSTALLEE"))

    img_json.write_text(json.dumps(imgs, ensure_ascii=False, indent=0), encoding="utf-8")
    with open("rapport_installation.csv", "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh, delimiter=";"); w.writerow(["code", "fichier", "statut"]); w.writerows(rapport)
    from collections import Counter
    for k, v in Counter(r[2].split()[0] for r in rapport).most_common():
        print(f"{v:6d}  {k}")
    print("\nEnsuite : npm run db:seed:catalogue -w apps/api   (puis relancer l'API et vider apps\\web\\.next)")


if __name__ == "__main__":
    main()
