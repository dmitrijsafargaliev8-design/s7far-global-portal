"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import portalData from "@/data/portalData.json";
import { submitBookingInquiry } from "@/lib/supabase";

type SheetId = null | "tracks" | "videos" | "photos" | "contact";

interface TrackItem {
  slug: string;
  num: string;
  title: string;
  sub: string;
  badge: "FULL MASTER" | "PREVIEW";
  bpm: string;
  durationLabel: string;
  cover: string;
  src: string;
  isVideoAudio?: boolean;
  lyrics: string;
}

// 100% REAL S7FAR AUDIO & ORIGINAL COVERS (5 FULL STUDIO MASTERS + 2 PREVIEWS)
const TRACKS: TrackItem[] = [
  {
    slug: "02-16",
    num: "01",
    title: "02:16 (Ложусь отдыхать)",
    sub: "SAFARHALLIEV · V5 STUDIO MASTER · 82 BPM",
    badge: "FULL MASTER",
    bpm: "82 BPM",
    durationLabel: "4:13",
    cover: "/media/real/cover_0216_hood.webp",
    src: "/media/audio/02_16_master.mp3",
    lyrics:
      "На часах 02:16 — ложусь отдыхать,\nГород за окном, мысли не дают замолчать.\nСвет экрана в темноте, тишина на кухне,\nВсё, что не сказал днём — остаётся на плёнке.",
  },
  {
    slug: "do-dna",
    num: "02",
    title: "ДО ДНА (Не по мне)",
    sub: "SAFARHALLIEV · STREAMING MASTER · 91 BPM",
    badge: "FULL MASTER",
    bpm: "91 BPM",
    durationLabel: "3:17",
    cover: "/media/real/cover_do_dna_real.webp",
    src: "/media/audio/do_dna_master.mp3",
    lyrics:
      "До дна — не по мне, я держу свой курс сквозь шторм.\nДаже когда гаснет свет, мой пульс остаётся ровным.\nЧистый стерео-мастер · SAFARHALLIEV.",
  },
  {
    slug: "iz-hrustalya",
    num: "03",
    title: "ИЗ ХРУСТАЛЯ (feat. Кент)",
    sub: "SAFARHALLIEV · STUDIO MASTER · 76 BPM",
    badge: "FULL MASTER",
    bpm: "76 BPM",
    durationLabel: "3:01",
    cover: "/media/real/cover_0216_night.webp",
    src: "/media/audio/iz_hrustalya_master.mp3",
    lyrics:
      "76 BPM · A minor · Дуэтный релиз.\nХрупкий свет в ночном кадре и честный живой вокал.",
  },
  {
    slug: "doma-tikho",
    num: "04",
    title: "ДОМА ТИХО",
    sub: "SAFARHALLIEV · BEAT-LOCKED MASTER",
    badge: "FULL MASTER",
    bpm: "86 BPM",
    durationLabel: "2:52",
    cover: "/media/real/cover_0216_kitchen.webp",
    src: "/media/audio/doma_tikho_master.mp3",
    lyrics:
      "Дома тихо — слышно только бит и дыхание.\nПолная студийная версия Master v5.1.",
  },
  {
    slug: "kod-7",
    num: "05",
    title: "КОД 7 (Вес тишины)",
    sub: "SAFARHALLIEV · FULL SONG MASTER",
    badge: "FULL MASTER",
    bpm: "90 BPM",
    durationLabel: "2:47",
    cover: "/media/real/photo_studio_session.webp",
    src: "/media/audio/kod7_master.mp3",
    lyrics:
      "Вес тишины перед главным шагом.\nПолный студийный мастер S7FAR.",
  },
  {
    slug: "pap-eto-ya",
    num: "06",
    title: "ПАП, ЭТО Я",
    sub: "S7FAR · ФЛАГМАНСКИЙ СИНГЛ · 92 BPM",
    badge: "PREVIEW",
    bpm: "92 BPM",
    durationLabel: "0:13",
    cover: "/media/img/cover_pap_monolith.webp",
    src: "/media/audio/pap_eto_ya_tg.mp3",
    lyrics:
      "Вышел из тишины — оставил свет на плёнке.\nГолос режет ночь, но сердце на частоте 07.\nПолный релиз — в Telegram @safarhalliev.",
  },
  {
    slug: "obnimu",
    num: "07",
    title: "ОБНИМУ",
    sub: "S7FAR · ЛИРИКА · RAW CUT",
    badge: "PREVIEW",
    bpm: "Лирика",
    durationLabel: "0:09",
    cover: "/media/real/studio_s7far.webp",
    src: "/media/video/S7FAR_PERFECT_01_OBNIMU_9s_RU.mp4",
    isVideoAudio: true,
    lyrics:
      "Честный фрагмент нового материала.\nПолная версия выходит в Telegram @safarhalliev.",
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

const INQUIRY_TYPES = ["Концерт / Букинг", "Фит / Продакшн", "Синк / Пресса"];

function fmtTime(sec: number) {
  if (!sec || Number.isNaN(sec) || !Number.isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export default function S7farUniverseClient() {
  const [sheet, setSheet] = useState<SheetId>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Real Audio Engine + 60fps WebAudio FFT Spectrum
  const mediaRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceConnectedRef = useRef(false);

  const [trackIdx, setTrackIdx] = useState(0);
  const [customTrack, setCustomTrack] = useState<{ url: string; name: string } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Videos sheet
  const [clipIdx, setClipIdx] = useState(0);
  const [clipMuted, setClipMuted] = useState(false);
  const clipVideoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  // Lyrics toggle
  const [lyricsSlug, setLyricsSlug] = useState<string | null>(null);

  // Contact form (Supabase)
  const [inquiryType, setInquiryType] = useState(INQUIRY_TYPES[0]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [brief, setBrief] = useState("");
  const [sending, setSending] = useState(false);
  const [sentMsg, setSentMsg] = useState("");

  const activeTrack = TRACKS[trackIdx] || TRACKS[0];
  const currentSrc = customTrack ? customTrack.url : activeTrack.src;
  const currentTitle = customTrack ? customTrack.name : activeTrack.title;
  const currentSub = customTrack ? "S7FAR · ЛОКАЛЬНЫЙ ФАЙЛ" : activeTrack.sub;
  const currentCover = customTrack ? "/media/real/studio_s7far.webp" : activeTrack.cover;
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  }, []);

  // Initialize WebAudio AnalyserNode cleanly on first user gesture
  const ensureAnalyser = useCallback(() => {
    const el = mediaRef.current;
    if (!el || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      if (!sourceConnectedRef.current && audioCtxRef.current) {
        const src = audioCtxRef.current.createMediaElementSource(el);
        const analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.82;
        src.connect(analyser);
        analyser.connect(audioCtxRef.current.destination);
        analyserRef.current = analyser;
        sourceConnectedRef.current = true;
      }
    } catch {
      // Fallback visualizer handles any browser audio restriction gracefully
    }
  }, []);

  // 60fps Real-Time Crimson FFT Spectrum Canvas
  useEffect(() => {
    let rafId = 0;
    const barCount = 40;
    const freqData = new Uint8Array(64);
    let phase = 0;

    const draw = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          const w = canvas.clientWidth;
          const h = canvas.clientHeight;
          if (w > 0 && h > 0) {
            if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
              canvas.width = Math.floor(w * dpr);
              canvas.height = Math.floor(h * dpr);
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            let hasRealSignal = false;
            if (isPlaying && analyserRef.current) {
              analyserRef.current.getByteFrequencyData(freqData);
              for (let k = 0; k < 24; k++) {
                if (freqData[k] > 4) {
                  hasRealSignal = true;
                  break;
                }
              }
            }

            phase += isPlaying ? 0.14 : 0.025;
            const gap = 3;
            const barW = Math.max(2, (w - gap * (barCount - 1)) / barCount);

            for (let i = 0; i < barCount; i++) {
              const ratio = i / barCount;
              const isPast = ratio * 100 <= progressPct;
              let amp = 0.16;

              if (hasRealSignal) {
                const bin = Math.min(freqData.length - 1, Math.floor((i / barCount) * 32));
                amp = Math.max(0.14, freqData[bin] / 255);
              } else if (isPlaying) {
                const wave =
                  Math.sin(phase + i * 0.42) * 0.32 +
                  Math.cos(phase * 1.4 - i * 0.27) * 0.24 +
                  0.44;
                amp = Math.max(0.16, Math.min(0.95, wave));
              } else {
                const idle = 0.2 + Math.abs(Math.sin(i * 0.55 + 0.6)) * 0.42;
                amp = idle * 0.62;
              }

              const barH = Math.max(4, amp * (h - 4));
              const x = i * (barW + gap);
              const y = (h - barH) / 2;

              if (isPast || (isPlaying && amp > 0.55)) {
                const grad = ctx.createLinearGradient(0, y, 0, y + barH);
                grad.addColorStop(0, "#ff4d5a");
                grad.addColorStop(0.5, "#e50914");
                grad.addColorStop(1, "#8f050c");
                ctx.fillStyle = grad;
              } else {
                ctx.fillStyle = isPlaying
                  ? "rgba(229, 9, 20, 0.38)"
                  : "rgba(255, 255, 255, 0.22)";
              }

              ctx.beginPath();
              ctx.roundRect(x, y, barW, barH, 99);
              ctx.fill();
            }
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, progressPct]);

  // Sync media src
  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;
    const resume = isPlaying;
    el.src = currentSrc;
    el.load();
    if (resume) {
      el.play().catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSrc]);

  const playTrack = useCallback(
    (idx: number) => {
      setCustomTrack(null);
      const safe = ((idx % TRACKS.length) + TRACKS.length) % TRACKS.length;
      setTrackIdx(safe);
      setCurrentTime(0);
      setTimeout(() => {
        const el = mediaRef.current;
        if (!el) return;
        ensureAnalyser();
        el.muted = false;
        el.play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }, 35);
    },
    [ensureAnalyser]
  );

  const togglePlay = useCallback(() => {
    const el = mediaRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      if (clipVideoRef.current && !clipVideoRef.current.paused) {
        clipVideoRef.current.pause();
      }
      ensureAnalyser();
      el.muted = false;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [ensureAnalyser, isPlaying]);

  // Lock-screen / Notification Media Session API (Android & iOS)
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTitle,
        artist: "S7FAR (SAFARHALLIEV)",
        album: "S7FAR Official Hub",
        artwork: [
          {
            src: `${origin}${currentCover}`,
            sizes: "512x512",
            type: "image/webp",
          },
        ],
      });
      navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
      navigator.mediaSession.setActionHandler("play", () => togglePlay());
      navigator.mediaSession.setActionHandler("pause", () => togglePlay());
      navigator.mediaSession.setActionHandler("previoustrack", () => playTrack(trackIdx - 1));
      navigator.mediaSession.setActionHandler("nexttrack", () => playTrack(trackIdx + 1));
    } catch {
      // Ignore unsupported mediaSession fields
    }
  }, [currentCover, currentTitle, isPlaying, playTrack, trackIdx, togglePlay]);

  // Keyboard shortcuts for lightbox & sheets
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxIdx !== null) setLightboxIdx(null);
        else if (sheet !== null) setSheet(null);
        else if (menuOpen) setMenuOpen(false);
      } else if (lightboxIdx !== null) {
        if (e.key === "ArrowRight") setLightboxIdx((lightboxIdx + 1) % REAL_PHOTOS.length);
        if (e.key === "ArrowLeft")
          setLightboxIdx((lightboxIdx - 1 + REAL_PHOTOS.length) % REAL_PHOTOS.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, menuOpen, sheet]);

  const openSheet = (target: SheetId) => {
    setSheet(target);
    setMenuOpen(false);
    if (target === "videos" && isPlaying && mediaRef.current) {
      mediaRef.current.pause();
      setIsPlaying(false);
    }
  };

  const onSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = mediaRef.current;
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
      const el = mediaRef.current;
      if (!el) return;
      ensureAnalyser();
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }, 45);
  };

  const handleShare = async (customText?: string) => {
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : "https://s7far-global-portal-b3a2.vercel.app/";
    const text = customText || "S7FAR — Официальный сайт, треки и клипы";
    try {
      if (navigator.share) {
        await navigator.share({ title: "S7FAR", text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast("Ссылка скопирована");
    } catch {
      showToast("Ссылка готова");
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return;
    setSending(true);
    setSentMsg("");
    try {
      await submitBookingInquiry(
        name.trim(),
        contact.trim(),
        `[${inquiryType}] ${brief.trim() || "Запрос на сотрудничество с сайта S7FAR"}`
      );
      setSentMsg("Заявка отправлена. Свяжемся в ближайшее время.");
      setName("");
      setContact("");
      setBrief("");
    } catch {
      setSentMsg("Не удалось отправить. Напишите напрямую в Telegram @safarhalliev.");
    } finally {
      setSending(false);
    }
  };

  const clips = portalData.clips;
  const activeClip = clips[clipIdx] || clips[0];

  return (
    <div className="min-h-screen w-full bg-[#050507] text-white selection:bg-[#e50914] selection:text-white">
      {/* Hidden Real Media Element (plays real MP3 masters & MP4 raw cuts) */}
      <video
        ref={mediaRef}
        playsInline
        preload="metadata"
        crossOrigin="anonymous"
        className="hidden"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => {
          if (isRepeat) {
            if (mediaRef.current) {
              mediaRef.current.currentTime = 0;
              mediaRef.current.play().catch(() => {});
            }
          } else if (!customTrack) {
            playTrack(trackIdx + 1);
          } else {
            setIsPlaying(false);
          }
        }}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={onFileUpload}
      />

      {/* Ambient Crimson Stage Glow */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className={`absolute left-1/2 top-[-12%] h-[540px] w-[540px] -translate-x-1/2 rounded-full transition-all duration-700 ${
            isPlaying ? "scale-110 opacity-90" : "s7-aura-breath"
          }`}
          style={{
            background:
              "radial-gradient(circle, rgba(229,9,20,0.34) 0%, rgba(160,8,16,0.12) 45%, transparent 72%)",
            filter: "blur(36px)",
          }}
        />
        <div
          className="absolute bottom-[-22%] left-1/2 h-[380px] w-[520px] -translate-x-1/2 rounded-full opacity-45"
          style={{
            background:
              "radial-gradient(circle, rgba(229,9,20,0.22) 0%, transparent 68%)",
            filter: "blur(40px)",
          }}
        />
      </div>

      {/* Toast */}
      {toast && (
        <div className="s7-fade-in fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-full border border-[#e50914]/70 bg-[#0d0d11]/95 px-4 py-2 text-xs font-medium tracking-wide text-white shadow-[0_0_28px_rgba(229,9,20,0.5)]">
          {toast}
        </div>
      )}

      {/* Centered Artist Hub (Concept #4 v7 Maximum Upgrade) */}
      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[440px] flex-col px-4 pb-10 pt-3">
        {/* Top Bar */}
        <header className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Открыть меню"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0e0e13]/85 text-white/90 backdrop-blur-md transition hover:border-[#e50914]/70 hover:text-white active:scale-95"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="14" y2="17" />
            </svg>
          </button>

          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full bg-[#e50914] transition-all ${
                isPlaying ? "animate-ping" : "opacity-80"
              }`}
            />
            <span className="text-[11px] font-bold tracking-[0.28em] text-white/85">
              S7FAR
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleShare()}
            aria-label="Поделиться"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0e0e13]/85 text-white/90 backdrop-blur-md transition hover:border-[#e50914]/70 hover:text-white active:scale-95"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          </button>
        </header>

        {/* HERO: 100% REAL S7FAR PORTRAIT + LIVE CRIMSON BACKLIGHT */}
        <section className="relative mb-4 overflow-hidden rounded-[28px] border border-white/10 bg-[#08080b] shadow-[0_24px_65px_rgba(0,0,0,0.88)]">
          <div className="relative aspect-[4/4.35] w-full overflow-hidden">
            <img
              src="/media/real/hero_s7far.webp"
              alt="S7FAR"
              className={`h-full w-full object-cover object-top transition-transform duration-1000 ${
                isPlaying ? "scale-[1.04]" : "scale-100"
              }`}
            />

            {/* Crimson rim light behind Dmitry */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 24%, rgba(229,9,20,0.28) 0%, transparent 56%)",
              }}
            />
            {/* Deep bottom vignette for razor-sharp typography */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(5,5,7,0.12) 0%, rgba(5,5,7,0.06) 40%, rgba(5,5,7,0.88) 82%, #050507 100%)",
              }}
            />

            {/* Top-left live badge */}
            <div className="absolute left-3.5 top-3.5 flex items-center gap-1.5 rounded-full border border-[#e50914]/50 bg-[#07070a]/75 px-3 py-1 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e50914]" />
              <span className="text-[10px] font-bold tracking-[0.16em] text-white/95">
                5 FULL MASTERS
              </span>
            </div>

            {/* Center/Bottom Artist Identity + Instant Play CTA */}
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-5 pb-5 text-center">
              <h1
                className="text-[52px] font-black leading-[0.9] tracking-[0.09em] text-white"
                style={{
                  textShadow:
                    "0 8px 34px rgba(0,0,0,0.95), 0 0 28px rgba(229,9,20,0.38)",
                }}
              >
                S7FAR
              </h1>
              <p className="mt-2 text-[11px] font-semibold tracking-[0.26em] text-white/75 uppercase">
                АРТИСТ · ПРОДЮСЕР · МУЗЫКА
              </p>

              <button
                type="button"
                onClick={togglePlay}
                className="mt-3.5 inline-flex items-center gap-2 rounded-full border border-[#e50914] bg-[#e50914]/90 px-5 py-2 text-[11px] font-bold tracking-[0.14em] text-white shadow-[0_0_28px_rgba(229,9,20,0.55)] transition hover:bg-[#ff1622] active:scale-95"
              >
                {isPlaying ? (
                  <>
                    <span className="flex h-3 items-end gap-[2px]">
                      <span className="s7-eq-1 h-full w-[2.5px] rounded-full bg-white" />
                      <span className="s7-eq-2 h-full w-[2.5px] rounded-full bg-white" />
                      <span className="s7-eq-3 h-full w-[2.5px] rounded-full bg-white" />
                    </span>
                    <span>ИГРАЕТ · ПАУЗА</span>
                  </>
                ) : (
                  <>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="6 4 20 12 6 20 6 4" />
                    </svg>
                    <span>СЛУШАТЬ ТРЕК</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* RED-GLOW AUDIO PLAYER WITH REAL 60FPS FFT SPECTRUM */}
        <section
          className="mb-4 rounded-[24px] border border-[#e50914]/80 bg-gradient-to-b from-[#17090c] via-[#0d0a0d] to-[#09090c] p-3.5"
          style={{
            boxShadow: isPlaying
              ? "0 0 38px rgba(229,9,20,0.34), inset 0 1px 0 rgba(255,255,255,0.08)"
              : "0 0 26px rgba(229,9,20,0.18), inset 0 1px 0 rgba(255,255,255,0.06)",
          }}
        >
          {/* Top Row: Cover + Track Info + Transport */}
          <div className="flex items-center gap-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black">
              <img
                src={currentCover}
                alt={currentTitle}
                className={`h-full w-full object-cover transition-transform duration-700 ${
                  isPlaying ? "scale-110" : "scale-100"
                }`}
              />
              {isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                  <span className="flex h-4 items-end gap-[2.5px]">
                    <span className="s7-eq-1 h-full w-[3px] rounded-full bg-[#e50914]" />
                    <span className="s7-eq-2 h-full w-[3px] rounded-full bg-white" />
                    <span className="s7-eq-3 h-full w-[3px] rounded-full bg-[#e50914]" />
                  </span>
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="rounded bg-[#e50914]/20 px-1.5 py-0.5 text-[9px] font-bold tracking-[0.12em] text-[#ff4d5a]">
                  {customTrack ? "LOCAL" : activeTrack.badge}
                </span>
                <span className="text-[10px] text-white/45">
                  {customTrack ? "MP3" : activeTrack.bpm}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[15px] font-bold tracking-wide text-white">
                {currentTitle}
              </p>
              <p className="truncate text-[10px] tracking-[0.12em] text-white/55">
                {currentSub}
              </p>
            </div>

            {/* Transport Controls */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => playTrack(trackIdx - 1)}
                aria-label="Предыдущий трек"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white active:scale-90"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="19 20 9 12 19 4 19 20" />
                  <rect x="5" y="4" width="2.5" height="16" rx="1" />
                </svg>
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Пауза" : "Играть"}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e50914] text-white shadow-[0_0_24px_rgba(229,9,20,0.65)] transition hover:bg-[#ff1622] active:scale-95"
              >
                {isPlaying ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4.5" height="16" rx="1.2" />
                    <rect x="13.5" y="4" width="4.5" height="16" rx="1.2" />
                  </svg>
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" className="ml-0.5">
                    <polygon points="6 4 20 12 6 20 6 4" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={() => playTrack(trackIdx + 1)}
                aria-label="Следующий трек"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white active:scale-90"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 4 15 12 5 20 5 4" />
                  <rect x="16.5" y="4" width="2.5" height="16" rx="1" />
                </svg>
              </button>
            </div>
          </div>

          {/* 60fps Real-Time FFT Spectrum Canvas */}
          <div className="mt-3 overflow-hidden rounded-xl bg-black/35 px-2 py-1.5">
            <canvas
              ref={canvasRef}
              className="h-9 w-full block"
              aria-hidden="true"
            />
          </div>

          {/* Interactive Seek Bar + Timecode + Repeat */}
          <div className="mt-2.5 flex items-center gap-2.5">
            <span className="w-9 text-[10px] font-medium tabular-nums text-white/60">
              {fmtTime(currentTime)}
            </span>
            <div className="relative flex flex-1 items-center">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#b50710] to-[#ff2a36]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={0.2}
                value={progressPct}
                onChange={onSeek}
                aria-label="Перемотка трека"
                className="s7-range absolute inset-0 h-4 w-full opacity-0 hover:opacity-100 focus:opacity-100"
              />
            </div>
            <span className="w-9 text-right text-[10px] font-medium tabular-nums text-white/60">
              {duration ? fmtTime(duration) : activeTrack.durationLabel}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsRepeat((r) => !r);
                showToast(!isRepeat ? "Повтор трека включён" : "Повтор выключен");
              }}
              aria-label="Повтор"
              className={`flex h-6 w-6 items-center justify-center rounded-full transition ${
                isRepeat
                  ? "bg-[#e50914]/25 text-[#ff4d5a]"
                  : "text-white/40 hover:text-white/80"
              }`}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="17 1 21 5 17 9" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                <polyline points="7 23 3 19 7 15" />
                <path d="M21 13v2a4 4 0 0 1-4 4H3" />
              </svg>
            </button>
          </div>
        </section>

        {/* SWIPEABLE REAL RELEASES STRIP (INSTANT 1-TAP PLAY) */}
        <section className="mb-4">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-[10px] font-bold tracking-[0.22em] text-white/55 uppercase">
              РЕЛИЗЫ S7FAR · НАЖМИ ЧТОБЫ ВКЛЮЧИТЬ
            </span>
            <button
              type="button"
              onClick={() => openSheet("tracks")}
              className="text-[10px] font-bold tracking-[0.14em] text-[#ff4d5a] hover:text-white"
            >
              ВСЕ ({TRACKS.length}) →
            </button>
          </div>

          <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
            {TRACKS.map((t, idx) => {
              const active = !customTrack && trackIdx === idx;
              return (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => (active ? togglePlay() : playTrack(idx))}
                  className={`group relative w-[92px] shrink-0 overflow-hidden rounded-2xl border p-1.5 text-left transition active:scale-95 ${
                    active
                      ? "border-[#e50914] bg-[#1a090c] shadow-[0_0_20px_rgba(229,9,20,0.35)]"
                      : "border-white/10 bg-[#0d0d12] hover:border-[#e50914]/50"
                  }`}
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-black">
                    <img
                      src={t.cover}
                      alt={t.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div
                      className={`absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full shadow-lg ${
                        active && isPlaying
                          ? "bg-[#e50914] text-white"
                          : "bg-black/75 text-white backdrop-blur-sm"
                      }`}
                    >
                      {active && isPlaying ? (
                        <span className="flex h-2.5 items-end gap-[1.5px]">
                          <span className="s7-eq-1 h-full w-[2px] rounded-full bg-white" />
                          <span className="s7-eq-2 h-full w-[2px] rounded-full bg-white" />
                          <span className="s7-eq-3 h-full w-[2px] rounded-full bg-white" />
                        </span>
                      ) : (
                        <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" className="ml-0.5">
                          <polygon points="6 4 20 12 6 20 6 4" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 truncate text-[11px] font-bold text-white">
                    {t.title}
                  </p>
                  <p className="text-[9px] font-semibold text-white/45">
                    {t.durationLabel} · {t.badge === "FULL MASTER" ? "FULL" : "CUT"}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* CONCEPT #4 SIGNATURE STACKED PILL CARDS */}
        <nav className="flex flex-col gap-2.5" aria-label="Основные разделы S7FAR">
          {/* 1. Telegram Channel */}
          <a
            href="https://t.me/safarhalliev"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between rounded-[18px] border border-[#e50914]/65 bg-gradient-to-r from-[#24070b] via-[#13080b] to-[#0c0c10] px-4 py-3.5 shadow-[0_0_22px_rgba(229,9,20,0.16)] transition hover:border-[#e50914] hover:shadow-[0_0_28px_rgba(229,9,20,0.34)] active:scale-[0.985]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e50914] text-white shadow-[0_0_16px_rgba(229,9,20,0.6)]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21.9 4.2 18.7 19.4c-.2 1.1-.9 1.4-1.8.9l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.3-.1-.5-.6-.2l-11.2 7.1-4.8-1.5c-1-.3-1-1 .2-1.5l18.8-7.2c.9-.3 1.7.2 1.4 1.2z" />
                </svg>
              </span>
              <div>
                <p className="text-[13px] font-extrabold tracking-[0.1em] text-white">
                  TELEGRAM КАНАЛ
                </p>
                <p className="text-[11px] text-white/60">
                  @safarhalliev · Новые дропы и лайвы
                </p>
              </div>
            </div>
            <span className="text-lg text-[#ff4d5a] transition-transform group-hover:translate-x-1">
              →
            </span>
          </a>

          {/* 2. All Tracks */}
          <button
            type="button"
            onClick={() => openSheet("tracks")}
            className="group flex items-center justify-between rounded-[18px] border border-white/12 bg-gradient-to-r from-[#130a0c] to-[#0b0b0f] px-4 py-3.5 text-left transition hover:border-[#e50914]/80 hover:from-[#1d090d] active:scale-[0.985]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e50914]/45 bg-[#e50914]/15 text-[#ff3b47]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
              </span>
              <div>
                <p className="text-[13px] font-extrabold tracking-[0.1em] text-white">
                  СЛУШАТЬ ВСЕ ТРЕКИ
                </p>
                <p className="text-[11px] text-white/55">
                  5 полных мастеров · Тексты · Загрузка MP3
                </p>
              </div>
            </div>
            <span className="rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 text-[11px] font-bold text-white/75 group-hover:border-[#e50914]/60 group-hover:text-white">
              {TRACKS.length}
            </span>
          </button>

          {/* 3. Videos / Reels */}
          <button
            type="button"
            onClick={() => openSheet("videos")}
            className="group flex items-center justify-between rounded-[18px] border border-white/12 bg-gradient-to-r from-[#130a0c] to-[#0b0b0f] px-4 py-3.5 text-left transition hover:border-[#e50914]/80 hover:from-[#1d090d] active:scale-[0.985]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e50914]/45 bg-[#e50914]/15 text-[#ff3b47]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="3" />
                  <polygon points="10 9 15 12 10 15 10 9" fill="currentColor" />
                </svg>
              </span>
              <div>
                <p className="text-[13px] font-extrabold tracking-[0.1em] text-white">
                  КЛИПЫ И ВИДЕО
                </p>
                <p className="text-[11px] text-white/55">
                  Вертикальный 9:16 кинотеатр · Свайпы
                </p>
              </div>
            </div>
            <span className="rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 text-[11px] font-bold text-white/75 group-hover:border-[#e50914]/60 group-hover:text-white">
              {clips.length}
            </span>
          </button>

          {/* 4. Photos & Backstage */}
          <button
            type="button"
            onClick={() => openSheet("photos")}
            className="group flex items-center justify-between rounded-[18px] border border-white/12 bg-gradient-to-r from-[#130a0c] to-[#0b0b0f] px-4 py-3.5 text-left transition hover:border-[#e50914]/80 hover:from-[#1d090d] active:scale-[0.985]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e50914]/45 bg-[#e50914]/15 text-[#ff3b47]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </span>
              <div>
                <p className="text-[13px] font-extrabold tracking-[0.1em] text-white">
                  ФОТО И ОБЛОЖКИ
                </p>
                <p className="text-[11px] text-white/55">
                  Реальные кадры, студия и бэкстейдж
                </p>
              </div>
            </div>
            <span className="rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 text-[11px] font-bold text-white/75 group-hover:border-[#e50914]/60 group-hover:text-white">
              {REAL_PHOTOS.length}
            </span>
          </button>

          {/* 5. Contact & Booking */}
          <button
            type="button"
            onClick={() => openSheet("contact")}
            className="group flex items-center justify-between rounded-[18px] border border-white/12 bg-gradient-to-r from-[#130a0c] to-[#0b0b0f] px-4 py-3.5 text-left transition hover:border-[#e50914]/80 hover:from-[#1d090d] active:scale-[0.985]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e50914]/45 bg-[#e50914]/15 text-[#ff3b47]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </span>
              <div>
                <p className="text-[13px] font-extrabold tracking-[0.1em] text-white">
                  СОТРУДНИЧЕСТВО
                </p>
                <p className="text-[11px] text-white/55">
                  Концерты, фиты, продакшн и пресса
                </p>
              </div>
            </div>
            <span className="text-lg text-white/45 transition-transform group-hover:translate-x-1 group-hover:text-[#ff4d5a]">
              →
            </span>
          </button>
        </nav>

        {/* Minimal Footer */}
        <footer className="mt-auto pt-8 text-center">
          <div className="flex items-center justify-center gap-4 text-[11px] font-semibold tracking-[0.16em] text-white/55">
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#ff4d5a]"
            >
              @SAFARHALLIEV
            </a>
            <span className="text-[#e50914]">•</span>
            <a
              href="https://t.me/safarhalliev_music"
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#ff4d5a]"
            >
              MUSIC CHANNEL
            </a>
          </div>
          <p className="mt-2.5 text-[10px] tracking-[0.24em] text-white/30">
            © 2026 S7FAR · OFFICIAL ARTIST HUB
          </p>
        </footer>
      </main>

      {/* SLIDE-OVER MENU */}
      {menuOpen && (
        <div className="s7-fade-in fixed inset-0 z-50 flex bg-black/80 backdrop-blur-sm">
          <div className="flex h-full w-[300px] max-w-[84vw] flex-col border-r border-white/10 bg-[#08080c] p-5 shadow-[20px_0_60px_rgba(0,0,0,0.9)]">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/media/real/hero_s7far.webp"
                  alt="S7FAR"
                  className="h-11 w-11 rounded-full border border-[#e50914] object-cover object-top"
                />
                <div>
                  <p className="text-sm font-black tracking-[0.18em] text-white">
                    S7FAR
                  </p>
                  <p className="text-[10px] tracking-[0.14em] text-white/50">
                    SAFARHALLIEV
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Закрыть меню"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/75 hover:border-[#e50914] hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              {[
                { label: "Главная", action: () => { setSheet(null); setMenuOpen(false); } },
                { label: `Все треки (${TRACKS.length})`, action: () => openSheet("tracks") },
                { label: `Клипы и видео (${clips.length})`, action: () => openSheet("videos") },
                { label: `Фото и обложки (${REAL_PHOTOS.length})`, action: () => openSheet("photos") },
                { label: "Сотрудничество и букинг", action: () => openSheet("contact") },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 text-left text-sm font-semibold text-white/90 transition hover:border-[#e50914]/65 hover:bg-[#1a080c]"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Mini Now Playing inside Menu */}
            <div className="mt-auto space-y-3 border-t border-white/10 pt-4">
              <div className="flex items-center gap-2.5 rounded-xl border border-[#e50914]/45 bg-[#15080b] p-2.5">
                <img
                  src={currentCover}
                  alt={currentTitle}
                  className="h-10 w-10 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white">{currentTitle}</p>
                  <p className="text-[10px] text-white/50">
                    {isPlaying ? "Сейчас играет" : "На паузе"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e50914] text-xs text-white"
                >
                  {isPlaying ? "❚❚" : "▶"}
                </button>
              </div>

              <a
                href="https://t.me/safarhalliev"
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl bg-[#e50914] py-2.5 text-center text-xs font-bold tracking-[0.14em] text-white"
              >
                TELEGRAM @SAFARHALLIEV
              </a>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMenuOpen(false)} />
        </div>
      )}

      {/* SHEET: TRACKS (ALL 7 REAL PLAYABLE TRACKS + LYRICS + LOCAL MP3) */}
      {sheet === "tracks" && (
        <div className="s7-fade-in fixed inset-0 z-40 flex items-end justify-center bg-black/85 backdrop-blur-md sm:items-center">
          <div className="s7-sheet-up flex max-h-[90vh] w-full max-w-[460px] flex-col rounded-t-[28px] border border-white/12 bg-[#09090d] sm:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="text-base font-black tracking-[0.14em] text-white">
                  ТРЕКИ S7FAR
                </h2>
                <p className="text-[11px] text-white/50">
                  5 полных мастеров · 2 превью
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full border border-[#e50914]/60 bg-[#e50914]/15 px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] text-[#ff4d5a] hover:bg-[#e50914] hover:text-white"
                >
                  + СВОЙ MP3
                </button>
                <button
                  type="button"
                  onClick={() => setSheet(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-white/75 hover:border-[#e50914] hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto p-4">
              {TRACKS.map((t, idx) => {
                const active = !customTrack && trackIdx === idx;
                const showLyrics = lyricsSlug === t.slug;
                return (
                  <div
                    key={t.slug}
                    className={`rounded-2xl border p-3 transition ${
                      active
                        ? "border-[#e50914] bg-[#19090d] shadow-[0_0_24px_rgba(229,9,20,0.22)]"
                        : "border-white/10 bg-[#0f0f15]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => (active ? togglePlay() : playTrack(idx))}
                        className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black"
                      >
                        <img
                          src={t.cover}
                          alt={t.title}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white">
                          {active && isPlaying ? (
                            <span className="flex h-4 items-end gap-[2px]">
                              <span className="s7-eq-1 h-full w-[2.5px] rounded-full bg-[#e50914]" />
                              <span className="s7-eq-2 h-full w-[2.5px] rounded-full bg-white" />
                              <span className="s7-eq-3 h-full w-[2.5px] rounded-full bg-[#e50914]" />
                            </span>
                          ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                              <polygon points="6 4 20 12 6 20 6 4" />
                            </svg>
                          )}
                        </span>
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-white/40">{t.num}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-bold tracking-[0.1em] ${
                              t.badge === "FULL MASTER"
                                ? "bg-[#e50914]/25 text-[#ff5a66]"
                                : "bg-white/10 text-white/70"
                            }`}
                          >
                            {t.badge}
                          </span>
                          <span className="text-[10px] text-white/45">{t.durationLabel}</span>
                        </div>
                        <p className="mt-0.5 truncate text-sm font-bold text-white">
                          {t.title}
                        </p>
                        <p className="truncate text-[11px] text-white/50">{t.bpm}</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setLyricsSlug(showLyrics ? null : t.slug)}
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wider transition ${
                            showLyrics
                              ? "border-[#e50914] bg-[#e50914] text-white"
                              : "border-white/15 text-white/70 hover:border-white/40"
                          }`}
                        >
                          ТЕКСТ
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShare(`Слушай S7FAR — ${t.title}`)}
                          aria-label="Поделиться треком"
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 text-white/65 hover:border-[#e50914] hover:text-white"
                        >
                          ↗
                        </button>
                      </div>
                    </div>

                    {showLyrics && (
                      <div className="mt-3 rounded-xl border border-white/10 bg-black/50 p-3 text-xs leading-relaxed whitespace-pre-line text-white/80">
                        {t.lyrics}
                      </div>
                    )}
                  </div>
                );
              })}

              <a
                href="https://t.me/safarhalliev_music"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block rounded-2xl border border-[#e50914]/60 bg-[#1a080c] py-3.5 text-center text-xs font-extrabold tracking-[0.14em] text-white transition hover:bg-[#e50914]"
              >
                ВЕСЬ КАТАЛОГ В @SAFARHALLIEV_MUSIC →
              </a>
            </div>
          </div>
        </div>
      )}

      {/* SHEET: 9:16 VERTICAL CINEMA VIDEOS */}
      {sheet === "videos" && (
        <div className="s7-fade-in fixed inset-0 z-40 flex items-end justify-center bg-black/88 backdrop-blur-md sm:items-center">
          <div className="s7-sheet-up flex max-h-[92vh] w-full max-w-[460px] flex-col rounded-t-[28px] border border-white/12 bg-[#09090d] sm:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="text-base font-black tracking-[0.14em] text-white">
                  КЛИПЫ И ВИДЕО
                </h2>
                <p className="text-[11px] text-white/50">
                  {clipIdx + 1} / {clips.length} · Свайпай влево / вправо
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheet(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-white/75 hover:border-[#e50914] hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="no-scrollbar flex-1 overflow-y-auto p-4">
              {/* Vertical 9:16 Stage */}
              <div
                className="relative mx-auto aspect-[9/14] max-h-[54vh] w-full max-w-[290px] overflow-hidden rounded-[22px] border border-[#e50914]/65 bg-black shadow-[0_0_32px_rgba(229,9,20,0.28)]"
                onTouchStart={(e) => {
                  touchStartXRef.current = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => {
                  if (touchStartXRef.current === null) return;
                  const diff = e.changedTouches[0].clientX - touchStartXRef.current;
                  touchStartXRef.current = null;
                  if (Math.abs(diff) > 45) {
                    setClipIdx((c) =>
                      diff < 0 ? (c + 1) % clips.length : (c - 1 + clips.length) % clips.length
                    );
                  }
                }}
              >
                <video
                  ref={clipVideoRef}
                  key={activeClip.video}
                  src={activeClip.video}
                  poster={activeClip.poster}
                  controls
                  autoPlay
                  loop
                  muted={clipMuted}
                  playsInline
                  className="h-full w-full object-cover"
                />

                {/* Top Overlay Controls */}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/75 to-transparent p-3">
                  <span className="rounded-full bg-[#e50914] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white">
                    {activeClip.lang} · {activeClip.durationSec}s
                  </span>
                  <button
                    type="button"
                    onClick={() => setClipMuted((m) => !m)}
                    className="pointer-events-auto rounded-full border border-white/20 bg-black/65 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm"
                  >
                    {clipMuted ? "🔇 БЕЗ ЗВУКА" : "🔊 ЗВУК ВКЛ"}
                  </button>
                </div>
              </div>

              {/* Prev / Title / Next Bar */}
              <div className="mt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setClipIdx((c) => (c - 1 + clips.length) % clips.length)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:border-[#e50914]"
                >
                  ‹
                </button>
                <p className="truncate text-center text-xs font-bold tracking-wide text-white">
                  {activeClip.title}
                </p>
                <button
                  type="button"
                  onClick={() => setClipIdx((c) => (c + 1) % clips.length)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:border-[#e50914]"
                >
                  ›
                </button>
              </div>

              {/* Thumbnail Strip */}
              <div className="mt-4 grid grid-cols-4 gap-2">
                {clips.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setClipIdx(idx)}
                    className={`relative aspect-[9/14] overflow-hidden rounded-xl border transition ${
                      idx === clipIdx
                        ? "border-[#e50914] ring-2 ring-[#e50914]/50"
                        : "border-white/10 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={c.poster}
                      alt={c.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1 text-[9px] font-bold text-white">
                      {idx + 1}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SHEET: REAL PHOTOS GALLERY */}
      {sheet === "photos" && (
        <div className="s7-fade-in fixed inset-0 z-40 flex items-end justify-center bg-black/88 backdrop-blur-md sm:items-center">
          <div className="s7-sheet-up flex max-h-[90vh] w-full max-w-[460px] flex-col rounded-t-[28px] border border-white/12 bg-[#09090d] sm:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="text-base font-black tracking-[0.14em] text-white">
                  ФОТО И ОБЛОЖКИ
                </h2>
                <p className="text-[11px] text-white/50">
                  100% реальные кадры S7FAR · Нажми для полного экрана
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheet(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-white/75 hover:border-[#e50914] hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="no-scrollbar grid flex-1 grid-cols-2 gap-2.5 overflow-y-auto p-4">
              {REAL_PHOTOS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-black text-left transition hover:border-[#e50914]/80 ${
                    idx === 0 || idx === 3 ? "col-span-2 aspect-[16/10]" : "aspect-square"
                  }`}
                >
                  <img
                    src={p.src}
                    alt={p.title}
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-3">
                    <p className="truncate text-xs font-bold text-white">{p.title}</p>
                    <p className="truncate text-[10px] text-white/60">{p.sub}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN PHOTO LIGHTBOX WITH SWIPE */}
      {lightboxIdx !== null && (
        <div
          className="s7-fade-in fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-4 backdrop-blur-lg"
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const diff = e.changedTouches[0].clientX - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(diff) > 45) {
              setLightboxIdx((i) =>
                i === null
                  ? null
                  : diff < 0
                    ? (i + 1) % REAL_PHOTOS.length
                    : (i - 1 + REAL_PHOTOS.length) % REAL_PHOTOS.length
              );
            }
          }}
        >
          <div className="mb-3 flex w-full max-w-[440px] items-center justify-between">
            <span className="text-xs font-bold tracking-[0.18em] text-white/60">
              {lightboxIdx + 1} / {REAL_PHOTOS.length}
            </span>
            <div className="flex items-center gap-2">
              <a
                href={REAL_PHOTOS[lightboxIdx].src}
                download
                className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-bold tracking-wider text-white/80 hover:border-[#e50914] hover:text-white"
              >
                СКАЧАТЬ
              </a>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white hover:border-[#e50914]"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="relative flex w-full max-w-[440px] items-center justify-center">
            <img
              src={REAL_PHOTOS[lightboxIdx].src}
              alt={REAL_PHOTOS[lightboxIdx].title}
              className="max-h-[72vh] w-full rounded-2xl border border-white/12 object-contain"
            />
          </div>

          <div className="mt-4 flex w-full max-w-[440px] items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx - 1 + REAL_PHOTOS.length) % REAL_PHOTOS.length)
              }
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lg text-white hover:border-[#e50914]"
            >
              ‹
            </button>
            <div className="text-center">
              <p className="text-sm font-bold text-white">
                {REAL_PHOTOS[lightboxIdx].title}
              </p>
              <p className="text-[11px] text-white/55">
                {REAL_PHOTOS[lightboxIdx].sub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % REAL_PHOTOS.length)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lg text-white hover:border-[#e50914]"
            >
              ›
            </button>
          </div>
        </div>
      )}

      {/* SHEET: CONTACT & EPK */}
      {sheet === "contact" && (
        <div className="s7-fade-in fixed inset-0 z-40 flex items-end justify-center bg-black/88 backdrop-blur-md sm:items-center">
          <div className="s7-sheet-up flex max-h-[90vh] w-full max-w-[460px] flex-col rounded-t-[28px] border border-white/12 bg-[#09090d] sm:rounded-[28px]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="text-base font-black tracking-[0.14em] text-white">
                  СОТРУДНИЧЕСТВО
                </h2>
                <p className="text-[11px] text-white/50">
                  Прямой контакт · Букинг · Продакшн
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheet(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-white/75 hover:border-[#e50914] hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto p-5">
              {/* Real Studio Portrait Card */}
              <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-[#101016] p-3">
                <img
                  src="/media/real/studio_s7far.webp"
                  alt="S7FAR Studio"
                  className="h-16 w-16 rounded-xl object-cover"
                />
                <div>
                  <p className="text-sm font-black tracking-[0.1em] text-white">
                    S7FAR · ДМИТРИЙ САФАРГАЛИЕВ
                  </p>
                  <p className="mt-1 text-xs leading-snug text-white/65">
                    Независимый артист и продюсер. Открыт к концертам, сильным фитам, синку и медиа-проектам.
                  </p>
                </div>
              </div>

              {/* Direct Telegram Links */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href="https://t.me/safarhalliev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[#e50914] bg-[#e50914]/15 py-2.5 text-center text-xs font-bold tracking-wider text-white hover:bg-[#e50914]"
                >
                  @SAFARHALLIEV
                </a>
                <a
                  href="https://t.me/safarhalliev_music"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-center text-xs font-bold tracking-wider text-white hover:border-[#e50914]"
                >
                  MUSIC CHANNEL
                </a>
              </div>

              {/* Inquiry Type Pills */}
              <div className="flex flex-wrap gap-2">
                {INQUIRY_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setInquiryType(t)}
                    className={`rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                      inquiryType === t
                        ? "border-[#e50914] bg-[#e50914] text-white"
                        : "border-white/12 bg-white/5 text-white/65 hover:border-white/30"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {/* Supabase Booking Form */}
              <form onSubmit={handleBooking} className="space-y-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ваше имя или проект"
                  className="w-full rounded-xl border border-white/12 bg-black/60 px-3.5 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#e50914] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Telegram (@username) или Email"
                  className="w-full rounded-xl border border-white/12 bg-black/60 px-3.5 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#e50914] focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="Коротко о предложении, датах или задаче..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-black/60 px-3.5 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#e50914] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full rounded-xl bg-[#e50914] py-3.5 text-xs font-extrabold tracking-[0.16em] text-white shadow-[0_0_24px_rgba(229,9,20,0.45)] transition hover:bg-[#ff1622] disabled:opacity-50"
                >
                  {sending ? "ОТПРАВКА..." : "ОТПРАВИТЬ ЗАЯВКУ"}
                </button>
                {sentMsg && (
                  <p className="text-center text-xs font-medium text-[#ff6b74]">
                    {sentMsg}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
