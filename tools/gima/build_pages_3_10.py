#!/usr/bin/env python3
"""Étape 2 : transforme les pages 3 à 10 du catalogue GIMA 2026-27 en données structurées (JSON + Excel).
Les libellés viennent du catalogue (anglais) ; les textes français sont une traduction à valider
contre la version française de gimaitaly.com. Rien n'est inventé : un champ inconnu reste vide.
Usage : python3 build_pages_3_10.py   ->  écrit ../../apps/api/prisma/gima/pages-3-10.json et un .xlsx"""
import json, re, pathlib

OUT = pathlib.Path(__file__).resolve().parents[2] / "apps/api/prisma/gima"
OUT.mkdir(parents=True, exist_ok=True)
CAT_PDF = "https://www.gimaitaly.com/documenti/1033/cataloghi/GIMA_International_Catalogue_2027_LR_ENG.pdf"
IMG = "https://www.gimaitaly.com/images/prodotti/big/{code}.jpg"

# ---------- Catégories (niveau 1 > niveau 2). À aligner sur l'arborescence de gimaitaly.com ----------
C_TEST = "Tests diagnostiques et laboratoire"
C_INST = "Instruments chirurgicaux et inox"
C_SOIN = "Soins et pharmacie"

# ---------- Traduction des libellés d'instruments (catalogue EN -> FR) ----------
STEM = [
    ("Iridectomy and ligatures scissors", "Ciseaux à iridectomie et ligatures"), ("Iris thin scissors", "Ciseaux iris fins"),
    ("Mayo dissecting scissors", "Ciseaux à dissection Mayo"), ("Mayo TC durotip thin scissors", "Ciseaux Mayo TC Durotip fins"),
    ("Mayo TC durotip scissors", "Ciseaux Mayo TC Durotip"), ("Mayo scissors", "Ciseaux Mayo"),
    ("Baby metzenbaum TC durotip scissors", "Ciseaux Baby-Metzenbaum TC Durotip"), ("Metzenbaum TC durotip thin scissors", "Ciseaux Metzenbaum TC Durotip fins"),
    ("Metzenbaum TC durotip scissors", "Ciseaux Metzenbaum TC Durotip"), ("Metzenbaum scissors", "Ciseaux Metzenbaum"),
    ("Spencer suture scissors", "Ciseaux à sutures Spencer"), ("Surgical scissors", "Ciseaux chirurgicaux"),
    ("Hegar-mayo TC durogrip needle holder", "Porte-aiguille Hegar-Mayo TC Durogrip"), ("Hegar-olsen TC durogrip needle holder", "Porte-aiguille Hegar-Olsen TC Durogrip"),
    ("Mathieu tc durogrip needle holder", "Porte-aiguille Mathieu TC Durogrip"), ("Castroviejo TC durogrip needle holder", "Porte-aiguille Castroviejo TC Durogrip"),
    ("Baby-crile-wood TC durogrip needle holder", "Porte-aiguille Baby-Crile-Wood TC Durogrip"), ("Crile-wood TC durogrip needle holder", "Porte-aiguille Crile-Wood TC Durogrip"),
    ("Hegar-mayo needle holder", "Porte-aiguille Hegar-Mayo"), ("Hegar-olsen needle holder", "Porte-aiguille Hegar-Olsen"), ("Mathieu needle holder", "Porte-aiguille Mathieu"),
    ("Adson dissecting thin forceps", "Pince à disséquer Adson fine"), ("Adson dissecting forceps knurled", "Pince à disséquer Adson striée"),
    ("Adson forceps", "Pince Adson"), ("Dissection forceps", "Pince à disséquer"), ("De bakey forceps", "Pince DeBakey"),
    ("Foerster-ballenger clamp", "Pince de Foerster-Ballenger"), ("Champ bernhard clamp", "Pince à champs Bernhard"),
    ("Buttoned towel clamp", "Pince à champs à boutons"), ("Backhaus towel clamp", "Pince à champs Backhaus"),
    ("Hartmann mosquito hemostatic forceps", "Pince hémostatique Hartmann mosquito"), ("Micro-halsted hemostatic forceps", "Pince hémostatique micro-Halsted"),
    ("Halsted mosquito hemostatic forceps", "Pince hémostatique Halsted mosquito"), ("Halsted hemostatic forceps", "Pince hémostatique Halsted"),
    ("Kelly hemostatic forceps", "Pince hémostatique Kelly"), ("Crile hemostatic forceps", "Pince hémostatique Crile"), ("Kocher hemostatic forceps", "Pince hémostatique Kocher"),
]
MOD = {"straight": "droit", "curved": "courbe", "blunt/blunt": "mousse/mousse", "sharp/sharp": "pointu/pointu", "sharp/blunt": "pointu/mousse", "blunt": "mousse", "sharp": "pointu", "1x2 teeth": "1x2 dents"}

def fr_instrument(raw: str):
    parts = [p.strip() for p in raw.split(" - ")]
    head, mods = parts[0], parts[1:]
    ref = ""
    if mods and re.fullmatch(r"[A-Za-z]{2}\d{3}r", mods[-1], re.I): ref = mods.pop().upper()
    # cas « De bakey forceps 1.5 mm - 15 cm - fb411r » : le calibre colle au nom
    m = re.match(r"(De bakey forceps) (.+)", head, re.I)
    if m: head, mods = m.group(1), [m.group(2)] + mods
    fr = next((v for k, v in STEM if head.lower().replace("-", "-") == k.lower()), None)
    assert fr, f"stem inconnu : {head!r}"
    out = [fr] + [MOD.get(x.lower(), x) for x in mods]
    length = next((x for x in mods if re.search(r"\bcm\b", x)), "")
    return " – ".join(out), ref, length

def paras(*s): return "\n\n".join(s)

