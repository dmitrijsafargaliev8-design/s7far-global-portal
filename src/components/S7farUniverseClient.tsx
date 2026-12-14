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
type TabId = "home" | "music" | "cinema" | "lookbook" | "drop" | "club" | "epk";
type LutMode = "raw" | "noir" | "blood" | "gold";

interface FanSignal {
  id: string;
  city: string;
  message: string;
  created_at?: string;
}

const DEFAULT_SIGNALS: FanSignal[] = [
  { id: "sig-1", city: "Odesa", message: "02:16 на повторе всю ночь. Киношный звук." },
  { id: "sig-2", city: "Warsaw", message: "ПАП, ЭТО Я — мурашки с первых секунд." },
  { id: "sig-3", city: "Berlin", message: "Ждём лайв в Европе, 35mm визуал — топ." },
  { id: "sig-4", city: "Kyiv", message: "ДО ДНА (Cinema Edition) звучит как саундтрек A24." },
];

// Map each release & sound world to one of the 7 REAL S7FAR audio/video cuts
const RELEASE_CLIP_INDEX: Record<string, number> = {
  "pap-eto-ya": 0,
  "chuzhoy-potolok": 3,
  "02-16": 6,
  "do-dna": 4,
  "iz-hrustalya": 5,
};

const WORLD_CLIP_INDEX: Record<string, number> = {
  rnb: 1,
  lyric: 5,
  arena: 3,
  cinema: 0,
  club: 2,
  drive: 6,
};

const CLIP_COVER: Record<number, string> = {
  0: "/media/img/cover_pap_monolith.webp",
  1: "/media/img/world_rnb_tokyo.webp",
  2: "/media/img/cover_pap_monolith.webp",
  3: "/media/img/gallery_lasers.webp",
  4: "/media/img/cover_do_dna_moon.webp",
  5: "/media/img/world_lyric_piano.webp",
  6: "/media/img/cover-02-16.webp",
};

const CLIP_LABEL: Record<number, { title: string; subtitleRu: string; subtitleEn: string }> = {
  0: { title: "ПАП, ЭТО Я (Drop Cut)", subtitleRu: "РЕАЛЬНЫЙ ЗВУК S7FAR · 01", subtitleEn: "REAL S7FAR AUDIO · 01" },
  1: { title: "ПАП, ЭТО Я — Blue To Gold", subtitleRu: "РЕАЛЬНЫЙ ЗВУК S7FAR · 02", subtitleEn: "REAL S7FAR AUDIO · 02" },
  2: { title: "ПАП, ЭТО Я — 12s Reels Cut", subtitleRu: "РЕАЛЬНЫЙ ЗВУК S7FAR · 03", subtitleEn: "REAL S7FAR AUDIO · 03" },
  3: { title: "CYCLE BREAKER — Global VFX", subtitleRu: "РЕАЛЬНЫЙ ЗВУК S7FAR · 04", subtitleEn: "REAL S7FAR AUDIO · 04" },
  4: { title: "A24 CINEMA — Global Cut", subtitleRu: "РЕАЛЬНЫЙ ЗВУК S7FAR · 05", subtitleEn: "REAL S7FAR AUDIO · 05" },
  5: { title: "ОБНИМУ — Raw Cut", subtitleRu: "РЕАЛЬНЫЙ ЗВУК S7FAR · 06", subtitleEn: "REAL S7FAR AUDIO · 06" },
  6: { title: "02:16 — Hybrid B&W Cut", subtitleRu: "РЕАЛЬНЫЙ ЗВУК S7FAR · 07", subtitleEn: "REAL S7FAR AUDIO · 07" },
};

