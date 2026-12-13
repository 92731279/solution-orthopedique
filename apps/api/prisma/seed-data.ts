// Catalogue d'EXEMPLE pour démarrer : marques, prix et descriptions sont provisoires et non vérifiés.
// À remplacer par les vrais produits de Solution Orthopédique (via l'admin ou ce fichier) avant la mise en ligne.
// Les images sont des visuels provisoires (apps/web/public/products) à remplacer par de vraies photos.

export const categories = [
  { slug: "consommables", name: "Consommables médicaux", description: "Gants, compresses, masques, blouses et petit matériel de soin", image: "/products/gants-nitrile.svg" },
  { slug: "orthopedie", name: "Accessoires orthopédiques", description: "Fauteuils roulants, déambulateurs, cannes et aides à la mobilité", image: "/products/fauteuil-pliant.svg" },
  { slug: "parapharmacie", name: "Produits parapharmacie", description: "Tensiomètres, thermomètres, oxymètres, glucomètres", image: "/products/tensiometre-bras.svg" },
];

export type SeedProduct = {
  slug: string; reference: string; name: string; brand: string; category: string;
  price: number; oldPrice?: number; quantity: number; featured?: boolean;
  short: string; description: string; specs: [string, string][];
};

export const products: SeedProduct[] = [
  { slug: "tensiometre-bras", reference: "SO-001", name: "Tensiomètre électronique au bras", brand: "Cardiva", category: "parapharmacie", price: 129, quantity: 25, featured: true,
    short: "Mesure automatique, détection des battements irréguliers, 2 × 60 mémoires.",
    description: "Tensiomètre automatique à brassard avec grand écran lisible et détection des battements irréguliers. Deux profils utilisateurs de 60 mémoires chacun permettent de suivre la tension de deux personnes. Brassard universel fourni.",
    specs: [["Brassard", "22 – 42 cm"], ["Mémoire", "2 × 60 mesures"], ["Alimentation", "4 piles AA ou adaptateur secteur"], ["Arrêt", "Automatique après 3 minutes"]] },
  { slug: "tensiometre-poignet", reference: "SO-002", name: "Tensiomètre de poignet", brand: "Cardiva", category: "parapharmacie", price: 95, quantity: 18,
    short: "Compact et léger, idéal pour les déplacements.",
    description: "Tensiomètre de poignet compact avec guide de positionnement à l'écran pour une mesure fiable. Il se range dans son étui et convient aux déplacements.",
    specs: [["Poignet", "13,5 – 21,5 cm"], ["Mémoire", "90 mesures"], ["Alimentation", "2 piles AAA"], ["Poids", "110 g"]] },
  { slug: "thermometre-infrarouge", reference: "SO-003", name: "Thermomètre infrarouge frontal", brand: "Thermia", category: "parapharmacie", price: 49.9, oldPrice: 59, quantity: 40,
    short: "Mesure sans contact en une seconde, alarme de fièvre.",
    description: "Thermomètre frontal sans contact pour une mesure rapide et hygiénique. L'écran rétroéclairé change de couleur selon la température et la mémoire conserve les dernières mesures.",
    specs: [["Plage", "32 – 42,9 °C"], ["Précision", "± 0,2 °C"], ["Mémoire", "32 mesures"], ["Alimentation", "2 piles AAA"]] },
  { slug: "oxymetre-doigt", reference: "SO-004", name: "Oxymètre de pouls de doigt", brand: "Oxyline", category: "parapharmacie", price: 59, quantity: 30, featured: true,
    short: "Saturation en oxygène et fréquence cardiaque, écran OLED.",
    description: "Oxymètre compact qui affiche la saturation en oxygène et la fréquence cardiaque. L'écran OLED s'oriente selon la position du doigt et l'appareil s'éteint seul après quelques secondes d'inactivité.",
    specs: [["Mesures", "SpO₂, pouls"], ["Écran", "OLED, 4 orientations"], ["Alimentation", "2 piles AAA"], ["Poids", "50 g avec piles"]] },
  { slug: "glucometre-connecte", reference: "SO-005", name: "Glucomètre connecté + 10 bandelettes", brand: "Glucia", category: "parapharmacie", price: 89.5, oldPrice: 110, quantity: 5, featured: true,
    short: "Résultat en 5 secondes, 500 mémoires, transfert Bluetooth.",
    description: "Lecteur de glycémie compact avec écran rétroéclairé, moyennes sur 7, 14 et 30 jours et transfert des résultats par Bluetooth. Livré avec un stylo autopiqueur, 10 lancettes et 10 bandelettes.",
    specs: [["Temps de mesure", "5 secondes"], ["Mémoire", "500 résultats"], ["Connectivité", "Bluetooth 5.0"], ["Alimentation", "2 piles AAA"]] },
  { slug: "stethoscope-double-pavillon", reference: "SO-006", name: "Stéthoscope double pavillon", brand: "Cardiva", category: "parapharmacie", price: 79, quantity: 12,
    short: "Acoustique sensible, pavillon en acier inoxydable.",
    description: "Stéthoscope à double pavillon pour l'auscultation cardiaque et pulmonaire. Tubulure sans latex et embouts souples interchangeables.",
    specs: [["Pavillon", "Double, acier inoxydable"], ["Tubulure", "Sans latex, 71 cm"], ["Poids", "160 g"]] },
  { slug: "fauteuil-roulant-pliant", reference: "SO-007", name: "Fauteuil roulant pliant léger", brand: "Mobiflex", category: "orthopedie", price: 690, oldPrice: 780, quantity: 6, featured: true,
    short: "Châssis acier, 18 kg, accoudoirs relevables.",
    description: "Fauteuil roulant manuel pliant, avec repose-pieds amovibles, freins à main et roues arrière à démontage rapide. Il se range facilement dans un coffre de voiture.",
    specs: [["Charge maximale", "110 kg"], ["Poids", "18 kg"], ["Largeur d'assise", "46 cm"], ["Roues arrière", "24 pouces, démontage rapide"]] },
  { slug: "deambulateur-aluminium", reference: "SO-008", name: "Déambulateur pliant en aluminium", brand: "Mobiflex", category: "orthopedie", price: 165, quantity: 10,
    short: "Réglable en hauteur, 2 roues avant.",
    description: "Déambulateur léger en aluminium, réglable sur 8 positions de hauteur et pliable pour le transport. Embouts antidérapants et roues avant pivotantes.",
    specs: [["Hauteur", "78 – 95 cm, 8 positions"], ["Charge maximale", "100 kg"], ["Poids", "2,6 kg"]] },
  { slug: "cannes-reglables", reference: "SO-009", name: "Cannes réglables (la paire)", brand: "Mobiflex", category: "orthopedie", price: 35, quantity: 22,
    short: "Aluminium léger, poignée ergonomique.",
    description: "Paire de cannes en aluminium réglables en hauteur, avec poignée ergonomique et embouts antidérapants.",
    specs: [["Hauteur", "73 – 97 cm"], ["Charge maximale", "100 kg"], ["Poids par canne", "340 g"]] },
  { slug: "gants-nitrile", reference: "SO-010", name: "Gants d'examen nitrile, boîte de 100", brand: "Safehands", category: "consommables", price: 24.5, quantity: 120, featured: true,
    short: "Non poudrés, sans latex, tailles S à XL.",
    description: "Gants d'examen en nitrile non poudrés, ambidextres et texturés au bout des doigts pour une bonne préhension.",
    specs: [["Matière", "Nitrile non poudré"], ["Tailles", "S, M, L, XL"], ["Conditionnement", "100 gants"]] },
  { slug: "compresses-steriles", reference: "SO-011", name: "Compresses stériles 10 × 10, boîte de 50", brand: "Safehands", category: "consommables", price: 12.9, quantity: 60,
    short: "Non tissées, emballées individuellement.",
    description: "Compresses non tissées stériles en sachets individuels, pour le nettoyage et la protection des plaies.",
    specs: [["Dimensions", "10 × 10 cm"], ["Matière", "Non tissée"], ["Conditionnement", "50 sachets individuels"]] },
  { slug: "masques-ffp2", reference: "SO-012", name: "Masques FFP2, boîte de 20", brand: "Airshield", category: "consommables", price: 32, quantity: 45,
    short: "Sans valve, barrette nasale ajustable.",
    description: "Masques de protection respiratoire de type FFP2 sans valve, avec élastiques confortables et barrette nasale ajustable. Emballés individuellement.",
    specs: [["Type", "FFP2, sans valve"], ["Conditionnement", "20 masques emballés individuellement"]] },
  { slug: "blouses-jetables", reference: "SO-013", name: "Blouses de protection jetables, lot de 10", brand: "Airshield", category: "consommables", price: 28, quantity: 0,
    short: "Non tissées, manches longues avec poignets élastiques.",
    description: "Blouses jetables non tissées à manches longues et poignets élastiques, fermeture par liens à la taille et au cou.",
    specs: [["Matière", "Non tissée"], ["Taille", "Unique"], ["Conditionnement", "10 blouses"]] },
];