# ---------- Familles de produits ----------
# items : (code, libellé FR du produit, conditionnement, {attributs variables})
F = []
def fam(key, title, brand, cat, page, desc, items, specs=(), cls="", maker="", ce="", features=(), notes="", name_mode="suffix", expert=False):
    F.append(dict(key=key, title=title, brand=brand, cat=cat, page=page, desc=desc, items=items, specs=list(specs), cls=cls, maker=maker or ("Gima S.p.A." if brand == "GIMA" else brand), ce=ce, features=list(features), notes=notes, name_mode=name_mode))

# ===== PAGE 3 =====
fam("gimacare-moniteur", "Moniteur multiparamètres GIMACARE – 7 paramètres", "GIMA", [C_TEST, "Glycémie et multiparamètres"], 3,
    "Appareil de diagnostic 7 en 1 pour l'autosurveillance périodique de plusieurs facteurs de risque : glycémie, β-cétones, lactate, cholestérol total, triglycérides, acide urique et hémoglobine. Usage professionnel et à domicile. Résultats en 5 secondes.",
    [("24128", "Moniteur multiparamètres GIMACARE – 7 paramètres – GB, FR, IT, ES", "", {})],
    specs=[("Alerte cétones", "Oui"), ("Moyennes journalières", "7, 14, 21, 28, 60, 90 jours (glycémie)"), ("Alarmes", "4 alarmes quotidiennes"), ("Mémoire", "1 000 mesures"), ("Connexion", "Bluetooth (application ProCheck)"), ("Alimentation", "2 piles AAA 1,5 V"), ("Dimensions – poids", "102,5 x 56,9 x 21,8 mm – 57 g (sans piles)"), ("Glycémie", "10-800 mg/dL – 5 s – 0,5 µl"), ("Cétone", "0,1-8,0 mmol/L – 10 s – 0,8 µl"), ("Lactate", "0,3-22 mmol/L – 5 s – 0,8 µl"), ("Cholestérol", "100-400 mg/dL – 60 s – 3,0 µl"), ("Triglycérides", "70-600 mg/dL – 60 s – 3,0 µl"), ("Acide urique", "3-20 mg/dL – 15 s – 0,5 µl"), ("Hémoglobine", "6,8-24 g/dL – 10 s – 0,5 µl")],
    features=["Reconnaissance automatique de la bandelette", "Connexion Bluetooth à l'application ProCheck", "3 voyants colorés (guidage, résultat dans la cible / hors cible)", "Contrôle qualité automatique", "Marqueur avant/après repas", "Éjecteur de bandelette", "Rappel de péremption des bandelettes"],
    notes="Fourni avec autopiqueur, 10 lancettes stériles, guide, étui et manuel GB, FR, IT, ES. Bandelettes non incluses.")
strip_items = [("24132", "Bandelettes glycémie", "flacon de 50"), ("24133", "Bandelettes cétones", "flacon de 25"), ("24134", "Bandelettes lactate", "flacon de 25"), ("24135", "Bandelettes cholestérol", "flacon de 25"), ("24136", "Bandelettes acide urique", "flacon de 25"), ("24137", "Bandelettes hémoglobine", "flacon de 25"), ("24138", "Bandelettes triglycérides", "flacon de 25")]
fam("gimacare-bandelettes", "Bandelettes pour GIMACARE", "GIMA", [C_TEST, "Glycémie et multiparamètres"], 3, "Bandelettes en flacon pour le moniteur multiparamètres GIMACARE 24128. Boîte et manuel multilingues : GB, FR*, IT, ES (*manuel sur demande).",
    [(c, n, p, {}) for c, n, p in strip_items])
fam("gimacare-controle", "Solutions de contrôle pour GIMACARE", "GIMA", [C_TEST, "Glycémie et multiparamètres"], 3, "Solutions de contrôle pour le moniteur multiparamètres GIMACARE 24128.",
    [(c, n, "1", {}) for c, n in [("24139", "Solution de contrôle glycémie"), ("24140", "Solution de contrôle cétones"), ("24141", "Solution de contrôle lactate"), ("24142", "Solution de contrôle cholestérol"), ("24143", "Solution de contrôle acide urique"), ("24144", "Solution de contrôle hémoglobine")]])
fam("lancettes", "Lancettes stériles", "GIMA", [C_TEST, "Lancettes et autopiqueurs"], 3, "Lancettes stériles pour autopiqueur, sachet de 100.",
    [("23916", "Lancettes 28G – stériles", "sachet de 100", {"Calibre": "28G"}), ("23918", "Lancettes 30G – stériles", "sachet de 100", {"Calibre": "30G"}), ("23921", "Lancettes 32G – stériles", "sachet de 100", {"Calibre": "32G"})])
fam("pile-aaa", "Pile alcaline AAA", "GIMA", [C_TEST, "Glycémie et multiparamètres"], 3, "Piles alcalines AAA pour appareils de diagnostic.", [("32200", "Pile alcaline AAA", "boîte de 4", {})])
drug = [("24553", 6, "MOP -, COC 150, THC 50, AMP 500, MET 500, PCP 25, OPI 2000"), ("24554", 8, ""), ("24556", 10, ""), ("24557", 12, ""), ("24559", 16, "")]
fam("tests-drogues", "Tests multi-drogues – urine", "GIMA", [C_TEST, "Tests de dépistage de drogues"], 3,
    "Panel de tests rapides par immunochromatographie pour la détection qualitative de plusieurs drogues et métabolites dans l'urine humaine. Résultats en 5 minutes. Usage professionnel. Boîte et manuel multilingues : GB, FR, IT, ES, PT, DE, SE, PL, HU, RO, GR, arabe.",
    [(c, f"Test multi-drogues – {n} drogues – urine", "", {"Nombre de drogues": str(n)}) for c, n, _ in drug],
    features=["Détection qualitative par immunochromatographie", "Résultats en 5 minutes", "Seuils (cut-off) et durées de détection : voir le tableau du catalogue"])

