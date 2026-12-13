"""
Efface automatiquement le mot « GIMA » (logo rouge ET texte imprimé) avec une IA de retouche (LaMa), sans aucune retouche manuelle.

Installation (une seule fois, ~2 Go, PC sans carte graphique : OK, ~5 s par image) :
  py -3.11 -m pip install easyocr simple-lama-inpainting opencv-python numpy pillow
(le 1er lancement télécharge les modèles d'IA, il faut Internet)

Utilisation (mêmes dossiers que nettoyer_logos.py) :
  py -3.11 outils\\ia_effacer_gima.py --dossier a_verifier --projet . --codes 24073,25509,25559
Sans --codes, traite toutes les images du dossier.

Pour chaque image : l'OCR repère les mots « gima / gimaitaly » + le logo rouge (reconnaissance de forme), l'IA reconstruit le fond à leur place,
puis l'OCR re-vérifie. Si plus aucun « GIMA » : image installée (statut NETTOYEE_IA). Sinon : NON installée (A_RETRAVAILLER).
Comparez toujours avant_apres_ia\\<code>.jpg (gauche = avant, droite = après).
"""
import argparse, csv, json, sys
from pathlib import Path

try:
    import cv2, numpy as np
    import easyocr
    from PIL import Image
    from simple_lama_inpainting import SimpleLama
except ImportError as e:
    sys.exit(f"Module manquant ({e.name}). Installez : py -3.11 -m pip install easyocr simple-lama-inpainting opencv-python numpy pillow")

sys.path.insert(0, str(Path(__file__).parent))
from nettoyer_logos import modele, trouver_logos  # même détecteur de logo rouge

MOTS = ("gima", "gimaitaly", "gimaitaIy", "g1ma", "glma")


def boites_gima(ocr, im):
    """Rectangles (x0, y0, x1, y1) contenant « gima » (texte reconnu), à plusieurs rotations."""
    res = []
    for rot in (None, cv2.ROTATE_90_CLOCKWISE, cv2.ROTATE_90_COUNTERCLOCKWISE, cv2.ROTATE_180):
        img = im if rot is None else cv2.rotate(im, rot)
        for pts, txt, conf in ocr.readtext(img, detail=1, paragraph=False, low_text=0.3, text_threshold=0.5):
            if conf < 0.25 or not any(m in txt.lower().replace(" ", "") for m in MOTS):
                continue
            xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
            x0, y0, x1, y1 = min(xs), min(ys), max(xs), max(ys)
            H, W = img.shape[:2]
            # remet les coordonnées dans l'image d'origine
            if rot == cv2.ROTATE_90_CLOCKWISE:
                x0, y0, x1, y1 = y0, W - x1, y1, W - x0
            elif rot == cv2.ROTATE_90_COUNTERCLOCKWISE:
                x0, y0, x1, y1 = H - y1, x0, H - y0, x1
            elif rot == cv2.ROTATE_180:
                x0, y0, x1, y1 = W - x1, H - y1, W - x0, H - y0
            res.append((int(x0), int(y0), int(x1), int(y1)))
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dossier", required=True)
    ap.add_argument("--projet", required=True)
    ap.add_argument("--codes", default="")
    a = ap.parse_args()
    projet, dossier = Path(a.projet), Path(a.dossier)
    voulus = {c.strip() for c in a.codes.split(",") if c.strip()}
    img_json = projet / "apps/api/prisma/gima/images.json"
    imgs = json.loads(img_json.read_text(encoding="utf-8")) if img_json.exists() else {}
    ba = Path("avant_apres_ia"); ba.mkdir(exist_ok=True)
    print("Chargement des modèles d'IA (1re fois : téléchargement)...")
    ocr = easyocr.Reader(["en"], gpu=False, verbose=False)
    lama = SimpleLama()
    tpl = modele()
    rapport = []
    for f in sorted(dossier.glob("*_1.jp*g")):
        code = f.name.split("_")[0]
        if voulus and code not in voulus:
            continue
        im0 = cv2.imdecode(np.fromfile(str(f), np.uint8), cv2.IMREAD_COLOR)
        H, W = im0.shape[:2]
        zones = boites_gima(ocr, im0)
        zones += [(x, y, x + w, y + h) for x, y, w, h in trouver_logos(im0, tpl, 0.45)]
        if not zones:
            rapport.append((code, f.name, "AUCUN_GIMA_TROUVE")); print(code, "aucun GIMA trouvé"); continue
        mask = np.zeros((H, W), np.uint8)
        for x0, y0, x1, y1 in zones:
            p = max(4, int((y1 - y0) * 0.2))
            mask[max(y0 - p, 0):min(y1 + p, H), max(x0 - p, 0):min(x1 + p, W)] = 255
        out = lama(Image.fromarray(cv2.cvtColor(im0, cv2.COLOR_BGR2RGB)), Image.fromarray(mask).convert("L"))
        im = cv2.cvtColor(np.array(out), cv2.COLOR_RGB2BGR)
        im = cv2.resize(im, (W, H)) if im.shape[:2] != (H, W) else im
        reste = boites_gima(ocr, im) + [(x, y, x + w, y + h) for x, y, w, h in trouver_logos(im, tpl, 0.45)]
        statut = "A_RETRAVAILLER_RESTE_GIMA" if reste else "NETTOYEE_IA"
        ok, b = cv2.imencode(".jpg", np.hstack([im0, im]), [cv2.IMWRITE_JPEG_QUALITY, 80]); b.tofile(str(ba / f"{code}.jpg"))
        if statut == "NETTOYEE_IA":
            dst = projet / "apps/web/public/produits" / code / f"{code}_1.jpg"
            dst.parent.mkdir(parents=True, exist_ok=True)
            ok, b = cv2.imencode(".jpg", im, [cv2.IMWRITE_JPEG_QUALITY, 92]); b.tofile(str(dst))
            imgs[code] = [f"/produits/{code}/{code}_1.jpg"]
        rapport.append((code, f.name, statut)); print(code, statut)
    img_json.write_text(json.dumps(imgs, ensure_ascii=False, indent=0), encoding="utf-8")
    with open("rapport_ia.csv", "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh, delimiter=";"); w.writerow(["code", "fichier", "statut"]); w.writerows(rapport)
    print("\nRegardez avant_apres_ia\\, puis : npm run db:seed:catalogue -w apps/api, redémarrer l'API, vider apps\\web\\.next")


if __name__ == "__main__":
    main()
