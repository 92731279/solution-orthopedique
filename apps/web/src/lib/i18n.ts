// Textes de l'interface par langue + helpers. La langue choisie est stockée dans un cookie (voir i18n-client.tsx),
// lue côté serveur par i18n-server.ts, et pilote <html lang dir> (RTL pour l'arabe).
import { shopAr, shopEn, shopFr, type ShopDict } from "./i18n-shop";

export type Lang = "fr" | "ar" | "en";
export const languages: { code: Lang; label: string; dir: "ltr" | "rtl" }[] = [
  { code: "fr", label: "Français", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "en", label: "English", dir: "ltr" },
];
export const LANG_COOKIE = "so-lang";
export const isLang = (v: unknown): v is Lang => v === "fr" || v === "ar" || v === "en";

/** Remplace {cle} par la valeur : fmt("Voir {name}", { name: "X" }) */
export const fmt = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

const fr = {
  // Global / en-tête
  demoBanner: "Site de démonstration : produits, prix et société fictifs. Aucune commande ne sera livrée.",
  freeShipBar: "Livraison offerte dès {amount} partout en Tunisie · Paiement à la livraison",
  navHome: "Accueil", navCatalogue: "Catalogue", navContact: "Contact",
  search: "Rechercher un produit…", searchAria: "Rechercher",
  openCart: "Ouvrir le panier ({count})", menu: "Menu",
  themeToLight: "Passer en mode clair", themeToDark: "Passer en mode sombre", language: "Langue",
  // Produits / hero showcase
  showcaseLabel: "Produits phares", productOfTheMoment: "Produit du moment",
  payOnDelivery: "Paiement à la livraison", pickupFree: "Ou retrait gratuit en magasin",
  seeProduct: "Voir {name}", inStock: "En stock", lowStock: "Stock limité", onOrder: "Sur commande",
  add: "Ajouter", addAria: "Ajouter {name} au panier",
  // Vidéo
  videoLabel: "Présentation Solution Orthopédique", soundOn: "Activer le son", soundActive: "Son activé", soundOff: "Couper le son", playVideo: "Lire la vidéo",
  // Tiroir panier
  cartTitle: "Mon panier", closeCart: "Fermer le panier", freeLeft: "Plus que {amount} pour la livraison offerte",
  freeReached: "Livraison offerte !", progressAria: "Progression vers la livraison offerte", cartEmpty: "Votre panier est vide",
  freeFrom: "Livraison offerte dès {amount}.", explore: "Explorer nos produits", decrease: "Diminuer", increase: "Augmenter",
  removeItem: "Retirer {name}", subtotal: "Sous-total", delivery: "Livraison", offered: "Offerte", total: "Total",
  checkout: "Commander", viewCart: "Voir le panier complet",
  // Accueil
  heroBadge: "Matériels médicaux & orthopédie · Tunisie",
  heroTitle1: "Le matériel médical ", heroTitleAccent: "de confiance", heroTitle2: ", livré chez vous.",
  heroText: "Consommables médicaux, accessoires orthopédiques et produits de parapharmacie — pour les cabinets, cliniques et familles.",
  exploreProducts: "Explorer nos produits", seeCategories: "Voir les catégories",
  statDelivery: "Livraison en Tunisie", statFreeFrom: "Livraison offerte dès", statFee: "Sinon, frais de livraison",
  catEyebrow: "Catégories", catTitle: "Tout pour le soin, au même endroit", fullCatalogue: "Tout le catalogue",
  featEyebrow: "Sélection", featTitle: "Produits phares",
  promoBadge: "Livraison offerte", promoTitle: "Livraison offerte dès 300 DT",
  promoText: "Pour toute commande à partir de 300 DT, les frais de livraison vous sont offerts. Le retrait en magasin est toujours gratuit.",
  seeCatalogue: "Voir le catalogue",
  valuesEyebrow: "Nos engagements", valuesTitle: "Simple, clair et transparent",
  r1t: "Sélection soignée", r1d: "Un catalogue ciblé de matériel médical courant, avec fiches détaillées.",
  r2t: "Livraison rapide", r2d: "24 à 72 h partout en Tunisie, offerte dès 300 DT.",
  r3t: "Retrait en magasin", r3d: "Récupérez votre commande gratuitement en magasin.",
  r4t: "Une équipe à l'écoute", r4d: "Une question sur un produit ? Écrivez-nous ou appelez-nous du lundi au samedi.",
  brandsEyebrow: "Marques du catalogue",
  heroSearchPlaceholder: "Tensiomètre, fauteuil roulant, gants…", searchBtn: "Rechercher", searchProductAria: "Rechercher un produit",
  // Pied de page
  footTagline: "Vente de matériels médicaux, accessoires orthopédiques et produits de parapharmacie, pour les professionnels comme pour les particuliers.",
  footLinks: "Liens utiles", footAdmin: "Espace administrateur", footDelivery: "Livraison & retrait",
  footCgv: "Conditions générales de vente", footLegal: "Mentions légales", footPrivacy: "Confidentialité & cookies",
  footContactUs: "Nous contacter", footCopyright: "© {year} {name}. Tous droits réservés.",
};
type BaseDict = typeof fr;
export type Dict = BaseDict & ShopDict;