# ===== PAGE 4 =====
fam("gima-glucometre-mmol", "Glucomètre GIMA – mmol/L", "GIMA", [C_TEST, "Glycémie et multiparamètres"], 4,
    "Glucomètres précis et fiables pour l'autosurveillance et l'usage professionnel, conformes ISO 15197:2013 / EN ISO 15197:2015 (technologie GDH-FAD, avec Acon). Disponibles en appareil avec autopiqueur ou en kit complet : 10 bandelettes, solution de contrôle, 10 lancettes stériles, autopiqueur, embout transparent, étui et manuel.",
    [("24102", "Kit glucomètre – FR, IT, DE, LV, EE, FI", "", {"Langues": "FR, IT, DE, LV, EE, FI"}), ("24103", "Kit glucomètre – GB, NL, SI, LT, HU, BG", "", {"Langues": "GB, NL, SI, LT, HU, BG"}), ("24104", "Kit glucomètre – RO, DK, SE, CZ, HR, arabe", "", {"Langues": "RO, DK, SE, CZ, HR, arabe"})],
    specs=[("Unité", "mmol/L"), ("Technologie", "Biocapteur électrochimique, glucose déshydrogénase (GDH-FAD)"), ("Calibration", "Sans codage"), ("Temps de mesure", "5 secondes"), ("Échantillon", "0,6 µL – sang total frais (capillaire, veineux, néonatal)"), ("Sites de test", "Bout du doigt, avant-bras, paume"), ("Hématocrite", "10-70 %"), ("Mémoire", "1 000 résultats avec date et heure"), ("Moyennes", "7, 14, 30, 60, 90 jours"), ("Alimentation", "2 piles CR2032 3,0 V – 3 000 mesures"), ("Arrêt automatique", "2 minutes après la dernière action"), ("Transfert de données", "Câble USB (en option)")],
    features=["Sans codage", "Détection d'échantillon insuffisant", "Éjecteur de bandelette (évite la contamination croisée)", "Marqueur avant/après repas", "Grand écran lisible"])
fam("gima-glucometre-mgdl", "Glucomètre GIMA – mg/dL", "GIMA", [C_TEST, "Glycémie et multiparamètres"], 4,
    "Glucomètres GIMA en mg/dL, avec autopiqueur ou en kit complet. Garantie 5 ans sur les références 24103, 24108, 24109, 24110, 24112, 24114. La version Bluetooth (24114) transmet les données vers les plateformes de gestion.",
    [("24108", "Glucomètre avec autopiqueur – GB, IT, SE, FI", "", {"Langues": "GB, IT, SE, FI"}), ("24109", "Glucomètre avec autopiqueur – GB, FR, IT, ES, PT, DE", "", {"Langues": "GB, FR, IT, ES, PT, DE"}), ("24110", "Kit glucomètre – GB, FR, IT, ES, PT, DE", "", {"Langues": "GB, FR, IT, ES, PT, DE"}), ("24111", "Kit glucomètre – IT, DE, GR, arabe", "", {"Langues": "IT, DE, GR, arabe"}), ("24112", "Kit glucomètre – GB, IT, PL, HU, RO, GR", "", {"Langues": "GB, IT, PL, HU, RO, GR"}), ("24114", "Kit glucomètre avec Bluetooth – GB, FR, IT, ES, PT, DE", "", {"Langues": "GB, FR, IT, ES, PT, DE"})],
    specs=[("Unité", "mg/dL"), ("Temps de mesure", "5 secondes"), ("Échantillon", "0,6 µL"), ("Mémoire", "1 000 résultats"), ("Alimentation", "2 piles CR2032 3,0 V")])
fam("gima-glucometre-accessoires", "Accessoires et consommables pour glucomètre GIMA", "GIMA", [C_TEST, "Glycémie et multiparamètres"], 4,
    "Bandelettes, solution de contrôle, autopiqueur et câble USB pour les glucomètres GIMA. Durée de conservation maximale : flacon fermé 24 mois, flacon ouvert 18 mois.",
    [("24118", "Bandelettes glycémie – GB, FR, IT, ES, SI, BG", "boîte de 25", {}), ("24119", "Bandelettes glycémie – GB, FR, IT, ES, DE, LT", "boîte de 50", {}), ("24122", "Bandelettes glycémie – PT, NL, SE, CZ, RO, GR", "boîte de 50", {}), ("24123", "Bandelettes glycémie – PL, DK, FI, HU, HR, arabe", "boîte de 50", {}), ("24120", "Bandelettes glycémie – GB, FR, IT, ES, EE, LV", "boîte de 100", {}), ("24121", "Solution de contrôle – GB, FR, IT, ES", "", {}), ("23919", "Autopiqueur", "", {}), ("24125", "Câble USB glucomètre – PC", "", {})])

# ===== PAGE 5 =====
fam("microscopes-led", "Microscopes biologiques LED", "GIMA", [C_TEST, "Microscopes"], 5,
    "Microscopes biologiques pour l'observation et l'analyse d'échantillons : établissements médicaux et sanitaires, laboratoires, instituts, universités et enseignement. Lumière LED à intensité réglable, tourelle à 4 objectifs, 100-240 V.",
    [("31010", "Microscope biologique LED 40-1000X", "", {"Grossissement": "40-1000X"}), ("31011", "Microscope biologique LED 40-1600X", "", {"Grossissement": "40-1600X"})],
    specs=[("Oculaires", "WF10X (31011 : WF10X / WF16)"), ("Objectifs", "Achromatiques 4X, 10X, 40X, 100X (huile)"), ("Condenseur", "Abbe NA 1,25 avec diaphragme et filtre"), ("Mise au point", "Coaxiale macro/micro"), ("Éclairage", "LED, intensité réglable"), ("Alimentation", "100-240 V")])
