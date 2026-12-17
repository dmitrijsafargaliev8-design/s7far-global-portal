import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ALBUM_META, ALBUM_TRACKS } from "@/data/albumConcept";

export function generateStaticParams() {
  return ALBUM_TRACKS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const track = ALBUM_TRACKS.find((t) => t.slug === slug);
  if (!track) return { title: "Трек не найден" };
  return {
    title: `${track.num}. ${track.title} — ${ALBUM_META.title}`,
    description: `${track.conceptNote} (${ALBUM_META.subtitle})`,
    alternates: { canonical: `/album/${track.slug}` },
  };
}

export default async function TrackDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = ALBUM_TRACKS.findIndex((t) => t.slug === slug);
  if (idx === -1) notFound();

  const track = ALBUM_TRACKS[idx];
  const prev = idx > 0 ? ALBUM_TRACKS[idx - 1] : null;
  const next = idx < ALBUM_TRACKS.length - 1 ? ALBUM_TRACKS[idx + 1] : null;

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#050507]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[580px] items-center justify-between px-4">
          <Link
            href="/album"
            className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white/85 hover:border-[#e50914]"
          >
            ← АЛЬБОМ
          </Link>
          <span className="font-mono text-[11px] font-extrabold tracking-[0.2em] text-[#ff5a66]">
            CHAPTER {track.num} / 10
          </span>
          <Link
            href="/"
            className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-white/80 hover:border-[#e50914]"
          >
            S7FAR
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[580px] space-y-5 px-4 pb-20 pt-6">
        <div className="overflow-hidden rounded-[28px] border border-white/12 bg-[#0c0c11]">
          <div className="relative aspect-square w-full overflow-hidden">
            <img
              src={track.cover}
              alt={track.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <span className="inline-block rounded-full border border-[#e50914]/65 bg-black/70 px-3 py-1 text-[10px] font-extrabold tracking-[0.18em] text-[#ff5a66]">
                {track.status} · ПРЕДРЕЛИЗ
              </span>
              <h1 className="mt-2.5 text-3xl font-black tracking-wide text-white">
                {track.num}. {track.title}
              </h1>
              <p className="mt-1 text-xs font-bold tracking-[0.16em] text-[#d4d4dc]/70 uppercase">
                S7FAR · {ALBUM_META.title}
              </p>
            </div>
          </div>
        </div>

        <section className="rounded-2xl border border-white/10 bg-[#0d0d13] p-5 space-y-3">
          <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
            НАСТРОЕНИЕ И КОНЦЕПЦИЯ
          </p>
          <p className="text-sm font-bold text-[#d4d4dc]">{track.mood}</p>
          <p className="text-sm leading-relaxed text-white/75">{track.conceptNote}</p>
          <div className="rounded-xl border border-white/10 bg-black/50 p-3.5 text-xs text-white/60">
            Аудио-мастер закрыт до официального релиза. Короткие утверждённые тизеры доступны в главном плеере портала.
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/"
              className="rounded-full bg-[#e50914] px-4 py-2 text-[11px] font-extrabold tracking-widest text-white"
            >
              СЛУШАТЬ ТИЗЕРЫ
            </Link>
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-[11px] font-bold tracking-wider text-white/85 hover:border-[#e50914]"
            >
              TELEGRAM @SAFARHALLIEV ↗
            </a>
          </div>
        </section>

        <nav className="grid grid-cols-2 gap-2.5">
          {prev ? (
            <Link
              href={`/album/${prev.slug}`}
              className="rounded-2xl border border-white/10 bg-[#0d0d13] p-3.5 transition hover:border-[#e50914]/70"
            >
              <p className="text-[10px] font-bold tracking-widest text-white/45">← ПРЕДЫДУЩИЙ</p>
              <p className="mt-1 truncate text-xs font-black text-white">
                {prev.num}. {prev.title}
              </p>
            </Link>
          ) : (
            <div />
          )}
          {next ? (
            <Link
              href={`/album/${next.slug}`}
              className="rounded-2xl border border-white/10 bg-[#0d0d13] p-3.5 text-right transition hover:border-[#e50914]/70"
            >
              <p className="text-[10px] font-bold tracking-widest text-white/45">СЛЕДУЮЩИЙ →</p>
              <p className="mt-1 truncate text-xs font-black text-white">
                {next.num}. {next.title}
              </p>
            </Link>
          ) : (
            <div />
          )}
        </nav>
      </main>
    </div>
  );
}
