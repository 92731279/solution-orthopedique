#!/usr/bin/env python3
"""Compare UNE catégorie racine de notre site avec la même catégorie sur gimaitaly.com (en direct).

  py -3.11 outils\\comparer_categorie.py --projet . --racine 1

Le script :
  1. lit la page d'accueil de GIMA et retrouve la catégorie racine qui correspond à la nôtre (par le nom anglais) ;
  2. parcourt la catégorie GIMA et toutes ses sous-catégories (avec les pages suivantes s'il y en a) et relève les codes produits ;
  3. ouvre la fiche de chaque produit GIMA (nom, nombre de photos, documents) ;
  4. compare avec notre catalogue (apps/api/prisma/gima/catalogue.json) et nos photos ;
  5. écrit rapport_comparaison_categorie_<n>.xlsx (feuilles : Résumé, Catégories, Produits, Différences).

Ce qui est signalé :
  - catégories vides (chez GIMA et chez nous), catégories qui n'existent que d'un côté ;
  - produits présents chez GIMA mais absents chez nous, et l'inverse ;
  - produits sans photo (chez GIMA, chez nous), nombre de photos différent, nom différent ;
  - produit rangé dans une autre sous-catégorie.
Rien n'est modifié dans le projet. Un fichier debug_gima_<id>.html est enregistré pour contrôle.
"""
import warnings
warnings.filterwarnings("ignore")
import argparse, difflib, html, json, re, sys, time, urllib.parse
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comparer_gima import get, analyser  # même méthode de lecture que le contrôle des produits
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter

BASE = "https://www.gimaitaly.com"
RE_CAT = re.compile(r"""href=["'](?:https?://www\.gimaitaly\.com)?(/catalogo/([a-z0-9\-]+?)-(\d+))(\?[^"']*)?["']""", re.I)
RE_PROD = re.compile(r"/Prodotti/(\d+)", re.I)


def norm(s):
    return re.sub(r"[^a-z0-9]+", " ", (s or "").lower()).strip()


def sim(a, b):
    return difflib.SequenceMatcher(None, norm(a), norm(b)).ratio()


def liens_categories(page):
    out = {}
    for m in RE_CAT.finditer(page):
        out[m.group(3)] = (m.group(2).replace("-", " "), m.group(1))
    return out


def pages_suivantes(page, chemin, base):
    """Liens de pagination de la même catégorie (?page=2, ?p=2, ?pag=2...)."""
    res = set()
    for m in re.finditer(r"""href=["']([^"']*)["']""", page):
        h = html.unescape(m.group(1))
        if chemin in h and "?" in h and re.search(r"(page|pag|p|start|offset)=\d+", h, re.I):
            res.add(h if h.startswith("http") else base + h)
    return res


