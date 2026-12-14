"use client";

import React, { useEffect, useRef, useState } from "react";
import portalData from "@/data/portalData.json";
import {
  fetchFanSignals,
  postFanSignal,
  reserveDropItem,
  submitBookingInquiry,
} from "@/lib/supabase";

type Lang = "ru" | "en";
type PageId = "cinema" | "releases" | "drop" | "club" | "booking";

interface FanSignal {
  id: string;
  city: string;
  message: string;
  created_at?: string;
}

const FILMS = [
  {
    id: "f01",
    num: "01",
    title: "ПАП, ЭТО Я",
    subRu: "35MM NOCTURNE · 92 BPM",
    subEn: "35MM NOCTURNE · 92 BPM",
    video: "/media/video/S7FAR_PAP_ETO_YA_03_12s_RU_REELS_TIGHT.mp4",
    poster: "/media/posters/reel-03.webp",
  },
  {
    id: "f02",
    num: "02",
    title: "ОБНИМУ",
    subRu: "RAW CUT · 9.6 SEC",
    subEn: "RAW CUT · 9.6 SEC",
    video: "/media/video/S7FAR_PERFECT_01_OBNIMU_9s_RU.mp4",
    poster: "/media/posters/reel-06.webp",
  },
  {
    id: "f03",
    num: "03",
    title: "02:16",
    subRu: "HYBRID B&W · 82 BPM",
    subEn: "HYBRID B&W · 82 BPM",
    video: "/media/video/S7FAR_HYBRID_BONUS_0216_BW_7s_RU.mp4",
    poster: "/media/posters/reel-07.webp",
  },
  {
    id: "f04",
    num: "04",
    title: "CYCLE BREAKER",
    subRu: "GLOBAL VFX EDITION",
    subEn: "GLOBAL VFX EDITION",
    video: "/media/video/S7FAR_PAP_ETO_YA_CYCLE_BREAKER_GLOBAL_EN_VFX_9x16.mp4",
    poster: "/media/posters/reel-04.webp",
  },
  {
    id: "f05",
    num: "05",
    title: "BLUE TO GOLD",
    subRu: "A24 COLOR GRADE · EN",
    subEn: "A24 COLOR GRADE · EN",
    video: "/media/video/S7FAR_PAP_ETO_YA_02_7s_EN_BLUE_TO_GOLD.mp4",
    poster: "/media/posters/reel-02.webp",
  },
  {
    id: "f06",
    num: "06",
    title: "A24 GLOBAL CUT",
    subRu: "13.3 SEC · DIRECTOR CUT",
    subEn: "13.3 SEC · DIRECTOR CUT",
    video: "/media/video/S7FAR_A24_NEW_03_PAP_EN_13s_GLOBAL.mp4",
    poster: "/media/posters/reel-05.webp",
  },
  {
    id: "f07",
    num: "07",
    title: "DROP LOOP",
    subRu: "7.8 SEC · MONOLITH",
    subEn: "7.8 SEC · MONOLITH",
    video: "/media/video/S7FAR_PAP_ETO_YA_01_7s_RU_DROP_LOOP.mp4",
    poster: "/media/posters/reel-01.webp",
  },
];

const DEFAULT_SIGNALS: FanSignal[] = [
  { id: "s1", city: "ODESA", message: "02:16 на повторе всю ночь." },
  { id: "s2", city: "WARSAW", message: "ПАП, ЭТО Я — сильное кино." },
  { id: "s3", city: "BERLIN", message: "Ждём лайв в Европе." },
  { id: "s4", city: "KYIV", message: "ОБНИМУ — чистый нерв." },
];

