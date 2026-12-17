export interface AlbumTrack {
  num: string;
  slug: string;
  title: string;
  mood: string;
  status: string;
  cover: string;
  conceptNote: string;
}

export const ALBUM_META = {
  title: "ЭКЗАМЕН БЕЗ ПЕРЕСДАЧИ",
  subtitle: "РАБОЧАЯ КОНЦЕПЦИЯ ДЕБЮТНОГО АЛЬБОМА · СКОРО",
  disclaimer:
    "Рабочий трек-лист на стадии финального утверждения. Полные мастер-файлы не опубликованы и появятся только после официального релиза.",
  cover: "/media/real/hero_s7far.webp",
};

export const ALBUM_TRACKS: AlbumTrack[] = [
  {
    num: "01",
    slug: "02-16",
    title: "02:16",
    mood: "Ночной монолог · 35mm",
    status: "РАБОЧАЯ КОНЦЕПЦИЯ",
    cover: "/media/real/cover_0216_hood.webp",
    conceptNote: "Точка входа в альбом: время, когда город затихает, а мысли звучат громче всего.",
  },
  {
    num: "02",
    slug: "do-dna",
    title: "ДО ДНА (Не по мне)",
    mood: "Глубокий бас · Контраст",
    status: "РАБОЧАЯ КОНЦЕПЦИЯ",
    cover: "/media/real/cover_do_dna_real.webp",
    conceptNote: "Личная граница и отказ от полумер — плотный баритон на стыке тишины и удара.",
  },
  {
    num: "03",
    slug: "bez-otveta",
    title: "Без ответа",
    mood: "Минимализм · Напряжение",
    status: "РАБОЧАЯ КОНЦЕПЦИЯ",
    cover: "/media/real/cover_0216_kitchen.webp",
    conceptNote: "Разговор с тем, кто больше не слышит. Сухой близкий микрофон и воздух между строк.",
  },
  {
    num: "04",
    slug: "cena-slova",
    title: "Цена слова",
    mood: "Уличный нуар · Тяжёлый грув",
    status: "РАБОЧАЯ КОНЦЕПЦИЯ",
    cover: "/media/real/studio_s7far.webp",
    conceptNote: "Кодекс ответственности за сказанное — без глянца и лишнего пафоса.",
  },
  {
    num: "05",
    slug: "seychas-ty-ushla",
    title: "Сейчас ты ушла",
    mood: "Кино-баллада · Ночь",
    status: "РАБОЧАЯ КОНЦЕПЦИЯ",
    cover: "/media/real/cover_0216_night.webp",
    conceptNote: "Эмоциональный центр пластинки: тишина комнаты после закрытой двери.",
  },
  {
    num: "06",
    slug: "more-vsyo-pomnit",
    title: "Море всё помнит",
    mood: "Ночная Одесса · Атмосфера",
    status: "РАБОЧАЯ КОНЦЕПЦИЯ",
    cover: "/media/real/photo_night_car.webp",
    conceptNote: "Солёный ветер, пустая набережная и память, которую невозможно выключить.",
  },
  {
    num: "07",
    slug: "v-ego-glazah",
    title: "В его глазах",
    mood: "Исповедь · 35mm Драма",
    status: "РАБОЧАЯ КОНЦЕПЦИЯ",
    cover: "/media/real/photo_backstage.webp",
    conceptNote: "Взгляд на себя со стороны — честный разбор без фильтров и оправданий.",
  },
  {
    num: "08",
    slug: "ne-znal-kak-ostatsya",
    title: "Не знал, как остаться",
    mood: "Тёмный R&B · Полутон",
    status: "РАБОЧАЯ КОНЦЕПЦИЯ",
    cover: "/media/real/photo_studio_session.webp",
    conceptNote: "Момент выбора между привычным прошлым и шагом в неизвестность.",
  },
  {
    num: "09",
    slug: "gorod-na-ladoni",
    title: "Город на ладони",
    mood: "Высота · Масштаб",
    status: "РАБОЧАЯ КОНЦЕПЦИЯ",
    cover: "/media/real/photo_chair.webp",
    conceptNote: "Ночные огни кварталов и холодная ясность перед главным решением.",
  },
  {
    num: "10",
    slug: "tri-sekundy-tishiny",
    title: "Три секунды тишины",
    mood: "Финал · После титров",
    status: "РАБОЧАЯ КОНЦЕПЦИЯ",
    cover: "/media/img/cover_pap_monolith.webp",
    conceptNote: "Закрывающая глава альбома: пауза перед тем, как начнётся новая эра S7FAR.",
  },
];

export interface BrandPiece {
  slug: string;
  name: string;
  category: string;
  status: string;
  image: string;
  note: string;
}

export const SAFAR_BRAND_PIECES: BrandPiece[] = [
  {
    slug: "black-tide",
    name: "BLACK TIDE",
    category: "Флагманское изделие · SAFAR BRAND",
    status: "АНОНС · БЕЗ ПРЕДЗАКАЗА",
    image: "/media/real/hero_s7far.webp",
    note: "Собственное имя на тканой бирке, кальке и титановой пластине. Никаких шаблонных серийных кодов.",
  },
  {
    slug: "night-shift",
    name: "NIGHT SHIFT",
    category: "Силуэт · Lookbook",
    status: "В РАЗРАБОТКЕ",
    image: "/media/real/photo_night_car.webp",
    note: "Глубокий чёрный, графитовая фурнитура и архитектурная посадка для ночного города.",
  },
  {
    slug: "raw-craft",
    name: "RAW CRAFT",
    category: "Студийная эстетика · Lookbook",
    status: "В РАЗРАБОТКЕ",
    image: "/media/real/photo_studio_session.webp",
    note: "Матовые текстуры, тихий минимализм и акцент на деталях без визуального шума.",
  },
];
