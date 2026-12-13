// Traductions du catalogue de DÉMONSTRATION (13 produits, 3 catégories), indexées par « slug ».
// Un produit ou une catégorie créé depuis l'admin n'est pas dans cette liste : il s'affiche tel qu'il a été saisi (en français).
// Les caractéristiques techniques (« specs ») restent en français.
// Pour une vraie boutique multilingue : ajouter des colonnes de traduction en base (nameEn, nameAr…) ou une table dédiée.
import type { Lang } from "./i18n";

type Tr = { n: string; s?: string; d?: string };
type Entry = { en: Tr; ar: Tr };

// Nom français d'origine : une traduction n'est utilisée que si le nom n'a pas été modifié dans l'admin.

const frProducts: Record<string, string> = {"tensiometre-bras": "Tensiomètre électronique au bras", "tensiometre-poignet": "Tensiomètre de poignet", "thermometre-infrarouge": "Thermomètre infrarouge frontal", "oxymetre-doigt": "Oxymètre de pouls de doigt", "glucometre-connecte": "Glucomètre connecté + 10 bandelettes", "stethoscope-double-pavillon": "Stéthoscope double pavillon", "lit-electrique": "Lit médicalisé électrique 3 fonctions", "table-examen-pliante": "Table d'examen pliante", "chariot-soins-inox": "Chariot de soins en inox", "fauteuil-roulant-pliant": "Fauteuil roulant pliant léger", "deambulateur-aluminium": "Déambulateur pliant en aluminium", "cannes-reglables": "Cannes réglables (la paire)", "gants-nitrile": "Gants d'examen nitrile, boîte de 100", "compresses-steriles": "Compresses stériles 10 × 10, boîte de 50", "masques-ffp2": "Masques FFP2, boîte de 20", "blouses-jetables": "Blouses de protection jetables, lot de 10"};
const frCategories: Record<string, string> = {"consommables": "Consommables médicaux", "orthopedie": "Accessoires orthopédiques", "parapharmacie": "Produits parapharmacie"};

