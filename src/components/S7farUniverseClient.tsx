"use client";

import React, { useEffect, useRef, useState } from "react";
import portalData from "@/data/portalData.json";
import { submitBookingInquiry } from "@/lib/supabase";

type SheetId = null | "tracks" | "videos" | "photos" | "contact";

const PLAYABLE_TRACKS = [
  {
    slug: "pap-eto-ya",
    num: "01",
    title: "ПАП, ЭТО Я",
    sub: "S7FAR · ФЛАГМАНСКИЙ СИНГЛ · 92 BPM",
    cover: "/media/img/cover_pap_monolith.webp",
    src: "/media/video/S7FAR_PAP_ETO_YA_03_12s_RU_REELS_TIGHT.mp4",
  },
  {
    slug: "02-16",
    num: "02",
    title: "02:16 (Ложусь отдыхать)",
    sub: "SAFARHALLIEV · 82 BPM · НОЧНОЙ РЕЛИЗ",
    cover: "/media/real/cover_0216_hood.webp",
    src: "/media/video/S7FAR_HYBRID_BONUS_0216_BW_7s_RU.mp4",
  },
  {
    slug: "obnimu",
    num: "03",
    title: "ОБНИМУ",
    sub: "S7FAR · ЛИРИКА · RAW CUT",
    cover: "/media/real/studio_s7far.webp",
    src: "/media/video/S7FAR_PERFECT_01_OBNIMU_9s_RU.mp4",
  },
];

// Full real discography using Dmitry's REAL official covers
const REAL_RELEASES = [
  {
    slug: "pap-eto-ya",
    title: "ПАП, ЭТО Я",
    meta: "92 BPM · 4:19",
    tag: "НОВЫЙ СИНГЛ",
    cover: "/media/img/cover_pap_monolith.webp",
    playableIdx: 0 as number | null,
    lyrics:
      "Вышел из тишины — оставил свет на плёнке.\nГолос режет ночь, но сердце на частоте 07.",
  },
  {
    slug: "02-16",
    title: "02:16 (Ложусь отдыхать)",
    meta: "82 BPM · 4:11",
    tag: "СИНГЛ",
    cover: "/media/real/cover_0216_hood.webp",
    playableIdx: 1 as number | null,
    lyrics:
      "На часах 02:16 — ложусь отдыхать,\nГород за окном, мысли не дают замолчать.",
  },
  {
    slug: "do-dna",
    title: "ДО ДНА (Не по мне)",
    meta: "91 BPM · 3:18",
    tag: "CINEMA EDITION",
    cover: "/media/real/cover_do_dna_real.webp",
    playableIdx: null as number | null,
    lyrics:
      "До дна — не по мне, я держу свой курс сквозь шторм.\nПолный стерео-мастер доступен в @safarhalliev_music.",
  },
  {
    slug: "obnimu",
    title: "ОБНИМУ",
    meta: "Лирика · Raw Cut",
    tag: "ПРЕВЬЮ",
    cover: "/media/real/studio_s7far.webp",
    playableIdx: 2 as number | null,
    lyrics:
      "Честный фрагмент нового материала — полная версия выходит в Telegram @safarhalliev.",
  },
  {
    slug: "iz-hrustalya",
    title: "ИЗ ХРУСТАЛЯ (feat. Кент)",
    meta: "76 BPM · 3:01",
    tag: "ДУЭТ",
    cover: "/media/real/cover_0216_night.webp",
    playableIdx: null as number | null,
    lyrics:
      "76 BPM, A minor · Дуэтный трек — слушай полностью в @safarhalliev_music.",
  },
  {
    slug: "chuzhoy-potolok",
    title: "ЧУЖОЙ ПОТОЛОК",
    meta: "96 BPM · 3:28",
    tag: "СИНГЛ",
    cover: "/media/real/cover_0216_kitchen.webp",
    playableIdx: null as number | null,
    lyrics:
      "C# minor · 96 BPM — слушай полностью в @safarhalliev_music.",
  },
];

