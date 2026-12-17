import type { Metadata } from "next";
import Link from "next/link";
import { SAFAR_BRAND_PIECES } from "@/data/brandData";

export const metadata: Metadata = {
  title: "SAFAR BRAND 2.0 — Витрина и Lookbook",
  description:
    "Визуальная витрина SAFAR BRAND 2.0: монохромный стиль, BLACK TIDE, Lookbook и закрытый ранний доступ без фейковых цен.",
  alternates: { canonical: "/brand" },
};

export default function BrandPage() {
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
            SAFAR BRAND 2.0
          </span>
          <div className="flex items-center gap-2">
            <Link
              href="/press"
              className="hidden rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white/80 hover:border-[#e50914] sm:inline-flex"
            >
              PRESS / EPK
            </Link>
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#e50914] px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-white"
            >
              TELEGRAM ↗
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] space-y-10 px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 items-center gap-8 rounded-[32px] border border-white/12 bg-gradient-to-br from-[#13131a] via-[#0b0b10] to-[#1a0508] p-6 sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-block rounded-full border border-[#e50914]/60 bg-[#e50914]/15 px-3.5 py-1 text-[10px] font-extrabold tracking-[0.22em] text-[#ff5a66]">
              CONCEPT SHOWCASE · ZERO FAKE STOCK
            </span>
            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
              SAFAR BRAND 2.0
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              Визуальная линия одежды и объектов внутри вселенной S7FAR. Глубокий чёрный,
              графит, серебро и 35mm-минимализм. Продажи не открыты — страница работает как
              официальный Lookbook и точка раннего доступа.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="https://t.me/safarhalliev"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#e50914] px-6 py-3 text-xs font-extrabold tracking-[0.16em] text-white transition hover:bg-[#ff1b27]"
              >
                РАННИЙ ДОСТУП В TELEGRAM ↗
              </a>
              <Link
                href="/"
                className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-xs font-bold tracking-[0.14em] text-white/85 transition hover:border-[#e50914]"
              >
                НА ГЛАВНУЮ
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-[24px] border border-white/12 lg:col-span-5">
            <img
              src="/media/real/hero_s7far.webp"
              alt="SAFAR BRAND 2.0"
              className="aspect-[4/5] w-full object-cover object-top"
            />
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                LOOKBOOK · 03 КОНЦЕПТА
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-wide text-white sm:text-3xl">
                КАПСУЛЬНЫЕ ЛИНИИ
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SAFAR_BRAND_PIECES.map((piece) => (
              <article
                key={piece.id}
                className="group overflow-hidden rounded-[26px] border border-white/10 bg-[#0c0c12] transition hover:border-[#e50914]/65"
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={piece.image}
                    alt={piece.name}
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-2.5 p-5">
                  <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#ff5a66]">
                    {piece.line}
                  </p>
                  <h3 className="text-xl font-black tracking-wide text-white">
                    {piece.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-white/70">
                    {piece.description}
                  </p>
                  <div className="pt-2">
                    <span className="inline-block rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[10px] font-bold tracking-wider text-white/70">
                      {piece.status}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