const en: BaseDict = {
  demoBanner: "Demo site: products, prices and company are fictional. No order will be delivered.",
  freeShipBar: "Free delivery from {amount} across Tunisia · Pay on delivery",
  navHome: "Home", navCatalogue: "Catalogue", navContact: "Contact",
  search: "Search a product…", searchAria: "Search",
  openCart: "Open cart ({count})", menu: "Menu",
  themeToLight: "Switch to light mode", themeToDark: "Switch to dark mode", language: "Language",
  showcaseLabel: "Featured products", productOfTheMoment: "Product of the moment",
  payOnDelivery: "Pay on delivery", pickupFree: "Or free in-store pickup",
  seeProduct: "View {name}", inStock: "In stock", lowStock: "Low stock", onOrder: "On order",
  add: "Add", addAria: "Add {name} to cart",
  videoLabel: "Solution Orthopédique presentation", soundOn: "Turn sound on", soundActive: "Sound on", soundOff: "Mute", playVideo: "Play video",
  cartTitle: "My cart", closeCart: "Close cart", freeLeft: "Only {amount} left for free delivery",
  freeReached: "Free delivery unlocked!", progressAria: "Progress towards free delivery", cartEmpty: "Your cart is empty",
  freeFrom: "Free delivery from {amount}.", explore: "Explore our products", decrease: "Decrease", increase: "Increase",
  removeItem: "Remove {name}", subtotal: "Subtotal", delivery: "Delivery", offered: "Free", total: "Total",
  checkout: "Checkout", viewCart: "View full cart",
  heroBadge: "Medical equipment & orthopaedics · Tunisia",
  heroTitle1: "Medical equipment you can ", heroTitleAccent: "trust", heroTitle2: ", delivered to your door.",
  heroText: "Medical consumables, orthopaedic accessories and parapharmacy products — for practices, clinics and families.",
  exploreProducts: "Explore our products", seeCategories: "Browse categories",
  statDelivery: "Delivery in Tunisia", statFreeFrom: "Free delivery from", statFee: "Otherwise, delivery fee",
  catEyebrow: "Categories", catTitle: "Everything for care, in one place", fullCatalogue: "Full catalogue",
  featEyebrow: "Selection", featTitle: "Featured products",
  promoBadge: "Free delivery", promoTitle: "Free delivery from 300 DT",
  promoText: "On every order of 300 DT or more, delivery is free. In-store pickup is always free.",
  seeCatalogue: "View catalogue",
  valuesEyebrow: "Our commitments", valuesTitle: "Simple, clear and transparent",
  r1t: "Carefully selected", r1d: "A focused catalogue of everyday medical equipment, with detailed product pages.",
  r2t: "Fast delivery", r2d: "24 to 72 h across Tunisia, free from 300 DT.",
  r3t: "Store pickup", r3d: "Collect your order for free in store.",
  r4t: "A team that listens", r4d: "A question about a product? Write to us or call us Monday to Saturday.",
  brandsEyebrow: "Catalogue brands",
  heroSearchPlaceholder: "Blood pressure monitor, wheelchair, gloves…", searchBtn: "Search", searchProductAria: "Search a product",
  footTagline: "Medical equipment, orthopaedic accessories and parapharmacy products, for professionals and individuals alike.",
  footLinks: "Useful links", footAdmin: "Admin area", footDelivery: "Delivery & pickup",
  footCgv: "Terms of sale", footLegal: "Legal notice", footPrivacy: "Privacy & cookies",
  footContactUs: "Contact us", footCopyright: "© {year} {name}. All rights reserved.",
};