// 100% REAL PHOTOS OF S7FAR (ZERO AI STRANGERS)
const REAL_PHOTOS = [
  { id: "p1", src: "/media/real/hero_s7far.webp", title: "S7FAR · Портрет", sub: "Основная съёмка" },
  { id: "p2", src: "/media/real/studio_s7far.webp", title: "На студии", sub: "Запись и сведение" },
  { id: "p3", src: "/media/real/cover_do_dna_real.webp", title: "ДО ДНА", sub: "Официальная обложка" },
  { id: "p4", src: "/media/real/cover_0216_hood.webp", title: "02:16 — Обложка I", sub: "SAFARHALLIEV" },
  { id: "p5", src: "/media/real/cover_0216_kitchen.webp", title: "02:16 — Ночная кухня", sub: "Работа над текстом" },
  { id: "p6", src: "/media/real/cover_0216_night.webp", title: "02:16 — Ночь", sub: "Арт-кадр" },
  { id: "p7", src: "/media/real/photo_studio_session.webp", title: "Аналоговый пульт", sub: "Живая сессия" },
  { id: "p8", src: "/media/real/photo_backstage.webp", title: "Бэкстейдж", sub: "За кулисами" },
  { id: "p9", src: "/media/real/photo_night_car.webp", title: "Ночной город", sub: "После сессии" },
  { id: "p10", src: "/media/real/photo_chair.webp", title: "Личный архив", sub: "S7FAR" },
];

const WAVE_BARS = [
  24, 48, 34, 76, 94, 58, 42, 88, 68, 36, 74, 96, 56, 44, 82, 32, 64, 50, 28, 46, 36, 54, 30, 22,
];