fam("microscope-ampoule", "Ampoule de rechange pour microscopes 31010-31011", "GIMA", [C_TEST, "Microscopes"], 5, "Ampoule de rechange pour les microscopes biologiques LED 31010 et 31011.", [("31015", "Ampoule de rechange pour 31010-31011", "", {})])
fam("catheter-urinaire-silicone", "Étuis péniens en silicone auto-adhésifs", "GIMA", [C_SOIN, "Incontinence et urologie"], 5,
    "Étui pénien externe en silicone 100 % ultra-mince avec plateau, sans latex. Bande adhésive intégrée (adhésif acrylique), entonnoir anti-pliure compatible avec tous les types de collecteurs. Emballé individuellement, boîte de 30. Notice et étiquette multilingues.",
    [("28735", "Étui pénien avec plateau – Ø 24 mm – taille S", "boîte de 30", {"Diamètre": "24 mm", "Taille": "S"}), ("28736", "Étui pénien avec plateau – Ø 28 mm – taille M", "boîte de 30", {"Diamètre": "28 mm", "Taille": "M"}), ("28737", "Étui pénien avec plateau – Ø 31 mm – taille M/L", "boîte de 30", {"Diamètre": "31 mm", "Taille": "M/L"}), ("28738", "Étui pénien avec plateau – Ø 35 mm – taille L", "boîte de 30", {"Diamètre": "35 mm", "Taille": "L"}), ("28739", "Étui pénien avec plateau – Ø 40 mm – taille XL", "boîte de 30", {"Diamètre": "40 mm", "Taille": "XL"})],
    features=["100 % silicone, sans latex", "Bande adhésive intégrée", "Plateau intégré (les extrémités adhésives ne collent pas)", "Entonnoir anti-pliure"])
fam("urilyzer", "Analyseur d'urine URILYZER® 500 PRO avec imprimante", "Analyticon", [C_TEST, "Analyse d'urine"], 5,
    "Analyseur de bandelettes urinaires semi-automatique et compact, chargement continu, jusqu'à 500 tests/heure. Imprimante thermique intégrée, protocoles LIS2 (ASTM+) et HL7, gestion du contrôle qualité personnalisable. À utiliser avec les bandelettes 24062, 24063, 24064. Logiciel GB, FR, IT, ES, PT, DE, NL, PL, HU, RO, SE, GR, RU.",
    [("24050", "Analyseur d'urine URILYZER® 500 PRO avec imprimante", "", {})],
    specs=[("Méthode de mesure", "Photomètre à réflectance, 4 longueurs d'onde (505, 530, 620, 660 nm)"), ("Paramètres", "Bilirubine, urobilinogène, cétones, acide ascorbique, glucose, protéines, sang, pH, nitrite, leucocytes, densité"), ("Cadence", "Jusqu'à 500 tests/heure"), ("Mémoire", "5 000 tests patients / 5 000 contrôles qualité"), ("Écran", "LCD VGA tactile capacitif 5,7\""), ("Interfaces", "RS232, USB A, USB B, PS2, Ethernet"), ("Alimentation", "12 V DC / 5 A"), ("Dimensions – poids", "300 x 300 x h180 mm – 6,5 kg")], maker="Analyticon")
fam("urilyzer-accessoires", "Accessoires pour analyseur URILYZER® 500 PRO", "Analyticon", [C_TEST, "Analyse d'urine"], 5, "Papier thermique et solution de contrôle pour l'analyseur d'urine URILYZER® 500 PRO.",
    [("35674", "Papier thermique 57 mm x 25 m", "boîte de 20 rouleaux", {}), ("24055", "Solution de contrôle – 15 ml", "boîte de 2", {})], maker="Analyticon")

# ===== PAGE 6 : Aesculap (libellés générés depuis le catalogue) =====
RAW = {r["code"]: r["raw"] for r in json.load(open("/tmp/raw.json"))}
def inst(codes, key, title, cat2, page, desc, brand="Aesculap"):
    items = []
    for c in codes:
        name, ref, length = fr_instrument(RAW[c])
        items.append((c, name, "", {"Longueur": length, "Réf. fabricant": ref}))
    fam(key, title, brand, [C_INST, cat2], page, desc, items, maker="Aesculap (B. Braun)")
inst(["39101","39102","39110","39111","39114","39115","39120","39121","39122","39123","39130","39131","39132","39133","39140"], "aesculap-ciseaux", "Ciseaux chirurgicaux Aesculap", "Ciseaux", 6, "Ciseaux chirurgicaux Aesculap en acier inoxydable : iris, iridectomie, chirurgicaux, Mayo, Metzenbaum et à sutures Spencer.")
inst(["39160","39161","39162","39163","39170","39172","39174","39177","39220"], "aesculap-pinces-dissection", "Pinces à disséquer Aesculap", "Pinces et clamps", 6, "Pinces à disséquer (précelles) Aesculap : standard, Adson et DeBakey.")
inst(["39190","39191","39195","39196","39197","39200","39201","39205","39206","39210","39215","39216"], "aesculap-pinces-hemostatiques", "Pinces hémostatiques Aesculap", "Pinces et clamps", 6, "Pinces hémostatiques Aesculap : Hartmann, Halsted, Kelly, Crile et Kocher.")
inst(["39240","39245","39250","39251","39255"], "aesculap-clamps-champs", "Clamps et pinces à champs Aesculap", "Pinces et clamps", 6, "Pince de Foerster-Ballenger, pinces à champs Bernhard, Backhaus et à boutons.")
inst(["39280","39281","39285","39290","39291"], "aesculap-porte-aiguilles", "Porte-aiguilles Aesculap", "Porte-aiguilles", 6, "Porte-aiguilles Aesculap Hegar-Mayo, Hegar-Olsen et Mathieu.")

