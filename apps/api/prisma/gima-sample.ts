// Échantillon réel : catalogue GIMA International 2026-2027, pages 3 à 10 (« Nouveautés »)
// + 2 fiches lues sur gimaitaly.com (thermomètres) pour montrer une fiche avec toutes les données officielles.
//
// Règle d'or : on ne met ici QUE ce qui est écrit dans le catalogue ou sur la fiche officielle.
// Une donnée inconnue reste `undefined` (elle s'affiche « non renseigné » / document « sur demande »).
// Les textes du catalogue sont en anglais : descriptions traduites en français, noms de marque et codes inchangés.

export type SampleVariant = { group?: string; code: string; label: string; minOrder?: string; attrs?: [string, string][] };
export type SampleDoc = { kind: "MANUAL" | "CERTIFICATE" | "CE" | "DECLARATION" | "DATASHEET"; label: string; url: string };
export type SampleProduct = {
  /** Code GIMA principal (5 chiffres). */
  code: string;
  name: string;
  brand: string;
  /** Chemin dans l'arbre des catégories (clés de `categories`). */
  category: string;
  short: string;
  description: string;
  specs?: [string, string][];
  variants?: SampleVariant[];
  /** Page du catalogue papier (n° de page du PDF). */
  page?: number;
  ean?: string;
  deviceClass?: string;
  productType?: string;
  cnd?: string;
  rdm?: string;
  paraf?: string;
  gmdn?: string;
  saleUnit?: string;
  minOrder?: string;
  sourceUrl?: string;
  docs?: SampleDoc[];
  /** Code utilisé pour la photo officielle (par défaut : `code`). */
  imageCode?: string;
  featured?: boolean;
};

export type SampleCategory = { key: string; name: string; description: string; parent?: string };

// 3 niveaux : famille > catégorie > sous-catégorie (la branche « Soins et pharmacie » reprend le fil d'Ariane réel de gimaitaly.com).
export const categories: SampleCategory[] = [
  { key: "tests-laboratoire", name: "Tests diagnostiques et laboratoire", description: "Autosurveillance, tests rapides, microscopes et analyseurs de laboratoire." },
  { key: "glycemie", parent: "tests-laboratoire", name: "Glycémie et autosurveillance", description: "Glucomètres, moniteurs multiparamétriques, bandelettes et lancettes." },
  { key: "tests-depistage", parent: "tests-laboratoire", name: "Tests de dépistage rapides", description: "Tests rapides sur urine à usage professionnel." },
  { key: "microscopes-analyseurs", parent: "tests-laboratoire", name: "Microscopes et analyseurs", description: "Microscopes biologiques LED et analyseurs d'urine." },

  { key: "instruments-chirurgicaux", name: "Instruments chirurgicaux et consommables", description: "Instruments en inox, lames, cathéters et récipients chirurgicaux." },
  { key: "ciseaux-pinces", parent: "instruments-chirurgicaux", name: "Ciseaux et porte-aiguilles", description: "Instruments de chirurgie générale Aesculap." },
  { key: "lames", parent: "instruments-chirurgicaux", name: "Lames et couteaux chirurgicaux", description: "Lames de biopsie, de podologie et couteaux ophtalmiques." },
  { key: "catheters-perfusion", parent: "instruments-chirurgicaux", name: "Cathéters et perfusion", description: "Cathéters intraveineux BD et Terumo." },
  { key: "cuvettes-inox", parent: "instruments-chirurgicaux", name: "Cuvettes et récipients en inox", description: "Cuvettes haricot, bacs et seaux en acier inoxydable." },

  { key: "aides-patients", name: "Santé et aides aux patients", description: "Urologie, hygiène du patient, garrots et voies respiratoires." },
  { key: "urologie", parent: "aides-patients", name: "Urologie et hygiène du patient", description: "Étuis péniens, bassins et urinaux." },
  { key: "garrots", parent: "aides-patients", name: "Garrots", description: "Garrots à libération rapide." },
  { key: "voies-respiratoires", parent: "aides-patients", name: "Voies respiratoires", description: "Canules de trachéotomie." },

  { key: "soins-pharmacie", name: "Soins et pharmacie", description: "Thermomètres, piluliers et produits de soins courants." },
  { key: "thermometres", parent: "soins-pharmacie", name: "Thermomètres", description: "Thermomètres médicaux et de bain." },
  { key: "thermometres-pediatriques", parent: "thermometres", name: "Thermomètres pédiatriques", description: "Thermomètres pour bébés et enfants." },
];

const GLUCO_LANG = (l: string): [string, string][] => [["Langues", l]];

