export interface BrandPiece {
  id: string;
  name: string;
  line: string;
  status: string;
  image: string;
  description: string;
}

export const SAFAR_BRAND_PIECES: BrandPiece[] = [
  {
    id: "black-tide",
    name: "BLACK TIDE",
    line: "SAFAR BRAND 2.0 · Флагман",
    status: "Концепт · Закрытый показ",
    image: "/media/real/hero_s7far.webp",
    description:
      "Монохромная форма с акцентом на силуэт, фактуру плотного хлопка и ночную палитру S7FAR.",
  },
  {
    id: "nocturne-shell",
    name: "NOCTURNE 35MM",
    line: "SAFAR BRAND 2.0 · Визуальная линия",
    status: "В разработке",
    image: "/media/real/photo_night_car.webp",
    description:
      "Одежда как продолжение кадра: графит, глубокий чёрный, чистая геометрия без лишнего шума.",
  },
  {
    id: "monolith-07",
    name: "MONOLITH 07",
    line: "SAFAR BRAND 2.0 · Лимитированная идея",
    status: "Ранний доступ через Telegram",
    image: "/media/real/photo_backstage.webp",
    description:
      "Авторская символика 07 и ручная работа с деталями. Выход ограниченными тиражами по анонсу.",
  },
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
