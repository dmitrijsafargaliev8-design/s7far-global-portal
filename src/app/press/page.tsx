import type { Metadata } from "next";
import Link from "next/link";
import { REAL_S7FAR_PHOTOS } from "@/data/brandData";

export const metadata: Metadata = {
  title: "Press Center & EPK",
  description:
    "Официальный пресс-кит (EPK) артиста S7FAR: биография, реальные пресс-фото и контакты для СМИ, лейблов и букинга.",
  alternates: { canonical: "/press" },
};

export default function PressPage() {
  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#050507]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-bold tracking-wider text-white/90 transition hover:border-[#e50914]"
          >
            ← S7FAR PORTAL
          </Link>
          <span className="text-xs font-black tracking-[0.26em] text-white">
            PRESS CENTER · EPK
          </span>
          <div className="flex items-center gap-2">
            <Link
              href="/brand"
              className="hidden rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white/80 hover:border-[#e50914] sm:inline-flex"
            >
              SAFAR BRAND
            </Link>
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#e50914] px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-white"
            >
              CONTACT ↗
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] space-y-10 px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-5 rounded-[28px] border border-white/12 bg-[#0c0c12] p-6 sm:p-8 lg:col-span-7">
            <span className="inline-block rounded-full border border-[#e50914]/60 bg-[#e50914]/15 px-3.5 py-1 text-[10px] font-extrabold tracking-[0.22em] text-[#ff5a66]">
              OFFICIAL ELECTRONIC PRESS KIT
            </span>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
              S7FAR (SAFARHALLIEV)
            </h1>
            <p className="text-sm leading-relaxed text-white/80 sm:text-base">
              Независимый артист Дмитрий Сафаргалиев (S7FAR). Проект объединяет
              кинематографическую эстетику 35mm, монохромный визуальный код (Pitch Black ×
              Electric Crimson) и собственный бренд SAFAR BRAND.
            </p>
            <p className="text-sm leading-relaxed text-white/65">
              Текущий статус: <strong>Предрелизный этап</strong>. Официальных треков и отрывков в
              открытом доступе пока нет. Все премьеры и медиа-запросы координируются напрямую.
            </p>
            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              <a
                href="https://t.me/safarhalliev"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-[#e50914]/60 bg-[#e50914]/15 px-4 py-3.5 text-xs font-extrabold tracking-wider text-white transition hover:bg-[#e50914]"
              >
                <span>TELEGRAM @SAFARHALLIEV</span>
                <span>↗</span>
              </a>
              <a
                href="https://t.me/safarhalliev_music"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3.5 text-xs font-extrabold tracking-wider text-white/90 transition hover:border-[#e50914]"
              >
                <span>CHANNEL @SAFARHALLIEV_MUSIC</span>
                <span>↗</span>
              </a>
            </div>
          </div>

          <div className="space-y-4 rounded-[28px] border border-white/12 bg-[#0c0c12] p-6 sm:p-8 lg:col-span-5">
            <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
              KEY FACTS · GLOBAL_ONLY
            </p>
            <dl className="divide-y divide-white/10 text-sm">
              <div className="flex justify-between py-3">
                <dt className="text-white/55">Артист</dt>
                <dd className="font-bold text-white">S7FAR / Дмитрий Сафаргалиев</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-white/55">Статус</dt>
                <dd className="font-bold text-[#ff5a66]">Pre-Debut (в работе)</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-white/55">Визуальный код</dt>
                <dd className="font-bold text-white">#050507 × #e50914 × #ffffff</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-white/55">Официальный портал</dt>
                <dd className="font-bold text-white">s7far-global-portal</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-white/55">Букинг и СМИ</dt>
                <dd className="font-bold text-white">@safarhalliev</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="space-y-5">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
              PRESS PHOTOS · HIGH-RES WEBP
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-wide text-white">
              ОФИЦИАЛЬНЫЕ ПРЕСС-ФОТО
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {REAL_S7FAR_PHOTOS.map((photo) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-[22px] border border-white/10 bg-[#0c0c12]"
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-xs font-black tracking-wider text-white">{photo.title}</p>
                    <p className="text-[11px] text-white/55">{photo.caption}</p>
                  </div>
                  <a
                    href={photo.src}
                    download
                    className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-white hover:border-[#e50914]"
                  >
                    СКАЧАТЬ
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