export const products: SampleProduct[] = [
  // ---------------------------------------------------------------- page 3
  {
    code: "24128",
    name: "Moniteur multiparamétrique 7 paramètres",
    brand: "Solution Orthopédique",
    category: "glycemie",
    page: 3,
    featured: true,
    short: "7 paramètres en 1 appareil : glycémie, cétones, lactate, cholestérol, triglycérides, acide urique, hémoglobine. Résultat en 5 secondes, Bluetooth.",
    description:
      "Appareil de diagnostic 7 en 1 pour l'autosurveillance périodique de plusieurs facteurs de risque : glycémie, β-cétone, lactate, cholestérol total, triglycérides, acide urique et hémoglobine. Idéal en usage professionnel comme à domicile. Résultats en 5 secondes. Reconnaissance automatique de la bandelette. Transmission des données par Bluetooth, connexion gratuite à l'application ProCheck. Trois voyants lumineux : bleu pour guider l'insertion de la bandelette, vert si le résultat est dans la cible, rouge s'il est hors cible (trop bas ou trop haut). Livré avec stylo autopiqueur, 10 lancettes stériles, guide d'utilisation, étui de transport et manuel en GB, FR, IT, ES. Bandelettes non incluses.",
    specs: [
      ["Paramètres", "7 (glycémie, cétones, lactate, cholestérol, triglycérides, acide urique, hémoglobine)"],
      ["Écran", "LCD rétroéclairé"],
      ["Connexion", "Bluetooth (application ProCheck)"],
      ["Mémoire", "1 000 mesures"],
      ["Moyennes glycémie", "7, 14, 21, 28, 60, 90 jours"],
      ["Alarmes", "4 alarmes par jour"],
      ["Alimentation", "2 piles AAA 1,5 V"],
      ["Dimensions - poids", "102,5 × 56,9 × 21,8 mm - 57 g (sans piles)"],
      ["Glycémie", "10-800 mg/dL (0,56-44,4 mmol/L) - 0,5 µl - 5 s"],
      ["Cétones", "0,1-8,0 mmol/L - 0,8 µl - 10 s"],
      ["Lactate", "0,3-22 mmol/L - 0,8 µl - 5 s"],
      ["Cholestérol", "100-400 mg/dL (2,5-10,3 mmol/L) - 3,0 µl - 60 s"],
      ["Triglycérides", "70-600 mg/dL - 3,0 µl - 60 s"],
      ["Acide urique", "3-20 mg/dL (178-1190 µmol/L) - 0,5 µl - 15 s"],
      ["Hémoglobine", "6,8-24 g/dL (4,22-14,89 mmol/L) - 0,5 µl - 10 s"],
    ],
    variants: [
      { group: "Bandelettes (en flacon)", code: "24132", label: "Bandelettes glycémie", minOrder: "flacon de 50" },
      { group: "Bandelettes (en flacon)", code: "24133", label: "Bandelettes cétones", minOrder: "flacon de 25" },
      { group: "Bandelettes (en flacon)", code: "24134", label: "Bandelettes lactate", minOrder: "flacon de 25" },
      { group: "Bandelettes (en flacon)", code: "24135", label: "Bandelettes cholestérol", minOrder: "flacon de 25" },
      { group: "Bandelettes (en flacon)", code: "24136", label: "Bandelettes acide urique", minOrder: "flacon de 25" },
      { group: "Bandelettes (en flacon)", code: "24137", label: "Bandelettes hémoglobine", minOrder: "flacon de 25" },
      { group: "Bandelettes (en flacon)", code: "24138", label: "Bandelettes triglycérides", minOrder: "flacon de 25" },
      { group: "Solutions de contrôle", code: "24139", label: "Solution de contrôle glycémie", minOrder: "1" },
      { group: "Solutions de contrôle", code: "24140", label: "Solution de contrôle cétones", minOrder: "1" },
      { group: "Solutions de contrôle", code: "24141", label: "Solution de contrôle lactate", minOrder: "1" },
      { group: "Solutions de contrôle", code: "24142", label: "Solution de contrôle cholestérol", minOrder: "1" },
      { group: "Solutions de contrôle", code: "24143", label: "Solution de contrôle acide urique", minOrder: "1" },
      { group: "Solutions de contrôle", code: "24144", label: "Solution de contrôle hémoglobine", minOrder: "1" },
      { group: "Lancettes", code: "23916", label: "Lancettes 28G stériles", minOrder: "sachet de 100" },
      { group: "Lancettes", code: "23918", label: "Lancettes 30G stériles", minOrder: "sachet de 100" },
      { group: "Lancettes", code: "23921", label: "Lancettes 32G stériles", minOrder: "sachet de 100" },
      { group: "Accessoires", code: "32200", label: "Pile alcaline AAA", minOrder: "boîte de 4" },
    ],
  },
  {
    code: "24553",
    name: "Tests rapides multi-drogues sur urine (6 à 16 drogues)",
    brand: "Solution Orthopédique",
    category: "tests-depistage",
    page: 3,
    short: "Panneaux de dépistage immunochromatographique rapide de plusieurs drogues dans l'urine, résultat en 5 minutes. Usage professionnel.",
    description:
      "Le test rapide multi-drogues est un immunodosage chromatographique rapide pour la détection qualitative de plusieurs drogues et métabolites dans l'urine humaine. Résultats fiables en 5 minutes. Disponible en panneaux de 6, 8, 10, 12 et 16 drogues. Notice et boîte multilingues : GB, FR, IT, ES, PT, DE, SE, PL, HU, RO, GR, arabe. Réservé à un usage professionnel.",
    specs: [
      ["Méthode", "Immunodosage chromatographique rapide, qualitatif"],
      ["Échantillon", "Urine humaine"],
      ["Temps de lecture", "5 minutes"],
      ["Langues notice et boîte", "GB, FR, IT, ES, PT, DE, SE, PL, HU, RO, GR, arabe"],
      ["Usage", "Professionnel"],
    ],
    variants: [
      { code: "24553", label: "Panneau multi-drogues - 6 drogues - urine", attrs: [["Drogues", "6"]] },
      { code: "24554", label: "Panneau multi-drogues - 8 drogues - urine", attrs: [["Drogues", "8"]] },
      { code: "24556", label: "Panneau multi-drogues - 10 drogues - urine", attrs: [["Drogues", "10"]] },
      { code: "24557", label: "Panneau multi-drogues - 12 drogues - urine", attrs: [["Drogues", "12"]] },
      { code: "24559", label: "Panneau multi-drogues - 16 drogues - urine", attrs: [["Drogues", "16"]] },
    ],
  },

  // ---------------------------------------------------------------- page 4
  {
    code: "24102",
    name: "Glucomètre mmol/L ou mg/dL – 24 langues",
    brand: "Solution Orthopédique",
    category: "glycemie",
    page: 4,
    short: "Glucomètre précis et sans codage, résultat en 5 secondes, mémoire de 1 000 mesures, version Bluetooth disponible. Garantie 5 ans.",
    description:
      "Glucomètres précis et fiables pour l'autotest et l'usage professionnel. De nombreuses études cliniques démontrent la précision du système de surveillance de la glycémie, développé par Acon, sur échantillons frais de sang capillaire, veineux et néonatal. Conformes à ISO 15197:2013 / EN ISO 15197:2015. Disponible en glucomètre avec autopiqueur ou en kit complet (10 bandelettes, solution de contrôle, 10 lancettes stériles, autopiqueur, embout transparent pour le test sur l'avant-bras ou la paume, étui, manuel). Fonctions : technologie sans codage, plage d'hématocrite 10-70 % (adaptée aux échantillons néonataux), grand écran lisible, éjecteur de bandelette contre la contamination croisée, identification automatique de l'échantillon (sang / solution de contrôle), mémoire de 1 000 tests avec date et heure, moyennes sur 7, 14, 30, 60 et 90 jours, marqueur de repas (avant/après), détection automatique d'échantillon insuffisant. Version Bluetooth (24114 uniquement) : transmission des données vers des plateformes de gestion. Disponible en 24 langues. Garantie 5 ans.",
    specs: [
      ["Technologie", "Biocapteur électrochimique, glucose déshydrogénase (GDH-FAD)"],
      ["Calibration", "Sans codage"],
      ["Étalonnage du résultat", "Équivalent plasma"],
      ["Temps de mesure", "5 secondes"],
      ["Échantillon", "0,6 µL"],
      ["Hématocrite", "10-70 %"],
      ["Mémoire", "1 000 résultats avec date et heure"],
      ["Moyennes", "7, 14, 30, 60, 90 jours"],
      ["Transfert de données", "Câble USB (en option)"],
      ["Arrêt automatique", "2 minutes après la dernière action"],
      ["Piles", "2 × CR 2032 3,0 V (3 000 mesures)"],
      ["Garantie", "5 ans"],
    ],
    variants: [
      { group: "Glucomètres mmol/L", code: "24102", label: "Kit glucomètre", attrs: GLUCO_LANG("FR, IT, DE, LV, EE, FI") },
      { group: "Glucomètres mmol/L", code: "24103", label: "Kit glucomètre", attrs: GLUCO_LANG("GB, NL, SI, LT, HU, BG") },
      { group: "Glucomètres mmol/L", code: "24104", label: "Kit glucomètre", attrs: GLUCO_LANG("RO, DK, SE, CZ, HR, arabe") },
      { group: "Glucomètres mg/dL", code: "24108", label: "Glucomètre avec autopiqueur", attrs: GLUCO_LANG("GB, IT, SE, FI") },
      { group: "Glucomètres mg/dL", code: "24109", label: "Glucomètre avec autopiqueur", attrs: GLUCO_LANG("GB, FR, IT, ES, PT, DE") },
      { group: "Glucomètres mg/dL", code: "24110", label: "Kit glucomètre", attrs: GLUCO_LANG("GB, FR, IT, ES, PT, DE") },
      { group: "Glucomètres mg/dL", code: "24111", label: "Kit glucomètre", attrs: GLUCO_LANG("IT, DE, GR, arabe") },
      { group: "Glucomètres mg/dL", code: "24112", label: "Kit glucomètre", attrs: GLUCO_LANG("GB, IT, PL, HU, RO, GR") },
      { group: "Glucomètres mg/dL", code: "24114", label: "Kit glucomètre avec Bluetooth", attrs: GLUCO_LANG("GB, FR, IT, ES, PT, DE") },
      { group: "Bandelettes et accessoires", code: "24118", label: "Bandelettes glycémie - boîte de 25", minOrder: "boîte de 25", attrs: GLUCO_LANG("GB, FR, IT, ES, SI, BG") },
      { group: "Bandelettes et accessoires", code: "24119", label: "Bandelettes glycémie - boîte de 50", minOrder: "boîte de 50", attrs: GLUCO_LANG("GB, FR, IT, ES, DE, LT") },
      { group: "Bandelettes et accessoires", code: "24122", label: "Bandelettes glycémie - boîte de 50", minOrder: "boîte de 50", attrs: GLUCO_LANG("PT, NL, SE, CZ, RO, GR") },
      { group: "Bandelettes et accessoires", code: "24123", label: "Bandelettes glycémie - boîte de 50", minOrder: "boîte de 50", attrs: GLUCO_LANG("PL, DK, FI, HU, HR, arabe") },
      { group: "Bandelettes et accessoires", code: "24120", label: "Bandelettes glycémie - boîte de 100", minOrder: "boîte de 100", attrs: GLUCO_LANG("GB, FR, IT, ES, EE, LV") },
      { group: "Bandelettes et accessoires", code: "24121", label: "Solution de contrôle", attrs: GLUCO_LANG("GB, FR, IT, ES") },
      { group: "Bandelettes et accessoires", code: "23919", label: "Autopiqueur" },
      { group: "Bandelettes et accessoires", code: "23916", label: "Lancettes 28G pour 23919 - stériles", minOrder: "boîte de 100" },
      { group: "Bandelettes et accessoires", code: "23918", label: "Lancettes 30G pour 23919 - stériles", minOrder: "boîte de 100" },
      { group: "Bandelettes et accessoires", code: "24125", label: "Câble USB glucomètre - PC" },
    ],
  },

  // ---------------------------------------------------------------- page 5
  {
    code: "31010",
    name: "Microscopes biologiques LED 40-1000X / 40-1600X",
    brand: "Solution Orthopédique",
    category: "microscopes-analyseurs",
    page: 5,
    short: "Microscopes binoculaires à éclairage LED réglable, pour l'enseignement, les laboratoires et les établissements de santé.",
    description:
      "Microscopes biologiques utilisés pour l'observation et l'examen d'échantillons biologiques dans les instituts de recherche agricole, les établissements d'enseignement, les établissements de santé et les laboratoires. Adaptés aux examens de routine, à la recherche biologique, à la bactériologie, la cytologie, l'histologie et la chimie pharmaceutique, ainsi qu'à la démonstration pédagogique. Les rayons lumineux sont réfractés à 45° par le prisme jusqu'au plan de l'oculaire. Revolver porte-objectifs à 4 positions. Alimentation 100-240 V. Éclairage LED à luminosité réglable.",
    specs: [
      ["Grossissement", "31010 : 40-1000X - 31011 : 40-1600X"],
      ["Tête d'observation", "Binoculaire inclinée à 45°, rotation 360° (31010 : Seidentopf ; 31011 : coulissante)"],
      ["Oculaires", "31010 : WF10X - 31011 : WF10X et WF16X grand champ"],
      ["Objectifs", "Achromatiques 4X, 10X, 40X, 100X (huile)"],
      ["Condenseur", "Abbe NA 1,25 avec diaphragme et filtre"],
      ["Mise au point", "Coaxiale macro/micrométrique (31010 : course 20 mm ; 31011 : 30 mm)"],
      ["Platine", "31010 : double couche 125 × 115 mm - 31011 : 140 × 130 mm, course 75 × 45 mm"],
      ["Éclairage", "LED à luminosité réglable"],
      ["Tension", "100-240 V"],
      ["Dimensions", "31010 : 21 × 17,5 × 36 cm - 31011 : 22 × 20,5 × 39 cm"],
    ],
    variants: [
      { code: "31010", label: "Microscope biologique LED 40-1000X", attrs: [["Grossissement", "40-1000X"]] },
      { code: "31011", label: "Microscope biologique LED 40-1600X", attrs: [["Grossissement", "40-1600X"]] },
      { code: "31015", label: "Ampoule de rechange pour 31010-31011" },
    ],
  },
  {
    code: "24050",
    name: "Analyseur d'urine Urilyzer® 500 PRO avec imprimante",
    brand: "Analyticon",
    category: "microscopes-analyseurs",
    page: 5,
    short: "Analyseur semi-automatique de bandelettes urinaires : jusqu'à 500 tests/heure, écran tactile, imprimante thermique, LIS2 et HL7.",
    description:
      "Analyseur de bandelettes urinaires semi-automatique et compact, avec chargement continu. Son débit pouvant atteindre 500 tests/heure, associé à des fonctions modernes de gestion des opérateurs et des données, en fait un système idéal pour les laboratoires et hôpitaux de taille moyenne à grande. Gestion avancée du contrôle qualité, connectivité (protocoles LIS2 (ASTM+) et HL7), personnalisation du protocole de contrôle qualité selon les exigences réglementaires. Imprimante thermique intégrée avec impression ou transfert automatique des résultats. Démarrage automatique de la mesure par détection de la bandelette. À utiliser avec les bandelettes urinaires 24062, 24063, 24064. Logiciel en GB, FR, IT, ES, PT, DE, NL, PL, HU, RO, SE, GR, RU. Manuel en GB, IT, ES, DE, PL, RO, BG, HR. Fabriqué en Hongrie.",
    specs: [
      ["Débit", "Jusqu'à 500 tests/heure"],
      ["Méthode de mesure", "Photomètre à réflectance, 4 longueurs d'onde (505, 530, 620, 660 nm)"],
      ["Paramètres", "Bilirubine, urobilinogène, cétones, acide ascorbique, glucose, protéines (albumine), sang/hémoglobine, nitrites, leucocytes, densité, pH"],
      ["Mémoire", "5 000 tests patients / 5 000 tests de contrôle qualité"],
      ["Écran", "Tactile capacitif LCD VGA 5,7\""],
      ["Interfaces", "RS232, USB type A, USB type B, PS2 (clavier / lecteur code-barres), Ethernet"],
      ["Alimentation", "12 V DC / 5 A"],
      ["Dimensions - poids", "300 × 300 × 180 mm - 6,5 kg"],
      ["Origine", "Hongrie"],
    ],
    variants: [
      { code: "24050", label: "Analyseur d'urine Urilyzer® 500 PRO avec imprimante" },
      { code: "24055", label: "Solution de contrôle - 15 ml", minOrder: "boîte de 2" },
      { code: "35674", label: "Papier thermique 57 mm × 25 m", minOrder: "boîte de 20 rouleaux" },
    ],
  },
  {
    code: "28735",
    name: "Étuis péniens en silicone avec plateau (collecteurs urinaires externes)",
    brand: "Solution Orthopédique",
    category: "urologie",
    page: 5,
    short: "Étuis péniens avec plateau en silicone 100 % ultrafin, adhésif acrylique, 5 tailles (S à XL), boîte de 30.",
    description:
      "Étui pénien avec plateau en silicone 100 % ultrafin, qui élimine le risque d'irritations cutanées liées au latex. Ce matériau offre la plus haute perméabilité à la vapeur d'eau : souple, respirant et inodore, il apporte plus de confort au patient et une peau plus saine, avec moins de risque de macération. La bande adhésive fait partie de la gaine, ce qui facilite la pose et prolonge la durée de port ; le plateau intégré évite que les extrémités adhésives ne collent entre elles, et sa transparence permet de surveiller la peau. L'entonnoir en silicone, résistant aux plicatures, assure un écoulement continu de l'urine et une connexion sûre à tous les principaux types de collecteurs. Système en une pièce, facile à poser et à retirer, fixé à la peau par un adhésif acrylique. Gaine de longueur standard avec adhésif fort, disponible en cinq tailles. Emballage individuel sous sachet plastique, en boîte de 30. Notice multilingue.",
    specs: [
      ["Matière", "Silicone 100 % ultrafin (sans latex)"],
      ["Adhésif", "Acrylique"],
      ["Tailles", "S, M, M/L, L, XL (Ø 24 à 40 mm)"],
      ["Conditionnement", "Boîte de 30, emballage individuel"],
    ],
    variants: [
      { code: "28735", label: "Étui pénien avec plateau Ø 24 mm", minOrder: "boîte de 30", attrs: [["Taille", "S"]] },
      { code: "28736", label: "Étui pénien avec plateau Ø 28 mm", minOrder: "boîte de 30", attrs: [["Taille", "M"]] },
      { code: "28737", label: "Étui pénien avec plateau Ø 31 mm", minOrder: "boîte de 30", attrs: [["Taille", "M/L"]] },
      { code: "28738", label: "Étui pénien avec plateau Ø 35 mm", minOrder: "boîte de 30", attrs: [["Taille", "L"]] },
      { code: "28739", label: "Étui pénien avec plateau Ø 40 mm", minOrder: "boîte de 30", attrs: [["Taille", "XL"]] },
    ],
  },

  // ---------------------------------------------------------------- page 6
  {
    code: "39101",
    name: "Ciseaux chirurgicaux Aesculap®",
    brand: "Aesculap",
    category: "ciseaux-pinces",
    page: 6,
    short: "Ciseaux chirurgicaux Aesculap® (B. Braun) : iris, Mayo, Metzenbaum, Spencer. Références fabricant indiquées pour chaque modèle.",
    description:
      "Gamme de ciseaux chirurgicaux de la marque Aesculap®, un nom de B. Braun. Chaque code produit correspond à une référence fabricant (BC…R) ; les longueurs, formes (droite ou courbe) et extrémités (pointue/pointue, mousse/mousse, pointue/mousse) sont indiquées dans le tableau ci-dessous.",
    specs: [["Marque", "Aesculap® - B. Braun"], ["Matière", "Acier inoxydable"]],
    variants: [
      { code: "39101", label: "Ciseaux à iris fins - droits - pointus/pointus - 11 cm", attrs: [["Réf. Aesculap", "BC110R"]] },
      { code: "39102", label: "Ciseaux à iridectomie et ligatures - courbes - pointus/pointus - 11 cm", attrs: [["Réf. Aesculap", "BC111R"]] },
      { code: "39110", label: "Ciseaux chirurgicaux - droits - mousses/mousses - 14,5 cm", attrs: [["Réf. Aesculap", "BC314R"]] },
      { code: "39111", label: "Ciseaux chirurgicaux - droits - mousses/mousses - 15 cm", attrs: [["Réf. Aesculap", "BC315R"]] },
      { code: "39114", label: "Ciseaux chirurgicaux - droits - pointus/mousses - 14,5 cm", attrs: [["Réf. Aesculap", "BC324R"]] },
      { code: "39115", label: "Ciseaux chirurgicaux - droits - pointus/mousses - 16,5 cm", attrs: [["Réf. Aesculap", "BC326R"]] },
      { code: "39140", label: "Ciseaux à sutures Spencer - droits - 11,5 cm", attrs: [["Réf. Aesculap", "BC802R"]] },
      { code: "39120", label: "Ciseaux Mayo - droits - mousses/mousses - 15,5 cm", attrs: [["Réf. Aesculap", "BC545R"]] },
      { code: "39121", label: "Ciseaux Mayo - courbes - mousses/mousses - 15,5 cm", attrs: [["Réf. Aesculap", "BC555R"]] },
      { code: "39122", label: "Ciseaux Mayo - droits - mousses/mousses - 16,5 cm", attrs: [["Réf. Aesculap", "BC584R"]] },
      { code: "39123", label: "Ciseaux à disséquer Mayo - courbes - mousses/mousses - 16,5 cm", attrs: [["Réf. Aesculap", "BC587R"]] },
      { code: "39130", label: "Ciseaux Metzenbaum - droits - mousses/mousses - 14,5 cm", attrs: [["Réf. Aesculap", "BC601R"]] },
      { code: "39131", label: "Ciseaux Metzenbaum - droits - mousses/mousses - 18 cm", attrs: [["Réf. Aesculap", "BC602R"]] },
      { code: "39132", label: "Ciseaux Metzenbaum - courbes - mousses/mousses - 14,5 cm", attrs: [["Réf. Aesculap", "BC605R"]] },
      { code: "39133", label: "Ciseaux Metzenbaum - courbes - mousses/mousses - 18 cm", attrs: [["Réf. Aesculap", "BC606R"]] },
    ],
  },
  {
    code: "39280",
    name: "Porte-aiguilles Aesculap®",
    brand: "Aesculap",
    category: "ciseaux-pinces",
    page: 6,
    short: "Porte-aiguilles Aesculap® Hegar-Mayo, Hegar-Olsen et Mathieu.",
    description: "Porte-aiguilles de la marque Aesculap® (B. Braun). Chaque code produit correspond à une référence fabricant (BM…R).",
    specs: [["Marque", "Aesculap® - B. Braun"], ["Matière", "Acier inoxydable"]],
    variants: [
      { code: "39280", label: "Porte-aiguilles Hegar-Mayo - droit - 15 cm", attrs: [["Réf. Aesculap", "BM235R"]] },
      { code: "39281", label: "Porte-aiguilles Hegar-Mayo - droit - 18,5 cm", attrs: [["Réf. Aesculap", "BM236R"]] },
      { code: "39285", label: "Porte-aiguilles Hegar-Olsen - droit - 18,5 cm", attrs: [["Réf. Aesculap", "BM291R"]] },
      { code: "39290", label: "Porte-aiguilles Mathieu - droit - 14 cm", attrs: [["Réf. Aesculap", "BM360R"]] },
      { code: "39291", label: "Porte-aiguilles Mathieu - droit - 17 cm", attrs: [["Réf. Aesculap", "BM361R"]] },
    ],
  },

  // ---------------------------------------------------------------- page 7
  {
    code: "25748",
    name: "Garrot à libération rapide",
    brand: "Solution Orthopédique",
    category: "garrots",
    page: 7,
    short: "Garrot en élasthanne, utilisable d'une seule main, libération rapide. Version sans latex disponible.",
    description: "Garrot utilisable d'une seule main, à libération rapide, avec boucle en ABS. Disponible en version sans latex. Boîte multilingue : GB, FR, IT, ES, PT, DE, NL, DK, PL, SE, CZ, HU, GR, RO, HR.",
    specs: [
      ["Matière", "Spandex / élasthanne"],
      ["Longueur", "45 cm"],
      ["Largeur", "2,5 cm"],
      ["Fermeture", "Une seule main - libération rapide - boucle ABS"],
      ["Origine", "Asie"],
    ],
    variants: [
      { code: "25748", label: "Garrot à libération rapide", attrs: [["Couleur", "Bleu"]] },
      { code: "25749", label: "Garrot à libération rapide - sans latex", attrs: [["Couleur", "Vert"], ["Sans latex", "Oui"]] },
    ],
  },
  {
    code: "57671",
    name: "Canules de trachéotomie, avec et sans ballonnet",
    brand: "Solution Orthopédique",
    category: "voies-respiratoires",
    page: 7,
    deviceClass: "IIa",
    short: "Canules de trachéotomie stériles à usage unique, sans DEHP ni latex. Avec ballonnet haute-volume basse-pression ou sans ballonnet.",
    description:
      "Tubes courbes conçus pour établir très rapidement une voie aérienne en urgence, en les insérant dans un stome de trachéotomie (orifice créé dans le cou et la trachée). Le tube creux, avec ou sans ballonnet, est placé directement dans la trachée par une incision chirurgicale, selon la technique de dilatation progressive sur guide. Tube en PVC de qualité médicale, non toxique, transparent et résistant à l'écrasement pour protéger les muqueuses ; pointe arrondie de l'obturateur qui réduit les traumatismes à l'insertion ; plaque de cou avec la taille imprimée ; connecteur standard ; ligne radio-opaque pour repérer l'emplacement exact du tube. Le tube comprend : ballonnet (version à ballonnet), ligne de gonflage, valve, ballonnet pilote (version à ballonnet), obturateur, plaque de cou, connecteur et lacets de fixation. Version à ballonnet : ballonnet haute-volume basse-pression offrant une étanchéité efficace, fin et souple pour une intubation et une extubation atraumatiques, valve unidirectionnelle efficace. Stérile, patient unique. Classe IIa. Sans DEHP. Fabriqué sans latex de caoutchouc naturel.",
    specs: [
      ["Classe", "IIa"],
      ["Stérilité", "Stérile - patient unique"],
      ["Sans", "DEHP, latex de caoutchouc naturel"],
      ["Tailles", "Ø 4,0 à 5,0 mm (sans ballonnet) - Ø 6,0 à 9,0 mm (avec ballonnet)"],
    ],
    variants: [
      { group: "Sans ballonnet", code: "57671", label: "Canule de trachéotomie sans ballonnet Ø 4,0 mm", minOrder: "boîte de 10", attrs: [["Ø", "4,0 mm"]] },
      { group: "Sans ballonnet", code: "57672", label: "Canule de trachéotomie sans ballonnet Ø 4,5 mm", minOrder: "boîte de 10", attrs: [["Ø", "4,5 mm"]] },
      { group: "Sans ballonnet", code: "57673", label: "Canule de trachéotomie sans ballonnet Ø 5,0 mm", minOrder: "boîte de 10", attrs: [["Ø", "5,0 mm"]] },
      { group: "Avec ballonnet", code: "57679", label: "Canule de trachéotomie avec ballonnet Ø 6,0 mm", minOrder: "boîte de 10", attrs: [["Ø", "6,0 mm"]] },
      { group: "Avec ballonnet", code: "57680", label: "Canule de trachéotomie avec ballonnet Ø 6,5 mm", minOrder: "boîte de 10", attrs: [["Ø", "6,5 mm"]] },
      { group: "Avec ballonnet", code: "57681", label: "Canule de trachéotomie avec ballonnet Ø 7,0 mm", minOrder: "boîte de 10", attrs: [["Ø", "7,0 mm"]] },
      { group: "Avec ballonnet", code: "57682", label: "Canule de trachéotomie avec ballonnet Ø 7,5 mm", minOrder: "boîte de 10", attrs: [["Ø", "7,5 mm"]] },
      { group: "Avec ballonnet", code: "57683", label: "Canule de trachéotomie avec ballonnet Ø 8,0 mm", minOrder: "boîte de 10", attrs: [["Ø", "8,0 mm"]] },
      { group: "Avec ballonnet", code: "57684", label: "Canule de trachéotomie avec ballonnet Ø 8,5 mm", minOrder: "boîte de 10", attrs: [["Ø", "8,5 mm"]] },
      { group: "Avec ballonnet", code: "57685", label: "Canule de trachéotomie avec ballonnet Ø 9,0 mm", minOrder: "boîte de 10", attrs: [["Ø", "9,0 mm"]] },
    ],
  },

  // ---------------------------------------------------------------- page 8
  {
    code: "37750",
    name: "Cuvettes haricot dorées en inox AISI 202",
    brand: "Solution Orthopédique",
    category: "cuvettes-inox",
    page: 8,
    short: "Cuvettes en acier inoxydable doré, stérilisables, pour un usage hospitalier ou de cabinet.",
    description: "Cuvettes haricot dorées, faciles à nettoyer et à stériliser. Sans nickel ni chrome, elles sont hypoallergéniques ; le revêtement évite la corrosion. Disponibles en quatre tailles.",
    specs: [["Matière", "Acier inoxydable AISI 202, revêtement doré"], ["Stérilisation", "Oui"]],
    variants: [
      { code: "37750", label: "Cuvette 6\" - 150 mm", attrs: [["Contenance", "200 ml"]] },
      { code: "37751", label: "Cuvette 8\" - 200 mm", attrs: [["Contenance", "500 ml"]] },
      { code: "37752", label: "Cuvette 10\" - 250 mm", attrs: [["Contenance", "800 ml"]] },
      { code: "37753", label: "Cuvette 12\" - 300 mm", attrs: [["Contenance", "1 500 ml"]] },
    ],
  },
  {
    code: "37861",
    name: "Cuvettes haricot peu profondes en inox AISI 202",
    brand: "Solution Orthopédique",
    category: "cuvettes-inox",
    page: 8,
    short: "Cuvettes haricot peu profondes en acier inoxydable AISI 202, en quatre tailles.",
    description: "Cuvettes haricot peu profondes en acier inoxydable AISI 202, en quatre tailles de 150 à 300 mm.",
    specs: [["Matière", "Acier inoxydable AISI 202"]],
    variants: [
      { code: "37860", label: "Cuvette haricot peu profonde - 150 mm", attrs: [["Contenance", "200 ml"]] },
      { code: "37861", label: "Cuvette haricot peu profonde - 200 mm", attrs: [["Contenance", "500 ml"]] },
      { code: "37862", label: "Cuvette haricot peu profonde - 250 mm", attrs: [["Contenance", "800 ml"]] },
      { code: "37863", label: "Cuvette haricot peu profonde - 300 mm", attrs: [["Contenance", "1 500 ml"]] },
    ],
  },

  // ---------------------------------------------------------------- page 9
  {
    code: "27052",
    name: "Lame de biopsie – boîte de 20, stérile",
    brand: "Solution Orthopédique",
    category: "lames",
    page: 9,
    short: "Lame de biopsie cutanée stérile, lame en inox sur support plastique flexible, pour les excisions superficielles.",
    description: "Dispositif destiné à la chirurgie cutanée, qui procure des excisions nettes et propres avec un minimum de traumatisme tissulaire. Il sert à retirer des protubérances superficielles, des lésions planes ou profondes par une incision en forme de soucoupe. La lame dermique est en acier inoxydable, montée sur un support plastique flexible, avec une finition micro-meulée. Stérile, boîte de 20.",
    specs: [["Stérilité", "Stérile"], ["Lame", "Acier inoxydable sur support plastique flexible"]],
    variants: [{ code: "27052", label: "Lame de biopsie - stérile", minOrder: "boîte de 20" }],
  },
  {
    code: "22550",
    name: "Lames ciseau (chisel) microchirurgicales – podologie",
    brand: "Solution Orthopédique",
    category: "lames",
    page: 9,
    short: "Lames à bord plat biseauté en forme de ciseau, stérilisées par rayons gamma, pour la podologie.",
    description: "Lames conçues pour couper ou façonner l'os lors d'interventions chirurgicales. Leur bord plat biseauté ressemble à un ciseau et permet une découpe précise et contrôlée. En acier inoxydable et en acier au carbone, stérilisées par rayons gamma. Leur conception donne au chirurgien la précision nécessaire aux travaux délicats sur l'os, pour un résultat optimal et la sécurité du patient.",
    specs: [["Usage", "Podologie"], ["Matière", "Acier inoxydable et acier au carbone"], ["Stérilisation", "Rayons gamma"]],
    variants: [
      { code: "22550", label: "Lames ciseau taille 61 - podologie", minOrder: "boîte de 25" },
      { code: "22551", label: "Lames ciseau taille 61S - podologie", minOrder: "boîte de 25" },
      { code: "22552", label: "Lames ciseau taille 62 - podologie", minOrder: "boîte de 25" },
      { code: "22553", label: "Lames ciseau taille 62S - podologie", minOrder: "boîte de 25" },
    ],
  },
  {
    code: "25976",
    name: "Bassin de lit pantoufle avec poignée et couvercle – 1 500 ml",
    brand: "Solution Orthopédique",
    category: "urologie",
    page: 9,
    short: "Bassin de lit en polypropylène, avec poignée et couvercle, supporte 160 kg. Fabriqué au Royaume-Uni.",
    description: "Bassin de lit pour adultes avec couvercle, en polypropylène solide et durable. Poignée facile à saisir, bords et surfaces lisses. Adapté à un usage bariatrique : testé jusqu'à 160 kg. Peut être lavé à la main ou en laveur-désinfecteur à 80 °C / 90 °C ; 1 000 cycles garantis. Dispositif médical de classe I. Dimensions : 449 × 309 × 99 mm. Fabriqué au Royaume-Uni.",
    specs: [
      ["Contenance", "1 500 ml"],
      ["Matière", "Polypropylène"],
      ["Charge maximale", "160 kg"],
      ["Lavage / désinfection", "80 °C / 90 °C - 1 000 cycles"],
      ["Dimensions", "449 × 309 × 99 mm"],
      ["Classe", "I"],
      ["Origine", "Royaume-Uni"],
    ],
    deviceClass: "I",
    variants: [{ code: "25976", label: "Bassin pantoufle avec poignée et couvercle - 1 500 ml" }],
  },
  {
    code: "25977",
    name: "Urinal masculin avec poignée – 1 000 ml",
    brand: "Solution Orthopédique",
    category: "urologie",
    page: 9,
    short: "Urinal masculin en polyéthylène, poignée facile à tenir, supporte les cycles de désinfection. Fabriqué au Royaume-Uni.",
    description: "Urinal masculin portatif en polyéthylène solide et durable. Bouchon attaché à fermeture sûre pour éviter les renversements, réduire les mauvaises odeurs et le risque d'infection croisée. Peut être lavé à la main ou en laveur-désinfecteur à 80 °C / 90 °C ; 1 000 cycles garantis. Surfaces lisses et poignée creuse pour un nettoyage facile. Gradué. Dispositif médical de classe I. Dimensions : 180 × 100 × 85 mm. Fabriqué au Royaume-Uni.",
    specs: [
      ["Contenance", "1 000 ml"],
      ["Matière", "Polyéthylène"],
      ["Dimensions", "180 × 100 × 85 mm"],
      ["Classe", "I"],
      ["Origine", "Royaume-Uni"],
    ],
    deviceClass: "I",
    variants: [{ code: "25977", label: "Urinal masculin avec poignée - 1 000 ml" }],
  },

  // ---------------------------------------------------------------- page 10
  {
    code: "23900",
    name: "Cathéters intraveineux de sécurité BD Insyte™ Autoguard™",
    brand: "BD",
    category: "catheters-perfusion",
    page: 10,
    short: "Cathéters IV de sécurité avec protège-aiguille à bouton-poussoir, pour réduire les piqûres accidentelles. Droits ou à ailettes.",
    description: "Cathéters intraveineux périphériques sur aiguille, avec dispositif de sécurité à bouton-poussoir qui protège instantanément la pointe de l'aiguille et aide à réduire le risque de piqûre accidentelle. Technologie d'aiguille Instaflash™ avec encoche pour un reflux sanguin rapide ; matériau Vialon™ biomatériau qui s'assouplit à la température du corps, afin de réduire les phlébites et les infiltrations. Boîtes de 50. Notice multilingue.",
    specs: [
      ["Marque", "BD Insyte™ Autoguard™"],
      ["Dispositif de sécurité", "Protège-aiguille à bouton-poussoir"],
      ["Conditionnement", "Boîte de 50"],
    ],
    variants: [
      { group: "Droit", code: "23900", label: "Cathéter Autoguard 18G - 1,3 × 30 mm", minOrder: "boîte de 50", attrs: [["Réf. BD", "381844"], ["Calibre", "18G"], ["Couleur", "Vert"]] },
      { group: "Droit", code: "23901", label: "Cathéter Autoguard 20G - 1,1 × 30 mm", minOrder: "boîte de 50", attrs: [["Réf. BD", "381834"], ["Calibre", "20G"], ["Couleur", "Rose"]] },
      { group: "Droit", code: "23902", label: "Cathéter Autoguard 22G - 0,9 × 25 mm", minOrder: "boîte de 50", attrs: [["Réf. BD", "381823"], ["Calibre", "22G"], ["Couleur", "Bleu"]] },
      { group: "Droit", code: "23903", label: "Cathéter Autoguard 24G - 0,7 × 19 mm", minOrder: "boîte de 50", attrs: [["Réf. BD", "381812"], ["Calibre", "24G"], ["Couleur", "Jaune"]] },
      { group: "À ailettes", code: "23905", label: "Cathéter Autoguard à ailettes 18G - 1,3 × 30 mm", minOrder: "boîte de 50", attrs: [["Réf. BD", "381944"], ["Calibre", "18G"], ["Couleur", "Vert"]] },
      { group: "À ailettes", code: "23906", label: "Cathéter Autoguard à ailettes 20G - 1,1 × 30 mm", minOrder: "boîte de 50", attrs: [["Réf. BD", "381934"], ["Calibre", "20G"], ["Couleur", "Rose"]] },
      { group: "À ailettes", code: "23907", label: "Cathéter Autoguard à ailettes 22G - 0,9 × 25 mm", minOrder: "boîte de 50", attrs: [["Réf. BD", "381923"], ["Calibre", "22G"], ["Couleur", "Bleu"]] },
      { group: "À ailettes", code: "23908", label: "Cathéter Autoguard à ailettes 24G - 0,7 × 19 mm", minOrder: "boîte de 50", attrs: [["Réf. BD", "381912"], ["Calibre", "24G"], ["Couleur", "Jaune"]] },
    ],
  },
  {
    code: "37584",
    name: "Cathéters intraveineux Terumo® Surflo® I.V. – droits, stériles",
    brand: "Terumo",
    category: "catheters-perfusion",
    page: 10,
    short: "Cathéters IV Surflo® stériles, boîtes de 50, du 14G au 24G.",
    description: "Cathéters intraveineux Terumo® Surflo® (voie périphérique) pour un accès veineux stable, y compris en cas de veines difficiles. Mode d'emploi multilingue. Stériles, boîte de 50.",
    specs: [["Marque", "Terumo® Surflo®"], ["Conditionnement", "Boîte de 50"], ["Stérilité", "Stérile"]],
    variants: [
      { code: "37580", label: "Cathéter I.V. 14G × 2 1/2\" - 2,15 × 64 mm", minOrder: "boîte de 50", attrs: [["Réf. Terumo", "SR+OX1464C1"], ["Calibre", "14G"], ["Couleur", "Orange"]] },
      { code: "37584", label: "Cathéter I.V. 18G × 2 1/2\" - 1,3 × 64 mm", minOrder: "boîte de 50", attrs: [["Réf. Terumo", "SR+OX1864C1"], ["Calibre", "18G"], ["Couleur", "Vert"]] },
      { code: "37585", label: "Cathéter I.V. 20G × 1 1/4\" - 1,1 × 32 mm", minOrder: "boîte de 50", attrs: [["Réf. Terumo", "SR+OX2032C1"], ["Calibre", "20G"], ["Couleur", "Rose"]] },
      { code: "37587", label: "Cathéter I.V. 22G × 1\" - 0,85 × 25 mm", minOrder: "boîte de 50", attrs: [["Réf. Terumo", "SR+OX2225C1"], ["Calibre", "22G"], ["Couleur", "Bleu"]] },
      { code: "37588", label: "Cathéter I.V. 24G × 3/4\" - 0,67 × 19 mm", minOrder: "boîte de 50", attrs: [["Réf. Terumo", "SR+OX2419C1"], ["Calibre", "24G"], ["Couleur", "Jaune"]] },
    ],
  },

  // ------------------------------------------- fiches lues sur gimaitaly.com (données officielles complètes)
  {
    code: "25567",
    name: "Thermomètre de bain °C",
    brand: "Solution Orthopédique",
    category: "thermometres-pediatriques",
    short: "Thermomètre de bain : mesure la température de l'eau de 0 à 70 °C, livré sous blister à suspendre.",
    description: "Mesure la température de l'eau en 90 secondes. Plage de mesure de 0 °C à 70 °C. Livré sous blister à suspendre. Produit vendu jusqu'à épuisement du stock.",
    specs: [["Plage de mesure", "0 à 70 °C"], ["Temps de mesure", "90 secondes"], ["Conditionnement", "Blister à suspendre"]],
    ean: "8023279255676",
    deviceClass: "IIa",
    productType: "Produit médical",
    cnd: "V03010102",
    rdm: "237594",
    paraf: "939081079",
    saleUnit: "1 pièce",
    minOrder: "1",
    sourceUrl: "https://www.gimaitaly.com/Prodotti/soins-et-pharmacie-625/thermometres-657/thermometres-pediatriques-930/thermometre-de-bain-c-25567",
    variants: [{ code: "25567", label: "Thermomètre de bain °C", minOrder: "1" }],
  },
  {
    code: "25544",
    name: "Thermomètre numérique Grenouille °C – boîte à suspendre (pointe souple)",
    brand: "Solution Orthopédique",
    category: "thermometres-pediatriques",
    short: "Thermomètre numérique à pointe souple, affichage de 32 à 42,9 °C, boîte à suspendre.",
    description: "Thermomètre numérique à pointe souple, livré en boîte à suspendre. Plage d'affichage : 32 à 42,9 °C (90,0 à 109,9 °F).",
    specs: [["Plage d'affichage", "32 à 42,9 °C (90,0 à 109,9 °F)"], ["Pointe", "Souple"], ["Conditionnement", "Boîte à suspendre"]],
    ean: "8023279255447",
    deviceClass: "IIa",
    productType: "Produit médical",
    cnd: "V03010102",
    rdm: "1831018",
    paraf: "977810718",
    gmdn: "14035",
    saleUnit: "1 pièce",
    minOrder: "1",
    sourceUrl: "https://www.gimaitaly.com/Prodotti/soins-et-pharmacie-625/thermometres-657/thermometres-pediatriques-930/thermometre-digital-grenouille-c-boite-a-suspendre-25544",
    docs: [{ kind: "MANUAL", label: "Manuel", url: "https://www.gimaitaly.com/Download/157989/25544" }],
    variants: [{ code: "25544", label: "Thermomètre numérique Grenouille °C - boîte à suspendre", minOrder: "1" }],
  },
];
