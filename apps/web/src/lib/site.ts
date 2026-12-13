// Informations de l'entreprise affichées sur tout le site, les e-mails et les pages légales.
// ⚠ Les valeurs marquées « À COMPLÉTER » doivent être remplacées avant la mise en ligne.
export const site = {
  name: "Solution Orthopédique",
  nameAr: "سولسيون أرتوبيديك",
  tagline: "Matériels médicaux & orthopédie en Tunisie",
  // Bandeau « site de démonstration » : désactivé. Mettre NEXT_PUBLIC_DEMO=true pour le réafficher.
  demo: process.env.NEXT_PUBLIC_DEMO === "true",
  // Tant que les pages légales n'ont pas été relues par un professionnel, une note l'indique en haut de chaque page.
  // Mettre NEXT_PUBLIC_LEGAL_REVIEWED=true une fois la relecture faite.
  legalDraft: process.env.NEXT_PUBLIC_LEGAL_REVIEWED !== "true",
  legalName: "Solution Orthopédique",
  taxId: "Matricule fiscal : À COMPLÉTER",
  city: "À COMPLÉTER",
  address: "Adresse à compléter, Tunisie", // À COMPLÉTER
  pickupLabel: "Retrait en magasin chez Solution Orthopédique (adresse à compléter). Appelez-nous pour connaître les horaires.",
  phone: "+216 56 107 992",
  phone2: "+216 71 757 345",
  fax: "+216 71 757 343",
  email: "solution.orthopedique@gmail.com",
  // Numéro WhatsApp au format international sans « + ». À vérifier : doit être un numéro qui a WhatsApp.
  whatsapp: "21656107992",
  hours: "À compléter (jours et horaires d'ouverture)",
  host: "Hébergement : Vercel Inc. (site) et Render Services, Inc. (serveur) — à vérifier selon votre contrat.",
};