# ===== PAGE 7 =====
fam("garrots-rapides", "Garrots à libération rapide", "GIMA", [C_SOIN, "Garrots"], 7, "Garrot à usage à une main et à libération rapide, boucle ABS. Boîte multilingue : GB, FR, IT, ES, PT, DE, NL, DK, PL, SE, CZ, HU, GR, RO, HR.",
    [("25748", "Garrot rapide – bleu", "", {"Matière": "Spandex/Élasthanne", "Couleur": "Bleu"}), ("25749", "Garrot rapide – sans latex – vert", "", {"Matière": "Spandex/Élasthanne", "Couleur": "Vert"})],
    specs=[("Longueur", "45 cm"), ("Largeur", "2,5 cm"), ("Fermeture", "Usage à une main – libération rapide"), ("Origine", "Asie")])
trach = [("57671", "Canule de trachéotomie sans ballonnet – Ø 4,0 mm", "4.0"), ("57672", "Canule de trachéotomie sans ballonnet – Ø 4,5 mm", "4.5"), ("57673", "Canule de trachéotomie sans ballonnet – Ø 5,0 mm", "5.0"), ("57679", "Canule de trachéotomie avec ballonnet – Ø 6,0 mm", "6.0"), ("57680", "Canule de trachéotomie avec ballonnet – Ø 6,5 mm", "6.5"), ("57681", "Canule de trachéotomie avec ballonnet – Ø 7,0 mm", "7.0"), ("57682", "Canule de trachéotomie avec ballonnet – Ø 7,5 mm", "7.5"), ("57683", "Canule de trachéotomie avec ballonnet – Ø 8,0 mm", "8.0"), ("57684", "Canule de trachéotomie avec ballonnet – Ø 8,5 mm", "8.5"), ("57685", "Canule de trachéotomie avec ballonnet – Ø 9,0 mm", "9.0")]
fam("canules-tracheotomie", "Canules de trachéotomie avec et sans ballonnet", "GIMA", [C_SOIN, "Voies respiratoires"], 7,
    "Canules courbes pour établir rapidement une voie aérienne par stomie de trachéotomie. PVC médical non toxique, transparent et anti-plicature ; mandrin à bout arrondi ; plaque de cou avec taille imprimée ; connecteur standard ; ligne radio-opaque. Stériles, à usage unique, sans DEHP, sans latex ni caoutchouc naturel. Le ballonnet (haut volume, basse pression) est présent sur les modèles avec ballonnet. Emballage individuel sous blister.",
    [(c, n, "boîte de 10", {"Diamètre": f"{d.replace('.', ',')} mm", "Ballonnet": "Non" if "sans" in n else "Oui"}) for c, n, d in trach], cls="IIa", features=["Stérile, usage patient unique", "Sans DEHP, sans latex", "Ligne radio-opaque"])
inst(["39350","39351","39355","39356","39360","39365","39366","39367"], "aesculap-tc-ciseaux", "Ciseaux Aesculap TC Durotip", "Ciseaux", 7, "Ciseaux à lames en carbure de tungstène (TC) Durotip Aesculap : Mayo, Baby-Metzenbaum et Metzenbaum.")
inst(["39390","39391","39392","39395","39396","39400","39405","39406","39410","39411","39415"], "aesculap-tc-porte-aiguilles", "Porte-aiguilles Aesculap TC Durogrip", "Porte-aiguilles", 7, "Porte-aiguilles à mors en carbure de tungstène (TC) Durogrip Aesculap : Castroviejo, Baby-Crile-Wood, Crile-Wood, Hegar-Mayo, Hegar-Olsen et Mathieu.")

# ===== PAGE 8 =====
fam("trousse-dissection", "Trousse de dissection étudiant – inox AISI 410", "GIMA", [C_INST, "Trousses et kits"], 8, "Trousse de dissection standard pour étudiants en médecine : 11 instruments et étui (manche de bistouri n°3, aiguilles à dissocier droite et courbe, ciseaux iris 4,5\", pince mosquito 5\", pince à disséquer courbe, pince à tissus 1x2 dents, ciseaux chirurgicaux 5\", stylet, pince à pansement, sonde cannelée 5,5\").",
    [("26955", "Trousse de dissection étudiant – inox AISI 410 – 11 pièces", "", {})])
fam("haricots-dores", "Haricots (cuvettes réniformes) inox AISI 202 dorés", "GIMA", [C_INST, "Cuvettes, bols et plateaux"], 8, "Haricots dorés faciles à nettoyer et à stériliser. Sans nickel ni chrome (hypoallergéniques). Le revêtement évite la corrosion.",
    [("37750", "Haricot doré 6\" – 150 mm", "", {"Contenance": "200 ml"}), ("37751", "Haricot doré 8\" – 200 mm", "", {"Contenance": "500 ml"}), ("37752", "Haricot doré 10\" – 250 mm", "", {"Contenance": "800 ml"}), ("37753", "Haricot doré 12\" – 300 mm", "", {"Contenance": "1500 ml"})])
fam("bols-inox", "Bols gradués inox AISI 304", "GIMA", [C_INST, "Cuvettes, bols et plateaux"], 8, "Bols en inox AISI 304, épaisseur 0,6 mm, autoclavables à 121 °C.",
    [("37800", "Bol conique – Ø80 x h33 mm", "", {"Contenance": "100 ml"}), ("37802", "Bol conique – Ø105 x h53 mm", "", {"Contenance": "300 ml"}), ("37804", "Bol conique – Ø285 x h120 mm", "", {"Contenance": "4000 ml"})])
fam("becher-inox", "Gobelets inox AISI 304", "GIMA", [C_INST, "Cuvettes, bols et plateaux"], 8, "Gobelets en inox AISI 304, épaisseur 0,6 mm, autoclavables à 121 °C.",
    [("37810", "Gobelet – Ø70 x h82 mm", "", {"Contenance": "250 ml"}), ("37812", "Gobelet avec anse – Ø105 x h130 mm", "", {"Contenance": "1000 ml"}), ("37813", "Gobelet avec anse – Ø130 x h168 mm", "", {"Contenance": "2000 ml"})])
