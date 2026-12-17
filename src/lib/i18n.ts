export type LangCode = "ru" | "en" | "uk" | "de" | "es" | "fr" | "pt";

export const LANG_OPTIONS: { code: LangCode; label: string }[] = [
  { code: "ru", label: "RU" },
  { code: "en", label: "EN" },
  { code: "uk", label: "UA" },
  { code: "de", label: "DE" },
  { code: "es", label: "ES" },
  { code: "fr", label: "FR" },
  { code: "pt", label: "PT" },
];

export interface I18nStrings {
  badge: string;
  heroTagline: string;
  heroDesc: string;
  noTracksTitle: string;
  noTracksText: string;
  tgBtn: string;
  vipBtn: string;
  navHome: string;
  navVisual: string;
  navWall: string;
  navMore: string;
  waitlistTag: string;
  waitlistTitle: string;
  waitlistSub: string;
  waitlistBtn: string;
  storyTag: string;
  storyTitle: string;
  ch1Title: string;
  ch1Text: string;
  ch2Title: string;
  ch2Text: string;
  ch3Title: string;
  ch3Text: string;
  copyEpk: string;
  epkCopied: string;
}

export const I18N: Record<LangCode, I18nStrings> = {
  ru: {
    badge: "ОФИЦИАЛЬНЫЙ ПОРТАЛ · ПРЕДРЕЛИЗ",
    heroTagline: "ГЛУБОКИЙ ЧЁРНЫЙ. ЭЛЕКТРИЧЕСКИЙ КАРМИН. НОВАЯ ЭРА.",
    heroDesc:
      "Официальная цифровая платформа независимого артиста S7FAR (Дмитрий Сафаргалиев). Визуальная вселенная, SAFAR BRAND и закрытый вход в первую волну.",
    noTracksTitle: "ДЕБЮТ ГОТОВИТСЯ",
    noTracksText:
      "Треков и отрывков в открытом доступе пока нет. Первый релиз появится официально — все анонсы выходят в Telegram @safarhalliev.",
    tgBtn: "TELEGRAM @SAFARHALLIEV",
    vipBtn: "3D VIP PASS",
    navHome: "Главная",
    navVisual: "Визуал",
    navWall: "Стена",
    navMore: "AI и Букинг",
    waitlistTag: "ПЕРВАЯ ВОЛНА · СПИСОК ОЖИДАНИЯ",
    waitlistTitle: "УЗНАЙ О ДЕБЮТЕ ПЕРВЫМ",
    waitlistSub: "Оставь Telegram или email — пришлём сигнал в момент официального старта.",
    waitlistBtn: "ВОЙТИ В ПЕРВУЮ ВОЛНУ",
    storyTag: "THE STORY · MONOLITH 07",
    storyTitle: "ПУТЬ К ДЕБЮТУ",
    ch1Title: "01 · КОД S7FAR",
    ch1Text: "Независимый артист. Глубокий чёрный, графит, серебро и эстетика аналоговой плёнки 35mm.",
    ch2Title: "02 · ЧИСТЫЙ СТАРТ",
    ch2Text: "Никаких сырых сливов и случайных отрывков — только выверенный материал в момент официального выхода.",
    ch3Title: "03 · ГЛОБАЛЬНЫЙ СТАРТ",
    ch3Text: "Первая волна слушателей собирается здесь: VIP Pass, живая стена и официальный Telegram.",
    copyEpk: "СКОПИРОВАТЬ EPK",
    epkCopied: "EPK скопирован!",
  },
  en: {
    badge: "OFFICIAL PORTAL · PRE-DEBUT",
    heroTagline: "PITCH BLACK. ELECTRIC CRIMSON. NEW ERA.",
    heroDesc:
      "Official digital platform of independent artist S7FAR (Dmitry Safargaliev). Visual universe, SAFAR BRAND, and First Wave access.",
    noTracksTitle: "DEBUT IN PROGRESS",
    noTracksText:
      "No tracks or snippets are published yet. The debut release will be announced officially in Telegram @safarhalliev.",
    tgBtn: "TELEGRAM @SAFARHALLIEV",
    vipBtn: "3D VIP PASS",
    navHome: "Home",
    navVisual: "Visuals",
    navWall: "Fan Wall",
    navMore: "AI & Booking",
    waitlistTag: "FIRST WAVE · WAITLIST",
    waitlistTitle: "FIRST TO HEAR THE DEBUT",
    waitlistSub: "Leave your Telegram or email to get notified on official launch day.",
    waitlistBtn: "JOIN FIRST WAVE",
    storyTag: "THE STORY · MONOLITH 07",
    storyTitle: "ROAD TO DEBUT",
    ch1Title: "01 · S7FAR CODE",
    ch1Text: "Independent solo artist. Pitch black, graphite, silver, and 35mm film cinema.",
    ch2Title: "02 · CLEAN START",
    ch2Text: "Zero leaked demos or random snippets — only finished work when officially released.",
    ch3Title: "03 · GLOBAL LAUNCH",
    ch3Text: "The First Wave gathers here through VIP Pass, live fan wall, and official Telegram.",
    copyEpk: "COPY EPK",
    epkCopied: "EPK copied!",
  },
  uk: {
    badge: "ОФІЦІЙНИЙ ПОРТАЛ · ПЕРЕДРЕЛІЗ",
    heroTagline: "ГЛИБОКИЙ ЧОРНИЙ. ЕЛЕКТРИЧНИЙ КАРМІН. НОВА ЕРА.",
    heroDesc:
      "Офіційна цифрова платформа незалежного артиста S7FAR (Дмитро Сафаргалієв). Візуальний всесвіт, SAFAR BRAND та вхід у першу хвилю.",
    noTracksTitle: "ДЕБЮТ ГОТУЄТЬСЯ",
    noTracksText:
      "Треків та уривків у відкритому доступі поки немає. Перший реліз вийде офіційно — усі анонси в Telegram @safarhalliev.",
    tgBtn: "TELEGRAM @SAFARHALLIEV",
    vipBtn: "3D VIP PASS",
    navHome: "Головна",
    navVisual: "Візуал",
    navWall: "Стіна",
    navMore: "AI та Букінг",
    waitlistTag: "ПЕРША ХВИЛЯ · WAITLIST",
    waitlistTitle: "ДІЗНАЙСЯ ПРО ДЕБЮТ ПЕРШИМ",
    waitlistSub: "Залиш Telegram або email — надішлемо сигнал у момент офіційного старту.",
    waitlistBtn: "УВІЙТИ В ПЕРШУ ХВИЛЮ",
    storyTag: "THE STORY · MONOLITH 07",
    storyTitle: "ШЛЯХ ДО ДЕБЮТУ",
    ch1Title: "01 · КОД S7FAR",
    ch1Text: "Незалежний артист. Глибокий чорний, графіт, срібло та естетика плівки 35mm.",
    ch2Title: "02 · ЧИСТИЙ СТАРТ",
    ch2Text: "Жодних сирих зливів чи випадкових уривків — лише готовий матеріал у момент релізу.",
    ch3Title: "03 · ГЛОБАЛЬНИЙ СТАРТ",
    ch3Text: "Перша хвиля слухачів збирається тут: VIP Pass, жива стіна та офіційний Telegram.",
    copyEpk: "СКОПІЮВАТИ EPK",
    epkCopied: "EPK скопійовано!",
  },
  de: {
    badge: "OFFIZIELLES PORTAL · PRE-DEBUT",
    heroTagline: "TIEFES SCHWARZ. ELEKTRISCHES KARMIN. NEUE ÄRA.",
    heroDesc: "Offizielle Plattform des unabhängigen Künstlers S7FAR. Visuelles Universum und SAFAR BRAND.",
    noTracksTitle: "DEBÜT IN ARBEIT",
    noTracksText: "Noch keine Tracks oder Snippets veröffentlicht. Alle Ankündigungen über Telegram @safarhalliev.",
    tgBtn: "TELEGRAM @SAFARHALLIEV",
    vipBtn: "3D VIP PASS",
    navHome: "Start",
    navVisual: "Visuals",
    navWall: "Wall",
    navMore: "AI & Booking",
    waitlistTag: "ERSTE WELLE · WAITLIST",
    waitlistTitle: "ALS ERSTER DABEI",
    waitlistSub: "Telegram oder E-Mail hinterlassen für den offiziellen Start.",
    waitlistBtn: "BEITRETEN",
    storyTag: "THE STORY · MONOLITH 07",
    storyTitle: "WEG ZUM DEBÜT",
    ch1Title: "01 · S7FAR CODE",
    ch1Text: "Unabhängiger Solo-Künstler. Tiefschwarz, Graphit und 35mm-Ästhetik.",
    ch2Title: "02 · KLARER START",
    ch2Text: "Keine unfertigen Leaks oder Snippets vor dem offiziellen Release.",
    ch3Title: "03 · GLOBALER START",
    ch3Text: "VIP Pass, Live-Wall und offizieller Telegram-Kanal.",
    copyEpk: "EPK KOPIEREN",
    epkCopied: "EPK kopiert!",
  },
  es: {
    badge: "PORTAL OFICIAL · PRE-DEBUT",
    heroTagline: "NEGRO PROFUNDO. CARMESÍ ELÉCTRICO. NUEVA ERA.",
    heroDesc: "Plataforma oficial del artista independiente S7FAR. Universo visual y SAFAR BRAND.",
    noTracksTitle: "DEBUT EN PREPARACIÓN",
    noTracksText: "Aún no hay temas ni adelantos publicados. Todos los anuncios en Telegram @safarhalliev.",
    tgBtn: "TELEGRAM @SAFARHALLIEV",
    vipBtn: "3D VIP PASS",
    navHome: "Inicio",
    navVisual: "Visuales",
    navWall: "Muro",
    navMore: "AI y Booking",
    waitlistTag: "PRIMERA OLA · WAITLIST",
    waitlistTitle: "ENTÉRATE PRIMERO",
    waitlistSub: "Deja tu Telegram o email para el lanzamiento oficial.",
    waitlistBtn: "UNIRSE",
    storyTag: "THE STORY · MONOLITH 07",
    storyTitle: "CAMINO AL DEBUT",
    ch1Title: "01 · CÓDIGO S7FAR",
    ch1Text: "Artista independiente. Negro absoluto, grafito y cine 35mm.",
    ch2Title: "02 · INICIO LIMPIO",
    ch2Text: "Sin demos filtrados ni fragmentos antes del estreno oficial.",
    ch3Title: "03 · LANZAMIENTO GLOBAL",
    ch3Text: "VIP Pass, muro en vivo y Telegram oficial.",
    copyEpk: "COPIAR EPK",
    epkCopied: "EPK copiado!",
  },
  fr: {
    badge: "PORTAIL OFFICIEL · PRÉ-DÉBUT",
    heroTagline: "NOIR PROFOND. CRAMOISI ÉLECTRIQUE. NOUVELLE ÈRE.",
    heroDesc: "Plateforme officielle de l'artiste indépendant S7FAR. Univers visuel et SAFAR BRAND.",
    noTracksTitle: "DÉBUT EN PRÉPARATION",
    noTracksText: "Aucun titre ni extrait publié pour le moment. Annonces officielles sur Telegram @safarhalliev.",
    tgBtn: "TELEGRAM @SAFARHALLIEV",
    vipBtn: "3D VIP PASS",
    navHome: "Accueil",
    navVisual: "Visuels",
    navWall: "Mur",
    navMore: "AI & Booking",
    waitlistTag: "PREMIÈRE VAGUE · WAITLIST",
    waitlistTitle: "PRÉVENU EN PREMIER",
    waitlistSub: "Laissez votre Telegram ou email pour le lancement officiel.",
    waitlistBtn: "REJOINDRE",
    storyTag: "THE STORY · MONOLITH 07",
    storyTitle: "VERS LE DÉBUT",
    ch1Title: "01 · CODE S7FAR",
    ch1Text: "Artiste solo indépendant. Noir absolu, graphite et esthétique 35mm.",
    ch2Title: "02 · DÉPART PROPRE",
    ch2Text: "Aucun extrait ni démo publiés avant la sortie officielle.",
    ch3Title: "03 · LANCEMENT GLOBAL",
    ch3Text: "VIP Pass, mur en direct et Telegram officiel.",
    copyEpk: "COPIER EPK",
    epkCopied: "EPK copié!",
  },
  pt: {
    badge: "PORTAL OFICIAL · PRÉ-ESTREIA",
    heroTagline: "PRETO ABSOLUTO. CARMESIM ELÉTRICO. NOVA ERA.",
    heroDesc: "Plataforma oficial do artista independente S7FAR. Universo visual e SAFAR BRAND.",
    noTracksTitle: "ESTREIA EM PREPARAÇÃO",
    noTracksText: "Nenhuma faixa ou prévia publicada ainda. Anúncios oficiais no Telegram @safarhalliev.",
    tgBtn: "TELEGRAM @SAFARHALLIEV",
    vipBtn: "3D VIP PASS",
    navHome: "Início",
    navVisual: "Visuais",
    navWall: "Mural",
    navMore: "AI e Booking",
    waitlistTag: "PRIMEIRA ONDA · WAITLIST",
    waitlistTitle: "SAIBA PRIMEIRO",
    waitlistSub: "Deixe seu Telegram ou email para o lançamento oficial.",
    waitlistBtn: "ENTRAR",
    storyTag: "THE STORY · MONOLITH 07",
    storyTitle: "RUMO À ESTREIA",
    ch1Title: "01 · CÓDIGO S7FAR",
    ch1Text: "Artista solo independente. Preto absoluto, grafite e cinema 35mm.",
    ch2Title: "02 · INÍCIO LIMPO",
    ch2Text: "Sem vazamentos ou trechos antes do lançamento oficial.",
    ch3Title: "03 · LANÇAMENTO GLOBAL",
    ch3Text: "VIP Pass, mural ao vivo e Telegram oficial.",
    copyEpk: "COPIAR EPK",
    epkCopied: "EPK copiado!",
  },
};