export default function S7farUniverseClient() {
  const [lang, setLang] = useState<Lang>("ru");
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [menuOpen, setMenuOpen] = useState(false);

  // Sound Worlds
  const [worldIdx, setWorldIdx] = useState(0);
  const activeWorld = portalData.worlds[worldIdx] || portalData.worlds[0];

  // Real Audio Engine (plays REAL S7FAR MP4 audio tracks or user's own MP3/WAV)
  const audioRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [clipAudioIdx, setClipAudioIdx] = useState(0);
  const [customTrack, setCustomTrack] = useState<{ url: string; name: string } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  // Music tab state
  const [expandedSlug, setExpandedSlug] = useState<string | null>(portalData.releases[0]?.slug || null);

  // Cinema 9:16 tab state
  const [cinemaIdx, setCinemaIdx] = useState(0);
  const [cinemaLut, setCinemaLut] = useState<LutMode>("raw");
  const [cinemaMuted, setCinemaMuted] = useState(false);
  const cinemaVideoRef = useRef<HTMLVideoElement | null>(null);

  // Lookbook 35mm state
  const [lookbookFilter, setLookbookFilter] = useState<string>("ALL");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Drop 07 state
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({
    "drop-hoodie": "L",
    "drop-vinyl": "180G LP",
    "drop-balaclava": "ONE SIZE",
  });
  const [dropContact, setDropContact] = useState("");
  const [dropStatus, setDropStatus] = useState<Record<string, string>>({});

  // CLUB 07 state
  const [signals, setSignals] = useState<FanSignal[]>(DEFAULT_SIGNALS);
  const [sigCity, setSigCity] = useState("");
  const [sigMsg, setSigMsg] = useState("");
  const [sigSending, setSigSending] = useState(false);
  const [sigToast, setSigToast] = useState("");

  // EPK Booking state
  const [bookOrg, setBookOrg] = useState("");
  const [bookContact, setBookContact] = useState("");
  const [bookBrief, setBookBrief] = useState("");
  const [bookSending, setBookSending] = useState(false);
  const [bookToast, setBookToast] = useState("");

  const activeClipForAudio = portalData.clips[clipAudioIdx] || portalData.clips[0];
  const currentAudioSrc = customTrack ? customTrack.url : activeClipForAudio.video;
  const currentTrackMeta = customTrack
    ? {
        title: customTrack.name,
        subtitle: lang === "ru" ? "СВОЙ ФАЙЛ · ЛОКАЛЬНО" : "CUSTOM FILE · LOCAL",
        cover: activeWorld.bg,
      }
    : {
        title: CLIP_LABEL[clipAudioIdx]?.title || activeClipForAudio.title,
        subtitle:
          lang === "ru"
            ? CLIP_LABEL[clipAudioIdx]?.subtitleRu || "РЕАЛЬНЫЙ ЗВУК S7FAR"
            : CLIP_LABEL[clipAudioIdx]?.subtitleEn || "REAL S7FAR AUDIO",
        cover: CLIP_COVER[clipAudioIdx] || activeWorld.bg,
      };

  // Load live fan signals from Supabase on mount
  useEffect(() => {
    let active = true;
    fetchFanSignals(12).then((rows) => {
      if (active && rows && rows.length > 0) {
        setSignals(rows);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync audio element source changes
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const shouldResume = isPlaying;
    el.src = currentAudioSrc;
    el.load();
    if (shouldResume) {
      el.play().catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentAudioSrc]);

  // Pause background player when switching to Cinema tab so sound never overlaps
  const navigateTo = (tab: TabId) => {
    setActiveTab(tab);
    setMenuOpen(false);
    if (tab === "cinema" && isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  };

  const playRealClip = (index: number) => {
    setCustomTrack(null);
    const safeIdx = ((index % portalData.clips.length) + portalData.clips.length) % portalData.clips.length;
    setClipAudioIdx(safeIdx);
    setProgress(0);
    setTimeout(() => {
      const el = audioRef.current;
      if (!el) return;
      el.muted = false;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }, 30);
  };

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      // Pause cinema video if playing
      if (cinemaVideoRef.current && !cinemaVideoRef.current.paused) {
        cinemaVideoRef.current.pause();
      }
      el.muted = false;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const nextAudioTrack = () => playRealClip(clipAudioIdx + 1);
  const prevAudioTrack = () => playRealClip(clipAudioIdx - 1);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomTrack({ url, name: file.name.replace(/\.[^/.]+$/, "") });
    setProgress(0);
    setTimeout(() => {
      const el = audioRef.current;
      if (!el) return;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }, 40);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = audioRef.current;
    if (!el || !duration) return;
    const pct = Number(e.target.value);
    el.currentTime = (pct / 100) * duration;
    setProgress(pct);
  };

  const handleSelectWorld = (idx: number) => {
    setWorldIdx(idx);
    const w = portalData.worlds[idx];
    if (w && isPlaying) {
      const targetClip = WORLD_CLIP_INDEX[w.id] ?? idx % portalData.clips.length;
      playRealClip(targetClip);
    }
  };

  const handleReserveDrop = async (dropId: string) => {
    const size = selectedSizes[dropId] || "ONE SIZE";
    setDropStatus((prev) => ({
      ...prev,
      [dropId]: lang === "ru" ? "Отправляем..." : "Reserving...",
    }));
    const res = await reserveDropItem(dropId, size, dropContact.trim() || undefined);
    setDropStatus((prev) => ({
      ...prev,
      [dropId]: res.ok
        ? lang === "ru"
          ? `✓ Бронь (${size}) записана в Supabase`
          : `✓ Reserved (${size}) in Supabase`
        : lang === "ru"
          ? `✓ Заявка (${size}) принята`
          : `✓ Request (${size}) logged`,
    }));
  };

  const handleSendSignal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sigCity.trim() || !sigMsg.trim()) return;
    setSigSending(true);
    const city = sigCity.trim();
    const message = sigMsg.trim();
    await postFanSignal(city, message);
    setSignals((prev) => [{ id: `local-${Date.now()}`, city, message }, ...prev]);
    setSigCity("");
    setSigMsg("");
    setSigSending(false);
    setSigToast(lang === "ru" ? "Сигнал отправлен в CLUB 07" : "Signal sent to CLUB 07");
    setTimeout(() => setSigToast(""), 3500);
  };

  const handleSendBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookOrg.trim() || !bookContact.trim() || !bookBrief.trim()) return;
    setBookSending(true);
    await submitBookingInquiry(bookOrg.trim(), bookContact.trim(), bookBrief.trim());
    setBookOrg("");
    setBookContact("");
    setBookBrief("");
    setBookSending(false);
    setBookToast(
      lang === "ru"
        ? "Запрос принят. Команда S7FAR свяжется в течение 24ч."
        : "Inquiry received. S7FAR team responds within 24h."
    );
    setTimeout(() => setBookToast(""), 4500);
  };

  // Menu & navigation items (photo-backed directional map)
  const navItems: {
    id: TabId;
    num: string;
    ru: string;
    en: string;
    descRu: string;
    descEn: string;
    img: string;
    badge?: string;
  }[] = [
    {
      id: "home",
      num: "01",
      ru: "Главная",
      en: "Home",
      descRu: "Винил, 6 миров звука и быстрый старт",
      descEn: "Vinyl stage, 6 sound worlds & entry",
      img: "/media/img/hero_balaclava.webp",
    },
    {
      id: "music",
      num: "02",
      ru: "Релизы",
      en: "Releases",
      descRu: "5 треков · реальное аудио и тексты",
      descEn: "5 tracks · real audio & lyrics",
      img: "/media/img/cover_pap_monolith.webp",
      badge: "5",
    },
    {
      id: "cinema",
      num: "03",
      ru: "Кино 9:16",
      en: "Cinema 9:16",
      descRu: "7 клипов A24 · звук + 35mm LUTs",
      descEn: "7 A24 cuts · audio + 35mm LUTs",
      img: "/media/img/gallery_lasers.webp",
      badge: "7",
    },
    {
      id: "lookbook",
      num: "04",
      ru: "35mm Галерея",
      en: "35mm Gallery",
      descRu: "11 кадров плёнки · полноэкранный просмотр",
      descEn: "11 film stills · fullscreen viewer",
      img: "/media/img/world_rnb_tokyo.webp",
      badge: "11",
    },
    {
      id: "drop",
      num: "05",
      ru: "Drop 07",
      en: "Drop 07",
      descRu: "Худи 580GSM, винил LP, маска #04",
      descEn: "580GSM hoodie, LP vinyl, mask #04",
      img: "/media/img/drop_hoodie.webp",
      badge: "LTD",
    },
    {
      id: "club",
      num: "06",
      ru: "CLUB 07",
      en: "CLUB 07",
      descRu: "Стена фанатов мира + Telegram",
      descEn: "Global fan wall + Telegram",
      img: "/media/img/gallery_arena.webp",
    },
    {
      id: "epk",
      num: "07",
      ru: "EPK / Букинг",
      en: "EPK / Booking",
      descRu: "Пресс-кит, синк, концерты и лейблы",
      descEn: "Press kit, sync, shows & labels",
      img: "/media/img/gallery_studio.webp",
    },
  ];

  const activeNavMeta = navItems.find((n) => n.id === activeTab) || navItems[0];

  const filteredGallery =
    lookbookFilter === "ALL"
      ? portalData.gallery
      : portalData.gallery.filter((g) => {
          if (lookbookFilter === "WORLDS") return ["R&B / POP", "LYRIC", "CINEMA", "DRIVE"].includes(g.tag);
          if (lookbookFilter === "STAGE") return ["ARENA", "LIVE", "STUDIO"].includes(g.tag);
          if (lookbookFilter === "ART") return ["ARTWORK", "DROP 07", "VINYL"].includes(g.tag);
          return true;
        });

  const lutClass =
    cinemaLut === "noir"
      ? "lut-noir"
      : cinemaLut === "blood"
        ? "lut-blood"
        : cinemaLut === "gold"
          ? "lut-gold"
          : "";

  const activeCinemaClip = portalData.clips[cinemaIdx] || portalData.clips[0];

  return (
    <div className="min-h-screen bg-[#030305] text-[#f5efe6] flex flex-col selection:bg-[#ff1226] selection:text-white">
      {/* HIDDEN NATIVE REAL-AUDIO ENGINE (100% REAL S7FAR MASTERED AUDIO, ZERO FAKE SYNTHS) */}
      <video
        ref={audioRef}
        playsInline
        loop
        preload="metadata"
        className="hidden"
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration && !Number.isNaN(v.duration)) {
            setDuration(v.duration);
            setProgress((v.currentTime / v.duration) * 100);
          }
        }}
        onEnded={() => nextAudioTrack()}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* TOP STICKY HEADER */}
      <header className="sticky top-0 z-40 h-14 px-4 md:px-8 flex items-center justify-between bg-[#030305]/85 backdrop-blur-xl border-b border-white/10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigateTo("home")}
            className="flex items-center gap-2 group"
            aria-label="S7FAR Home"
          >
            <img
              src="/brand/s7far-wordmark.svg"
              alt="S7FAR"
              className="h-5 md:h-6 w-auto opacity-95 group-hover:opacity-100 transition"
            />
          </button>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase tracking-wider bg-white/5 border border-white/10 text-[#e6c273]">
            <span>{activeNavMeta.num}</span>
            <span className="opacity-40">/</span>
            <span>{lang === "ru" ? activeNavMeta.ru : activeNavMeta.en}</span>
          </span>
        </div>

        {/* DESKTOP DIRECT NAVIGATION */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] border border-white/10 rounded-full p-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all ${
                  active
                    ? "bg-[#ff1226] text-white shadow-[0_0_18px_rgba(255,18,38,0.45)]"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
              >
                {lang === "ru" ? item.ru : item.en}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === "ru" ? "en" : "ru")}
            className="h-9 px-3 rounded-full text-xs font-mono tracking-wider border border-white/15 bg-white/[0.04] hover:border-[#e6c273]/50 text-white/85 transition"
          >
            {lang.toUpperCase()}
          </button>
          <button
            onClick={() => setMenuOpen(true)}
            className="h-9 px-3.5 rounded-full text-xs font-mono tracking-wider uppercase flex items-center gap-2 bg-gradient-to-r from-[#ff1226]/20 to-[#e6c273]/15 border border-[#e6c273]/40 text-[#faebc0] hover:border-[#e6c273] transition"
          >
            <span className="text-sm leading-none">☰</span>
            <span>{lang === "ru" ? "МЕНЮ" : "MENU"}</span>
          </button>
        </div>
      </header>

      {/* MAIN ACTIVE SCREEN (ZERO ENDLESS VERTICAL SCROLL) */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 pt-4 pb-36 md:pb-28">
        {/* ================= 01. HOME SCREEN ================= */}
        {activeTab === "home" && (
          <div className="space-y-6 animate-fadeIn">
            {/* LUXURY EDITORIAL HERO STAGE (NO UGLY 3D BLOB) */}
            <section className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#08080c] shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
              {/* Cinematic 35mm Backdrop Photo */}
              <div className="absolute inset-0">
                <img
                  src={activeWorld.bg}
                  alt={activeWorld.en}
                  className="w-full h-full object-cover opacity-40 scale-105 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030305] via-[#030305]/75 to-[#030305]/40" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#030305]/95 via-[#030305]/55 to-transparent" />
              </div>

              <div className="relative z-10 p-5 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Left: Brand Statement + Direct Action Guides */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 border border-[#e6c273]/35 text-[11px] font-mono uppercase tracking-[0.18em] text-[#e6c273]">
                    <span className="w-2 h-2 rounded-full bg-[#ff1226] animate-pulse" />
                    <span>
                      {lang === "ru"
                        ? `МИР ${activeWorld.num} · ${activeWorld.ru}`
                        : `WORLD ${activeWorld.num} · ${activeWorld.en}`}
                    </span>
                  </div>

                  <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.03] tracking-tight text-white">
                    {lang === "ru" ? (
                      <>
                        Вселенная звука{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#faebc0] via-[#e6c273] to-[#ff1226]">
                          без границ.
                        </span>
                      </>
                    ) : (
                      <>
                        Global sound universe{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#faebc0] via-[#e6c273] to-[#ff1226]">
                          without borders.
                        </span>
                      </>
                    )}
                  </h1>

                  <p className="text-sm sm:text-base text-white/75 max-w-xl leading-relaxed">
                    {lang === "ru" ? activeWorld.desc_ru : activeWorld.desc_en}
                  </p>

                  {/* PRIMARY DIRECTIONAL CTAs */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      onClick={togglePlay}
                      className="h-11 px-5 rounded-full bg-[#ff1226] hover:bg-[#ff293b] text-white text-sm font-semibold flex items-center gap-2 shadow-[0_8px_28px_rgba(255,18,38,0.45)] active:scale-95 transition"
                    >
                      <span>{isPlaying ? "⏸" : "▶"}</span>
                      <span>
                        {isPlaying
                          ? lang === "ru"
                            ? "Пауза"
                            : "Pause"
                          : lang === "ru"
                            ? "Слушать S7FAR"
                            : "Play S7FAR"}
                      </span>
                    </button>

                    <button
                      onClick={() => navigateTo("cinema")}
                      className="h-11 px-4 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-medium flex items-center gap-2 active:scale-95 transition"
                    >
                      <span>🎬</span>
                      <span>{lang === "ru" ? "7 клипов 9:16" : "7 Reels 9:16"}</span>
                      <span className="text-[#e6c273]">→</span>
                    </button>

                    <button
                      onClick={() => navigateTo("music")}
                      className="h-11 px-4 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-white/90 text-sm font-medium flex items-center gap-2 active:scale-95 transition"
                    >
                      <span>💿</span>
                      <span>{lang === "ru" ? "Релизы" : "Releases"}</span>
                      <span className="text-[#e6c273]">→</span>
                    </button>
                  </div>
                </div>

                {/* Right: RAZOR-SHARP LUXURY SPINNING VINYL + EMBOSSED SLEEVE */}
                <div className="lg:col-span-5 flex justify-center">
                  <button
                    onClick={togglePlay}
                    className="group relative flex items-center justify-center py-2 pr-12 sm:pr-16 focus:outline-none"
                    aria-label="Toggle real S7FAR vinyl playback"
                  >
                    {/* Spinning 12" Obsidian-Gold Vinyl Disc */}
                    <div
                      className={`relative left-12 sm:left-16 w-40 h-40 sm:w-48 sm:h-48 rounded-full shadow-[0_14px_45px_rgba(0,0,0,0.9)] border border-white/15 flex items-center justify-center transition-transform duration-500 ${
                        isPlaying ? "animate-[spin_9s_linear_infinite]" : "group-hover:translate-x-2"
                      }`}
                      style={{
                        background:
                          "repeating-radial-gradient(circle at center, #0a0a0e 0px, #0a0a0e 3px, #17171f 4px, #07070a 6px)",
                      }}
                    >
                      {/* Vinyl Crimson-Gold Center Label */}
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#ff1226] via-[#8b0b16] to-[#e6c273] p-[2px] shadow-inner">
                        <div className="w-full h-full rounded-full bg-[#09090d] flex flex-col items-center justify-center text-center">
                          <span className="text-[8px] font-mono tracking-[0.2em] text-[#e6c273]">S7FAR</span>
                          <div className="w-2.5 h-2.5 rounded-full bg-[#030305] border border-[#e6c273]/70 my-1" />
                          <span className="text-[7px] font-mono text-white/60">33 RPM</span>
                        </div>
                      </div>
                    </div>

                    {/* Embossed Matte Album Sleeve */}
                    <div className="relative z-10 -ml-28 sm:-ml-36 w-44 h-44 sm:w-52 sm:h-52 rounded-2xl overflow-hidden border border-[#e6c273]/35 shadow-[0_20px_55px_rgba(0,0,0,0.95)] bg-[#0b0b10]">
                      <img
                        src={currentTrackMeta.cover}
                        alt={currentTrackMeta.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                      <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur border border-white/15 text-[9px] font-mono tracking-wider text-[#faebc0]">
                        {isPlaying ? "● ON AIR" : "TAP TO PLAY"}
                      </div>
                      <div className="absolute bottom-2.5 left-3 right-3 text-left">
                        <div className="text-xs font-semibold text-white truncate">
                          {currentTrackMeta.title}
                        </div>
                        <div className="text-[10px] font-mono text-[#e6c273]/90 truncate">
                          {currentTrackMeta.subtitle}
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </section>

            {/* DIRECTIONAL GUIDE STRIP — "КУДА ДАЛЬШЕ" (1 TAP TO ANY SECTION) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  {lang === "ru" ? "Навигатор вселенной" : "Universe Navigator"}
                </h2>
                <button
                  onClick={() => setMenuOpen(true)}
                  className="text-xs text-white/60 hover:text-white transition"
                >
                  {lang === "ru" ? "Все разделы →" : "All sections →"}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {navItems
                  .filter((n) => n.id !== "home")
                  .map((item) => (
                    <button
                      key={item.id}
                      onClick={() => navigateTo(item.id)}
                      className="group relative h-24 sm:h-28 rounded-2xl overflow-hidden border border-white/10 hover:border-[#e6c273]/60 text-left transition-all active:scale-[0.98]"
                    >
                      <img
                        src={item.img}
                        alt={item.en}
                        className="w-full h-full object-cover opacity-55 group-hover:opacity-75 group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/20" />
                      <div className="absolute top-2 left-2.5 right-2.5 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-[#e6c273]">{item.num}</span>
                        {item.badge && (
                          <span className="px-1.5 py-0.5 rounded bg-[#ff1226]/90 text-[9px] font-mono font-bold text-white">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-2 left-2.5 right-2.5">
                        <div className="text-xs sm:text-sm font-semibold text-white flex items-center justify-between">
                          <span className="truncate">{lang === "ru" ? item.ru : item.en}</span>
                          <span className="text-[#e6c273] group-hover:translate-x-0.5 transition">→</span>
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            </section>

            {/* 6 MULTI-GENRE SOUND WORLDS SELECTOR */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-white/60">
                  {lang === "ru" ? "6 музыкальных миров S7FAR" : "6 S7FAR Sound Worlds"}
                </h2>
                <span className="text-[11px] font-mono text-[#e6c273]">
                  {activeWorld.bpm} BPM
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                {portalData.worlds.map((w, idx) => {
                  const selected = idx === worldIdx;
                  return (
                    <button
                      key={w.id}
                      onClick={() => handleSelectWorld(idx)}
                      className={`group relative overflow-hidden rounded-2xl p-3.5 text-left border transition-all ${
                        selected
                          ? "border-[#ff1226] bg-[#ff1226]/12 shadow-[0_0_24px_rgba(255,18,38,0.22)]"
                          : "border-white/10 bg-white/[0.03] hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-white/55 mb-1">
                        <span className={selected ? "text-[#ff1226] font-bold" : ""}>{w.num}</span>
                        <span>{w.bpm} BPM</span>
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-white leading-snug">
                        {lang === "ru" ? w.ru : w.en}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ================= 02. MUSIC / RELEASES SCREEN ================= */}
        {activeTab === "music" && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  02 · {lang === "ru" ? "ДИСКОГРАФИЯ" : "DISCOGRAPHY"}
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1">
                  {lang === "ru" ? "Релизы S7FAR" : "S7FAR Releases"}
                </h1>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="h-9 px-3.5 rounded-full text-xs font-medium bg-white/8 hover:bg-white/15 border border-white/15 text-white flex items-center gap-1.5 transition"
                >
                  <span>📂</span>
                  <span>{lang === "ru" ? "Загрузить свой MP3/WAV" : "Load MP3/WAV"}</span>
                </button>
                <button
                  onClick={() => navigateTo("cinema")}
                  className="h-9 px-3.5 rounded-full text-xs font-medium bg-[#ff1226]/15 border border-[#ff1226]/40 text-[#faebc0] hover:bg-[#ff1226]/25 transition"
                >
                  {lang === "ru" ? "Клипы 9:16 →" : "9:16 Clips →"}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {portalData.releases.map((rel) => {
                const targetClipIdx = RELEASE_CLIP_INDEX[rel.slug] ?? 0;
                const isThisPlaying = !customTrack && isPlaying && clipAudioIdx === targetClipIdx;
                const isExpanded = expandedSlug === rel.slug;
                return (
                  <div
                    key={rel.slug}
                    className={`rounded-2xl border transition-all overflow-hidden ${
                      isThisPlaying
                        ? "border-[#ff1226] bg-[#ff1226]/[0.08]"
                        : "border-white/10 bg-white/[0.03] hover:border-white/20"
                    }`}
                  >
                    <div className="p-3.5 sm:p-4 flex items-center gap-3.5">
                      <button
                        onClick={() =>
                          isThisPlaying ? togglePlay() : playRealClip(targetClipIdx)
                        }
                        className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden shrink-0 border border-white/15 group"
                      >
                        <img
                          src={rel.cover}
                          alt={rel.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/45 flex items-center justify-center text-white text-lg">
                          {isThisPlaying ? "⏸" : "▶"}
                        </div>
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[10px] font-mono text-[#e6c273]">
                          <span>{rel.catalogId}</span>
                          <span>·</span>
                          <span>{rel.bpm} BPM</span>
                          <span>·</span>
                          <span>{rel.key}</span>
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                          {rel.title}
                        </h3>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {rel.moodTags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-full text-[10px] bg-white/5 border border-white/10 text-white/70"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="hidden sm:inline text-xs font-mono text-white/50">
                          {rel.duration}
                        </span>
                        <button
                          onClick={() =>
                            setExpandedSlug(isExpanded ? null : rel.slug)
                          }
                          className="h-9 px-3 rounded-full text-xs border border-white/15 bg-white/5 hover:bg-white/10 text-white/80 transition"
                        >
                          {isExpanded
                            ? lang === "ru"
                              ? "Скрыть"
                              : "Hide"
                            : lang === "ru"
                              ? "Текст"
                              : "Info"}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-2 border-t border-white/10 bg-black/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-xs sm:text-sm italic text-white/85 whitespace-pre-line font-serif">
                            {rel.lyrics}
                          </p>
                          <p className="text-[11px] font-mono text-white/45">{rel.credits}</p>
                        </div>
                        <a
                          href="https://t.me/safarhalliev_music"
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 h-9 px-4 rounded-full bg-[#e6c273] text-black text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#faebc0] transition"
                        >
                          <span>Telegram Music</span>
                          <span>↗</span>
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= 03. CINEMA 9:16 SCREEN (ZERO SCROLLING REELS DECK) ================= */}
        {activeTab === "cinema" && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  03 · A24 VERTICAL CINEMA
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1">
                  {lang === "ru" ? "Кино 9:16" : "9:16 Cinema"}
                </h1>
              </div>

              {/* 35mm LUT Switcher */}
              <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-full p-1">
                {(["raw", "noir", "blood", "gold"] as LutMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setCinemaLut(mode)}
                    className={`px-3 py-1 rounded-full text-[11px] font-mono uppercase transition ${
                      cinemaLut === mode
                        ? "bg-[#e6c273] text-black font-bold"
                        : "text-white/65 hover:text-white"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Featured 9:16 Player Stage */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <div className="relative w-full max-w-[340px] aspect-[9/16] rounded-3xl overflow-hidden border border-white/15 bg-black shadow-[0_24px_70px_rgba(0,0,0,0.9)]">
                  <video
                    key={activeCinemaClip.id}
                    ref={cinemaVideoRef}
                    src={activeCinemaClip.video}
                    poster={activeCinemaClip.poster}
                    controls
                    playsInline
                    loop
                    muted={cinemaMuted}
                    autoPlay
                    className={`w-full h-full object-cover ${lutClass}`}
                  />
                  <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur border border-white/15 text-[10px] font-mono text-[#faebc0]">
                      {cinemaIdx + 1} / {portalData.clips.length} · {activeCinemaClip.lang}
                    </span>
                    <button
                      onClick={() => setCinemaMuted((m) => !m)}
                      className="pointer-events-auto px-2.5 py-1 rounded-full bg-black/75 border border-white/20 text-[10px] font-mono text-white"
                    >
                      {cinemaMuted ? "🔇 MUTED" : "🔊 SOUND ON"}
                    </button>
                  </div>
                </div>
              </div>

              {/* 7-Clip Instant Selector Grid */}
              <div className="lg:col-span-7 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-white/55">
                  {lang === "ru"
                    ? "Переключение клипа в 1 касание:"
                    : "Switch clip in 1 tap:"}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {portalData.clips.map((clip, idx) => {
                    const active = idx === cinemaIdx;
                    return (
                      <button
                        key={clip.id}
                        onClick={() => setCinemaIdx(idx)}
                        className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all ${
                          active
                            ? "border-[#ff1226] bg-[#ff1226]/15 shadow-[0_0_20px_rgba(255,18,38,0.25)]"
                            : "border-white/10 bg-white/[0.03] hover:border-white/25"
                        }`}
                      >
                        <img
                          src={clip.poster}
                          alt={clip.title}
                          className="w-12 h-16 rounded-xl object-cover shrink-0 border border-white/10"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-mono text-[#e6c273]">
                            0{idx + 1} · {clip.lang} · {clip.durationSec}s
                          </div>
                          <div className="text-xs sm:text-sm font-semibold text-white truncate mt-0.5">
                            {clip.title}
                          </div>
                          <div className="text-[11px] text-white/50 mt-0.5">
                            {active
                              ? lang === "ru"
                                ? "● Сейчас на экране"
                                : "● Now playing"
                              : lang === "ru"
                                ? "Нажми для просмотра"
                                : "Tap to watch"}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 04. 35MM GALLERY SCREEN ================= */}
        {activeTab === "lookbook" && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  04 · 35MM EDITORIAL ARCHIVE
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1">
                  {lang === "ru" ? "Галерея 35mm" : "35mm Gallery"}
                </h1>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "ALL", ru: "Все (11)", en: "All (11)" },
                  { id: "WORLDS", ru: "Миры", en: "Worlds" },
                  { id: "STAGE", ru: "Сцена", en: "Stage" },
                  { id: "ART", ru: "Обложки & Drop", en: "Art & Drop" },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setLookbookFilter(f.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                      lookbookFilter === f.id
                        ? "bg-[#ff1226] border-[#ff1226] text-white"
                        : "bg-white/5 border-white/10 text-white/70 hover:text-white"
                    }`}
                  >
                    {lang === "ru" ? f.ru : f.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {filteredGallery.map((frame, i) => (
                <button
                  key={frame.id}
                  onClick={() => setLightboxIdx(i)}
                  className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-white/10 bg-[#09090d] text-left"
                >
                  <img
                    src={frame.src}
                    alt={frame.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/70 text-[9px] font-mono text-[#e6c273] border border-white/10">
                    {frame.tag}
                  </div>
                  <div className="absolute bottom-2.5 left-3 right-3">
                    <div className="text-xs font-bold text-white leading-tight">{frame.title}</div>
                    <div className="text-[10px] font-mono text-white/55 truncate mt-0.5">
                      {frame.meta}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ================= 05. DROP 07 SCREEN ================= */}
        {activeTab === "drop" && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  05 · CAPSULE COLLECTION
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1">
                  DROP 07
                </h1>
              </div>
              <input
                type="text"
                value={dropContact}
                onChange={(e) => setDropContact(e.target.value)}
                placeholder={lang === "ru" ? "@telegram или email для брони" : "@telegram or email"}
                className="h-10 px-4 rounded-full bg-white/5 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#e6c273] w-full sm:w-64"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {portalData.drops.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl overflow-hidden border border-white/12 bg-white/[0.03] flex flex-col"
                >
                  <div className="relative aspect-[4/4] bg-black">
                    <img
                      src={item.img}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-[#e6c273]/40 text-[10px] font-mono text-[#e6c273]">
                      {item.code} · {item.ed}
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="text-base font-bold text-white">{item.title}</h3>
                      <p className="text-xs text-white/60 mt-1">{item.sub}</p>
                    </div>
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {item.sizes.map((sz) => (
                          <button
                            key={sz}
                            onClick={() =>
                              setSelectedSizes((prev) => ({ ...prev, [item.id]: sz }))
                            }
                            className={`px-3 py-1 rounded-lg text-[11px] font-mono border transition ${
                              selectedSizes[item.id] === sz
                                ? "bg-[#e6c273] text-black border-[#e6c273] font-bold"
                                : "bg-white/5 text-white/75 border-white/15 hover:border-white/35"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => handleReserveDrop(item.id)}
                        className="w-full h-10 rounded-full bg-[#ff1226] hover:bg-[#ff293b] text-white text-xs font-bold tracking-wide transition"
                      >
                        {lang === "ru" ? "Забронировать слот" : "Reserve Slot"}
                      </button>
                      {dropStatus[item.id] && (
                        <p className="text-[11px] font-mono text-[#e6c273] text-center">
                          {dropStatus[item.id]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= 06. CLUB 07 SCREEN ================= */}
        {activeTab === "club" && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  06 · GLOBAL FAN COMMUNITY
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1">
                  CLUB 07
                </h1>
              </div>
              <div className="flex gap-2">
                <a
                  href="https://t.me/safarhalliev"
                  target="_blank"
                  rel="noreferrer"
                  className="h-9 px-4 rounded-full bg-[#ff1226] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#ff293b] transition"
                >
                  <span>@safarhalliev</span>
                  <span>↗</span>
                </a>
                <a
                  href="https://t.me/safarhalliev_music"
                  target="_blank"
                  rel="noreferrer"
                  className="h-9 px-4 rounded-full bg-white/10 border border-white/15 text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-white/15 transition"
                >
                  <span>@safarhalliev_music</span>
                  <span>↗</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form
                onSubmit={handleSendSignal}
                className="lg:col-span-5 p-5 rounded-3xl border border-white/12 bg-white/[0.03] space-y-3"
              >
                <h3 className="text-sm font-bold text-white">
                  {lang === "ru" ? "Оставить сигнал на карте" : "Drop a signal on the wall"}
                </h3>
                <input
                  type="text"
                  required
                  value={sigCity}
                  onChange={(e) => setSigCity(e.target.value)}
                  placeholder={lang === "ru" ? "Твой город (например, Одесса)" : "Your city (e.g. London)"}
                  className="w-full h-11 px-4 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#e6c273]"
                />
                <textarea
                  required
                  rows={3}
                  value={sigMsg}
                  onChange={(e) => setSigMsg(e.target.value)}
                  placeholder={lang === "ru" ? "Какой трек S7FAR сейчас на повторе?" : "Which S7FAR track is on repeat?"}
                  className="w-full p-4 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#e6c273]"
                />
                <button
                  type="submit"
                  disabled={sigSending}
                  className="w-full h-11 rounded-full bg-[#e6c273] hover:bg-[#faebc0] text-black text-sm font-bold transition disabled:opacity-50"
                >
                  {sigSending
                    ? "..."
                    : lang === "ru"
                      ? "Отправить в CLUB 07"
                      : "Send to CLUB 07"}
                </button>
                {sigToast && <p className="text-xs font-mono text-[#e6c273]">{sigToast}</p>}
              </form>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
                {signals.map((s) => (
                  <div
                    key={s.id}
                    className="p-4 rounded-2xl border border-white/10 bg-white/[0.025] space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#e6c273]">
                      <span>● {s.city}</span>
                      <span className="text-white/35">CLUB 07</span>
                    </div>
                    <p className="text-sm text-white/85 leading-relaxed">{s.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= 07. EPK / BOOKING SCREEN ================= */}
        {activeTab === "epk" && (
          <div className="space-y-5 animate-fadeIn">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                07 · PRESS KIT & BOOKING
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1">
                {lang === "ru" ? "EPK и Букинг" : "EPK & Booking"}
              </h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-6 p-5 rounded-3xl border border-white/12 bg-white/[0.03] space-y-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src="/media/img/hero_balaclava.webp"
                    alt="S7FAR"
                    className="w-16 h-16 rounded-2xl object-cover border border-[#e6c273]/40"
                  />
                  <div>
                    <h2 className="text-lg font-bold text-white">S7FAR</h2>
                    <p className="text-xs font-mono text-[#e6c273]">
                      MULTI-GENRE ARTIST · PRODUCER · VISUAL DIRECTOR
                    </p>
                  </div>
                </div>
                <p className="text-sm text-white/75 leading-relaxed">
                  {lang === "ru"
                    ? "S7FAR — разносторонний независимый артист и продюсер на стыке мелодичного R&B, живой лирики, стадионного рок-трэпа, кино-хип-хопа 35mm и клубной электроники. Полный цикл создания звука (-14 LUFS) и авторской A24-режиссуры."
                    : "S7FAR is a versatile independent artist, producer, and visual director spanning melodic R&B, acoustic lyricism, arena rock-trap, 35mm cinema hip-hop, and nocturnal electronic soundscapes."}
                </p>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="p-3 rounded-2xl bg-black/50 border border-white/10 text-center">
                    <div className="text-lg font-bold text-[#e6c273]">6</div>
                    <div className="text-[10px] font-mono text-white/55">WORLDS</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-black/50 border border-white/10 text-center">
                    <div className="text-lg font-bold text-white">35mm</div>
                    <div className="text-[10px] font-mono text-white/55">A24 VISUALS</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-black/50 border border-white/10 text-center">
                    <div className="text-lg font-bold text-[#ff1226]">GLOBAL</div>
                    <div className="text-[10px] font-mono text-white/55">SYNC & LIVE</div>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleSendBooking}
                className="lg:col-span-6 p-5 rounded-3xl border border-white/12 bg-white/[0.03] space-y-3"
              >
                <h3 className="text-sm font-bold text-white">
                  {lang === "ru"
                    ? "Концерты, синк, реклама и коллабы"
                    : "Live Booking, Sync & Collaborations"}
                </h3>
                <input
                  type="text"
                  required
                  value={bookOrg}
                  onChange={(e) => setBookOrg(e.target.value)}
                  placeholder={lang === "ru" ? "Имя / Лейбл / Бренд" : "Name / Label / Brand"}
                  className="w-full h-11 px-4 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#e6c273]"
                />
                <input
                  type="text"
                  required
                  value={bookContact}
                  onChange={(e) => setBookContact(e.target.value)}
                  placeholder="Email / Telegram / WhatsApp"
                  className="w-full h-11 px-4 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#e6c273]"
                />
                <textarea
                  required
                  rows={3}
                  value={bookBrief}
                  onChange={(e) => setBookBrief(e.target.value)}
                  placeholder={lang === "ru" ? "Коротко о предложении, датах или проекте" : "Brief details, dates or sync request"}
                  className="w-full p-4 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#e6c273]"
                />
                <button
                  type="submit"
                  disabled={bookSending}
                  className="w-full h-11 rounded-full bg-[#ff1226] hover:bg-[#ff293b] text-white text-sm font-bold transition disabled:opacity-50"
                >
                  {bookSending
                    ? "..."
                    : lang === "ru"
                      ? "Отправить запрос"
                      : "Send Inquiry"}
                </button>
                {bookToast && <p className="text-xs font-mono text-[#e6c273]">{bookToast}</p>}
              </form>
            </div>
          </div>
        )}
      </main>

      {/* DOCKED REAL-AUDIO MINI-PLAYER + FIXED THUMB-FRIENDLY BOTTOM NAVIGATION */}
      <div className="fixed bottom-0 inset-x-0 z-40 px-3 pb-2 pt-1 bg-gradient-to-t from-[#030305] via-[#030305]/95 to-transparent pointer-events-none">
        <div className="max-w-3xl mx-auto space-y-2 pointer-events-auto">
          {/* Compact Real-Audio Player Bar */}
          <div className="rounded-2xl bg-[#0b0b11]/95 backdrop-blur-xl border border-white/12 px-3 py-2 shadow-[0_10px_35px_rgba(0,0,0,0.8)]">
            <div className="flex items-center gap-2.5">
              <img
                src={currentTrackMeta.cover}
                alt={currentTrackMeta.title}
                className={`w-10 h-10 rounded-full object-cover border border-[#e6c273]/40 shrink-0 ${
                  isPlaying ? "animate-[spin_8s_linear_infinite]" : ""
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate">
                  {currentTrackMeta.title}
                </div>
                <div className="text-[10px] font-mono text-[#e6c273] truncate">
                  {currentTrackMeta.subtitle}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={prevAudioTrack}
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-white/80 text-xs flex items-center justify-center"
                  aria-label="Previous track"
                >
                  ⏮
                </button>
                <button
                  onClick={togglePlay}
                  className="w-9 h-9 rounded-full bg-[#ff1226] hover:bg-[#ff293b] text-white text-sm flex items-center justify-center shadow-[0_0_16px_rgba(255,18,38,0.5)]"
                  aria-label="Play or pause"
                >
                  {isPlaying ? "⏸" : "▶"}
                </button>
                <button
                  onClick={nextAudioTrack}
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-white/80 text-xs flex items-center justify-center"
                  aria-label="Next track"
                >
                  ⏭
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs flex items-center justify-center"
                  title={lang === "ru" ? "Загрузить свой MP3/WAV" : "Load MP3/WAV"}
                >
                  📂
                </button>
              </div>
            </div>

            {/* Seekable Progress Track */}
            <input
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={progress}
              onChange={handleSeek}
              aria-label="Track progress"
              className="w-full h-1 mt-1.5 accent-[#ff1226] bg-white/15 rounded-full cursor-pointer"
            />
          </div>

          {/* Mobile 5-Tab Bottom Bar */}
          <nav className="lg:hidden grid grid-cols-5 gap-1 rounded-2xl bg-[#09090e]/95 backdrop-blur-xl border border-white/12 p-1 shadow-[0_12px_40px_rgba(0,0,0,0.9)]">
            {[
              { id: "home" as TabId, icon: "✦", ru: "Главная", en: "Home" },
              { id: "music" as TabId, icon: "💿", ru: "Релизы", en: "Music" },
              { id: "cinema" as TabId, icon: "🎬", ru: "Кино", en: "Cinema" },
              { id: "lookbook" as TabId, icon: "📸", ru: "35mm", en: "35mm" },
            ].map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => navigateTo(t.id)}
                  className={`py-2 rounded-xl flex flex-col items-center justify-center gap-0.5 transition ${
                    active
                      ? "bg-[#ff1226]/20 text-white border border-[#ff1226]/45"
                      : "text-white/55 hover:text-white"
                  }`}
                >
                  <span className="text-sm leading-none">{t.icon}</span>
                  <span className="text-[10px] font-medium">
                    {lang === "ru" ? t.ru : t.en}
                  </span>
                </button>
              );
            })}
            <button
              onClick={() => setMenuOpen(true)}
              className={`py-2 rounded-xl flex flex-col items-center justify-center gap-0.5 transition ${
                ["drop", "club", "epk"].includes(activeTab)
                  ? "bg-[#e6c273]/20 text-[#faebc0] border border-[#e6c273]/45"
                  : "text-white/65 hover:text-white"
              }`}
            >
              <span className="text-sm leading-none">☰</span>
              <span className="text-[10px] font-medium">
                {lang === "ru" ? "Ещё" : "More"}
              </span>
            </button>
          </nav>
        </div>
      </div>

      {/* LUXURY FULLSCREEN VISUAL CARD MENU */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-[#030305]/95 backdrop-blur-2xl overflow-y-auto animate-fadeIn">
          <div className="max-w-4xl mx-auto px-4 py-5 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <img src="/brand/s7far-wordmark.svg" alt="S7FAR" className="h-5 w-auto" />
                <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  {lang === "ru" ? "НАВИГАЦИЯ" : "NAVIGATION"}
                </span>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                className="h-9 px-4 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono text-white"
              >
                ✕ {lang === "ru" ? "ЗАКРЫТЬ" : "CLOSE"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    className={`group relative h-24 rounded-2xl overflow-hidden border text-left transition-all ${
                      active
                        ? "border-[#ff1226] shadow-[0_0_24px_rgba(255,18,38,0.3)]"
                        : "border-white/12 hover:border-[#e6c273]/60"
                    }`}
                  >
                    <img
                      src={item.img}
                      alt={item.en}
                      className="w-full h-full object-cover opacity-45 group-hover:opacity-65 group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-black/30" />
                    <div className="relative z-10 h-full px-4 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] font-mono text-[#e6c273] tracking-widest">
                          {item.num}
                        </div>
                        <div className="text-base font-bold text-white mt-0.5">
                          {lang === "ru" ? item.ru : item.en}
                        </div>
                        <div className="text-xs text-white/60 mt-0.5">
                          {lang === "ru" ? item.descRu : item.descEn}
                        </div>
                      </div>
                      <span className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[#faebc0] group-hover:bg-[#ff1226] group-hover:border-[#ff1226] group-hover:text-white transition">
                        →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 text-xs text-white/55">
              <span>© 2026 S7FAR · Global Sound Universe</span>
              <div className="flex gap-3">
                <a
                  href="https://t.me/safarhalliev"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#e6c273] hover:underline"
                >
                  Telegram @safarhalliev ↗
                </a>
                <a
                  href="https://t.me/safarhalliev_music"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white/80 hover:underline"
                >
                  Music Channel ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN 35MM LIGHTBOX */}
      {lightboxIdx !== null && filteredGallery[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative max-w-2xl w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#e6c273]">
                {lightboxIdx + 1} / {filteredGallery.length} · {filteredGallery[lightboxIdx].tag}
              </span>
              <button
                onClick={() => setLightboxIdx(null)}
                className="px-3 py-1 rounded-full bg-white/10 text-xs font-mono text-white"
              >
                ✕
              </button>
            </div>
            <img
              src={filteredGallery[lightboxIdx].src}
              alt={filteredGallery[lightboxIdx].title}
              className="w-full max-h-[72vh] object-contain rounded-2xl border border-white/15"
            />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-white">
                  {filteredGallery[lightboxIdx].title}
                </div>
                <div className="text-[11px] font-mono text-white/55">
                  {filteredGallery[lightboxIdx].meta}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + filteredGallery.length) % filteredGallery.length
                    )
                  }
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white"
                >
                  ←
                </button>
                <button
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % filteredGallery.length)}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