fam("haricots-profonds", "Haricots profonds inox AISI 202", "GIMA", [C_INST, "Cuvettes, bols et plateaux"], 8, "Haricots profonds en inox AISI 202.",
    [("37865", "Haricot profond – 200 mm", "", {"Contenance": "500 ml"}), ("37866", "Haricot profond – 250 mm", "", {"Contenance": "800 ml"}), ("37867", "Haricot profond – 300 mm", "", {"Contenance": "1500 ml"})])
fam("haricots-plats", "Haricots plats inox AISI 202", "GIMA", [C_INST, "Cuvettes, bols et plateaux"], 8, "Haricots plats en inox AISI 202.",
    [("37860", "Haricot plat – 150 mm", "", {"Contenance": "200 ml"}), ("37861", "Haricot plat – 200 mm", "", {"Contenance": "500 ml"}), ("37862", "Haricot plat – 250 mm", "", {"Contenance": "800 ml"}), ("37863", "Haricot plat – 300 mm", "", {"Contenance": "1500 ml"})])
fam("godets-bec", "Godets à bec inox AISI 202", "GIMA", [C_INST, "Cuvettes, bols et plateaux"], 8, "Godets avec bec verseur en inox AISI 202.",
    [("37851", "Godet à bec – 60 x 30 mm", "", {"Contenance": "60 ml"}), ("37852", "Godet à bec – 80 x 40 mm", "", {"Contenance": "100 ml"}), ("37853", "Godet à bec – 100 x 50 mm", "", {"Contenance": "250 ml"}), ("37855", "Godet à bec – 150 x 65 mm", "", {"Contenance": "700 ml"})])
fam("plateaux-instruments", "Plateaux à instruments inox AISI 202", "GIMA", [C_INST, "Cuvettes, bols et plateaux"], 8, "Plateaux à instruments en inox AISI 202.",
    [("37870", "Plateau à instruments – 200 x 150 x h40 mm", "", {}), ("37871", "Plateau à instruments – 220 x 150 x h30 mm", "", {}), ("37872", "Plateau à instruments – 220 x 150 x h50 mm", "", {}), ("37874", "Plateau à instruments – 250 x 200 x h50 mm", "", {}), ("37875", "Plateau à instruments – 300 x 210 x h40 mm", "", {}), ("37877", "Plateau à instruments – 350 x 260 x h40 mm", "", {})])

# ===== PAGE 9 =====
fam("lame-biopsie", "Lame à biopsie GIMA – usage unique", "GIMA", [C_INST, "Lames et bistouris"], 9, "Destinée à la chirurgie cutanée : excisions nettes avec un traumatisme tissulaire minimal. Sert à retirer des protubérances superficielles, des lésions planes ou profondes par incision en forme de soucoupe. Lame en acier inoxydable montée sur un support plastique flexible. Stérile.",
    [("27052", "Lame à biopsie GIMA – stérile", "boîte de 20", {})], features=["Lame inox à finition micro-meulée", "Support flexible quadrillé", "Fabriqué au Royaume-Uni"])
fam("lames-ciseau", "Lames micro-chirurgicales en ciseau (podologie)", "GIMA", [C_INST, "Lames et bistouris"], 9, "Conçues pour couper ou façonner l'os ou la corne. Bord biseauté plat. Acier inoxydable et acier au carbone, stérilisées par rayons gamma.",
    [("22550", "Lames ciseau – taille 61 – podologie", "boîte de 25", {"Taille": "61"}), ("22551", "Lames ciseau – taille 61S – podologie", "boîte de 25", {"Taille": "61S"}), ("22552", "Lames ciseau – taille 62 – podologie", "boîte de 25", {"Taille": "62"}), ("22553", "Lames ciseau – taille 62S – podologie", "boîte de 25", {"Taille": "62S"})])
fam("couteaux-ophtalmiques", "Couteaux ophtalmiques GIMA", "GIMA", [C_INST, "Lames et bistouris"], 9, "Couteaux chirurgicaux de haute précision pour la chirurgie ophtalmique : kératomes (phaco et incisions pour lentille intraoculaire), couteaux croissant, pointe lance et lames MVR. Boîte de 6.",
    [("22480", "Couteau ophtalmique – lame kératome 2,3 mm – pointe 45° – 19G", "boîte de 6", {}), ("22482", "Couteau ophtalmique – lame kératome 2,8 mm – pointe 45° – 19G", "boîte de 6", {}), ("22483", "Couteau ophtalmique – lame kératome 3,2 mm – pointe 45° – 19G", "boîte de 6", {}), ("22487", "Couteau ophtalmique – lame croissant 45° – 20G", "boîte de 6", {}), ("22489", "Couteau ophtalmique – lame pointe lance 15° – 24G", "boîte de 6", {}), ("22490", "Couteau ophtalmique – lame pointe lance 30° – 24G", "boîte de 6", {}), ("22492", "Couteau ophtalmique – lame MVR – 20G", "boîte de 6", {})])
fam("bassin-urinal", "Bassins et urinaux", "GIMA", [C_SOIN, "Incontinence et urologie"], 9, "Bassin plat avec poignée et couvercle en polypropylène résistant (usage bariatrique, testé jusqu'à 160 kg) et urinal masculin avec poignée en polyéthylène, gradué, bouchon attaché. Lavables à la main ou au laveur-désinfecteur à 80-90 °C, 1000 cycles garantis. Dispositifs médicaux de classe I.",
    [("25976", "Bassin plat avec poignée et couvercle – 1500 ml", "", {"Dimensions": "449 x 309 x 99 mm"}), ("25977", "Urinal masculin avec poignée – 1000 ml", "", {"Dimensions": "180 x 100 x 85 mm"})], cls="I")