const products: Record<string, Entry> = {
  "tensiometre-bras": {
    en: { n: "Upper-arm blood pressure monitor", s: "Automatic reading, irregular heartbeat detection, 2 × 60 memories.", d: "Automatic cuff blood pressure monitor with a large, easy-to-read screen and irregular heartbeat detection. Two user profiles of 60 memories each let you track the blood pressure of two people. Universal cuff included." },
    ar: { n: "جهاز قياس ضغط الدم للعضد", s: "قياس تلقائي، كشف النبضات غير المنتظمة، ذاكرتان بسعة 60 قياساً.", d: "جهاز أوتوماتيكي لقياس ضغط الدم بسوار للعضد، بشاشة كبيرة واضحة وكشف للنبضات غير المنتظمة. يتيح ملفان للمستخدمين بسعة 60 قياساً لكل منهما متابعة ضغط شخصين. السوار الشامل مرفق." },
  },
  "tensiometre-poignet": {
    en: { n: "Wrist blood pressure monitor", s: "Compact and light, ideal for travel.", d: "Compact wrist blood pressure monitor with an on-screen positioning guide for reliable readings. It fits in its case and is perfect for travelling." },
    ar: { n: "جهاز قياس ضغط الدم للمعصم", s: "صغير وخفيف، مثالي للسفر.", d: "جهاز صغير لقياس ضغط الدم من المعصم مع دليل لتحديد الوضعية على الشاشة لقياس موثوق. يوضع في علبته ويناسب التنقل." },
  },
  "thermometre-infrarouge": {
    en: { n: "Infrared forehead thermometer", s: "Contactless reading in one second, fever alarm.", d: "Contactless forehead thermometer for fast, hygienic readings. The backlit screen changes colour with the temperature and the memory keeps the latest readings." },
    ar: { n: "ميزان حرارة بالأشعة تحت الحمراء للجبهة", s: "قياس بدون لمس في ثانية واحدة، وتنبيه عند الحمى.", d: "ميزان حرارة للجبهة بدون لمس لقياس سريع وصحي. تتغير ألوان الشاشة المضيئة حسب درجة الحرارة وتحتفظ الذاكرة بآخر القياسات." },
  },
  "oxymetre-doigt": {
    en: { n: "Fingertip pulse oximeter", s: "Oxygen saturation and heart rate, OLED screen.", d: "Compact oximeter showing oxygen saturation and heart rate. The OLED screen rotates with the position of your finger and the device switches off by itself after a few seconds of inactivity." },
    ar: { n: "جهاز قياس الأكسجين بالإصبع", s: "نسبة الأكسجين ومعدل ضربات القلب، شاشة OLED.", d: "جهاز صغير يعرض نسبة تشبّع الدم بالأكسجين ومعدل ضربات القلب. تدور شاشة OLED حسب وضعية الإصبع ويُطفأ الجهاز تلقائياً بعد بضع ثوانٍ من عدم الاستعمال." },
  },
  "glucometre-connecte": {
    en: { n: "Connected glucose meter + 10 test strips", s: "Result in 5 seconds, 500 memories, Bluetooth transfer.", d: "Compact blood glucose meter with a backlit screen, 7-, 14- and 30-day averages and Bluetooth transfer of results. Supplied with a lancing pen, 10 lancets and 10 test strips." },
    ar: { n: "جهاز قياس السكر المتصل + 10 شرائط", s: "النتيجة في 5 ثوانٍ، 500 ذاكرة، نقل عبر البلوتوث.", d: "جهاز صغير لقياس سكر الدم بشاشة مضيئة ومتوسطات لمدة 7 و14 و30 يوماً ونقل النتائج عبر البلوتوث. يُسلَّم مع قلم وخز و10 إبر و10 شرائط." },
  },
  "stethoscope-double-pavillon": {
    en: { n: "Dual-head stethoscope", s: "Sensitive acoustics, stainless steel chestpiece.", d: "Dual-head stethoscope for heart and lung auscultation. Latex-free tubing and soft interchangeable ear tips." },
    ar: { n: "سماعة طبية بوجهين", s: "صوتيات حساسة، رأس من الفولاذ المقاوم للصدأ.", d: "سماعة طبية بوجهين لفحص القلب والرئتين. أنبوب خالٍ من اللاتكس وسدادات أذن ناعمة قابلة للتبديل." },
  },
  "lit-electrique": {
    en: { n: "3-function electric medical bed", s: "Backrest, leg rest and adjustable height.", d: "Electric medical bed for home care. Wired remote control, folding side rails, locking castors and slatted base." },
    ar: { n: "سرير طبي كهربائي بثلاث وظائف", s: "رفع الظهر ورفع الساقين وارتفاع قابل للتعديل.", d: "سرير طبي كهربائي للعناية المنزلية. جهاز تحكم سلكي وحواجز جانبية قابلة للطي وعجلات بفرامل وقاعدة بألواح." },
  },
  "table-examen-pliante": {
    en: { n: "Folding examination table", s: "Adjustable backrest, light folding frame.", d: "Folding examination table with a tilting backrest and an easy-to-clean cover. It folds for transport and storage." },
    ar: { n: "طاولة فحص قابلة للطي", s: "مسند ظهر قابل للتعديل وهيكل خفيف قابل للطي.", d: "طاولة فحص قابلة للطي بمسند ظهر مائل وغطاء سهل التنظيف. تُطوى للنقل والتخزين." },
  },
  "chariot-soins-inox": {
    en: { n: "Stainless steel care trolley", s: "Two shelves, swivel castors with brakes.", d: "Stainless steel care trolley with two shelves and anti-spill edges. Four swivel castors, two of them with brakes." },
    ar: { n: "عربة عناية من الفولاذ المقاوم للصدأ", s: "رفّان وعجلات دوّارة بفرامل.", d: "عربة عناية من الفولاذ المقاوم للصدأ برفّين وحواف تمنع السقوط. أربع عجلات دوّارة منها اثنتان بفرامل." },
  },
  "fauteuil-roulant-pliant": {
    en: { n: "Lightweight folding wheelchair", s: "Steel frame, 18 kg, flip-up armrests.", d: "Manual folding wheelchair with removable footrests, hand brakes and quick-release rear wheels. It fits easily in a car boot." },
    ar: { n: "كرسي متحرك خفيف قابل للطي", s: "هيكل فولاذي، 18 كغ، مساند ذراع قابلة للرفع.", d: "كرسي متحرك يدوي قابل للطي، بمساند قدم قابلة للفك وفرامل يدوية وعجلات خلفية سريعة الفك. يوضع بسهولة في صندوق السيارة." },
  },
  "deambulateur-aluminium": {
    en: { n: "Folding aluminium walker", s: "Height-adjustable, 2 front wheels.", d: "Lightweight aluminium walker, adjustable to 8 height positions and foldable for transport. Non-slip tips and swivelling front wheels." },
    ar: { n: "مشّاية من الألمنيوم قابلة للطي", s: "قابلة لتعديل الارتفاع، عجلتان أماميتان.", d: "مشّاية خفيفة من الألمنيوم، قابلة للتعديل على 8 مستويات ارتفاع وللطي عند النقل. نهايات غير قابلة للانزلاق وعجلات أمامية دوّارة." },
  },
  "cannes-reglables": {
    en: { n: "Adjustable walking sticks (pair)", s: "Light aluminium, ergonomic handle.", d: "Pair of height-adjustable aluminium walking sticks with an ergonomic handle and non-slip tips." },
    ar: { n: "عكازان قابلان للتعديل (زوج)", s: "ألمنيوم خفيف ومقبض مريح.", d: "زوج من العكازات الألمنيوم القابلة لتعديل الارتفاع، بمقبض مريح ونهايات غير قابلة للانزلاق." },
  },
  "gants-nitrile": {
    en: { n: "Nitrile examination gloves, box of 100", s: "Powder-free, latex-free, sizes S to XL.", d: "Powder-free nitrile examination gloves, ambidextrous and textured at the fingertips for a good grip." },
    ar: { n: "قفازات فحص نتريل، علبة من 100", s: "بدون بودرة وبدون لاتكس، المقاسات S إلى XL.", d: "قفازات فحص من النتريل بدون بودرة، تناسب اليدين وبأطراف أصابع خشنة لقبضة جيدة." },
  },
  "compresses-steriles": {
    en: { n: "Sterile gauze pads 10 × 10, box of 50", s: "Non-woven, individually wrapped.", d: "Sterile non-woven gauze pads in individual pouches, for cleaning and protecting wounds." },
    ar: { n: "ضمادات معقمة 10 × 10، علبة من 50", s: "غير منسوجة ومغلفة فردياً.", d: "ضمادات معقمة غير منسوجة في أكياس فردية، لتنظيف الجروح وحمايتها." },
  },
  "masques-ffp2": {
    en: { n: "FFP2 masks, box of 20", s: "Valve-free, adjustable nose clip.", d: "FFP2 respiratory protection masks without valve, with comfortable ear loops and an adjustable nose clip. Individually wrapped." },
    ar: { n: "كمامات FFP2، علبة من 20", s: "بدون صمام، مشبك أنف قابل للتعديل.", d: "كمامات حماية تنفسية من نوع FFP2 بدون صمام، بأربطة مريحة ومشبك أنف قابل للتعديل. مغلفة فردياً." },
  },
  "blouses-jetables": {
    en: { n: "Disposable protective gowns, pack of 10", s: "Non-woven, long sleeves with elastic cuffs.", d: "Non-woven disposable gowns with long sleeves and elastic cuffs, fastened with ties at the waist and neck." },
    ar: { n: "أردية حماية للاستعمال الواحد، حزمة من 10", s: "غير منسوجة بأكمام طويلة وأساور مطاطية.", d: "أردية غير منسوجة للاستعمال الواحد بأكمام طويلة وأساور مطاطية، تُغلق بأربطة عند الخصر والرقبة." },
  },
};