export default function S7farUniverseClient() {
  const [lang, setLang] = useState<Lang>("ru");
  const [page, setPage] = useState<PageId>("cinema");
  const [menuOpen, setMenuOpen] = useState(false);

  // Fullscreen Cinema Player
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [filmIdx, setFilmIdx] = useState(0);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);

  // Drop 07
  const [sizes, setSizes] = useState<Record<string, string>>({
    "drop-hoodie": "L",
    "drop-vinyl": "180G LP",
    "drop-balaclava": "ONE SIZE",
  });
  const [dropContact, setDropContact] = useState("");
  const [dropMsg, setDropMsg] = useState<Record<string, string>>({});

  // CLUB 07
  const [signals, setSignals] = useState<FanSignal[]>(DEFAULT_SIGNALS);
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [clubDone, setClubDone] = useState("");

  // Booking
  const [org, setOrg] = useState("");
  const [contact, setContact] = useState("");
  const [brief, setBrief] = useState("");
  const [bookDone, setBookDone] = useState("");

  const activeFilm = FILMS[filmIdx] || FILMS[0];

  useEffect(() => {
    let alive = true;
    fetchFanSignals(12).then((rows) => {
      if (alive && rows && rows.length > 0) setSignals(rows);
    });
    return () => {
      alive = false;
    };
  }, []);

  const go = (target: PageId) => {
    setPage(target);
    setMenuOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  };

  const toggleSound = () => {
    const v = videoRef.current;
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (v) {
      v.muted = nextMuted;
      if (v.paused) {
        v.play().catch(() => {});
        setPaused(false);
      }
    }
  };

  const togglePause = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  const selectFilm = (idx: number) => {
    const safe = ((idx % FILMS.length) + FILMS.length) % FILMS.length;
    setFilmIdx(safe);
    setPaused(false);
    setMuted(false);
    setTimeout(() => {
      const v = videoRef.current;
      if (!v) return;
      v.muted = false;
      v.play().catch(() => {
        v.muted = true;
        setMuted(true);
        v.play().catch(() => {});
      });
    }, 30);
  };

  const onReserve = async (dropId: string) => {
    const sz = sizes[dropId] || "ONE SIZE";
    await reserveDropItem(dropId, sz, dropContact.trim() || undefined);
    setDropMsg((p) => ({
      ...p,
      [dropId]: lang === "ru" ? `ЗАЯВКА ПРИНЯТА (${sz})` : `RESERVED (${sz})`,
    }));
  };

  const onPostSignal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim() || !message.trim()) return;
    const c = city.trim().toUpperCase();
    const m = message.trim();
    await postFanSignal(c, m);
    setSignals((prev) => [{ id: `l-${Date.now()}`, city: c, message: m }, ...prev]);
    setCity("");
    setMessage("");
    setClubDone(lang === "ru" ? "СИГНАЛ ЗАПИСАН" : "SIGNAL LOGGED");
    setTimeout(() => setClubDone(""), 3000);
  };

  const onBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!org.trim() || !contact.trim() || !brief.trim()) return;
    await submitBookingInquiry(org.trim(), contact.trim(), brief.trim());
    setOrg("");
    setContact("");
    setBrief("");
    setBookDone(lang === "ru" ? "ЗАПРОС ОТПРАВЛЕН" : "INQUIRY SENT");
    setTimeout(() => setBookDone(""), 4000);
  };

  const navLinks: { id: PageId; num: string; ru: string; en: string; noteRu: string; noteEn: string }[] = [
    { id: "cinema", num: "01", ru: "КИНО", en: "CINEMA", noteRu: "7 ФИЛЬМОВ 9:16", noteEn: "7 × 9:16 FILMS" },
    { id: "releases", num: "02", ru: "РЕЛИЗЫ", en: "RELEASES", noteRu: "КАТАЛОГ И TELEGRAM", noteEn: "CATALOG & TELEGRAM" },
    { id: "drop", num: "03", ru: "DROP 07", en: "DROP 07", noteRu: "ХУДИ · ВИНИЛ · МАСКА", noteEn: "HOODIE · LP · MASK" },
    { id: "club", num: "04", ru: "CLUB 07", en: "CLUB 07", noteRu: "СТЕНА ФАНАТОВ", noteEn: "GLOBAL FAN WALL" },
    { id: "booking", num: "05", ru: "БУКИНГ", en: "BOOKING", noteRu: "КОНЦЕРТЫ И СИНК", noteEn: "LIVE & SYNC" },
  ];

  return (
    <div className="min-h-[100dvh] bg-black text-[#f5efe6] selection:bg-[#ff1226] selection:text-white">
      {/* MINIMAL LUXURY TOP BAR (ZERO CLUTTER, ZERO EMOJIS) */}
      <header className="fixed top-0 inset-x-0 z-40 h-16 px-5 md:px-10 flex items-center justify-between bg-gradient-to-b from-black/85 via-black/40 to-transparent">
        <button
          onClick={() => go("cinema")}
          className="flex items-center gap-3 focus:outline-none"
          aria-label="S7FAR"
        >
          <img src="/brand/s7far-wordmark.svg" alt="S7FAR" className="h-5 md:h-6 w-auto" />
        </button>

        {/* Desktop Minimal Hairline Nav */}
        <nav className="hidden md:flex items-center gap-7 text-[11px] font-mono tracking-[0.22em] uppercase">
          {navLinks.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className={`transition ${
                page === n.id
                  ? "text-white border-b border-[#ff1226] pb-1"
                  : "text-white/55 hover:text-white"
              }`}
            >
              {lang === "ru" ? n.ru : n.en}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4 text-[11px] font-mono tracking-[0.22em] uppercase">
          <button
            onClick={() => setLang(lang === "ru" ? "en" : "ru")}
            className="text-white/60 hover:text-white transition"
          >
            {lang}
          </button>
          <button
            onClick={() => setMenuOpen(true)}
            className="px-4 py-2 border border-white/25 bg-black/50 backdrop-blur-md text-white hover:border-white transition"
          >
            {lang === "ru" ? "МЕНЮ" : "MENU"}
          </button>
        </div>
      </header>

      {/* ==================== 01. FULLSCREEN A24 CINEMA HOME (100dvh, ZERO SCROLL) ==================== */}
      {page === "cinema" && (
        <section className="relative w-full h-[100dvh] overflow-hidden bg-black">
          {/* Full-Bleed Real S7FAR 9:16 Video */}
          <video
            key={activeFilm.id}
            ref={videoRef}
            src={activeFilm.video}
            poster={activeFilm.poster}
            autoPlay
            loop
            playsInline
            muted={muted}
            onClick={togglePause}
            className="absolute inset-0 w-full h-full object-cover cursor-pointer"
          />

          {/* Cinematic Vignette */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/60" />

          {/* Center Pause Indicator */}
          {paused && (
            <button
              onClick={togglePause}
              className="absolute inset-0 m-auto w-20 h-20 border border-white/40 bg-black/50 backdrop-blur-md flex items-center justify-center text-xs font-mono tracking-[0.2em] text-white"
            >
              PLAY
            </button>
          )}

          {/* Bottom Editorial Overlay + Clean Film Switcher */}
          <div className="absolute bottom-0 inset-x-0 z-20 px-5 md:px-10 pb-7 md:pb-10 space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-3 text-[10px] font-mono tracking-[0.28em] text-[#e6c273]">
                  <span>{activeFilm.num} / 07</span>
                  <span className="opacity-40">—</span>
                  <span>{lang === "ru" ? activeFilm.subRu : activeFilm.subEn}</span>
                </div>
                <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-extrabold uppercase tracking-tight leading-[0.95] text-white">
                  {activeFilm.title}
                </h1>
              </div>

              {/* Clean Razor Controls */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={toggleSound}
                  className={`h-11 px-5 border text-[11px] font-mono tracking-[0.2em] uppercase flex items-center gap-2.5 backdrop-blur-md transition ${
                    muted
                      ? "border-[#ff1226] bg-[#ff1226] text-white"
                      : "border-white/30 bg-black/60 text-white hover:border-white"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      muted ? "bg-white animate-pulse" : "bg-[#ff1226]"
                    }`}
                  />
                  <span>
                    {muted
                      ? lang === "ru"
                        ? "ВКЛЮЧИТЬ ЗВУК"
                        : "UNMUTE"
                      : lang === "ru"
                        ? "ЗВУК ВКЛ"
                        : "SOUND ON"}
                  </span>
                </button>

                <button
                  onClick={() => selectFilm(filmIdx + 1)}
                  className="h-11 px-5 border border-white/25 bg-black/60 backdrop-blur-md text-[11px] font-mono tracking-[0.2em] uppercase text-white hover:border-white transition"
                >
                  {lang === "ru" ? "ДАЛЕЕ →" : "NEXT →"}
                </button>

                <a
                  href="https://t.me/safarhalliev"
                  target="_blank"
                  rel="noreferrer"
                  className="h-11 px-5 border border-white/20 bg-black/45 backdrop-blur-md text-[11px] font-mono tracking-[0.2em] uppercase text-[#e6c273] hover:border-[#e6c273] inline-flex items-center transition"
                >
                  TELEGRAM ↗
                </a>
              </div>
            </div>

            {/* Razor-Thin Numbered Chapter Strip (1-tap switch between all 7 real clips) */}
            <div className="grid grid-cols-7 gap-1.5 pt-2 border-t border-white/15">
              {FILMS.map((f, idx) => {
                const active = idx === filmIdx;
                return (
                  <button
                    key={f.id}
                    onClick={() => selectFilm(idx)}
                    className="group text-left pt-2 focus:outline-none"
                  >
                    <div
                      className={`h-[2px] w-full mb-2 transition-all ${
                        active ? "bg-[#ff1226]" : "bg-white/20 group-hover:bg-white/50"
                      }`}
                    />
                    <div
                      className={`text-[10px] font-mono tracking-widest ${
                        active ? "text-white font-bold" : "text-white/45 group-hover:text-white/80"
                      }`}
                    >
                      {f.num}
                    </div>
                    <div className="hidden sm:block text-[10px] text-white/60 truncate mt-0.5">
                      {f.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ==================== 02. RELEASES ==================== */}
      {page === "releases" && (
        <main className="max-w-5xl mx-auto px-5 md:px-10 pt-24 pb-16 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
            <div>
              <p className="text-[11px] font-mono tracking-[0.25em] text-[#e6c273]">02 — CATALOG</p>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold uppercase mt-2">
                {lang === "ru" ? "РЕЛИЗЫ" : "RELEASES"}
              </h1>
            </div>
            <a
              href="https://t.me/safarhalliev_music"
              target="_blank"
              rel="noreferrer"
              className="h-11 px-6 border border-[#e6c273] text-[#e6c273] hover:bg-[#e6c273] hover:text-black text-[11px] font-mono tracking-[0.2em] uppercase inline-flex items-center transition"
            >
              @SAFARHALLIEV_MUSIC ↗
            </a>
          </div>

          <div className="divide-y divide-white/12 border-b border-white/12">
            {portalData.releases.map((rel, i) => (
              <div
                key={rel.slug}
                className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div className="flex items-center gap-5">
                  <span className="text-xs font-mono text-white/40 w-6">0{i + 1}</span>
                  <img
                    src={rel.cover}
                    alt={rel.title}
                    className="w-16 h-16 sm:w-20 sm:h-20 object-cover border border-white/15"
                  />
                  <div>
                    <div className="text-[10px] font-mono tracking-[0.2em] text-[#e6c273]">
                      {rel.catalogId} · {rel.bpm} BPM · {rel.key}
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold uppercase text-white mt-1">
                      {rel.title}
                    </h2>
                    <p className="text-xs text-white/50 mt-1">{rel.duration}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-11 sm:pl-0">
                  {(rel.slug === "pap-eto-ya" || rel.slug === "02-16") && (
                    <button
                      onClick={() => {
                        setFilmIdx(rel.slug === "02-16" ? 2 : 0);
                        setMuted(false);
                        go("cinema");
                      }}
                      className="h-10 px-5 border border-[#ff1226] bg-[#ff1226] text-white text-[10px] font-mono tracking-[0.2em] uppercase"
                    >
                      {lang === "ru" ? "СМОТРЕТЬ КЛИП" : "WATCH FILM"}
                    </button>
                  )}
                  <a
                    href="https://t.me/safarhalliev_music"
                    target="_blank"
                    rel="noreferrer"
                    className="h-10 px-5 border border-white/25 text-white hover:border-white text-[10px] font-mono tracking-[0.2em] uppercase inline-flex items-center transition"
                  >
                    TELEGRAM ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ==================== 03. DROP 07 ==================== */}
      {page === "drop" && (
        <main className="max-w-5xl mx-auto px-5 md:px-10 pt-24 pb-16 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
            <div>
              <p className="text-[11px] font-mono tracking-[0.25em] text-[#e6c273]">03 — LIMITED</p>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold uppercase mt-2">
                DROP 07
              </h1>
            </div>
            <input
              type="text"
              value={dropContact}
              onChange={(e) => setDropContact(e.target.value)}
              placeholder={lang === "ru" ? "@TELEGRAM ИЛИ EMAIL" : "@TELEGRAM OR EMAIL"}
              className="h-11 px-4 bg-black border border-white/25 text-xs font-mono tracking-wider text-white placeholder:text-white/35 focus:outline-none focus:border-[#e6c273] w-full sm:w-72"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {portalData.drops.map((item) => (
              <div key={item.id} className="border border-white/15 bg-black flex flex-col">
                <img src={item.img} alt={item.title} className="w-full aspect-square object-cover" />
                <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
                  <div>
                    <div className="text-[10px] font-mono tracking-[0.2em] text-[#e6c273]">
                      {item.code} · {item.ed}
                    </div>
                    <h2 className="font-display text-lg font-bold uppercase text-white mt-1.5">
                      {item.title}
                    </h2>
                    <p className="text-xs text-white/55 mt-1.5">{item.sub}</p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {item.sizes.map((sz) => (
                        <button
                          key={sz}
                          onClick={() => setSizes((p) => ({ ...p, [item.id]: sz }))}
                          className={`px-3 py-1.5 text-[10px] font-mono border transition ${
                            sizes[item.id] === sz
                              ? "border-white bg-white text-black font-bold"
                              : "border-white/20 text-white/70 hover:border-white/50"
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => onReserve(item.id)}
                      className="w-full h-11 bg-[#ff1226] text-white text-[11px] font-mono tracking-[0.22em] uppercase hover:bg-[#ff293b] transition"
                    >
                      {lang === "ru" ? "ЗАБРОНИРОВАТЬ" : "RESERVE"}
                    </button>
                    {dropMsg[item.id] && (
                      <div className="text-[10px] font-mono tracking-widest text-[#e6c273]">
                        {dropMsg[item.id]}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ==================== 04. CLUB 07 ==================== */}
      {page === "club" && (
        <main className="max-w-5xl mx-auto px-5 md:px-10 pt-24 pb-16 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
            <div>
              <p className="text-[11px] font-mono tracking-[0.25em] text-[#e6c273]">04 — LIVE WALL</p>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold uppercase mt-2">
                CLUB 07
              </h1>
            </div>
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noreferrer"
              className="h-11 px-6 border border-[#ff1226] bg-[#ff1226] text-white text-[11px] font-mono tracking-[0.2em] uppercase inline-flex items-center"
            >
              TELEGRAM @SAFARHALLIEV ↗
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form onSubmit={onPostSignal} className="lg:col-span-5 space-y-3">
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={lang === "ru" ? "ГОРОД" : "CITY"}
                className="w-full h-12 px-4 bg-black border border-white/25 text-xs font-mono tracking-wider text-white focus:outline-none focus:border-white"
              />
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={lang === "ru" ? "СООБЩЕНИЕ В CLUB 07" : "MESSAGE FOR CLUB 07"}
                className="w-full p-4 bg-black border border-white/25 text-sm text-white focus:outline-none focus:border-white"
              />
              <button
                type="submit"
                className="w-full h-12 bg-white text-black text-[11px] font-mono font-bold tracking-[0.22em] uppercase hover:bg-[#e6c273] transition"
              >
                {lang === "ru" ? "ОТПРАВИТЬ СИГНАЛ" : "POST SIGNAL"}
              </button>
              {clubDone && (
                <div className="text-[11px] font-mono tracking-widest text-[#e6c273]">{clubDone}</div>
              )}
            </form>

            <div className="lg:col-span-7 divide-y divide-white/12 border-t border-b border-white/12">
              {signals.map((s) => (
                <div key={s.id} className="py-4 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6">
                  <span className="text-[11px] font-mono tracking-[0.2em] text-[#e6c273] w-28 shrink-0">
                    {s.city}
                  </span>
                  <p className="text-sm text-white/85">{s.message}</p>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ==================== 05. BOOKING / EPK ==================== */}
      {page === "booking" && (
        <main className="max-w-5xl mx-auto px-5 md:px-10 pt-24 pb-16 space-y-10">
          <div className="border-b border-white/15 pb-6">
            <p className="text-[11px] font-mono tracking-[0.25em] text-[#e6c273]">05 — MANAGEMENT</p>
            <h1 className="font-display text-4xl md:text-6xl font-extrabold uppercase mt-2">
              {lang === "ru" ? "БУКИНГ И СИНК" : "BOOKING & SYNC"}
            </h1>
          </div>

          <form onSubmit={onBooking} className="max-w-xl space-y-3">
            <input
              type="text"
              required
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              placeholder={lang === "ru" ? "ИМЯ / ЛЕЙБЛ / БРЕНД" : "NAME / LABEL / BRAND"}
              className="w-full h-12 px-4 bg-black border border-white/25 text-xs font-mono tracking-wider text-white focus:outline-none focus:border-white"
            />
            <input
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="EMAIL / TELEGRAM"
              className="w-full h-12 px-4 bg-black border border-white/25 text-xs font-mono tracking-wider text-white focus:outline-none focus:border-white"
            />
            <textarea
              required
              rows={4}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder={lang === "ru" ? "ДЕТАЛИ ПРЕДЛОЖЕНИЯ" : "INQUIRY DETAILS"}
              className="w-full p-4 bg-black border border-white/25 text-sm text-white focus:outline-none focus:border-white"
            />
            <button
              type="submit"
              className="w-full h-12 bg-[#ff1226] text-white text-[11px] font-mono font-bold tracking-[0.22em] uppercase hover:bg-[#ff293b] transition"
            >
              {lang === "ru" ? "ОТПРАВИТЬ ЗАПРОС" : "SEND INQUIRY"}
            </button>
            {bookDone && (
              <div className="text-[11px] font-mono tracking-widest text-[#e6c273]">{bookDone}</div>
            )}
          </form>
        </main>
      )}

      {/* ==================== ARCHITECTURAL FULLSCREEN MENU (BALENCIAGA × A24) ==================== */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between px-6 md:px-12 py-6 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-white/15 pb-5">
            <img src="/brand/s7far-wordmark.svg" alt="S7FAR" className="h-5 w-auto" />
            <button
              onClick={() => setMenuOpen(false)}
              className="px-4 py-2 border border-white/25 text-[11px] font-mono tracking-[0.22em] uppercase text-white hover:border-white"
            >
              {lang === "ru" ? "ЗАКРЫТЬ ✕" : "CLOSE ✕"}
            </button>
          </div>

          <nav className="my-auto py-8 divide-y divide-white/12">
            {navLinks.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className="w-full py-5 flex items-baseline justify-between gap-4 text-left group"
                >
                  <div className="flex items-baseline gap-5">
                    <span
                      className={`text-xs font-mono tracking-widest ${
                        active ? "text-[#ff1226]" : "text-[#e6c273]"
                      }`}
                    >
                      {item.num}
                    </span>
                    <span
                      className={`font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight transition ${
                        active ? "text-[#ff1226]" : "text-white group-hover:text-[#e6c273]"
                      }`}
                    >
                      {lang === "ru" ? item.ru : item.en}
                    </span>
                  </div>
                  <span className="hidden sm:inline text-[11px] font-mono tracking-[0.2em] text-white/45">
                    {lang === "ru" ? item.noteRu : item.noteEn}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/15 pt-5 flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono tracking-[0.2em] uppercase text-white/55">
            <span>© 2026 S7FAR</span>
            <div className="flex gap-6">
              <a href="https://t.me/safarhalliev" target="_blank" rel="noreferrer" className="text-white hover:text-[#e6c273]">
                TELEGRAM ↗
              </a>
              <a href="https://t.me/safarhalliev_music" target="_blank" rel="noreferrer" className="text-[#e6c273] hover:text-white">
                MUSIC ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