def lire_categorie(url, chemin, globaux, debug_dir, cid, base):
    """Retourne (produits {code}, sous-catégories {id: (nom, chemin)}, nom, pages_lues)."""
    vus, a_lire = set(), [url]
    produits, souscats, nom, n = set(), {}, "", 0
    while a_lire and n < 60:
        u = a_lire.pop(0)
        if u in vus:
            continue
        vus.add(u)
        page = get(u)
        n += 1
        if not page:
            continue
        if n == 1:
            (debug_dir / f"debug_gima_{cid}.html").write_text(page, encoding="utf-8")
            m = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S | re.I)
            nom = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", m.group(1)))).strip() if m else ""
        produits |= set(RE_PROD.findall(page))
        for i, (n_, c_) in liens_categories(page).items():
            if i != cid and i not in globaux:
                souscats[i] = (n_, c_)
        a_lire += [p for p in pages_suivantes(page, chemin, base) if p not in vus]
        time.sleep(0.4)
    return produits, souscats, nom, n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--projet", default=".")
    ap.add_argument("--racine", type=int, default=1, help="numéro d'ordre (1 à 25) de la catégorie racine chez nous")
    ap.add_argument("--base", default=BASE)
    a = ap.parse_args()
    projet = Path(a.projet).resolve()
    gima = projet / "apps/api/prisma/gima"
    cat = json.load(open(gima / "catalogue.json", encoding="utf-8"))
    imgs = json.load(open(gima / "images.json", encoding="utf-8"))
    pub = projet / "apps/web/public"
    cats = {c["gimaId"]: c for c in cat["categories"]}
    roots = [c for c in cat["categories"] if c["parentGimaId"] is None]
    racine = roots[a.racine - 1]
    enfants = {}
    for c in cat["categories"]:
        enfants.setdefault(c["parentGimaId"], []).append(c["gimaId"])

    def arbre(i):
        return [i] + [x for e in enfants.get(i, []) for x in arbre(e)]

    nos_cats = arbre(racine["gimaId"])
    ens = set(nos_cats)
    nos_prod = {p["code"]: p for p in cat["products"] if ens & ({p["gimaCat"]} | set(p.get("extraCats", [])))}

    # 1. racine GIMA correspondante
    print("Lecture de la page d'accueil GIMA…")
    accueil = get(a.base + "/")
    if not accueil:
        sys.exit("Impossible d'ouvrir gimaitaly.com (site hors service ou connexion bloquée).")
    globaux = liens_categories(accueil)
    if not globaux:
        sys.exit("Aucune catégorie trouvée sur la page d'accueil : la structure du site a peut-être changé (envoie-moi debug_gima_accueil.html).")
    (projet / "debug_gima_accueil.html").write_text(accueil, encoding="utf-8")
    meilleur = max(globaux.items(), key=lambda kv: sim(kv[1][0], racine["nameEn"]))
    rid, (rnom, rchemin) = meilleur
    print(f"Catégorie GIMA retenue : {rnom} (id {rid}) pour « {racine['nameEn']} » (similarité {sim(rnom, racine['nameEn']):.2f})")

    # 2. parcours GIMA
    prod_gima, sous_gima, nom_racine, nb_pages = lire_categorie(a.base + rchemin, rchemin, set(globaux), projet, rid, a.base)
    arbre_gima = {rid: {"nom": nom_racine or rnom, "chemin": rchemin, "parent": None, "produits": set(prod_gima)}}
    file_ = [(i, v, rid) for i, v in sous_gima.items()]
    while file_:
        i, (n_, ch), parent = file_.pop(0)
        if i in arbre_gima:
            continue
        p_, s_, nom_, _ = lire_categorie(a.base + ch, ch, set(globaux) | set(arbre_gima), projet, i, a.base)
        arbre_gima[i] = {"nom": nom_ or n_, "chemin": ch, "parent": parent, "produits": p_}
        file_ += [(j, v, i) for j, v in s_.items() if j not in arbre_gima]
        print(f"  sous-catégorie {nom_ or n_} : {len(p_)} produit(s)")
    codes_gima = set().union(*[c["produits"] for c in arbre_gima.values()])
    print(f"GIMA : {len(arbre_gima)} catégorie(s), {len(codes_gima)} produit(s) distinct(s) ; nôtre : {len(nos_cats)} catégorie(s), {len(nos_prod)} produit(s)")

    # 3. fiches produits GIMA
    fiches = {}
    for k, code in enumerate(sorted(codes_gima | set(nos_prod))):
        fiches[code] = analyser(a.base, code)
        time.sleep(0.4)
        if (k + 1) % 10 == 0:
            print(f"  fiches lues : {k + 1}")

    # 4. comparaison catégories (une catégorie n'est « vide » que si elle ET ses sous-catégories n'ont aucun produit)
    def total_nous(i):
        e = set(arbre(i))
        return len({c for c, p in nos_prod.items() if e & ({p["gimaCat"]} | set(p.get("extraCats", [])))})

    def total_gima(j):
        ids, pile = set(), [j]
        while pile:
            x = pile.pop()
            ids.add(x)
            pile += [y for y, g in arbre_gima.items() if g["parent"] == x]
        return len(set().union(*[arbre_gima[y]["produits"] for y in ids]))

    lig_cat = []
    utilises = set()
    for i in nos_cats:
        c = cats[i]
        meil, sc = None, 0
        for j, g in arbre_gima.items():
            s = sim(g["nom"], c["nameEn"])
            if j not in utilises and s > sc:
                meil, sc = j, s
        propres = sum(1 for p in nos_prod.values() if p["gimaCat"] == i or i in p.get("extraCats", []))
        tn = total_nous(i)
        if meil is not None and sc >= 0.6:
            utilises.add(meil)
            g = arbre_gima[meil]
            tg = total_gima(meil)
            lig_cat.append({"catégorie (nous)": c["name"], "nom EN (nous)": c["nameEn"], "produits (nous)": propres,
                            "catégorie (GIMA)": g["nom"], "produits (GIMA)": len(g["produits"]),
                            "constat": "VIDE des deux côtés" if tn == 0 and tg == 0 else
                                       ("VIDE chez nous seulement" if tn == 0 else ("VIDE chez GIMA seulement" if tg == 0 else
                                       ("même nombre" if propres == len(g["produits"]) else "NOMBRE DIFFERENT")))})
        else:
            lig_cat.append({"catégorie (nous)": c["name"], "nom EN (nous)": c["nameEn"], "produits (nous)": propres,
                            "catégorie (GIMA)": "(introuvable)", "produits (GIMA)": "", "constat": "ABSENTE CHEZ GIMA" + (" · vide" if tn == 0 else "")})
    for j, g in arbre_gima.items():
        if j not in utilises:
            lig_cat.append({"catégorie (nous)": "(absente)", "nom EN (nous)": "", "produits (nous)": "", "catégorie (GIMA)": g["nom"],
                            "produits (GIMA)": len(g["produits"]), "constat": "ABSENTE CHEZ NOUS" + (" · vide" if total_gima(j) == 0 else "")})

    # 5. comparaison produits
    lig_prod, diff = [], []
    for code in sorted(codes_gima | set(nos_prod)):
        f = fiches.get(code)
        p = nos_prod.get(code)
        chez_gima = code in codes_gima
        photos_gima = (len(f["suffixes"]) if f else None)
        nos_f = imgs.get(code) or (p.get("images") if p else []) or []
        photos_nous = sum(1 for x in nos_f if (pub / x.lstrip("/")).exists()) if p else None
        probs = []
        if p and not chez_gima:
            probs.append("chez nous mais pas dans cette catégorie GIMA")
        if chez_gima and not p:
            probs.append("chez GIMA mais ABSENT chez nous")
        if f is None and chez_gima:
            probs.append("fiche GIMA illisible")
        if p and f and sim(f["nom"], p["nameEn"]) < 0.8:
            probs.append(f"nom différent (« {f['nom']} »)")
        if photos_gima == 0:
            probs.append("SANS PHOTO chez GIMA")
        if p and not photos_nous:
            probs.append("SANS PHOTO chez nous")
        if p and photos_gima and photos_nous and photos_nous != photos_gima:
            probs.append(f"photos : {photos_nous} chez nous / {photos_gima} chez GIMA")
        lig = {"code": code, "nom (GIMA)": f["nom"] if f else "", "nom (nous)": p["nameEn"] if p else "",
               "chez GIMA": "oui" if chez_gima else "non", "chez nous": "oui" if p else "non",
               "photos GIMA": photos_gima if photos_gima is not None else "", "photos nous": photos_nous if photos_nous is not None else "",
               "documents GIMA": len(f["docs"]) if f else "", "constat": " ; ".join(probs) or "identique",
               "page GIMA": f"{a.base}/Prodotti/{code}"}
        lig_prod.append(lig)
        if probs:
            diff.append(lig)

    # 6. Excel
    wb = Workbook()
    ws = wb.active
    ws.title = "Résumé"
    sans_photo_gima = [l["code"] for l in lig_prod if "SANS PHOTO chez GIMA" in l["constat"]]
    sans_photo_nous = [l["code"] for l in lig_prod if "SANS PHOTO chez nous" in l["constat"]]
    resume = [
        ("Catégorie racine", f"{racine['name']} / {racine['nameEn']}"),
        ("Catégorie GIMA", f"{arbre_gima[rid]['nom']} (id {rid}) – {a.base}{rchemin}"),
        ("Date du contrôle", datetime.now().strftime("%d/%m/%Y %H:%M")),
        ("Catégories : nous / GIMA", f"{len(nos_cats)} / {len(arbre_gima)}"),
        ("Produits distincts : nous / GIMA", f"{len(nos_prod)} / {len(codes_gima)}"),
        ("Catégories vides (nous)", ", ".join(l["catégorie (nous)"] for l in lig_cat if l["constat"].startswith("VIDE") and l["catégorie (nous)"] != "(absente)") or "aucune"),
        ("Catégories vides (GIMA)", ", ".join(l["catégorie (GIMA)"] for l in lig_cat if "vide" in l["constat"].lower() and l["catégorie (GIMA)"] not in ("(introuvable)",)) or "aucune"),
        ("Produits chez GIMA absents chez nous", ", ".join(l["code"] for l in lig_prod if l["chez nous"] == "non") or "aucun"),
        ("Produits chez nous absents de la catégorie GIMA", ", ".join(l["code"] for l in lig_prod if l["chez GIMA"] == "non") or "aucun"),
        ("Produits sans photo chez nous", ", ".join(sans_photo_nous) or "aucun"),
        ("Produits sans photo chez GIMA", ", ".join(sans_photo_gima) or "aucun"),
        ("Lignes de différences", len(diff)),
        ("Remarque", "Les photos portant le mot GIMA sont conservées telles quelles. Rien n'a été modifié dans le projet."),
    ]
    for r in resume:
        ws.append(r)
    ws.column_dimensions["A"].width = 46
    ws.column_dimensions["B"].width = 120
    for row in ws.iter_rows():
        row[0].font = Font(bold=True)

    def feuille(titre, rows):
        w = wb.create_sheet(titre)
        if not rows:
            w.append(["(aucune ligne)"])
            return
        cols = list(rows[0].keys())
        w.append(cols)
        for r in rows:
            w.append([r.get(c, "") for c in cols])
        for i, c in enumerate(cols, 1):
            w.cell(1, i).font = Font(bold=True, color="FFFFFF")
            w.cell(1, i).fill = PatternFill("solid", fgColor="0F5132")
            w.column_dimensions[get_column_letter(i)].width = 70 if c in ("constat", "page GIMA") else min(48, max(14, len(c) + 4))
        w.freeze_panes = "A2"
        w.auto_filter.ref = w.dimensions
    feuille("Catégories", lig_cat)
    feuille("Produits", lig_prod)
    feuille("Différences", diff)
    sortie = projet / f"rapport_comparaison_categorie_{a.racine}.xlsx"
    wb.save(sortie)
    print(f"\n{len(diff)} différence(s) relevée(s). Rapport : {sortie.name}")


if __name__ == "__main__":
    main()
