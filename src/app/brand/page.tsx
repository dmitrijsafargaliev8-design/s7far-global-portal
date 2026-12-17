import type { Metadata } from "next";
import Link from "next/link";
import { SAFAR_BRAND_PIECES } from "@/data/albumConcept";

export const metadata: Metadata = {
  title: "SAFAR BRAND — Lookbook & Анонсы",
  description:
    "Официальная витрина SAFAR BRAND внутри вселенной S7FAR: индивидуальные имена изделий (BLACK TIDE), архитектура силуэта и анонсы будущих коллекций.",
  alternates: { canonical: "/brand" },
};

export default function BrandPage() {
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
          <span className="text-[10px] font-black tracking-[0.28em] text-[#d4d4dc]">
            SAFAR BRAND
          </span>
          <Link
            href="/press"
            className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-white/80 hover:border-[#e50914]"
          >
            EPK
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[680px] space-y-6 px-4 pb-20 pt-6">
        <section className="rounded-[28px] border border-white/12 bg-gradient-to-b from-[#121218] to-[#08080c] p-6">
          <p className="text-[10px] font-extrabold tracking-[0.26em] text-[#ff4d5a]">
            SAFAR BRAND · DESIGN CODE
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-[0.1em] text-white">
            КАЖДАЯ ВЕЩЬ ИМЕЕТ ИМЯ
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#d4d4dc]/75">
            В SAFAR BRAND нет безликих серийных кодов. Каждая отдельная модель получает собственное имя на тканой бирке, кальке и титановой пластине. Цены и старт дропов объявляются только после официального утверждения.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          {SAFAR_BRAND_PIECES.map((piece, i) => (
            <article
              key={piece.slug}
              className={`overflow-hidden rounded-[24px] border border-white/12 bg-[#0d0d13] ${
                i === 0 ? "sm:col-span-2" : ""
              }`}
            >
              <div className={`relative w-full overflow-hidden ${i === 0 ? "aspect-[16/10]" : "aspect-[4/4.2]"}`}>
                <img
                  src={piece.image}
                  alt={piece.name}
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <span className="inline-block rounded-full border border-white/20 bg-black/70 px-2.5 py-1 text-[9px] font-extrabold tracking-[0.18em] text-[#d4d4dc]">
                    {piece.status}
                  </span>
                  <h2 className="mt-2 text-2xl font-black tracking-[0.14em] text-white">
                    {piece.name}
                  </h2>
                  <p className="text-[11px] font-semibold text-[#ff5a66]">{piece.category}</p>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs leading-relaxed text-white/70">{piece.note}</p>
              </div>
            </article>
          ))}
        </section>

        <div className="rounded-2xl border border-white/12 bg-[#0d0d13] p-5 text-center">
          <p className="text-xs font-black tracking-[0.16em] text-white">
            ОФИЦИАЛЬНЫЕ АНОНСЫ КОЛЛЕКЦИЙ
          </p>
          <p className="mt-1 text-xs text-white/60">
            Никакого фейкового наличия и сторонних магазинов — первый анонс выйдет в Telegram.
          </p>
          <a
            href="https://t.me/safarhalliev"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block rounded-full bg-[#e50914] px-6 py-2.5 text-[11px] font-extrabold tracking-[0.16em] text-white"
          >
            ПОДПИСАТЬСЯ НА @SAFARHALLIEV ↗
          </a>
        </div>
      </main>
    </div>
  );
}
