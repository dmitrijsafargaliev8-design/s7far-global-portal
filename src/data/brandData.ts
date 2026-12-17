export interface BrandPiece {
  id: string;
  name: string;
  line: string;
  status: string;
  image: string;
  description: string;
}

export interface BrandNodeSpec {
  code: string;
  title: string;
  zone: string;
  spec: string;
  detail: string;
}

export interface BrandHardwareSpec {
  material: string;
  grade: string;
  elements: string;
  finish: string;
}

export const SAFAR_BRAND_PIECES: BrandPiece[] = [
  {
    id: "black-tide",
    name: "BLACK TIDE",
    line: "HERO #1 · 520 GSM FRENCH TERRY",
    status: "IN DEVELOPMENT · PRE-LAUNCH",
    image: "/media/real/hero_s7far.webp",
    description:
      "Флагманская форма SAFAR BRAND 2.0 из плотного хлопка 520 GSM с 8-узловой архитектурой отделки, геометрией 45° и титановой пластиной Ti-Gr5.",
  },
  {
    id: "nocturne-35mm",
    name: "NOCTURNE 35MM",
    line: "VISUAL LINE · MONOCHROME",
    status: "CONCEPT ARCHIVE",
    image: "/media/real/photo_night_car.webp",
    description:
      "Одежда как продолжение кадра: глубокий чёрный, графит, серебро и чистый архитектурный силуэт без лишнего шума.",
  },
  {
    id: "monolith-07",
    name: "MONOLITH 07",
    line: "LIMITED OBJECTS · SB7·04",
    status: "EARLY ACCESS VIA TELEGRAM",
    image: "/media/real/photo_backstage.webp",
    description:
      "Авторская монограмма SB7·04 и инженерная фурнитура. Каждый объект получает собственное имя вместо серийных ярлыков.",
  },
];

export const BRAND_TRIM_NODES: BrandNodeSpec[] = [
  {
    code: "N01",
    title: "NFC Titanium Serial Vault Patch",
    zone: "95 × 70 mm · Internal Vault",
    spec: "Grade 5 Titanium + NTAG 424 DNA",
    detail:
      "Серийная титановая пластина с ферритовым экраном и TPU-инкапсуляцией для криптографической проверки подлинности.",
  },
  {
    code: "N02",
    title: "Interior Carry Sling Strap",
    zone: "32 mm · Internal Shoulder System",
    spec: "316L Matte Obsidian PVD Buckle",
    detail:
      "Внутренняя стропа переноски 32 мм на тактической магнитной пряжке — вещь можно носить за спиной в помещении.",
  },
  {
    code: "N03",
    title: "Secret 45° AquaGuard Vault Pocket",
    zone: "45° Diagonal Cut · Hidden Entry",
    spec: "Water-Resistant #8 Excella PVD",
    detail:
      "Скрытый карман под фирменным углом 45° с влагозащитной молнией и чистой линией шва.",
  },
  {
    code: "N04",
    title: "Couture Neck Architecture",
    zone: "Collar & Hood Structural Seam",
    spec: "Reinforced 520 GSM Geometry",
    detail:
      "Усиленная архитектура горловины и капюшона, сохраняющая монументальную форму без провисания.",
  },
  {
    code: "N05",
    title: "Spine Leather & Titanium Badge",
    zone: "56 × 34 mm · Upper Back Axis",
    spec: "Ti-Gr5 Micro-Torx Captive Mount",
    detail:
      "Спинной бейдж на закрытых резьбовых втулках Micro-Torx с гравировкой монограммы SB7·04.",
  },
  {
    code: "N06",
    title: "Modular Arm Patch",
    zone: "78 × 34 mm · Left Sleeve",
    spec: "Precision 45° Bevel · Removable",
    detail:
      "Модульный рукавный патч со скосом 45° и минималистичной тактильной фактурой.",
  },
  {
    code: "N07",
    title: "Collector Hangtag & Metal Keycard",
    zone: "BLOCK 3 SMART LUXURY",
    spec: "0.8 mm Beveled Card + Ti Token",
    detail:
      "Трёхслойный коллекционный хангтег с металлическим жетоном и картой доступа со скосом 45°.",
  },
  {
    code: "N08",
    title: "Stealth 3M Piping & 45° Cuff",
    zone: "Sleeve & Hem Perimeter",
    spec: "Reflective Charcoal Line",
    detail:
      "Скрытый светоотражающий кант, проявляющийся только в ночном свете фар и вспышек 35mm.",
  },
];

export const BRAND_HARDWARE_HYBRID: BrandHardwareSpec[] = [
  {
    material: "Grade 5 Titanium",
    grade: "Ti-6Al-4V (Ti-Gr5)",
    elements: "Серийная пластина BLACK TIDE · 001/100, NFC/спинной бейдж, жетон хангтега, фиксатор шнура, винты Micro-Torx",
    finish: "Raw Brushed Titanium",
  },
  {
    material: "316L Surgical Steel",
    grade: "Matte Obsidian PVD (F01)",
    elements: "Тактическая магнитная пряжка 32 мм, карабин SB7·04, CNC-люверсы Ø12 мм, рифлёные эглеты Ø6×24 мм",
    finish: "Deep Matte Obsidian",
  },
  {
    material: "Polished Brass + PVD",
    grade: "YKK #8 Excella",
    elements: "Основная и потайная молнии с плавным ходом и кастомным пуллером 45°",
    finish: "Dark Gunmetal PVD",
  },
];

export const BRAND_PALETTE = [
  { name: "Pitch Black", hex: "#050507", role: "Base Canvas (90%)" },
  { name: "Graphite", hex: "#121218", role: "Surface & Cards" },
  { name: "Silver Mist", hex: "#D4D4DC", role: "Secondary Typography (7%)" },
  { name: "Electric Crimson", hex: "#E50914", role: "Signal Accent (3%)" },
  { name: "Pure White", hex: "#FFFFFF", role: "Primary Contrast" },
];

export const REAL_S7FAR_PHOTOS = [
  {
    id: "hero",
    src: "/media/real/hero_s7far.webp",
    title: "S7FAR · MONOLITH PORTRAIT",
    cat: "portrait" as const,
    caption: "Официальный портрет · 35mm Nocturne",
  },
  {
    id: "studio-main",
    src: "/media/real/studio_s7far.webp",
    title: "STUDIO SESSION · 01",
    cat: "studio" as const,
    caption: "Работа над дебютным звучанием",
  },
  {
    id: "studio-session",
    src: "/media/real/photo_studio_session.webp",
    title: "STUDIO SESSION · 02",
    cat: "studio" as const,
    caption: "Ночная сессия в студии",
  },
  {
    id: "backstage",
    src: "/media/real/photo_backstage.webp",
    title: "BACKSTAGE · RAW FRAME",
    cat: "backstage" as const,
    caption: "Закулисье съёмки · аналоговый свет",
  },
  {
    id: "night-car",
    src: "/media/real/photo_night_car.webp",
    title: "NIGHT DRIVE · ODESA",
    cat: "backstage" as const,
    caption: "Ночной город · 35mm кадр",
  },
  {
    id: "chair",
    src: "/media/real/photo_chair.webp",
    title: "STILL FRAME · 07",
    cat: "portrait" as const,
    caption: "Тишина перед стартом",
  },
];
