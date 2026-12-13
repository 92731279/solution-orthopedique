"""
Compare chaque produit de NOTRE site avec sa fiche sur gimaitaly.com et récupère les photos manquantes (autres angles).

  py -3.11 outils\\comparer_gima.py --projet . --limite 50                 (essai sur 50 produits : comparaison seule)
  py -3.11 outils\\comparer_gima.py --projet . --telecharger               (tout le catalogue + téléchargement des photos)
  py -3.11 outils\\comparer_gima.py --projet . --codes 24108,25529 --telecharger

Pour chaque code, le script ouvre https://www.gimaitaly.com/Prodotti/<code> et lit :
  - le nom officiel et les images de la galerie (image principale + vignettes a, b, c, d = autres angles) ;
  - les liens de téléchargement (catalogue, manuel...) ;
puis compare avec notre catalogue et nos photos :
  OK                    même produit, même photo principale, même nombre d'images
  ANGLES_MANQUANTS      GIMA a plus de photos que nous (avec --telecharger elles sont ajoutées : <code>_2.jpg, <code>_3.jpg...)
  PHOTO_DIFFERENTE      notre photo principale ne ressemble pas à celle de GIMA (à regarder !)
  SANS_PHOTO_CHEZ_NOUS  nous n'avons aucune photo (avec --telecharger : installée)
  NOM_DIFFERENT         le nom de la fiche GIMA diffère beaucoup du nôtre
  PAGE_INTROUVABLE      la fiche n'existe pas / n'est pas accessible
Les photos de GIMA sont gardées telles quelles (logo GIMA conservé). Rapport : comparaison_gima.csv (relancer = reprendre là où ça s'est arrêté).
Politesse : 2 requêtes simultanées max + pause, pour ne pas surcharger le site.
"""
import warnings
warnings.filterwarnings("ignore")
import argparse, csv, difflib, html, io, json, re, sys, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    Image = None

UA = {"User-Agent": "Mozilla/5.0 (compatible; SolutionOrthopedique-controle/1.0)"}


def get(url, binaire=False, essais=3):
    for k in range(essais):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                d = r.read()
                return d if binaire else d.decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code in (404, 410):
                return None
        except Exception:
            pass
        time.sleep(1.5 * (k + 1))
    return None


def analyser(base, code):
    page = get(f"{base}/Prodotti/{code}")
    if not page:
        return None
    m = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S | re.I) or re.search(r"<title[^>]*>(.*?)</title>", page, re.S | re.I)
    nom = html.unescape(re.sub(r"<[^>]+>", " ", m.group(1))).strip() if m else ""
    nom = re.sub(r"\s+", " ", nom)
    # images : prodotti/<taille>/<code>[_lettre].jpg
    trouves = re.findall(r"/images/prodotti/(thumb|medium|big)/(%s(?:_[a-z0-9]+)?)\.(?:jpg|jpeg|png)" % re.escape(code), page, re.I)
    suffixes = []
    for _taille, base_nom in trouves:
        s = base_nom[len(code):]
        if s not in suffixes:
            suffixes.append(s)
    suffixes.sort(key=lambda s: (s != "", s))      # '' (principale) d'abord, puis _a, _b...
    docs = sorted(set(re.findall(r"(?:href=[\"'])((?:https?://[^\"']*)?/Download/\d+/[^\"']+)", page)))
    return {"nom": nom, "suffixes": suffixes, "docs": docs}


def ahash(octets):
    if not Image:
        return None
    im = Image.open(io.BytesIO(octets)).convert("L").resize((8, 8))
    px = list(im.getdata()); moy = sum(px) / 64
    return sum(1 << i for i, p in enumerate(px) if p > moy)


def distance(a, b):
    return bin(a ^ b).count("1")


