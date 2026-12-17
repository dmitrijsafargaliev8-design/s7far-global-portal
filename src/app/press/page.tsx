import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "EPK & Press Center — S7FAR (SAFARHALLIEV)",
  description:
    "Официальный пресс-кит артиста S7FAR: утверждённые пресс-фотографии, контакты менеджмента, запросы от лейблов, букинг и синхронизация.",
  alternates: { canonical: "/press" },
};

const PRESS_PHOTOS = [
  { title: "Hero Portrait", src: "/media/real/hero_s7far.webp" },
  { title: "Studio Session", src: "/media/real/studio_s7far.webp" },
  { title: "Night Car 35mm", src: "/media/real/photo_night_car.webp" },
  { title: "Backstage Frame", src: "/media/real/photo_backstage.webp" },
];

export default function PressPage() {
  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#050507]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[680px] items-center justify-between px-4">
          <Link
            href="/"
            className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white/85 hover:border-[#e50914]"
          >
            ← S7FAR PORTAL
          </Link>
          <span className="text-[10px] font-black tracking-[0.26em] text-[#d4d4dc]">
            PRESS CENTER · EPK
          </span>
          <Link
            href="/album"
            className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-white/80 hover:border-[#e50914]"
          >
            ALBUM
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[680px] space-y-6 px-4 pb-20 pt-6">
        <section className="rounded-[28px] border border-white/12 bg-[#0d0d13] p-6 space-y-3">
          <p className="text-[10px] font-extrabold tracking-[0.24em] text-[#ff4d5a]">
            ELECTRONIC PRESS KIT · GLOBAL ONLY
          </p>
          <h1 className="text-3xl font-black tracking-[0.12em] text-white">
            S7FAR (SAFARHALLIEV)
          </h1>
          <p className="text-sm leading-relaxed text-[#d4d4dc]/80">
            Независимый сольный артист на предрелизной стадии дебюта. Визуальный код — глубокий чёрный, графит, алый акцент и киноплёнка 35mm. Официальный портал объединяет утверждённые аудио-тизеры, 9:16 киносцены, концепцию альбома «Экзамен без пересдачи» и витрину SAFAR BRAND.
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[#e50914] py-3 text-center text-xs font-extrabold tracking-widest text-white"
            >
              TELEGRAM @SAFARHALLIEV
            </a>
            <a
              href="https://t.me/safarhalliev_music"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-white/15 bg-white/[0.04] py-3 text-center text-xs font-extrabold tracking-widest text-white hover:border-[#e50914]"
            >
              MUSIC CHANNEL ↗
            </a>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="px-1 text-xs font-black tracking-[0.22em] text-[#d4d4dc]">
            УТВЕРЖДЁННЫЕ ПРЕСС-ФОТО (СКАЧАТЬ)
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {PRESS_PHOTOS.map((p) => (
              <div
                key={p.src}
                className="overflow-hidden rounded-2xl border border-white/12 bg-[#0d0d13]"
              >
                <img
                  src={p.src}
                  alt={p.title}
                  className="aspect-square w-full object-cover object-top"
                />
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-[11px] font-bold text-white/85">{p.title}</span>
                  <a
                    href={p.src}
                    download
                    className="rounded-full border border-[#e50914]/60 px-2.5 py-0.5 text-[10px] font-extrabold text-[#ff5a66] hover:bg-[#e50914] hover:text-white"
                  >
                    WEBP ↓
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/12 bg-[#0d0d13] p-5 space-y-2">
          <h2 className="text-xs font-black tracking-[0.2em] text-[#ff4d5a]">
            БУКИНГ, ЛЕЙБЛЫ И СИНХРОНИЗАЦИЯ
          </h2>
          <p className="text-xs leading-relaxed text-white/70">
            Для коммерческих предложений, запросов от лейблов, синхронизации в кино/играх и пресс-интервью используйте форму EPK внутри главного портала или прямой контакт в Telegram.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-block rounded-full border border-white/20 bg-white/[0.05] px-5 py-2 text-[11px] font-extrabold tracking-widest text-white hover:border-[#e50914]"
            >
              ОТКРЫТЬ ФОРМУ ЗАЯВКИ НА ПОРТАЛЕ →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