const categories: Record<string, Entry> = {
  consommables: {
    en: { n: "Medical consumables", d: "Gloves, gauze pads, masks, gowns and small care supplies" },
    ar: { n: "المستلزمات الطبية الاستهلاكية", d: "قفازات وضمادات وكمامات وأردية ومستلزمات عناية صغيرة" },
  },
  orthopedie: {
    en: { n: "Orthopaedic accessories", d: "Wheelchairs, walkers, walking sticks and mobility aids" },
    ar: { n: "إكسسوارات أرتوبيدية", d: "كراسي متحركة ومشّايات وعكازات ومساعدات الحركة" },
  },
  parapharmacie: {
    en: { n: "Parapharmacy products", d: "Blood pressure monitors, thermometers, oximeters, glucose meters" },
    ar: { n: "منتجات شبه صيدلانية", d: "أجهزة قياس الضغط والحرارة والأكسجين والسكر" },
  },
};


const pick = (table: Record<string, Entry>, frNames: Record<string, string>, lang: Lang, slug: string, frName: string, key: keyof Tr, fallback: string) =>
  lang !== "fr" && frNames[slug] === frName ? (table[slug]?.[lang]?.[key] ?? fallback) : fallback;

/** `frName` = nom enregistré en base (français). Si l'admin l'a modifié, on n'applique pas la traduction de démonstration. */
export const productName = (lang: Lang, slug: string, frName: string) => pick(products, frProducts, lang, slug, frName, "n", frName);
export const productShort = (lang: Lang, p: { slug: string; name: string; short: string }) => pick(products, frProducts, lang, p.slug, p.name, "s", p.short);
export const productDescription = (lang: Lang, p: { slug: string; name: string; description: string }) => pick(products, frProducts, lang, p.slug, p.name, "d", p.description);
export const categoryName = (lang: Lang, slug: string, frName: string) => pick(categories, frCategories, lang, slug, frName, "n", frName);
export const categoryDescription = (lang: Lang, c: { slug: string; name: string; description: string }) => pick(categories, frCategories, lang, c.slug, c.name, "d", c.description);

/** Noms traduits (EN + AR) d'un produit / d'une catégorie, pour que la recherche trouve aussi « thermometer » ou « ميزان ». */
export const productSearchNames = (slug: string) => [products[slug]?.en?.n, products[slug]?.ar?.n].filter(Boolean) as string[];
export const categorySearchNames = (slug: string) => [categories[slug]?.en?.n, categories[slug]?.ar?.n].filter(Boolean) as string[];