def telecharger_image(base, code, suf, ordre=("big", "medium", "thumb")):
    for taille in ordre:
        d = get(f"{base}/images/prodotti/{taille}/{code}{suf}.jpg", binaire=True, essais=2)
        if d and len(d) > 1500:
            return d, taille
    return None, None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--projet", default=".")
    ap.add_argument("--base", default="https://www.gimaitaly.com")
    ap.add_argument("--codes", default="")
    ap.add_argument("--limite", type=int, default=0)
    ap.add_argument("--telecharger", action="store_true")
    ap.add_argument("--pause", type=float, default=0.4)
    a = ap.parse_args()
    projet = Path(a.projet)
    cat = json.loads((projet / "apps/api/prisma/gima/catalogue.json").read_text(encoding="utf-8"))
    nos = {p["code"]: p for p in cat["products"]}
    f_img = projet / "apps/api/prisma/gima/images.json"
    imgs = json.loads(f_img.read_text(encoding="utf-8")) if f_img.exists() else {}
    pub = projet / "apps/web/public"
    codes = [c.strip() for c in a.codes.split(",") if c.strip()] or [c for c in nos if nos[c].get("source") != "pdf"]
    deja = {}
    cache = Path("comparaison_gima.csv")
    if cache.exists():
        with open(cache, encoding="utf-8-sig") as fh:
            for r in csv.DictReader(fh, delimiter=";"):
                deja[r["code"]] = r
    if not a.codes:                      # --codes explicite : on retraite même les produits déjà dans le rapport
        codes = [c for c in codes if c not in deja]
    if a.limite:
        codes = codes[: a.limite]
    print(f"{len(codes)} produits à contrôler ({len(deja)} déjà faits)")
    nouveau = not cache.exists()
    fh = open(cache, "a", encoding="utf-8-sig", newline="")
    w = csv.writer(fh, delimiter=";")
    if nouveau:
        w.writerow(["code", "statut", "nom_gima", "notre_nom", "similarite_nom", "photos_gima", "photos_chez_nous", "ecart_photo_principale", "photos_ajoutees", "documents_gima", "page"])

    def traiter(code):
        time.sleep(a.pause)
        info = analyser(a.base, code)
        url = f"{a.base}/Prodotti/{code}"
        p = nos[code]
        nom_n = p.get("nameEn") or p["name"]
        if not info:
            return [code, "PAGE_INTROUVABLE", "", nom_n, "", 0, len(imgs.get(code, [])), "", 0, 0, url]
        sim = round(difflib.SequenceMatcher(None, info["nom"].lower(), nom_n.lower()).ratio(), 2)
        chez = [u for u in imgs.get(code, []) if (pub / u.lstrip("/")).exists()]
        n_g = len(info["suffixes"])
        ecart = ""
        ajout = 0
        statut = "OK"
        if not chez:
            statut = "SANS_PHOTO_CHEZ_NOUS" if n_g else "SANS_PHOTO_NI_CHEZ_GIMA"
        else:
            ref, _ = telecharger_image(a.base, code, "", ("medium", "big")) if Image and "" in info["suffixes"] else (None, None)
            if ref:
                nous = (pub / chez[0].lstrip("/")).read_bytes()
                ha, hb = ahash(nous), ahash(ref)
                if ha is not None and hb is not None:
                    ecart = distance(ha, hb)
                    if ecart > 12:
                        statut = "PHOTO_DIFFERENTE"
            if statut == "OK" and n_g > len(chez):
                statut = "ANGLES_MANQUANTS"
        if statut == "OK" and sim < 0.35 and info["nom"]:
            statut = "NOM_DIFFERENT"
        if a.telecharger and info["suffixes"] and statut in ("ANGLES_MANQUANTS", "SANS_PHOTO_CHEZ_NOUS", "OK", "NOM_DIFFERENT"):
            dossier = pub / "produits" / code
            liste = list(chez)
            for suf in info["suffixes"]:
                if len(liste) >= len(info["suffixes"]) and chez:
                    break
                d, _t = telecharger_image(a.base, code, suf)
                if not d:
                    continue
                n = len(liste) + 1
                dossier.mkdir(parents=True, exist_ok=True)
                (dossier / f"{code}_{n}.jpg").write_bytes(d)
                liste.append(f"/produits/{code}/{code}_{n}.jpg"); ajout += 1
            if ajout:
                imgs[code] = liste
        return [code, statut, info["nom"], nom_n, sim, n_g, len(chez), ecart, ajout, len(info["docs"]), url]

    n = 0
    with ThreadPoolExecutor(2) as ex:
        for ligne in ex.map(traiter, codes):
            w.writerow(ligne); fh.flush(); n += 1
            if n % 50 == 0:
                print(f"  {n}/{len(codes)}", flush=True)
                if a.telecharger:
                    f_img.write_text(json.dumps(imgs, ensure_ascii=False, indent=0), encoding="utf-8")
    fh.close()
    if a.telecharger:
        f_img.write_text(json.dumps(imgs, ensure_ascii=False, indent=0), encoding="utf-8")
    from collections import Counter
    with open(cache, encoding="utf-8-sig") as fh2:
        c = Counter(r["statut"] for r in csv.DictReader(fh2, delimiter=";"))
    for k, v in c.most_common():
        print(f"{v:6d}  {k}")
    print("\nRapport : comparaison_gima.csv" + ("  puis : npm run db:seed:catalogue -w apps/api" if a.telecharger else ""))


if __name__ == "__main__":
    main()
