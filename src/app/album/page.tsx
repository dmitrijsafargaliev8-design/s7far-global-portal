import type { Metadata } from "next";
import Link from "next/link";
import { ALBUM_META, ALBUM_TRACKS } from "@/data/albumConcept";

export const metadata: Metadata = {
  title: "ЭКЗАМЕН БЕЗ ПЕРЕСДАЧИ — Концепция альбома",
  description:
    "Рабочая концепция дебютного альбома S7FAR «Экзамен без пересдачи»: 10 глав, эстетика 35mm ночной Одессы и официальный предрелизный трек-лист.",
  alternates: { canonical: "/album" },
};

export default function AlbumPage() {
  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#050507]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[680px] items-center justify-between px-4">
          <Link
            href="/"
            className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white/85 transition hover:border-[#e50914] hover:text-white"
          >
            ← S7FAR PORTAL
          </Link>
          <span className="text-[10px] font-black tracking-[0.26em] text-[#d4d4dc]">
            ALBUM CONCEPT
          </span>
          <Link
            href="/brand"
            className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-white/80 hover:border-[#e50914]"
          >
            BRAND
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[680px] space-y-6 px-4 pb-20 pt-6">
        <section className="relative overflow-hidden rounded-[28px] border border-white/12 bg-[#0c0c11]">
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <img
              src={ALBUM_META.cover}
              alt={ALBUM_META.title}
              className="h-full w-full object-cover object-top opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/60 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e50914]/65 bg-black/70 px-3 py-1 text-[10px] font-extrabold tracking-[0.18em] text-[#ff5a66]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e50914]" />
                {ALBUM_META.subtitle}
              </span>
              <h1 className="mt-3 text-3xl font-black tracking-[0.06em] text-white sm:text-4xl">
                {ALBUM_META.title}
              </h1>
              <p className="mt-2 max-w-[540px] text-xs leading-relaxed text-[#d4d4dc]/75">
                {ALBUM_META.disclaimer}
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-black tracking-[0.22em] text-[#d4d4dc]">
              ТРЕК-ЛИСТ (10 ГЛАВ · КОНЦЕПЦИЯ)
            </h2>
            <span className="text-[10px] font-bold tracking-wider text-white/45">
              МАСТЕРА ЗАКРЫТЫ
            </span>
          </div>

          <div className="space-y-2">
            {ALBUM_TRACKS.map((tr) => (
              <Link
                key={tr.slug}
                href={`/album/${tr.slug}`}
                className="group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-[#0d0d13] p-3 transition hover:border-[#e50914]/75 hover:bg-[#14090c]"
              >
                <span className="w-6 text-center font-mono text-xs font-extrabold text-white/45 group-hover:text-[#ff4d5a]">
                  {tr.num}
                </span>
                <img
                  src={tr.cover}
                  alt={tr.title}
                  className="h-12 w-12 rounded-xl border border-white/12 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black tracking-wide text-white">
                    {tr.title}
                  </p>
                  <p className="truncate text-[11px] text-[#d4d4dc]/60">{tr.mood}</p>
                </div>
                <span className="rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[9px] font-extrabold tracking-wider text-white/60 group-hover:border-[#e50914]/60 group-hover:text-white">
                  ОТКРЫТЬ →
                </span>
              </Link>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e50914]/45 bg-[#120709] p-4">
          <div>
            <p className="text-xs font-black tracking-wider text-white">
              ПРЕМЬЕРА И УТВЕРЖДЁННЫЕ ОТРЫВКИ
            </p>
            <p className="mt-0.5 text-[11px] text-white/60">
              Первые новости о дате выхода — в официальном Telegram S7FAR.
            </p>
          </div>
          <a
            href="https://t.me/safarhalliev"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#e50914] px-4 py-2 text-[11px] font-extrabold tracking-widest text-white hover:bg-[#ff1825]"
          >
            @SAFARHALLIEV ↗
          </a>
        </div>
      </main>
    </div>
  );
}