function fmtTime(sec: number) {
  if (!sec || Number.isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export default function S7farUniverseClient() {
  const [sheet, setSheet] = useState<SheetId>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareToast, setShareToast] = useState("");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Real Audio Engine
  const audioRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [trackIdx, setTrackIdx] = useState(0);
  const [customTrack, setCustomTrack] = useState<{ url: string; name: string } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [waveTick, setWaveTick] = useState(0);

  // Videos sheet
  const [clipIdx, setClipIdx] = useState(0);
  const clipVideoRef = useRef<HTMLVideoElement | null>(null);

  // Lyrics toggle
  const [lyricsSlug, setLyricsSlug] = useState<string | null>(null);

  // Contact form (Supabase)
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [brief, setBrief] = useState("");
  const [sending, setSending] = useState(false);
  const [sentMsg, setSentMsg] = useState("");

  const activeTrack = PLAYABLE_TRACKS[trackIdx] || PLAYABLE_TRACKS[0];
  const currentSrc = customTrack ? customTrack.url : activeTrack.src;
  const currentTitle = customTrack ? customTrack.name : activeTrack.title;
  const currentSub = customTrack ? "S7FAR · ЛОКАЛЬНЫЙ ФАЙЛ" : activeTrack.sub;
  const currentCover = customTrack ? "/media/real/studio_s7far.webp" : activeTrack.cover;
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  // Subtle live wave motion only while real audio is playing
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => setWaveTick((t) => (t + 1) % 1000), 180);
    return () => clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const resume = isPlaying;
    el.src = currentSrc;
    el.load();
    if (resume) {
      el.play().catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSrc]);

  const openSheet = (target: SheetId) => {
    setSheet(target);
    setMenuOpen(false);
    if (target === "videos" && isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const playTrack = (idx: number) => {
    setCustomTrack(null);
    const safe = ((idx % PLAYABLE_TRACKS.length) + PLAYABLE_TRACKS.length) % PLAYABLE_TRACKS.length;
    setTrackIdx(safe);
    setCurrentTime(0);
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
      if (clipVideoRef.current && !clipVideoRef.current.paused) {
        clipVideoRef.current.pause();
      }
      el.muted = false;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const onSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = audioRef.current;
    if (!el || !duration) return;
    const pct = Number(e.target.value);
    const t = (pct / 100) * duration;
    el.currentTime = t;
    setCurrentTime(t);
  };

  const onFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomTrack({ url, name: file.name.replace(/\.[^/.]+$/, "") });
    setCurrentTime(0);
    setTimeout(() => {
      const el = audioRef.current;
      if (!el) return;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }, 40);
  };

  const handleShare = async () => {
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : "https://s7far-global-portal-b3a2.vercel.app/";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "S7FAR — Официальный сайт", url });
        return;
      } catch {
        // cancelled
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(url).catch(() => {});
      setShareToast("Ссылка скопирована");
      setTimeout(() => setShareToast(""), 2400);
    }
  };

  const onSubmitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !brief.trim()) return;
    setSending(true);
    await submitBookingInquiry(name.trim(), contact.trim(), brief.trim());
    setName("");
    setContact("");
    setBrief("");
    setSending(false);
    setSentMsg("Заявка отправлена. Свяжемся в ближайшее время.");
    setTimeout(() => setSentMsg(""), 4000);
  };

  const activeClip = portalData.clips[clipIdx] || portalData.clips[0];

  return (
    <div className="min-h-[100dvh] bg-[#040406] text-white flex flex-col items-center selection:bg-[#e50914] selection:text-white">
      {/* HIDDEN REAL AUDIO ENGINE */}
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
            setCurrentTime(v.currentTime);
          }
        }}
        onEnded={() => playTrack(trackIdx + 1)}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={onFileUpload}
        className="hidden"
      />

      {/* CENTERED LUXURY ARTIST HUB COLUMN */}
      <div className="w-full max-w-md min-h-[100dvh] flex flex-col justify-between bg-[#050507] relative overflow-hidden sm:border-x sm:border-white/[0.06] sm:shadow-[0_0_90px_rgba(229,9,20,0.12)]">
        {/* TOP FLOATING CONTROLS */}
        <div className="absolute top-0 inset-x-0 z-30 px-4 pt-4 flex items-center justify-between">
          <div className="px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/10 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#e50914] animate-pulse" />
            <span className="text-[10px] font-mono tracking-[0.2em] text-white/85">S7FAR</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              aria-label="Поделиться"
              className="w-9 h-9 rounded-full bg-black/55 backdrop-blur-md border border-white/15 hover:border-[#e50914] flex items-center justify-center text-white/85 transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
              </svg>
            </button>
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Открыть меню"
              className="h-9 px-3.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 hover:border-[#e50914] flex items-center gap-2 text-[11px] font-mono tracking-widest text-white transition"
            >
              <span>МЕНЮ</span>
              <span className="flex flex-col gap-[3px]">
                <span className="w-3.5 h-[1.5px] bg-white block" />
                <span className="w-3.5 h-[1.5px] bg-[#e50914] block" />
              </span>
            </button>
          </div>
        </div>

        {shareToast && (
          <div className="fixed top-16 right-4 z-50 px-3.5 py-1.5 rounded-full bg-[#e50914] text-xs font-semibold text-white shadow-lg">
            {shareToast}
          </div>
        )}

        {/* HERO BANNER — REAL DMITRY PORTRAIT WITH SUBTLE CRIMSON AMBIENT BACKLIGHT */}
        <header className="relative h-[375px] sm:h-[400px] w-full flex flex-col items-center justify-end pb-9 overflow-hidden">
          <img
            src="/media/real/hero_s7far.webp"
            alt="S7FAR"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          {/* Subtle Crimson Rim-Glow + Deep Obsidian Bottom Fade (keeps Dmitry's face crystal clear) */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% 18%, rgba(229,9,20,0.34) 0%, rgba(229,9,20,0.08) 45%, rgba(5,5,7,0.92) 95%)",
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#050507] via-[#050507]/80 to-transparent" />

          <div className="relative z-10 text-center px-4">
            <h1 className="font-display text-6xl sm:text-7xl font-extrabold tracking-[0.06em] text-white drop-shadow-[0_8px_32px_rgba(0,0,0,0.9)] leading-none">
              S<span className="text-[#e50914]">7</span>FAR
            </h1>
            <p className="mt-2 text-[11px] font-mono tracking-[0.3em] uppercase text-white/75">
              SAFARHALLIEV · ОФИЦИАЛЬНЫЙ САЙТ
            </p>
          </div>
        </header>

        {/* MAIN HUB BODY: RED-GLOW PLAYER + 5 SIGNATURE PILL BUTTONS */}
        <main className="relative z-10 flex-1 px-4 -mt-3 space-y-3.5 pb-6">
          {/* SIGNATURE RED-GLOW INLINE AUDIO PLAYER CARD */}
          <section className="rounded-2xl border border-[#e50914]/55 bg-[#0a0708]/95 p-4 shadow-[0_0_36px_rgba(229,9,20,0.16)] space-y-3">
            <div className="flex items-center gap-3">
              {/* Real Track Cover + Play Overlay */}
              <button
                onClick={togglePlay}
                aria-label="Воспроизвести или пауза"
                className="relative w-14 h-14 rounded-xl overflow-hidden border border-[#e50914]/60 shrink-0 shadow-[0_0_20px_rgba(229,9,20,0.3)] group"
              >
                <img
                  src={currentCover}
                  alt={currentTitle}
                  className="w-full h-full object-cover group-hover:scale-105 transition"
                />
                <div className="absolute inset-0 bg-black/45 flex items-center justify-center text-white">
                  {isPlaying ? (
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <rect x="6" y="4" width="4" height="16" />
                      <rect x="14" y="4" width="4" height="16" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 fill-current ml-0.5" viewBox="0 0 24 24">
                      <polygon points="5,3 19,12 5,21" />
                    </svg>
                  )}
                </div>
              </button>

              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-white truncate">{currentTitle}</div>
                <div className="text-[10px] font-mono tracking-wider text-white/50 truncate mt-0.5">
                  {currentSub}
                </div>
                {/* Quick 3-Track Selector Pills */}
                <div className="flex items-center gap-1.5 mt-2">
                  {PLAYABLE_TRACKS.map((tr, i) => {
                    const active = !customTrack && trackIdx === i;
                    return (
                      <button
                        key={tr.slug}
                        onClick={() => (active && isPlaying ? togglePlay() : playTrack(i))}
                        className={`px-2 py-0.5 rounded-full text-[9px] font-mono tracking-wider border transition ${
                          active
                            ? "border-[#e50914] bg-[#e50914] text-white font-bold"
                            : "border-white/15 bg-white/[0.04] text-white/65 hover:border-white/35"
                        }`}
                      >
                        {tr.num} {tr.title.split(" ")[0]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Crimson Waveform + Seek Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-[3px] h-6 px-0.5">
                {WAVE_BARS.map((baseH, i) => {
                  const barPct = (i / WAVE_BARS.length) * 100;
                  const active = barPct <= progressPct;
                  const liveH = isPlaying
                    ? Math.max(20, Math.min(100, baseH + ((waveTick * 17 + i * 29) % 34) - 17))
                    : Math.round(baseH * 0.58);
                  return (
                    <span
                      key={i}
                      className={`flex-1 rounded-full transition-all duration-150 ${
                        active || (isPlaying && i === waveTick % WAVE_BARS.length)
                          ? "bg-[#e50914]"
                          : "bg-white/20"
                      }`}
                      style={{ height: `${liveH}%` }}
                    />
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-[10px] font-mono text-white/45 w-8">{fmtTime(currentTime)}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.5}
                  value={progressPct}
                  onChange={onSeek}
                  aria-label="Перемотка трека"
                  className="flex-1 h-1 accent-[#e50914] bg-white/15 rounded-full cursor-pointer"
                />
                <span className="text-[10px] font-mono text-white/45 w-8 text-right">
                  {fmtTime(duration)}
                </span>
              </div>
            </div>
          </section>

          {/* 5 SIGNATURE BLACK-AND-RED PILL CARDS */}
          <nav className="space-y-2.5 pt-0.5">
            {/* 1. TELEGRAM КАНАЛ */}
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3.5 px-4 py-3.5 rounded-full border border-[#e50914]/50 bg-[#0b0708] hover:border-[#e50914] hover:shadow-[0_0_24px_rgba(229,9,20,0.25)] transition"
            >
              <span className="w-10 h-10 rounded-full bg-[#e50914]/15 border border-[#e50914]/45 flex items-center justify-center text-white shrink-0">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M22 2L11 13" />
                  <path d="M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold tracking-wide text-white">TELEGRAM КАНАЛ</div>
                <div className="text-xs text-white/50 truncate">@safarhalliev · Демки, анонсы, бэкстейдж</div>
              </div>
              <span className="text-[#e50914] group-hover:translate-x-1 transition pr-1">→</span>
            </a>

            {/* 2. СЛУШАТЬ ВСЕ ТРЕКИ */}
            <button
              onClick={() => openSheet("tracks")}
              className="w-full text-left group flex items-center gap-3.5 px-4 py-3.5 rounded-full border border-white/12 hover:border-[#e50914] bg-[#0a0809] hover:shadow-[0_0_22px_rgba(229,9,20,0.2)] transition"
            >
              <span className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-white shrink-0">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold tracking-wide text-white">СЛУШАТЬ ВСЕ ТРЕКИ</div>
                <div className="text-xs text-white/50 truncate">6 релизов с обложками, тексты и @safarhalliev_music</div>
              </div>
              <span className="text-white/55 group-hover:text-[#e50914] group-hover:translate-x-1 transition pr-1">
                →
              </span>
            </button>

            {/* 3. КЛИПЫ И ВИДЕО */}
            <button
              onClick={() => openSheet("videos")}
              className="w-full text-left group flex items-center gap-3.5 px-4 py-3.5 rounded-full border border-white/12 hover:border-[#e50914] bg-[#0a0809] hover:shadow-[0_0_22px_rgba(229,9,20,0.2)] transition"
            >
              <span className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-white shrink-0">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <rect x="2" y="4" width="20" height="16" rx="3" />
                  <polygon points="10,9 15,12 10,15" fill="currentColor" stroke="none" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold tracking-wide text-white">КЛИПЫ И ВИДЕО</div>
                <div className="text-xs text-white/50 truncate">7 вертикальных 9:16 клипов S7FAR</div>
              </div>
              <span className="text-white/55 group-hover:text-[#e50914] group-hover:translate-x-1 transition pr-1">
                →
              </span>
            </button>

            {/* 4. ФОТО И БЭКСТЕЙДЖ (100% REAL DMITRY PHOTOS) */}
            <button
              onClick={() => openSheet("photos")}
              className="w-full text-left group flex items-center gap-3.5 px-4 py-3.5 rounded-full border border-white/12 hover:border-[#e50914] bg-[#0a0809] hover:shadow-[0_0_22px_rgba(229,9,20,0.2)] transition"
            >
              <span className="w-10 h-10 rounded-full overflow-hidden border border-white/20 shrink-0">
                <img
                  src="/media/real/studio_s7far.webp"
                  alt="Фото S7FAR"
                  className="w-full h-full object-cover"
                />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold tracking-wide text-white">ФОТО И БЭКСТЕЙДЖ</div>
                <div className="text-xs text-white/50 truncate">Студия, съёмки и оригинальные обложки (10 фото)</div>
              </div>
              <span className="text-white/55 group-hover:text-[#e50914] group-hover:translate-x-1 transition pr-1">
                →
              </span>
            </button>

            {/* 5. СОТРУДНИЧЕСТВО */}
            <button
              onClick={() => openSheet("contact")}
              className="w-full text-left group flex items-center gap-3.5 px-4 py-3.5 rounded-full border border-white/12 hover:border-[#e50914] bg-[#0a0809] hover:shadow-[0_0_22px_rgba(229,9,20,0.2)] transition"
            >
              <span className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-white shrink-0">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M22 6l-10 7L2 6" />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold tracking-wide text-white">СОТРУДНИЧЕСТВО</div>
                <div className="text-xs text-white/50 truncate">Концерты, фиты, продакшн · Контакты</div>
              </div>
              <span className="text-white/55 group-hover:text-[#e50914] group-hover:translate-x-1 transition pr-1">
                →
              </span>
            </button>
          </nav>
        </main>

        {/* CLEAN MINIMAL FOOTER */}
        <footer className="px-4 py-5 border-t border-white/10 text-center space-y-2.5">
          <div className="flex items-center justify-center gap-6 text-white/75">
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center gap-1 hover:text-white transition"
            >
              <span className="text-xs font-mono tracking-wider">@safarhalliev</span>
              <span className="w-1 h-1 rounded-full bg-[#e50914]" />
            </a>
            <a
              href="https://t.me/safarhalliev_music"
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center gap-1 hover:text-white transition"
            >
              <span className="text-xs font-mono tracking-wider">@safarhalliev_music</span>
              <span className="w-1 h-1 rounded-full bg-[#e50914]" />
            </a>
          </div>
          <p className="text-[10px] font-mono tracking-[0.2em] text-white/35">
            S7FAR © 2026 · ALL RIGHTS RESERVED
          </p>
        </footer>
      </div>

      {/* ==================== SLIDE-OVER LUXURY MENU ==================== */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-[#050507]/98 backdrop-blur-2xl flex flex-col justify-between px-6 py-6 max-w-md mx-auto">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <img
                src="/media/real/hero_s7far.webp"
                alt="S7FAR"
                className="w-9 h-9 rounded-full object-cover border border-[#e50914]/60"
              />
              <div>
                <div className="font-display text-base font-extrabold tracking-wider text-white">
                  S<span className="text-[#e50914]">7</span>FAR
                </div>
                <div className="text-[10px] font-mono text-white/45">SAFARHALLIEV</div>
              </div>
            </div>
            <button
              onClick={() => setMenuOpen(false)}
              className="w-9 h-9 rounded-full border border-white/20 text-white text-sm flex items-center justify-center hover:border-[#e50914]"
            >
              ✕
            </button>
          </div>

          <nav className="my-auto divide-y divide-white/10">
            {[
              { id: null as SheetId, num: "01", label: "ГЛАВНАЯ" },
              { id: "tracks" as SheetId, num: "02", label: "ВСЕ ТРЕКИ" },
              { id: "videos" as SheetId, num: "03", label: "КЛИПЫ И ВИДЕО" },
              { id: "photos" as SheetId, num: "04", label: "ФОТО И БЭКСТЕЙДЖ" },
              { id: "contact" as SheetId, num: "05", label: "СОТРУДНИЧЕСТВО" },
            ].map((item) => (
              <button
                key={item.num}
                onClick={() => openSheet(item.id)}
                className="w-full py-4 flex items-baseline justify-between text-left group"
              >
                <div className="flex items-baseline gap-4">
                  <span className="text-xs font-mono text-[#e50914]">{item.num}</span>
                  <span className="font-display text-2xl font-extrabold uppercase text-white group-hover:text-[#e50914] transition">
                    {item.label}
                  </span>
                </div>
                <span className="text-white/40 group-hover:text-[#e50914] transition">→</span>
              </button>
            ))}
          </nav>

          <div className="border-t border-white/10 pt-4 flex items-center justify-between text-xs font-mono">
            <a href="https://t.me/safarhalliev" target="_blank" rel="noreferrer" className="text-white hover:text-[#e50914]">
              @safarhalliev ↗
            </a>
            <a href="https://t.me/safarhalliev_music" target="_blank" rel="noreferrer" className="text-[#e50914]">
              @safarhalliev_music ↗
            </a>
          </div>
        </div>
      )}

      {/* ==================== SHEET: ALL TRACKS (REAL COVERS) ==================== */}
      {sheet === "tracks" && (
        <div className="fixed inset-0 z-50 bg-[#050507]/98 backdrop-blur-xl overflow-y-auto">
          <div className="max-w-md mx-auto px-4 py-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5 sticky top-0 bg-[#050507]/95 z-10">
              <div>
                <div className="text-[10px] font-mono tracking-widest text-[#e50914]">ДИСКОГРАФИЯ</div>
                <h2 className="text-lg font-bold text-white">РЕЛИЗЫ S7FAR</h2>
              </div>
              <button
                onClick={() => openSheet(null)}
                className="w-9 h-9 rounded-full border border-white/20 text-white text-sm flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center gap-2">
              <a
                href="https://t.me/safarhalliev_music"
                target="_blank"
                rel="noreferrer"
                className="flex-1 h-10 rounded-full bg-[#e50914] hover:bg-[#ff1622] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <span>Все полные треки в Telegram ↗</span>
              </a>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="h-10 px-4 rounded-full border border-white/20 hover:border-[#e50914] text-xs font-mono text-white/85 transition"
              >
                + MP3
              </button>
            </div>

            <div className="space-y-3">
              {REAL_RELEASES.map((rel) => {
                const hasPreview = typeof rel.playableIdx === "number";
                const playingThis =
                  hasPreview && !customTrack && isPlaying && trackIdx === rel.playableIdx;
                const open = lyricsSlug === rel.slug;

                return (
                  <div
                    key={rel.slug}
                    className={`rounded-2xl border bg-[#0a0708] overflow-hidden ${
                      playingThis ? "border-[#e50914]" : "border-white/12"
                    }`}
                  >
                    <div className="p-3 flex items-center gap-3.5">
                      {hasPreview ? (
                        <button
                          onClick={() =>
                            playingThis ? togglePlay() : playTrack(rel.playableIdx as number)
                          }
                          className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white/15"
                        >
                          <img src={rel.cover} alt={rel.title} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/45 flex items-center justify-center text-white text-base">
                            {playingThis ? "❚❚" : "▶"}
                          </div>
                        </button>
                      ) : (
                        <a
                          href="https://t.me/safarhalliev_music"
                          target="_blank"
                          rel="noreferrer"
                          className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white/15"
                        >
                          <img src={rel.cover} alt={rel.title} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/45 flex items-center justify-center text-[#e50914] text-[10px] font-mono font-bold">
                            TG ↗
                          </div>
                        </a>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="text-[9px] font-mono tracking-wider text-[#e50914]">
                          {rel.tag}
                        </div>
                        <div className="text-sm font-bold text-white truncate mt-0.5">
                          {rel.title}
                        </div>
                        <div className="text-[11px] font-mono text-white/45 mt-0.5">{rel.meta}</div>
                      </div>

                      <button
                        onClick={() => setLyricsSlug(open ? null : rel.slug)}
                        className="px-3 py-1.5 rounded-full border border-white/15 text-[10px] font-mono text-white/75 hover:border-white"
                      >
                        {open ? "СКРЫТЬ" : "ТЕКСТ"}
                      </button>
                    </div>

                    {open && (
                      <div className="px-4 pb-4 pt-2 border-t border-white/10 text-xs text-white/80 whitespace-pre-line leading-relaxed">
                        {rel.lyrics}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== SHEET: VIDEOS ==================== */}
      {sheet === "videos" && (
        <div className="fixed inset-0 z-50 bg-[#050507]/98 backdrop-blur-xl overflow-y-auto">
          <div className="max-w-md mx-auto px-4 py-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5 sticky top-0 bg-[#050507]/95 z-10">
              <div>
                <div className="text-[10px] font-mono tracking-widest text-[#e50914]">ВИДЕО</div>
                <h2 className="text-lg font-bold text-white">КЛИПЫ S7FAR</h2>
              </div>
              <button
                onClick={() => openSheet(null)}
                className="w-9 h-9 rounded-full border border-white/20 text-white text-sm flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="w-full aspect-[9/16] max-h-[60vh] mx-auto rounded-2xl overflow-hidden border border-[#e50914]/50 bg-black">
              <video
                key={activeClip.id}
                ref={clipVideoRef}
                src={activeClip.video}
                poster={activeClip.poster}
                controls
                playsInline
                loop
                autoPlay
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2">
              {portalData.clips.map((c, idx) => (
                <button
                  key={c.id}
                  onClick={() => setClipIdx(idx)}
                  className={`w-full p-2.5 rounded-xl border flex items-center gap-3 text-left transition ${
                    idx === clipIdx
                      ? "border-[#e50914] bg-[#e50914]/15"
                      : "border-white/10 bg-[#0a0708]"
                  }`}
                >
                  <img
                    src={c.poster}
                    alt={c.title}
                    className="w-10 h-14 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-mono text-[#e50914]">
                      0{idx + 1} · {c.durationSec}s
                    </div>
                    <div className="text-xs font-bold text-white truncate">{c.title}</div>
                  </div>
                  <span className="text-xs text-white/60 pr-1">{idx === clipIdx ? "●" : "▶"}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== SHEET: REAL PHOTOS & BACKSTAGE ==================== */}
      {sheet === "photos" && (
        <div className="fixed inset-0 z-50 bg-[#050507]/98 backdrop-blur-xl overflow-y-auto">
          <div className="max-w-md mx-auto px-4 py-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5 sticky top-0 bg-[#050507]/95 z-10">
              <div>
                <div className="text-[10px] font-mono tracking-widest text-[#e50914]">АРХИВ</div>
                <h2 className="text-lg font-bold text-white">ФОТО И БЭКСТЕЙДЖ</h2>
              </div>
              <button
                onClick={() => openSheet(null)}
                className="w-9 h-9 rounded-full border border-white/20 text-white text-sm flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {REAL_PHOTOS.map((ph, idx) => (
                <button
                  key={ph.id}
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative aspect-[4/5] rounded-2xl overflow-hidden border border-white/12 bg-black text-left"
                >
                  <img
                    src={ph.src}
                    alt={ph.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-2.5 right-2.5">
                    <div className="text-xs font-bold text-white leading-tight">{ph.title}</div>
                    <div className="text-[10px] text-white/55 truncate">{ph.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== SHEET: CONTACT ==================== */}
      {sheet === "contact" && (
        <div className="fixed inset-0 z-50 bg-[#050507]/98 backdrop-blur-xl overflow-y-auto">
          <div className="max-w-md mx-auto px-4 py-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5 sticky top-0 bg-[#050507]/95 z-10">
              <div>
                <div className="text-[10px] font-mono tracking-widest text-[#e50914]">СВЯЗЬ</div>
                <h2 className="text-lg font-bold text-white">СОТРУДНИЧЕСТВО</h2>
              </div>
              <button
                onClick={() => openSheet(null)}
                className="w-9 h-9 rounded-full border border-white/20 text-white text-sm flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-white/12 bg-[#0a0708]">
              <img
                src="/media/real/studio_s7far.webp"
                alt="S7FAR Studio"
                className="w-full h-44 object-cover object-top"
              />
              <div className="p-4 text-xs text-white/75 leading-relaxed">
                S7FAR (SAFARHALLIEV) — независимый разносторонний артист и продюсер. Концерты,
                совместные треки, продакшн и коммерческие проекты.
              </div>
            </div>

            <form onSubmit={onSubmitContact} className="space-y-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Имя или проект"
                className="w-full h-11 px-4 rounded-xl bg-[#0a0708] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#e50914]"
              />
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Telegram или Email"
                className="w-full h-11 px-4 rounded-xl bg-[#0a0708] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#e50914]"
              />
              <textarea
                required
                rows={4}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Концерт, фит, продакшн или реклама..."
                className="w-full p-4 rounded-xl bg-[#0a0708] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#e50914]"
              />
              <button
                type="submit"
                disabled={sending}
                className="w-full h-12 rounded-full bg-[#e50914] hover:bg-[#ff1622] text-white text-sm font-bold tracking-wide transition disabled:opacity-50"
              >
                {sending ? "Отправка..." : "Отправить заявку"}
              </button>
              {sentMsg && <p className="text-xs font-mono text-[#e50914] text-center">{sentMsg}</p>}
            </form>
          </div>
        </div>
      )}

      {/* ==================== FULLSCREEN PHOTO LIGHTBOX ==================== */}
      {lightboxIdx !== null && REAL_PHOTOS[lightboxIdx] && (
        <div
          className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="max-w-md w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#e50914]">
                {lightboxIdx + 1} / {REAL_PHOTOS.length}
              </span>
              <button
                onClick={() => setLightboxIdx(null)}
                className="w-8 h-8 rounded-full bg-white/10 text-white text-xs flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <img
              src={REAL_PHOTOS[lightboxIdx].src}
              alt={REAL_PHOTOS[lightboxIdx].title}
              className="w-full max-h-[74vh] object-contain rounded-2xl border border-white/15"
            />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-white">{REAL_PHOTOS[lightboxIdx].title}</div>
                <div className="text-xs text-white/55">{REAL_PHOTOS[lightboxIdx].sub}</div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + REAL_PHOTOS.length) % REAL_PHOTOS.length)
                  }
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#e50914] text-white transition"
                >
                  ←
                </button>
                <button
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % REAL_PHOTOS.length)}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#e50914] text-white transition"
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