fam("seau-pedale", "Seau à pédale inox", "GIMA", [C_INST, "Cuvettes, bols et plateaux"], 9, "Seau à pédale (kick bucket) en inox durable et résistant à la rouille, poignée ergonomique antidérapante et 4 roulettes pivotantes en caoutchouc Ø 50 mm. Facile à nettoyer. Dimensions hors tout : Ø350 x h340 mm ; seau : Ø300 x h260 mm.",
    [("37815", "Seau à pédale inox – 12 l", "", {})])

# ===== PAGE 10 =====
bd = [("23900","381844","18G","1,3x30 mm","vert"),("23901","381834","20G","1,1x30 mm","rose"),("23902","381823","22G","0,9x25 mm","bleu"),("23903","381812","24G","0,7x19 mm","jaune")]
bdw = [("23905","381944","18G","1,3x30 mm","vert"),("23906","381934","20G","1,1x30 mm","rose"),("23907","381923","22G","0,9x25 mm","bleu"),("23908","381912","24G","0,7x19 mm","jaune")]
bdi = [("23885","381244","18G","1,31x30 mm","vert"),("23887","381234","20G","1,09x30 mm","rose"),("23888","381223","22G","0,88x25 mm","bleu"),("23889","381212","24G","0,7x19 mm","jaune")]
def bdrows(rows, label): return [(c, f"{label} {g} – {mm} – {col}", "boîte de 50", {"Code BD": bdc, "Calibre": g, "Dimensions": mm, "Couleur": col}) for c, bdc, g, mm, col in rows]
fam("bd-insyte-autoguard", "Cathéters IV à sécurité BD Insyte™ Autoguard™", "BD", [C_SOIN, "Perfusion et cathéters"], 10,
    "Cathéters IV sur aiguille avec dispositif de sécurité : un bouton-poussoir rétracte instantanément l'aiguille (réduction du risque de piqûre accidentelle). Technologie d'aiguille BD Instaflash™ (aiguille crantée, meilleur succès à la première ponction) et biomatériau BD Vialon™ qui s'assouplit jusqu'à 70 % dans la veine. Avec ou sans ailettes. Notice et boîte multilingues.",
    bdrows(bd, "BD Insyte™ Autoguard™") + bdrows(bdw, "BD Insyte™ Autoguard™ à ailettes"), cls="IIa", maker="Becton Dickinson (BD)", ce="2797")
fam("bd-insyte", "Cathéters IV BD Insyte™", "BD", [C_SOIN, "Perfusion et cathéters"], 10,
    "Cathéters IV radio-opaques avec embout Luer-Lock pour ponction veineuse périphérique de courte durée (prélèvement, surveillance de pression, perfusion). Aiguille lubrifiée à l'intérieur et à l'extérieur, triple affûtage. Matériau BD Vialon™ qui s'assouplit jusqu'à 70 % dans la veine. Classe IIa.",
    bdrows(bdi, "BD Insyte™"), cls="IIa", maker="Becton Dickinson (BD)", ce="2797", notes="Pour 23887, 23888 et 23889 : technologie d'aiguille BD Instaflash™ (aiguille crantée).")
tf = lambda rows, label: [(c, f"{label} {n} – {col}", "boîte de 50", {"Code Terumo": tc, "Aiguille": n, "Couleur": col}) for c, tc, n, col in rows]
fam("terumo-surflo-ailettes", "Unités de perfusion à ailettes Terumo® Surflo™ – stériles", "Terumo", [C_SOIN, "Perfusion et cathéters"], 10,
    "Unités de perfusion à ailettes (Scalp Vein, SV) pour introduire des liquides dans le système vasculaire après ponction. Ailettes colorées à verrouillage, légèrement angulées (< 3°) pour réduire la pression sur le vaisseau. Sans DEHP, sans latex de caoutchouc naturel. Tubulure : 30 cm. Classe IIa.",
    tf([("37591","SV*19NL30","19G – 1,1x19 mm","ivoire"),("37592","SV*21NL30","21G – 0,8x19 mm","vert"),("37593","SV*22NL30","22G – 0,7x19 mm","noir"),("37594","SV*23NL30","23G – 0,6x19 mm","bleu"),("37595","SV*25NL30","25G – 0,5x19 mm","orange")], "Surflo™ à ailettes"), cls="IIa", maker="Terumo", ce="0123")
fam("terumo-surshield", "Cathéters IV à protecteur Terumo® Surshield™ Versatus – stériles", "Terumo", [C_SOIN, "Perfusion et cathéters"], 10,
    "Le protecteur permet de fermer complètement l'aiguille pour éviter la contamination sanguine et les piqûres accidentelles lors de l'élimination du cathéter. Pointe spéciale pour une ponction veineuse plus douce. Classe IIa.",
    tf([("37571","SR+DS1645PD","16G – 1,75x45 mm","gris"),("37573","SR+DS1832PD","18G – 1,3x32 mm","vert"),("37574","SR+DS1845PD","18G – 1,3x45 mm","vert"),("37575","SR+DS2032PD","20G – 1x32 mm","rose"),("37576","SR+DS2225PD","22G – 0,9x25 mm","bleu"),("37577","SR+DS2419PD","24G – 0,74x19 mm","jaune"),("37578","SR+DS2619PD","26G – 0,64x19 mm","violet")], "Surshield™ Versatus"), cls="IIa", maker="Terumo", ce="0123")
fam("terumo-surflo-iv", "Cathéters IV droits Terumo® Surflo™ – stériles", "Terumo", [C_SOIN, "Perfusion et cathéters"], 10,
    "Cathéters IV conçus pour une forme stable (moindre risque d'éclatement de la pointe) lors de ponctions difficiles. En EFTE de qualité médicale. Classe IIa.",
    tf([("37580","SR+OX1464C1","14Gx2 1/2\" – 2,15x64","orange"),("37584","SR+OX1864C1","18Gx2 1/2\" – 1,3x64","vert"),("37585","SR+OX2032C1","20Gx1 1/4\" – 1,1x32","rose"),("37587","SR+OX2225C1","22Gx1\" – 0,85x25","bleu"),("37588","SR+OX2419C1","24Gx3/4\" – 0,67x19","jaune")], "Surflo™ I.V."), cls="IIa", maker="Terumo", ce="0197")