const ar: BaseDict = {
  demoBanner: "موقع تجريبي: المنتجات والأسعار والشركة وهمية. لن يتم تسليم أي طلب.",
  freeShipBar: "توصيل مجاني ابتداءً من {amount} في كامل تونس · الدفع عند الاستلام",
  navHome: "الرئيسية", navCatalogue: "الكتالوج", navContact: "اتصل بنا",
  search: "ابحث عن منتج…", searchAria: "بحث",
  openCart: "فتح السلة ({count})", menu: "القائمة",
  themeToLight: "التبديل إلى الوضع الفاتح", themeToDark: "التبديل إلى الوضع الداكن", language: "اللغة",
  showcaseLabel: "المنتجات المميزة", productOfTheMoment: "منتج اللحظة",
  payOnDelivery: "الدفع عند الاستلام", pickupFree: "أو استلام مجاني من المحل",
  seeProduct: "عرض {name}", inStock: "متوفر", lowStock: "كمية محدودة", onOrder: "حسب الطلب",
  add: "أضف", addAria: "أضف {name} إلى السلة",
  videoLabel: "تقديم سولسيون أرتوبيديك", soundOn: "تفعيل الصوت", soundActive: "الصوت مفعّل", soundOff: "كتم الصوت", playVideo: "تشغيل الفيديو",
  cartTitle: "سلتي", closeCart: "إغلاق السلة", freeLeft: "بقي {amount} فقط للحصول على التوصيل المجاني",
  freeReached: "التوصيل مجاني!", progressAria: "التقدم نحو التوصيل المجاني", cartEmpty: "سلتك فارغة",
  freeFrom: "توصيل مجاني ابتداءً من {amount}.", explore: "استكشف منتجاتنا", decrease: "إنقاص", increase: "زيادة",
  removeItem: "إزالة {name}", subtotal: "المجموع الفرعي", delivery: "التوصيل", offered: "مجاني", total: "المجموع",
  checkout: "إتمام الطلب", viewCart: "عرض السلة كاملة",
  heroBadge: "معدات طبية وأرتوبيديا · تونس",
  heroTitle1: "معدات طبية ", heroTitleAccent: "موثوقة", heroTitle2: "، تصلك حتى باب بيتك.",
  heroText: "مستلزمات طبية استهلاكية وإكسسوارات أرتوبيدية ومنتجات شبه صيدلانية — للعيادات والمصحات والعائلات.",
  exploreProducts: "استكشف منتجاتنا", seeCategories: "عرض الفئات",
  statDelivery: "التوصيل في تونس", statFreeFrom: "توصيل مجاني ابتداءً من", statFee: "رسوم التوصيل في الحالات الأخرى",
  catEyebrow: "الفئات", catTitle: "كل ما تحتاجه للعناية في مكان واحد", fullCatalogue: "الكتالوج كاملاً",
  featEyebrow: "تشكيلة مختارة", featTitle: "المنتجات المميزة",
  promoBadge: "توصيل مجاني", promoTitle: "توصيل مجاني ابتداءً من 300 DT",
  promoText: "لكل طلب يبدأ من 300 DT، رسوم التوصيل علينا. والاستلام من المحل مجاني دائماً.",
  seeCatalogue: "عرض الكتالوج",
  valuesEyebrow: "التزاماتنا", valuesTitle: "بسيط وواضح وشفاف",
  r1t: "اختيار مدروس", r1d: "كتالوج مركّز من المعدات الطبية الشائعة، مع بطاقات تفصيلية.",
  r2t: "توصيل سريع", r2d: "من 24 إلى 72 ساعة في كامل تونس، ومجاني ابتداءً من 300 DT.",
  r3t: "الاستلام من المحل", r3d: "استلم طلبك مجاناً من المحل.",
  r4t: "فريق في خدمتك", r4d: "سؤال عن منتج؟ راسلنا أو اتصل بنا من الإثنين إلى السبت.",
  brandsEyebrow: "علامات الكتالوج",
  heroSearchPlaceholder: "جهاز قياس الضغط، كرسي متحرك، قفازات…", searchBtn: "بحث", searchProductAria: "البحث عن منتج",
  footTagline: "بيع معدات طبية وإكسسوارات أرتوبيدية ومنتجات شبه صيدلانية، للمهنيين والأفراد على حد سواء.",
  footLinks: "روابط مفيدة", footAdmin: "فضاء المسؤول", footDelivery: "التوصيل والاستلام",
  footCgv: "الشروط العامة للبيع", footLegal: "الإشعارات القانونية", footPrivacy: "الخصوصية وملفات الارتباط",
  footContactUs: "اتصل بنا", footCopyright: "© {year} {name}. جميع الحقوق محفوظة.",
};

export const dictionaries: Record<Lang, Dict> = { fr: { ...fr, ...shopFr }, en: { ...en, ...shopEn }, ar: { ...ar, ...shopAr } };

/** Choisit « un » ou « plusieurs » : plural(t.itemsOne, t.itemsMany, 3, { count: 3 }) */
export const plural = (one: string, many: string, n: number, vars: Record<string, string | number> = {}) => fmt(n === 1 ? one : many, { count: n, ...vars });

/** Locale des dates et nombres selon la langue. */
export const dateLocale: Record<Lang, string> = { fr: "fr-FR", en: "en-GB", ar: "ar-TN-u-nu-latn" };