# ---------- Fiches complètes vérifiées sur gimaitaly.com (hors pages 1-10) : exemples de « données officielles » ----------
VERIFIED = {
  "25567": dict(ean="8023279255676", rdm="237594", cnd="V03010102", paraf="939081079", cls="IIa", stockGima="56", unit="1 pc.", minOrder="1", status="Vendu jusqu'à épuisement du stock", type="Produit médical", cat="Soins et pharmacie > Thermomètres > Thermomètres pédiatriques", docs=[]),
  "25544": dict(ean="8023279255447", rdm="1831018", cnd="V03010102", paraf="977810718", gmdn="14035", cls="IIa", stockGima="1044", unit="1 pc.", minOrder="1", type="Produit médical", cat="Soins et pharmacie > Thermomètres > Thermomètres pédiatriques", docs=[("manual", "Manuel", "https://www.gimaitaly.com/Download/157989/25544")]),
}
fam("verifie-thermometres", "Thermomètres pédiatriques (fiches vérifiées sur gimaitaly.com)", "GIMA", ["Soins et pharmacie", "Thermomètres"], 0,
    "Exemples de fiches complètes : toutes les données officielles ci-dessous proviennent de la fiche produit gimaitaly.com (hors pages 1-10 du catalogue).",
    [("25567", "Thermomètre de bain °C", "", {}), ("25544", "Thermomètre digital grenouille °C – boîte à suspendre", "", {})], cls="IIa")

# ---------- Assemblage ----------
def slugify(s):
    s = s.lower()
    for a, b in {"é":"e","è":"e","ê":"e","à":"a","â":"a","î":"i","ô":"o","û":"u","ç":"c","ü":"u","°":"","™":"","®":"","µ":"u"}.items(): s = s.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:90]

products, seen = [], set()
for f in F:
    for code, label, pack, attrs in f["items"]:
        if code in seen: continue
        seen.add(code)
        v = VERIFIED.get(code, {})
        name = label if f["name_mode"] == "suffix" else label
        official = {k: val for k, val in {
            "ean": v.get("ean"), "rdm": v.get("rdm"), "cnd": v.get("cnd"), "paraf": v.get("paraf"), "gmdn": v.get("gmdn"),
            "class": f["cls"] or v.get("cls"), "type": v.get("type"), "manufacturer": f["maker"], "ceMark": f["ce"] or None,
            "unitOfSale": v.get("unit"), "minOrder": v.get("minOrder") or pack or None, "status": v.get("status"),
            "gimaStock": v.get("stockGima"), "gimaCategoryPath": v.get("cat"), "nameEn": None,
        }.items() if val}
        docs = [{"key": "image", "label": "Télécharger l'image", "url": IMG.format(code=code)}]
        for k, lab, url in v.get("docs", []): docs.append({"key": k, "label": lab, "url": url})
        if f["page"]: docs.append({"key": "catalogue", "label": "Page Catalogue", "url": f"{CAT_PDF}#page={f['page']}"})
        specs = [[k, val] for k, val in attrs.items() if val] + [[a, b] for a, b in f["specs"]]
        products.append(dict(
            gimaCode=code, family=f["key"], familyTitle=f["title"], name=(f["title"] + " – " + label) if (f["name_mode"] == "suffix" and not label.lower().startswith(f["title"].split()[0].lower()) and len(f["items"]) > 1 and f["brand"] in ("BD", "Terumo")) else label,
            brand=f["brand"], category=f["cat"], page=f["page"], description=f["desc"], features=f["features"], notes=f["notes"],
            specs=specs, minOrder=pack, official=official, documents=docs, image=IMG.format(code=code), verified=bool(v),
        ))
for p in products: p["slug"] = slugify(p["name"]) + "-" + p["gimaCode"]
dup = [s for s in {p["slug"] for p in products} if sum(1 for p in products if p["slug"] == s) > 1]
assert not dup, dup
(OUT / "pages-3-10.json").write_text(json.dumps(products, ensure_ascii=False, indent=1))

# ---------- Excel de relecture pour le gérant ----------
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment
wb = openpyxl.Workbook(); ws = wb.active; ws.title = "Produits"
cols = ["Code GIMA", "Page catalogue", "Catégorie", "Sous-catégorie", "Marque", "Famille", "Nom du produit (FR)", "Conditionnement min.", "Classe", "Fabricant", "Marquage CE", "EAN", "CND", "RDM", "PARAF", "Prix de vente (TND)", "Vendu ? (oui/non)", "Description"]
ws.append(cols)
for p in products:
    o = p["official"]
    ws.append([p["gimaCode"], p["page"] or "hors p.1-10", p["category"][0], p["category"][1], p["brand"], p["familyTitle"], p["name"], p["minOrder"], o.get("class", ""), o.get("manufacturer", ""), o.get("ceMark", ""), o.get("ean", ""), o.get("cnd", ""), o.get("rdm", ""), o.get("paraf", ""), "", "", p["description"]])
for c in ws[1]: c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="1F6F4A"); c.alignment = Alignment(wrap_text=True, vertical="center")
for col, w in zip("ABCDEFGHIJKLMNOPQR", [11, 10, 28, 26, 12, 40, 62, 18, 8, 22, 10, 16, 13, 10, 12, 14, 12, 80]): ws.column_dimensions[col].width = w
ws.freeze_panes = "H2"; ws.auto_filter.ref = ws.dimensions
for cell in ws["P"][1:] + ws["Q"][1:]: cell.fill = PatternFill("solid", fgColor="FFF4CC")
wb.save(OUT / "catalogue-pages-3-10.xlsx")
print(len(products), "produits,", len(F), "familles")
