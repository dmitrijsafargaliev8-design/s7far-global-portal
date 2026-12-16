"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import portalData from "@/data/portalData.json";
import {
  fetchFanSignals,
  postFanSignal,
  submitBookingInquiry,
} from "@/lib/supabase";

type MainTab = "home" | "music" | "videos" | "wall" | "more";
type MoreSubTab = "photos" | "ai" | "epk";
type SoundPreset = "studio" | "car_bass" | "slowed" | "club";
type VisualVibe = "crimson" | "pulse" | "noir";
type PhotoCat = "all" | "portrait" | "cover" | "studio";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface SyncedLine {
  pct: number;
  text: string;
}

interface SnippetItem {
  slug: string;
  num: string;
  title: string;
  sub: string;
  bpm: string;
  durationLabel: string;
  cover: string;
  src: string;
  lyrics: string;
  syncedLines: SyncedLine[];
}

interface StoryItem {
  id: string;
  label: string;
  title: string;
  caption: string;
  thumb: string;
  mediaType: "image" | "video";
  mediaSrc: string;
}

interface FanSignalItem {
  id: string | number;
  city: string;
  message: string;
  created_at?: string;
}

interface AiMessage {
  role: "user" | "ai";
  text: string;
  trackIndex?: number | null;
}

// ONLY SHORT APPROVED TEASER SNIPPETS (7-12s) — ZERO UNRELEASED FULL TRACKS
const SNIPPETS: SnippetItem[] = [
  {
    slug: "pap-eto-ya",
    num: "01",
    title: "ПАП, ЭТО Я",
    sub: "ОТРЫВОК 12 СЕК · СКОРО РЕЛИЗ",
    bpm: "92 BPM",
    durationLabel: "0:12",
    cover: "/media/img/cover_pap_monolith.webp",
    src: "/media/audio/pap_eto_ya_tg.mp3",
    lyrics:
      "Вышел из тишины — оставил свет на плёнке.\nГолос режет ночь, но сердце на частоте 07.\nДебютный релиз — скоро в @safarhalliev.",
    syncedLines: [
      { pct: 0, text: "Вышел из тишины — оставил свет на плёнке." },
      { pct: 36, text: "Голос режет ночь, но сердце на частоте 07." },
      { pct: 72, text: "ПАП, ЭТО Я · Скоро официальный релиз." },
    ],
  },
  {
    slug: "02-16",
    num: "02",
    title: "02:16 (Тизер)",
    sub: "ОТРЫВОК 7 СЕК · НОЧНОЙ ВАЙБ",
    bpm: "82 BPM",
    durationLabel: "0:07",
    cover: "/media/real/cover_0216_hood.webp",
    src: "/media/video/S7FAR_HYBRID_BONUS_0216_BW_7s_RU.mp4",
    lyrics:
      "На часах 02:16 — ложусь отдыхать,\nГород за окном, мысли не дают замолчать.\nКороткий тизер будущего материала.",
    syncedLines: [
      { pct: 0, text: "На часах 02:16 — ложусь отдыхать," },
      { pct: 46, text: "Город за окном, мысли не дают замолчать." },
      { pct: 80, text: "02:16 · Тизер · @safarhalliev" },
    ],
  },
  {
    slug: "obnimu",
    num: "03",
    title: "ОБНИМУ (Тизер)",
    sub: "ОТРЫВОК 9 СЕК · RAW CUT",
    bpm: "Лирика",
    durationLabel: "0:09",
    cover: "/media/real/studio_s7far.webp",
    src: "/media/video/S7FAR_PERFECT_01_OBNIMU_9s_RU.mp4",
    lyrics:
      "Честный фрагмент нового материала.\nПолная версия выйдет в Telegram @safarhalliev.",
    syncedLines: [
      { pct: 0, text: "Честный фрагмент нового материала · ОБНИМУ" },
      { pct: 50, text: "Живой нерв — премьера скоро в @safarhalliev." },
    ],
  },
];

// #1 INTERACTIVE S7FAR STORIES (100% REAL PHOTOS & 9:16 CLIPS)
const STORIES: StoryItem[] = [
  {
    id: "st1",
    label: "Студия",
    title: "S7FAR · СТУДИЯ",
    caption: "Ночная работа над дебютным звуком.",
    thumb: "/media/real/studio_s7far.webp",
    mediaType: "image",
    mediaSrc: "/media/real/studio_s7far.webp",
  },
  {
    id: "st2",
    label: "ПАП, ЭТО Я",
    title: "ТИЗЕР · ПАП, ЭТО Я",
    caption: "Короткий 9:16 фрагмент — релиз скоро.",
    thumb: "/media/img/cover_pap_monolith.webp",
    mediaType: "video",
    mediaSrc: "/media/video/S7FAR_PAP_ETO_YA_03_12s_RU_REELS_TIGHT.mp4",
  },
  {
    id: "st3",
    label: "02:16",
    title: "02:16 · Ч/Б КАТ",
    caption: "Ночная атмосфера и кадры со съёмки.",
    thumb: "/media/real/cover_0216_hood.webp",
    mediaType: "video",
    mediaSrc: "/media/video/S7FAR_HYBRID_BONUS_0216_BW_7s_RU.mp4",
  },
  {
    id: "st4",
    label: "Бэкстейдж",
    title: "ЗА КУЛИСАМИ",
    caption: "Реальные кадры с живых сессий S7FAR.",
    thumb: "/media/real/photo_backstage.webp",
    mediaType: "image",
    mediaSrc: "/media/real/photo_backstage.webp",
  },
  {
    id: "st5",
    label: "Скоро дроп",
    title: "ДЕБЮТНЫЙ РЕЛИЗ",
    caption: "Подпишись на @safarhalliev, чтобы услышать первым.",
    thumb: "/media/real/cover_do_dna_real.webp",
    mediaType: "image",
    mediaSrc: "/media/real/cover_do_dna_real.webp",
  },
];

const REAL_PHOTOS: {
  id: string;
  src: string;
  title: string;
  sub: string;
  cat: Exclude<PhotoCat, "all">;
}[] = [
  { id: "p1", src: "/media/real/hero_s7far.webp", title: "S7FAR · Портрет", sub: "Основная съёмка", cat: "portrait" },
  { id: "p2", src: "/media/real/studio_s7far.webp", title: "На студии", sub: "Запись и сведение", cat: "studio" },
  { id: "p3", src: "/media/real/cover_do_dna_real.webp", title: "ДО ДНА", sub: "Арт-концепт", cat: "cover" },
  { id: "p4", src: "/media/real/cover_0216_hood.webp", title: "02:16 — Кадр I", sub: "SAFARHALLIEV", cat: "cover" },
  { id: "p5", src: "/media/real/cover_0216_kitchen.webp", title: "02:16 — Ночная кухня", sub: "Работа над текстом", cat: "cover" },
  { id: "p6", src: "/media/real/cover_0216_night.webp", title: "02:16 — Ночь", sub: "Арт-кадр", cat: "cover" },
  { id: "p7", src: "/media/real/photo_studio_session.webp", title: "Аналоговый пульт", sub: "Живая сессия", cat: "studio" },
  { id: "p8", src: "/media/real/photo_backstage.webp", title: "Бэкстейдж", sub: "За кулисами", cat: "studio" },
  { id: "p9", src: "/media/real/photo_night_car.webp", title: "Ночной город", sub: "После сессии", cat: "portrait" },
  { id: "p10", src: "/media/real/photo_chair.webp", title: "Личный архив", sub: "S7FAR", cat: "portrait" },
];

const SOUND_PRESETS: {
  id: SoundPreset;
  label: string;
  bass: number;
  vocal: number;
  air: number;
  rate: number;
}[] = [
  { id: "studio", label: "STUDIO", bass: 0, vocal: 0, air: 0, rate: 1 },
  { id: "car_bass", label: "CAR BASS", bass: 7.5, vocal: 1, air: 2, rate: 1 },
  { id: "slowed", label: "SLOWED", bass: 4, vocal: -1.5, air: -3, rate: 0.86 },
  { id: "club", label: "CLUB", bass: 5, vocal: 2.5, air: 4.5, rate: 1.03 },
];

const FAN_BADGES = ["ЖДУ РЕЛИЗ", "ТИЗЕР ТОП", "В ПОДДЕРЖКУ", "S7FAR 07"];
const INQUIRY_TYPES = ["Концерт / Букинг", "Фит / Продакшн", "Синк / Пресса"];
const AI_QUICK_PROMPTS = [
  "Когда выйдет первый трек?",
  "Какой тизер послушать?",
  "Условия фита и букинга",
  "Ссылки на Telegram",
];

const PRESS_BIO_TEXT =
  "S7FAR (Дмитрий Сафаргалиев / SAFARHALLIEV) — независимый артист и продюсер. Готовится к дебютному релизу: живой голос, плотный студийный звук и кинематографичная чёрно-красная эстетика. Эксклюзивные отрывки и анонсы: https://t.me/safarhalliev";

function fmtTime(sec: number) {
  if (!sec || Number.isNaN(sec) || !Number.isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

// Clean Custom Vector Icons (Zero Cheap System Emojis)
function IconHome({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}
function IconSliders({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="2" y1="14" x2="6" y2="14" />
      <line x1="10" y1="8" x2="14" y2="8" />
      <line x1="18" y1="16" x2="22" y2="16" />
    </svg>
  );
}
function IconFilm({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <polygon points="10 9 15 12 10 15 10 9" fill="currentColor" />
    </svg>
  );
}
function IconFlame({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2c.5 4.2-3 6.2-3 10a5 5 0 0 0 10 0c0-3.5-2.2-6-4-7.5-.4 2-1.5 3-3 3.5C12.5 6 12.8 3.8 12 2z" />
    </svg>
  );
}
function IconSpark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z" />
    </svg>
  );
}
function IconCamera({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <circle cx="12" cy="12" r="3.5" />
    </svg>
  );
}
function IconMail({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <polyline points="3 7 12 13 21 7" />
    </svg>
  );
}

export default function S7farUniverseClient() {
  const [tab, setTab] = useState<MainTab>("home");
  const [moreTab, setMoreTab] = useState<MoreSubTab>("photos");
  const [menuOpen, setMenuOpen] = useState(false);
  const [playerExpanded, setPlayerExpanded] = useState(false);
  const [expandedLyrics, setExpandedLyrics] = useState(false);
  const [inlineLyricsOpen, setInlineLyricsOpen] = useState(false);
  const [vibe, setVibe] = useState<VisualVibe>("crimson");
  const [toast, setToast] = useState("");
  const [photoCat, setPhotoCat] = useState<PhotoCat>("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // #1 Stories Viewer state
  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null);

  // #4 Cinematic Preloader
  const [introPhase, setIntroPhase] = useState<"show" | "fade" | "done">("show");

  // #3 Installable PWA
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [pwaModalOpen, setPwaModalOpen] = useState(false);

  // #5 9:16 Share Story Card Generator
  const [shareCardUrl, setShareCardUrl] = useState<string | null>(null);
  const [generatingCard, setGeneratingCard] = useState(false);

  // #8 Debut Release Waitlist
  const [waitlistContact, setWaitlistContact] = useState("");
  const [waitlistSending, setWaitlistSending] = useState(false);
  const [waitlistDone, setWaitlistDone] = useState(false);

  // 3D Hero Tilt
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });

  // v11 GODMODE CINEMA state
  const [heroMode, setHeroMode] = useState<"photo" | "video">("photo");
  const [scrollPct, setScrollPct] = useState(0);
  const [pollVotes, setPollVotes] = useState<Record<string, number>>({
    "pap-eto-ya": 48,
    "02-16-teaser": 34,
    "obnimu-teaser": 18,
  });
  const [userVote, setUserVote] = useState<string | null>(null);
  const [activePad, setActivePad] = useState<string | null>(null);
  const [vipOpen, setVipOpen] = useState(false);
  const [vipName, setVipName] = useState("");
  const [vipSerial, setVipSerial] = useState("S7F-2026-0707");
  const [vipTilt, setVipTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const padCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    try {
      const savedVote = localStorage.getItem("s7_debut_vote_v11");
      if (savedVote) setUserVote(savedVote);
      const savedSerial = localStorage.getItem("s7_vip_serial_v11");
      if (savedSerial) {
        setVipSerial(savedSerial);
      } else {
        const num = String(Math.floor(1000 + Math.random() * 8999));
        const code = `S7F-2026-${num}`;
        localStorage.setItem("s7_vip_serial_v11", code);
        setVipSerial(code);
      }
    } catch {
      // ignore storage errors
    }
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const castDebutVote = async (slug: string, title: string) => {
    if (userVote === slug) {
      showToast("Твой голос уже учтён");
      return;
    }
    setPollVotes((prev) => {
      const next = { ...prev };
      if (userVote && next[userVote] > 1) next[userVote] -= 1;
      next[slug] = (next[slug] || 0) + 1;
      return next;
    });
    setUserVote(slug);
    try {
      localStorage.setItem("s7_debut_vote_v11", slug);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(15);
      }
    } catch {
      // ignore
    }
    showToast(`Голос за «${title}» принят!`);
    try {
      await postFanSignal("VOTE", `Голос за первый релиз: ${title}`);
    } catch {
      // silent fallback
    }
  };

  const triggerPad = (padId: string) => {
    setActivePad(padId);
    setTimeout(() => setActivePad((cur) => (cur === padId ? null : cur)), 240);
    try {
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(12);
      }
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      if (!padCtxRef.current) padCtxRef.current = new AC();
      const ctx = padCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;

      if (padId === "sub808") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(118, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.65);
        gain.gain.setValueAtTime(0.95, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.75);
      } else if (padId === "kick") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(170, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
        gain.gain.setValueAtTime(1.0, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (padId === "rim") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(840, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.05);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (padId === "hat") {
        const bufSize = Math.floor(ctx.sampleRate * 0.07);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 7200;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
        src.connect(hp);
        hp.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
      } else if (padId === "chord") {
        [146.83, 174.61, 220.0, 261.63].forEach((freq) => {
          const osc = ctx.createOscillator();
          const filt = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now);
          filt.type = "lowpass";
          filt.frequency.setValueAtTime(1100, now);
          filt.frequency.exponentialRampToValueAtTime(280, now + 0.9);
          gain.gain.setValueAtTime(0.11, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
          osc.connect(filt);
          filt.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.98);
        });
      } else if (padId === "drop") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.85);
        gain.gain.setValueAtTime(0.85, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.98);
      }
    } catch {
      // ignore audio context errors
    }
  };

  const downloadVipPass = async () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1500;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const bg = ctx.createLinearGradient(0, 0, 1080, 1500);
      bg.addColorStop(0, "#09090d");
      bg.addColorStop(0.45, "#1a0408");
      bg.addColorStop(1, "#050507");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1500);

      // Crimson glow aura
      const rad = ctx.createRadialGradient(540, 420, 40, 540, 420, 520);
      rad.addColorStop(0, "rgba(229,9,20,0.42)");
      rad.addColorStop(1, "rgba(5,5,7,0)");
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, 1080, 1500);

      // Border frame
      ctx.strokeStyle = "rgba(229,9,20,0.8)";
      ctx.lineWidth = 6;
      ctx.strokeRect(48, 48, 984, 1404);

      // Load real S7FAR portrait
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((res) => {
        img.onload = () => res();
        img.onerror = () => res();
        img.src = "/media/real/hero_s7far.webp";
      });
      if (img.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(110, 180, 860, 740, 36);
        ctx.clip();
        ctx.drawImage(img, 110, 180, 860, 740);
        const fade = ctx.createLinearGradient(0, 520, 0, 920);
        fade.addColorStop(0, "rgba(5,5,7,0)");
        fade.addColorStop(1, "rgba(5,5,7,0.95)");
        ctx.fillStyle = fade;
        ctx.fillRect(110, 180, 860, 740);
        ctx.restore();
      }

      ctx.fillStyle = "#ff4d5a";
      ctx.font = "800 28px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("OFFICIAL PRE-DEBUT ACCESS", 540, 128);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 112px sans-serif";
      ctx.fillText("S7FAR", 540, 1030);

      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.font = "700 26px sans-serif";
      ctx.fillText("VIP BACKSTAGE PASS · FIRST WAVE", 540, 1085);

      const holder = (vipName.trim() || "FIRST LISTENER").toUpperCase();
      ctx.fillStyle = "#e50914";
      ctx.font = "900 44px sans-serif";
      ctx.fillText(holder, 540, 1185);

      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "700 32px monospace";
      ctx.fillText(vipSerial, 540, 1255);

      // Decorative barcode lines
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      for (let i = 0; i < 42; i++) {
        const w = (i % 3 === 0 ? 7 : i % 2 === 0 ? 3 : 5);
        ctx.fillRect(210 + i * 16, 1300, w, 62);
      }

      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.font = "700 22px sans-serif";
      ctx.fillText("t.me/safarhalliev  ·  s7far-global-portal-b3a2.vercel.app", 540, 1412);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `S7FAR_VIP_PASS_${vipSerial}.png`;
      a.click();
      showToast("VIP Pass PNG сохранён!");
    } catch {
      showToast("Не удалось сохранить Pass");
    }
  };

  // Audio Engine + Live 3-Band EQ + 60fps FFT + 64-Ray Vinyl Halo
  const mediaRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const haloCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const lowFilterRef = useRef<BiquadFilterNode | null>(null);
  const midFilterRef = useRef<BiquadFilterNode | null>(null);
  const highFilterRef = useRef<BiquadFilterNode | null>(null);
  const sourceConnectedRef = useRef(false);
  const bassEnergyRef = useRef(0);

  const [trackIdx, setTrackIdx] = useState(0);
  const [customTrack, setCustomTrack] = useState<{ url: string; name: string } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRepeat, setIsRepeat] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Studio FX
  const [soundPreset, setSoundPreset] = useState<SoundPreset>("studio");
  const [eqBass, setEqBass] = useState(0);
  const [eqVocal, setEqVocal] = useState(0);
  const [eqAir, setEqAir] = useState(0);
  const [sleepMin, setSleepMin] = useState<number>(0);

  // Likes & Lyrics
  const [likedSlugs, setLikedSlugs] = useState<Record<string, boolean>>({});
  const [lyricsSlug, setLyricsSlug] = useState<string | null>(null);

  // Videos
  const [clipIdx, setClipIdx] = useState(0);
  const [clipMuted, setClipMuted] = useState(false);
  const clipVideoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  // Live Supabase Fan Wall
  const [signals, setSignals] = useState<FanSignalItem[]>([
    { id: "seed-1", city: "ЖДУ РЕЛИЗ · S7FAR", message: "Отрывок ПАП, ЭТО Я звучит мощно, ждём дебют!" },
    { id: "seed-2", city: "ТИЗЕР ТОП · СЛУШАТЕЛЬ", message: "02:16 на репите, включай CAR BASS и залетает." },
  ]);
  const [fanTag, setFanTag] = useState(FAN_BADGES[0]);
  const [fanName, setFanName] = useState("");
  const [fanMessage, setFanMessage] = useState("");
  const [fanSending, setFanSending] = useState(false);

  // S7FAR AI
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([
    {
      role: "ai",
      text: "Привет! Я S7FAR AI. Полноценный дебютный релиз ещё впереди — сейчас можно послушать 3 коротких тизера, оценить визуал или оставить заявку на сотрудничество.",
      trackIndex: 0,
    },
  ]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Booking
  const [inquiryType, setInquiryType] = useState(INQUIRY_TYPES[0]);
  const [bookName, setBookName] = useState("");
  const [bookContact, setBookContact] = useState("");
  const [bookBrief, setBookBrief] = useState("");
  const [bookSending, setBookSending] = useState(false);
  const [bookSentMsg, setBookSentMsg] = useState("");

  const activeSnippet = SNIPPETS[trackIdx] || SNIPPETS[0];
  const currentSrc = customTrack ? customTrack.url : activeSnippet.src;
  const currentTitle = customTrack ? customTrack.name : activeSnippet.title;
  const currentSub = customTrack ? "ЛОКАЛЬНЫЙ ФАЙЛ · ТЕСТ FX" : activeSnippet.sub;
  const currentCover = customTrack ? "/media/real/studio_s7far.webp" : activeSnippet.cover;
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  }, []);

  // #4 Intro Preloader
  useEffect(() => {
    try {
      if (sessionStorage.getItem("s7far_intro_v10") === "1") {
        setIntroPhase("done");
        return;
      }
      sessionStorage.setItem("s7far_intro_v10", "1");
    } catch {
      // ignore
    }
    const t1 = setTimeout(() => setIntroPhase("fade"), 1550);
    const t2 = setTimeout(() => setIntroPhase("done"), 2050);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const replayIntro = () => {
    setMenuOpen(false);
    setIntroPhase("show");
    setTimeout(() => setIntroPhase("fade"), 1550);
    setTimeout(() => setIntroPhase("done"), 2050);
  };

  // #3 PWA Service Worker & Install Prompt
  useEffect(() => {
    if (typeof window === "undefined") return;
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsStandalone(true);
        showToast("S7FAR установлен на экран");
      }
      setDeferredPrompt(null);
    } else {
      setPwaModalOpen(true);
    }
  };

  // Load Likes & Supabase Fan Wall
  useEffect(() => {
    try {
      const raw = localStorage.getItem("s7far_likes_v10");
      if (raw) setLikedSlugs(JSON.parse(raw));
    } catch {
      // ignore
    }
    fetchFanSignals(14)
      .then((rows) => {
        if (rows && rows.length > 0) setSignals(rows);
      })
      .catch(() => {});
  }, []);

  const toggleLike = (slug: string) => {
    setLikedSlugs((prev) => {
      const next = { ...prev, [slug]: !prev[slug] };
      try {
        localStorage.setItem("s7far_likes_v10", JSON.stringify(next));
      } catch {
        // ignore
      }
      showToast(next[slug] ? "Добавлено в избранное" : "Убрано из избранного");
      return next;
    });
  };

  // WebAudio Graph
  const ensureAudioGraph = useCallback(() => {
    const el = mediaRef.current;
    if (!el || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      if (!sourceConnectedRef.current && audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        const src = ctx.createMediaElementSource(el);
        const low = ctx.createBiquadFilter();
        low.type = "lowshelf";
        low.frequency.value = 85;
        low.gain.value = eqBass;
        const mid = ctx.createBiquadFilter();
        mid.type = "peaking";
        mid.frequency.value = 2400;
        mid.Q.value = 1.1;
        mid.gain.value = eqVocal;
        const high = ctx.createBiquadFilter();
        high.type = "highshelf";
        high.frequency.value = 9500;
        high.gain.value = eqAir;
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.8;
        src.connect(low);
        low.connect(mid);
        mid.connect(high);
        high.connect(analyser);
        analyser.connect(ctx.destination);
        lowFilterRef.current = low;
        midFilterRef.current = mid;
        highFilterRef.current = high;
        analyserRef.current = analyser;
        sourceConnectedRef.current = true;
      }
    } catch {
      // fallback
    }
  }, [eqAir, eqBass, eqVocal]);

  useEffect(() => {
    if (lowFilterRef.current) lowFilterRef.current.gain.value = eqBass;
    if (midFilterRef.current) midFilterRef.current.gain.value = eqVocal;
    if (highFilterRef.current) highFilterRef.current.gain.value = eqAir;
  }, [eqBass, eqVocal, eqAir]);

  const applySoundPreset = (presetId: SoundPreset) => {
    const p = SOUND_PRESETS.find((x) => x.id === presetId) || SOUND_PRESETS[0];
    setSoundPreset(p.id);
    setEqBass(p.bass);
    setEqVocal(p.vocal);
    setEqAir(p.air);
    const el = mediaRef.current;
    if (el) {
      el.playbackRate = p.rate;
      const mediaAny = el as unknown as {
        preservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
      };
      if ("preservesPitch" in mediaAny) mediaAny.preservesPitch = p.id !== "slowed";
      if ("webkitPreservesPitch" in mediaAny) mediaAny.webkitPreservesPitch = p.id !== "slowed";
    }
    showToast(`Звук: ${p.label}`);
  };

  // Sleep Timer
  useEffect(() => {
    if (!sleepMin) return;
    const id = setTimeout(() => {
      if (mediaRef.current) {
        mediaRef.current.pause();
        setIsPlaying(false);
      }
      setSleepMin(0);
      showToast("Таймер сна: остановлено");
    }, sleepMin * 60 * 1000);
    return () => clearTimeout(id);
  }, [sleepMin, showToast]);

  // 60fps Background Crimson Embers + Bass Nebula
  useEffect(() => {
    let rafId = 0;
    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2.1,
      vy: 0.0004 + Math.random() * 0.0014,
      vx: (Math.random() - 0.5) * 0.0005,
      alpha: 0.18 + Math.random() * 0.55,
    }));

    const renderBg = () => {
      const canvas = bgCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const w = window.innerWidth;
          const h = window.innerHeight;
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }
          ctx.clearRect(0, 0, w, h);

          const bass = bassEnergyRef.current;
          const boost = vibe === "pulse" ? 1.45 : vibe === "noir" ? 0.42 : 1.0;

          const radius = Math.min(w, h) * (0.58 + bass * 0.28);
          const grad = ctx.createRadialGradient(w * 0.5, h * 0.14, 10, w * 0.5, h * 0.14, radius);
          grad.addColorStop(0, `rgba(229, 9, 20, ${(0.24 + bass * 0.26) * boost})`);
          grad.addColorStop(0.5, `rgba(140, 6, 14, ${(0.09 + bass * 0.1) * boost})`);
          grad.addColorStop(1, "rgba(5, 5, 7, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          const speedMul = (isPlaying ? 1.8 + bass * 2.5 : 0.75) * boost;
          for (const p of particles) {
            p.y -= p.vy * speedMul;
            p.x += p.vx * speedMul;
            if (p.y < -0.02) {
              p.y = 1.02;
              p.x = Math.random();
            }
            if (p.x < 0) p.x = 1;
            if (p.x > 1) p.x = 0;
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, p.r * (1 + bass * 0.8), 0, Math.PI * 2);
            ctx.fillStyle =
              vibe === "noir"
                ? `rgba(255, 255, 255, ${p.alpha * 0.35})`
                : `rgba(255, 45, 58, ${Math.min(0.9, p.alpha * (0.65 + bass * 0.9))})`;
            ctx.fill();
          }
        }
      }
      rafId = requestAnimationFrame(renderBg);
    };
    rafId = requestAnimationFrame(renderBg);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, vibe]);

  // 60fps Inline FFT Bars + #7 64-Ray Circular Audio Halo around Vinyl
  useEffect(() => {
    let rafId = 0;
    const freqData = new Uint8Array(64);
    let phase = 0;

    const tick = () => {
      phase += isPlaying ? 0.14 : 0.025;
      let hasSignal = false;
      let lowSum = 0;
      if (isPlaying && analyserRef.current) {
        analyserRef.current.getByteFrequencyData(freqData);
        for (let k = 0; k < 24; k++) {
          if (freqData[k] > 4) hasSignal = true;
          if (k < 6) lowSum += freqData[k];
        }
      }
      if (hasSignal) {
        bassEnergyRef.current = bassEnergyRef.current * 0.72 + (lowSum / (6 * 255)) * 0.28;
      } else if (isPlaying) {
        bassEnergyRef.current = 0.35 + Math.abs(Math.sin(phase * 1.6)) * 0.35;
      } else {
        bassEnergyRef.current = bassEnergyRef.current * 0.9;
      }

      // 1) Inline horizontal FFT bars
      const barCanvas = waveCanvasRef.current;
      if (barCanvas) {
        const ctx = barCanvas.getContext("2d");
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          const w = barCanvas.clientWidth;
          const h = barCanvas.clientHeight;
          if (w > 0 && h > 0) {
            if (barCanvas.width !== Math.floor(w * dpr) || barCanvas.height !== Math.floor(h * dpr)) {
              barCanvas.width = Math.floor(w * dpr);
              barCanvas.height = Math.floor(h * dpr);
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            const barCount = 40;
            const gap = 3;
            const barW = Math.max(2, (w - gap * (barCount - 1)) / barCount);

            for (let i = 0; i < barCount; i++) {
              const isPast = (i / barCount) * 100 <= progressPct;
              let amp = 0.16;
              if (hasSignal) {
                const bin = Math.min(freqData.length - 1, Math.floor((i / barCount) * 34));
                amp = Math.max(0.14, freqData[bin] / 255);
              } else if (isPlaying) {
                amp = Math.max(
                  0.16,
                  Math.min(0.95, Math.sin(phase + i * 0.4) * 0.32 + Math.cos(phase * 1.45 - i * 0.25) * 0.24 + 0.44)
                );
              } else {
                amp = (0.2 + Math.abs(Math.sin(i * 0.52 + 0.7)) * 0.42) * 0.62;
              }
              const barH = Math.max(4, amp * (h - 4));
              const x = i * (barW + gap);
              const y = (h - barH) / 2;
              if (isPast || (isPlaying && amp > 0.5)) {
                const grad = ctx.createLinearGradient(0, y, 0, y + barH);
                grad.addColorStop(0, "#ff5c67");
                grad.addColorStop(0.5, "#e50914");
                grad.addColorStop(1, "#7f040a");
                ctx.fillStyle = grad;
              } else {
                ctx.fillStyle = isPlaying ? "rgba(229, 9, 20, 0.38)" : "rgba(255, 255, 255, 0.22)";
              }
              ctx.beginPath();
              ctx.roundRect(x, y, barW, barH, 99);
              ctx.fill();
            }
          }
        }
      }

      // 2) #7 64-Ray 3D Crimson Audio Halo around Spinning Vinyl
      const haloCanvas = haloCanvasRef.current;
      if (haloCanvas) {
        const ctx = haloCanvas.getContext("2d");
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          const w = haloCanvas.clientWidth;
          const h = haloCanvas.clientHeight;
          if (w > 0 && h > 0) {
            if (haloCanvas.width !== Math.floor(w * dpr) || haloCanvas.height !== Math.floor(h * dpr)) {
              haloCanvas.width = Math.floor(w * dpr);
              haloCanvas.height = Math.floor(h * dpr);
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2;
            const innerR = Math.min(w, h) * 0.35;
            const maxRay = Math.min(w, h) * 0.135;
            const rays = 64;

            for (let i = 0; i < rays; i++) {
              const angle = (i / rays) * Math.PI * 2 - Math.PI / 2;
              let amp = 0.14;
              if (hasSignal) {
                const bin = Math.min(freqData.length - 1, Math.floor((i % 32)));
                amp = Math.max(0.14, freqData[bin] / 255);
              } else if (isPlaying) {
                amp = Math.max(0.16, 0.45 + Math.sin(phase * 1.4 + i * 0.45) * 0.32 + Math.cos(phase - i * 0.2) * 0.18);
              } else {
                amp = 0.16 + Math.abs(Math.sin(i * 0.4 + phase)) * 0.16;
              }
              const r1 = innerR;
              const r2 = innerR + amp * maxRay;
              ctx.beginPath();
              ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
              ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
              ctx.strokeStyle =
                amp > 0.62
                  ? "#ff5c67"
                  : isPlaying
                    ? "rgba(229, 9, 20, 0.85)"
                    : "rgba(229, 9, 20, 0.38)";
              ctx.lineWidth = 2.4;
              ctx.lineCap = "round";
              ctx.stroke();
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, progressPct]);

  // Sync media source
  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;
    const resume = isPlaying;
    el.src = currentSrc;
    el.load();
    const preset = SOUND_PRESETS.find((x) => x.id === soundPreset);
    if (preset) el.playbackRate = preset.rate;
    if (resume) {
      el.play().catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSrc]);

  const playSnippet = useCallback(
    (idx: number) => {
      setCustomTrack(null);
      const safe = ((idx % SNIPPETS.length) + SNIPPETS.length) % SNIPPETS.length;
      setTrackIdx(safe);
      setCurrentTime(0);
      setTimeout(() => {
        const el = mediaRef.current;
        if (!el) return;
        ensureAudioGraph();
        el.muted = false;
        el.play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }, 35);
    },
    [ensureAudioGraph]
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
      ensureAudioGraph();
      el.muted = false;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [ensureAudioGraph, isPlaying]);

  // Media Session API
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTitle,
        artist: "S7FAR (SAFARHALLIEV)",
        album: "S7FAR Official Teasers",
        artwork: [{ src: `${origin}${currentCover}`, sizes: "512x512", type: "image/webp" }],
      });
      navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
      navigator.mediaSession.setActionHandler("play", () => togglePlay());
      navigator.mediaSession.setActionHandler("pause", () => togglePlay());
      navigator.mediaSession.setActionHandler("previoustrack", () => playSnippet(trackIdx - 1));
      navigator.mediaSession.setActionHandler("nexttrack", () => playSnippet(trackIdx + 1));
    } catch {
      // ignore
    }
  }, [currentCover, currentTitle, isPlaying, playSnippet, trackIdx, togglePlay]);

  // Synced Lyrics helpers
  const activeLines = customTrack ? [] : activeSnippet.syncedLines;
  let activeLineIdx = 0;
  for (let i = 0; i < activeLines.length; i++) {
    if (progressPct >= activeLines[i].pct) activeLineIdx = i;
  }

  const seekToPct = (pct: number) => {
    const el = mediaRef.current;
    if (!el || !duration) {
      togglePlay();
      return;
    }
    const t = (pct / 100) * duration;
    el.currentTime = t;
    setCurrentTime(t);
    if (!isPlaying) {
      ensureAudioGraph();
      el.muted = false;
      el.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  // #5 9:16 Share Story Card Generator (Real 1080x1920 PNG)
  const generateStoryCard = async () => {
    setGeneratingCard(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Pitch black base
      ctx.fillStyle = "#050507";
      ctx.fillRect(0, 0, 1080, 1920);

      // Crimson top glow
      const glow = ctx.createRadialGradient(540, 560, 40, 540, 560, 680);
      glow.addColorStop(0, "rgba(229,9,20,0.48)");
      glow.addColorStop(0.55, "rgba(130,6,12,0.16)");
      glow.addColorStop(1, "rgba(5,5,7,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 1080, 1920);

      // Load real cover art
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject();
        img.src = currentCover;
      });

      // Framed crimson card
      const cx = 140;
      const cy = 280;
      const cw = 800;
      const ch = 800;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 48);
      ctx.clip();
      ctx.drawImage(img, cx, cy, cw, ch);
      ctx.restore();

      ctx.strokeStyle = "#e50914";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 48);
      ctx.stroke();

      // Monumental typography
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.font = "900 108px Inter, sans-serif";
      ctx.fillText("S7FAR", 540, 1250);

      ctx.fillStyle = "#ff4d5a";
      ctx.font = "800 38px Inter, sans-serif";
      ctx.fillText(currentTitle.toUpperCase(), 540, 1340);

      ctx.fillStyle = "rgba(255,255,255,0.68)";
      ctx.font = "700 28px Inter, sans-serif";
      ctx.fillText("ОФИЦИАЛЬНЫЙ ТИЗЕР · ДЕБЮТ СКОРО", 540, 1410);

      // Decorative waveform bars
      for (let i = 0; i < 28; i++) {
        const bx = 210 + i * 24;
        const bh = 24 + Math.abs(Math.sin(i * 0.65)) * 78;
        ctx.fillStyle = i < 16 ? "#e50914" : "rgba(255,255,255,0.28)";
        ctx.beginPath();
        ctx.roundRect(bx, 1525 - bh / 2, 10, bh, 99);
        ctx.fill();
      }

      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.font = "700 30px Inter, sans-serif";
      ctx.fillText("t.me/safarhalliev", 540, 1730);
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.font = "600 24px Inter, sans-serif";
      ctx.fillText("s7far-global-portal-b3a2.vercel.app", 540, 1785);

      setShareCardUrl(canvas.toDataURL("image/png"));
    } catch {
      showToast("Не удалось собрать карточку");
    } finally {
      setGeneratingCard(false);
    }
  };

  const switchTab = (next: MainTab, sub?: MoreSubTab) => {
    setTab(next);
    if (sub) setMoreTab(sub);
    setMenuOpen(false);
    if (next === "videos" && isPlaying && mediaRef.current) {
      mediaRef.current.pause();
      setIsPlaying(false);
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const onSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = mediaRef.current;
    if (!el || !duration) return;
    const t = (Number(e.target.value) / 100) * duration;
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
      ensureAudioGraph();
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
    const text = customText || "S7FAR — Официальный портал, тизеры и клипы";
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

  const handleWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistContact.trim()) return;
    setWaitlistSending(true);
    try {
      await submitBookingInquiry(
        "PRE-SAVE WAITLIST",
        waitlistContact.trim(),
        "Список первых на дебютный релиз S7FAR"
      );
      setWaitlistDone(true);
      setWaitlistContact("");
      showToast("Ты в списке первых на дебютный дроп");
    } catch {
      setWaitlistDone(true);
      showToast("Сохранено! Подпишись также на @safarhalliev");
    } finally {
      setWaitlistSending(false);
    }
  };

  const handleFanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fanMessage.trim()) return;
    setFanSending(true);
    const cityLabel = `${fanTag} · ${fanName.trim() || "Слушатель"}`;
    const msgText = fanMessage.trim();
    const optimistic: FanSignalItem = {
      id: `local-${Date.now()}`,
      city: cityLabel,
      message: msgText,
      created_at: new Date().toISOString(),
    };
    setSignals((prev) => [optimistic, ...prev]);
    setFanMessage("");
    try {
      await postFanSignal(cityLabel, msgText);
      showToast("Сигнал опубликован на стене S7FAR");
    } catch {
      showToast("Сохранено локально");
    } finally {
      setFanSending(false);
    }
  };

  const sendAiPrompt = async (promptText?: string) => {
    const q = (promptText ?? aiInput).trim();
    if (!q || aiLoading) return;
    setAiInput("");
    setAiMessages((prev) => [...prev, { role: "user", text: q }]);
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q, mode: "concierge", lang: "ru" }),
      });
      const data = await res.json();
      setAiMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: data.reply || "Дебютный релиз скоро — послушай тизеры и подпишись на @safarhalliev.",
          trackIndex: typeof data.trackIndex === "number" ? data.trackIndex : null,
        },
      ]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Послушай 12-секундный тизер «ПАП, ЭТО Я» — официальная премьера скоро в @safarhalliev.",
          trackIndex: 0,
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookName.trim() || !bookContact.trim()) return;
    setBookSending(true);
    setBookSentMsg("");
    try {
      await submitBookingInquiry(
        bookName.trim(),
        bookContact.trim(),
        `[${inquiryType}] ${bookBrief.trim() || "Запрос с официального портала S7FAR"}`
      );
      setBookSentMsg("Заявка принята! Команда S7FAR свяжется с тобой.");
      setBookName("");
      setBookContact("");
      setBookBrief("");
    } catch {
      setBookSentMsg("Напиши напрямую в Telegram @safarhalliev.");
    } finally {
      setBookSending(false);
    }
  };

  const clips = portalData.clips;
  const activeClip = clips[clipIdx] || clips[0];
  const filteredPhotos =
    photoCat === "all" ? REAL_PHOTOS : REAL_PHOTOS.filter((p) => p.cat === photoCat);

  return (
    <div className="relative min-h-screen w-full bg-[#050507] text-white selection:bg-[#e50914] selection:text-white">
      {/* Hidden Real Media Element */}
      <video
        ref={mediaRef}
        playsInline
        preload="metadata"
        crossOrigin="anonymous"
        className="hidden"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => {
          if (isRepeat && mediaRef.current) {
            mediaRef.current.currentTime = 0;
            mediaRef.current.play().catch(() => {});
          } else if (!customTrack) {
            playSnippet(trackIdx + 1);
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

      {/* 60fps Live Crimson Ember & Bass Nebula Background */}
      <canvas
        ref={bgCanvasRef}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />

      {/* #4 CINEMATIC INTRO PRELOADER */}
      {introPhase !== "done" && (
        <div
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050507] transition-all duration-500 ${
            introPhase === "fade" ? "pointer-events-none scale-105 opacity-0" : "opacity-100"
          }`}
        >
          <div
            className="s7-intro-smoke pointer-events-none absolute h-[420px] w-[420px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(229,9,20,0.5) 0%, rgba(150,6,14,0.16) 45%, transparent 72%)",
              filter: "blur(36px)",
            }}
          />
          <div className="relative z-10 flex flex-col items-center px-6 text-center">
            <div className="flex items-center gap-1.5">
              {"S7FAR".split("").map((ch, idx) => (
                <span
                  key={idx}
                  style={{
                    animationDelay: `${idx * 85}ms`,
                    textShadow: "0 0 38px rgba(229,9,20,0.8)",
                  }}
                  className="s7-intro-letter text-[56px] font-black tracking-[0.06em] text-white"
                >
                  {ch}
                </span>
              ))}
            </div>
            <p
              style={{ animationDelay: "420ms" }}
              className="s7-intro-letter mt-2 text-[10px] font-extrabold tracking-[0.34em] text-[#ff4d5a]"
            >
              SAFARHALLIEV · OFFICIAL PORTAL
            </p>
            <div className="mt-7 h-[2px] w-44 overflow-hidden rounded-full bg-white/12">
              <div className="s7-intro-bar h-full rounded-full bg-gradient-to-r from-[#8f040b] via-[#e50914] to-[#ff6b74] shadow-[0_0_16px_#e50914]" />
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="s7-fade-in fixed left-1/2 top-16 z-50 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#e50914]/80 bg-[#0d070a]/95 px-4 py-2 text-xs font-bold tracking-wide text-white shadow-[0_0_32px_rgba(229,9,20,0.6)]">
          {toast}
        </div>
      )}

      {/* v11 35MM A24 FILM GRAIN OVERLAY */}
      <div
        aria-hidden="true"
        className={`s7-film-grain pointer-events-none fixed inset-0 z-20 ${
          vibe === "noir" ? "opacity-[0.06]" : "opacity-[0.032]"
        }`}
      />

      {/* TOP FLOATING GLASS HEADER */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#050507]/80 backdrop-blur-xl">
        {/* v11 CRIMSON SCROLL LASER */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-white/[0.04]">
          <div
            className="h-full bg-gradient-to-r from-[#8f040b] via-[#e50914] to-[#ff6b74] shadow-[0_0_10px_#e50914] transition-[width] duration-75"
            style={{ width: `${scrollPct}%` }}
          />
        </div>
        <div className="mx-auto flex h-14 w-full max-w-[460px] items-center justify-between px-4">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Открыть меню"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white transition hover:border-[#e50914] active:scale-95"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="14" y2="17" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => switchTab("home")}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 transition hover:border-[#e50914]/60"
          >
            <span
              className={`h-2 w-2 rounded-full bg-[#e50914] ${
                isPlaying ? "animate-ping" : "opacity-80"
              }`}
            />
            <span className="text-[11px] font-black tracking-[0.26em] text-white">
              S7FAR
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlayerExpanded(true)}
              aria-label="Винил плеер"
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition active:scale-95 ${
                isPlaying
                  ? "border-[#e50914] bg-[#e50914]/20 text-[#ff4d5a]"
                  : "border-white/12 bg-white/[0.04] text-white/80 hover:border-[#e50914]"
              }`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="2.5" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleShare()}
              aria-label="Поделиться"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white/80 transition hover:border-[#e50914] hover:text-white active:scale-95"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="relative z-10 mx-auto w-full max-w-[460px] px-4 pb-36 pt-3">
        {/* ================= TAB 1: HOME ================= */}
        {tab === "home" && (
          <div className="s7-card-in space-y-4">
            {/* 3D HERO PORTRAIT */}
            <section
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                setHeroTilt({ rx: -y * 8, ry: x * 8 });
              }}
              onPointerLeave={() => setHeroTilt({ rx: 0, ry: 0 })}
              style={{
                transform: `perspective(900px) rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
                transition: "transform 0.18s ease-out",
              }}
              className="s7-border-glow relative overflow-hidden rounded-[28px] border border-[#e50914]/55 bg-[#08080b]"
            >
              <div className="relative aspect-[4/4.3] w-full overflow-hidden">
                {heroMode === "video" ? (
                  <video
                    src="/media/video/S7FAR_PAP_ETO_YA_03_12s_RU_REELS_TIGHT.mp4"
                    poster="/media/real/hero_s7far.webp"
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <img
                    src="/media/real/hero_s7far.webp"
                    alt="S7FAR"
                    className={`h-full w-full object-cover object-top transition-transform duration-1000 ${
                      isPlaying ? "scale-[1.06]" : "scale-100"
                    }`}
                  />
                )}
                <div
                  aria-hidden="true"
                  className="s7-scanline pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-[#e50914]/15 to-transparent"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 22%, rgba(229,9,20,0.34) 0%, transparent 56%)",
                  }}
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(5,5,7,0.18) 0%, rgba(5,5,7,0.05) 38%, rgba(5,5,7,0.9) 80%, #050507 100%)",
                  }}
                />

                <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e50914]/60 bg-black/65 px-3 py-1 text-[10px] font-extrabold tracking-[0.14em] text-white backdrop-blur-md">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e50914]" />
                    ДЕБЮТ СКОРО
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setHeroMode((m) => (m === "photo" ? "video" : "photo"))}
                      className={`rounded-full border px-2.5 py-1 text-[9px] font-extrabold tracking-[0.14em] backdrop-blur-md transition active:scale-95 ${
                        heroMode === "video"
                          ? "border-[#e50914] bg-[#e50914] text-white shadow-[0_0_16px_rgba(229,9,20,0.6)]"
                          : "border-white/15 bg-black/65 text-white/85 hover:border-[#e50914]"
                      }`}
                    >
                      {heroMode === "video" ? "КИНО ON" : "КИНО 9:16"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setVibe((v) =>
                          v === "crimson" ? "pulse" : v === "pulse" ? "noir" : "crimson"
                        )
                      }
                      className="rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-white/80 backdrop-blur-md hover:border-[#e50914]"
                    >
                      {vibe.toUpperCase()}
                    </button>
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-5 pb-5 text-center">
                  <h1
                    className="text-[54px] font-black leading-[0.88] tracking-[0.1em] text-white"
                    style={{
                      textShadow:
                        "0 10px 36px rgba(0,0,0,0.95), 0 0 32px rgba(229,9,20,0.5)",
                    }}
                  >
                    S7FAR
                  </h1>
                  <p className="mt-2 text-[11px] font-bold tracking-[0.26em] text-white/75 uppercase">
                    SAFARHALLIEV · ТИЗЕРЫ И ВИЗУАЛ
                  </p>

                  <div className="mt-4 flex w-full max-w-[310px] items-center gap-2.5">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="s7-shimmer-btn flex flex-1 items-center justify-center gap-2 rounded-full bg-[#e50914] py-2.5 text-[11px] font-extrabold tracking-[0.14em] text-white shadow-[0_0_28px_rgba(229,9,20,0.65)] transition hover:bg-[#ff1622] active:scale-95"
                    >
                      {isPlaying ? (
                        <>
                          <span className="flex h-3 items-end gap-[2px]">
                            <span className="s7-eq-1 h-full w-[2.5px] rounded-full bg-white" />
                            <span className="s7-eq-2 h-full w-[2.5px] rounded-full bg-white" />
                            <span className="s7-eq-3 h-full w-[2.5px] rounded-full bg-white" />
                          </span>
                          <span>ПАУЗА</span>
                        </>
                      ) : (
                        <>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="6 4 20 12 6 20 6 4" />
                          </svg>
                          <span>ТИЗЕР</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlayerExpanded(true)}
                      className="rounded-full border border-white/20 bg-black/65 px-4 py-2.5 text-[11px] font-bold tracking-[0.12em] text-white backdrop-blur-md transition hover:border-[#e50914] active:scale-95"
                    >
                      3D ВИНИЛ ↗
                    </button>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden border-t border-white/10 bg-[#0d0507] py-2">
                <div className="s7-marquee text-[10px] font-extrabold tracking-[0.22em] text-white/70">
                  <span className="px-4">
                    S7FAR · ДЕБЮТНЫЙ РЕЛИЗ СКОРО · ЭКСКЛЮЗИВНЫЕ ОТРЫВКИ · 9:16 REELS · @SAFARHALLIEV ·
                  </span>
                  <span className="px-4 text-[#ff4d5a]">
                    S7FAR · ДЕБЮТНЫЙ РЕЛИЗ СКОРО · ЭКСКЛЮЗИВНЫЕ ОТРЫВКИ · 9:16 REELS · @SAFARHALLIEV ·
                  </span>
                </div>
              </div>
            </section>

            {/* #1 INTERACTIVE S7FAR STORIES RING */}
            <section>
              <div className="no-scrollbar flex gap-3 overflow-x-auto px-0.5 py-1">
                {STORIES.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setActiveStoryIdx(idx)}
                    className="group flex w-[68px] shrink-0 flex-col items-center gap-1.5 active:scale-95"
                  >
                    <div className="rounded-full bg-gradient-to-tr from-[#7a040b] via-[#e50914] to-[#ff6b74] p-[2.5px] shadow-[0_0_16px_rgba(229,9,20,0.4)] transition group-hover:scale-105">
                      <div className="h-[58px] w-[58px] overflow-hidden rounded-full border-2 border-[#050507] bg-black">
                        <img
                          src={st.thumb}
                          alt={st.label}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    </div>
                    <span className="w-full truncate text-center text-[10px] font-bold text-white/75">
                      {st.label}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* INLINE TEASER PLAYER (FIXED LAYOUT + CRISP SEEK BAR + LIVE KARAOKE + 9:16 SHARE CARD) */}
            <section className="s7-glass rounded-[24px] border border-[#e50914]/70 p-4 shadow-[0_0_32px_rgba(229,9,20,0.22)]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPlayerExpanded(true)}
                  className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black"
                >
                  <img
                    src={currentCover}
                    alt={currentTitle}
                    className={`h-full w-full object-cover transition-transform duration-700 ${
                      isPlaying ? "scale-110" : "scale-100"
                    }`}
                  />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 rounded bg-[#e50914]/25 px-1.5 py-0.5 text-[9px] font-extrabold tracking-[0.08em] text-[#ff5a66]">
                      {customTrack ? "LOCAL" : "ОТРЫВОК"}
                    </span>
                    <span className="truncate text-[10px] font-semibold text-white/50">
                      {customTrack ? "MP3" : `${activeSnippet.bpm} · ${activeSnippet.durationLabel}`}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[15px] font-extrabold text-white">
                    {currentTitle}
                  </p>
                  <p className="truncate text-[10px] text-white/50">{currentSub}</p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => playSnippet(trackIdx - 1)}
                    aria-label="Предыдущий"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-white active:scale-90"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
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
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="4" width="4.5" height="16" rx="1.2" />
                        <rect x="13.5" y="4" width="4.5" height="16" rx="1.2" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="ml-0.5">
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => playSnippet(trackIdx + 1)}
                    aria-label="Следующий"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-white active:scale-90"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 4 15 12 5 20 5 4" />
                      <rect x="16.5" y="4" width="2.5" height="16" rx="1" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* 60fps FFT Spectrum */}
              <div className="mt-3 overflow-hidden rounded-xl bg-black/50 px-2 py-1.5">
                <canvas ref={waveCanvasRef} className="block h-10 w-full" aria-hidden="true" />
              </div>

              {/* Crisp Visible Glowing Seek Bar */}
              <div className="mt-3 flex items-center gap-2.5">
                <span className="w-9 text-[10px] font-semibold tabular-nums text-white/65">
                  {fmtTime(currentTime)}
                </span>
                <div className="relative flex h-5 flex-1 items-center">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#b50710] via-[#e50914] to-[#ff4d5a] shadow-[0_0_10px_#e50914]"
                      style={{ width: `${Math.max(2, progressPct)}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.2}
                    value={progressPct}
                    onChange={onSeek}
                    aria-label="Перемотка"
                    className="s7-range absolute inset-0 h-5 w-full"
                  />
                </div>
                <span className="w-9 text-right text-[10px] font-semibold tabular-nums text-white/65">
                  {duration ? fmtTime(duration) : activeSnippet.durationLabel}
                </span>
              </div>

              {/* 1-Tap Live Sound FX Modes */}
              <div className="mt-3 grid grid-cols-4 gap-1.5">
                {SOUND_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applySoundPreset(p.id)}
                    className={`rounded-xl border py-1.5 text-[10px] font-extrabold tracking-[0.08em] transition active:scale-95 ${
                      soundPreset === p.id
                        ? "border-[#e50914] bg-[#e50914] text-white shadow-[0_0_14px_rgba(229,9,20,0.5)]"
                        : "border-white/10 bg-black/45 text-white/65 hover:border-[#e50914]/50 hover:text-white"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Action Row: Live Karaoke + 9:16 Story Card Generator */}
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() => setInlineLyricsOpen((o) => !o)}
                  className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.12em] text-white/85 hover:text-white"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e50914]" />
                  <span>{inlineLyricsOpen ? "СКРЫТЬ ТЕКСТ ↑" : "ЖИВОЙ ТЕКСТ ↓"}</span>
                </button>
                <button
                  type="button"
                  onClick={generateStoryCard}
                  disabled={generatingCard}
                  className="rounded-full border border-[#e50914]/65 bg-[#e50914]/15 px-3 py-1 text-[10px] font-extrabold tracking-[0.1em] text-[#ff5a66] transition hover:bg-[#e50914] hover:text-white"
                >
                  {generatingCard ? "РЕНДЕР..." : "СТОРИС 9:16 ↗"}
                </button>
              </div>

              {inlineLyricsOpen && (
                <div className="mt-2.5 max-h-40 space-y-2 overflow-y-auto rounded-2xl border border-white/10 bg-black/55 p-3 no-scrollbar">
                  {activeLines.length === 0 ? (
                    <p className="text-center text-xs text-white/50">
                      Для локального файла текст не загружен.
                    </p>
                  ) : (
                    activeLines.map((line, idx) => {
                      const isCurrent = idx === activeLineIdx;
                      const isPast = idx < activeLineIdx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => seekToPct(line.pct)}
                          className={`block w-full rounded-xl px-2.5 py-1.5 text-left transition-all duration-300 ${
                            isCurrent
                              ? "border-l-2 border-[#e50914] bg-[#e50914]/15 text-[13px] font-extrabold text-white"
                              : isPast
                                ? "text-xs font-medium text-white/35 hover:text-white/70"
                                : "text-xs font-semibold text-white/55 hover:text-white/85"
                          }`}
                        >
                          {line.text}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </section>

            {/* SWIPEABLE TEASER SNIPPETS STRIP (ONLY 3 SHORT TEASERS) */}
            <section>
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-[10px] font-extrabold tracking-[0.2em] text-white/60 uppercase">
                  ОТРЫВКИ · СКОРО РЕЛИЗ
                </span>
                <button
                  type="button"
                  onClick={() => switchTab("music")}
                  className="text-[10px] font-extrabold tracking-[0.12em] text-[#ff4d5a] hover:text-white"
                >
                  FX + ВСЕ ({SNIPPETS.length}) →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {SNIPPETS.map((t, idx) => {
                  const active = !customTrack && trackIdx === idx;
                  return (
                    <button
                      key={t.slug}
                      type="button"
                      onClick={() => (active ? togglePlay() : playSnippet(idx))}
                      className={`group relative overflow-hidden rounded-2xl border p-1.5 text-left transition active:scale-95 ${
                        active
                          ? "border-[#e50914] bg-[#1c080c] shadow-[0_0_20px_rgba(229,9,20,0.35)]"
                          : "border-white/10 bg-[#0d0d13] hover:border-[#e50914]/60"
                      }`}
                    >
                      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-black">
                        <img
                          src={t.cover}
                          alt={t.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div
                          className={`absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full ${
                            active && isPlaying ? "bg-[#e50914] text-white" : "bg-black/75 text-white"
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
                      <p className="mt-1.5 truncate text-[11px] font-bold text-white">{t.title}</p>
                      <p className="text-[9px] font-semibold text-white/45">{t.durationLabel} · ТИЗЕР</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* #8 DEBUT RELEASE PRE-SAVE / WAITLIST CARD */}
            <section className="s7-glass rounded-[24px] border border-[#e50914]/55 p-4">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#e50914]/20 px-2.5 py-0.5 text-[9px] font-extrabold tracking-[0.16em] text-[#ff5a66]">
                  PRE-SAVE · СПИСОК ПЕРВЫХ
                </span>
                <span className="text-[10px] font-bold text-white/50">ДЕБЮТ 2026</span>
              </div>
              <h2 className="mt-2 text-base font-black tracking-wide text-white">
                ПЕРВЫЙ ОФИЦИАЛЬНЫЙ РЕЛИЗ S7FAR
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-white/60">
                Треки ещё не вышли — оставь Telegram или Email, чтобы получить премьеру первым в момент дропа.
              </p>

              {waitlistDone ? (
                <div className="mt-3 rounded-xl border border-[#e50914]/50 bg-[#e50914]/15 px-3.5 py-2.5 text-center text-xs font-bold text-white">
                  Ты в списке первых. Также залетай в @safarhalliev!
                </div>
              ) : (
                <form onSubmit={handleWaitlist} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    required
                    value={waitlistContact}
                    onChange={(e) => setWaitlistContact(e.target.value)}
                    placeholder="@telegram или email"
                    className="flex-1 rounded-xl border border-white/15 bg-black/60 px-3 py-2.5 text-xs text-white placeholder:text-white/35 focus:border-[#e50914] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={waitlistSending}
                    className="s7-shimmer-btn shrink-0 rounded-xl bg-[#e50914] px-4 py-2.5 text-[11px] font-extrabold tracking-wider text-white"
                  >
                    {waitlistSending ? "..." : "ЖДУ"}
                  </button>
                </form>
              )}
            </section>

            {/* LUXURY VECTOR BENTO GRID (ZERO CHEAP EMOJIS) */}
            <section className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => switchTab("music")}
                className="s7-glass group flex flex-col justify-between rounded-[22px] border border-white/12 p-4 text-left transition hover:border-[#e50914] active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e50914]/45 bg-[#e50914]/15 text-[#ff4d5a]">
                    <IconSliders className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-extrabold tracking-wider text-white/45">LIVE DSP</span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-black tracking-wide text-white">STUDIO FX</p>
                  <p className="mt-0.5 text-[11px] text-white/55">Эквалайзер, Slowed, Bass</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchTab("videos")}
                className="s7-glass group flex flex-col justify-between rounded-[22px] border border-white/12 p-4 text-left transition hover:border-[#e50914] active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e50914]/45 bg-[#e50914]/15 text-[#ff4d5a]">
                    <IconFilm className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-extrabold tracking-wider text-white/45">{clips.length} REELS</span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-black tracking-wide text-white">ТИЗЕРЫ 9:16</p>
                  <p className="mt-0.5 text-[11px] text-white/55">Вертикальный кинотеатр</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchTab("wall")}
                className="s7-glass group flex flex-col justify-between rounded-[22px] border border-white/12 p-4 text-left transition hover:border-[#e50914] active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e50914]/45 bg-[#e50914]/15 text-[#ff4d5a]">
                    <IconFlame className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-extrabold tracking-wider text-[#ff4d5a]">LIVE</span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-black tracking-wide text-white">СТЕНА ФАНАТОВ</p>
                  <p className="mt-0.5 text-[11px] text-white/55">Поддержка и реакции</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchTab("more", "ai")}
                className="s7-glass group flex flex-col justify-between rounded-[22px] border border-white/12 p-4 text-left transition hover:border-[#e50914] active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e50914]/45 bg-[#e50914]/15 text-[#ff4d5a]">
                    <IconSpark className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-extrabold tracking-wider text-white/45">AI CHAT</span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-black tracking-wide text-white">S7FAR AI</p>
                  <p className="mt-0.5 text-[11px] text-white/55">Вопросы и навигация</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchTab("more", "photos")}
                className="s7-glass group flex flex-col justify-between rounded-[22px] border border-white/12 p-4 text-left transition hover:border-[#e50914] active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e50914]/45 bg-[#e50914]/15 text-[#ff4d5a]">
                    <IconCamera className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-extrabold tracking-wider text-white/45">{REAL_PHOTOS.length} ФОТО</span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-black tracking-wide text-white">ГАЛЕРЕЯ</p>
                  <p className="mt-0.5 text-[11px] text-white/55">Реальные кадры и студия</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchTab("more", "epk")}
                className="s7-glass group flex flex-col justify-between rounded-[22px] border border-white/12 p-4 text-left transition hover:border-[#e50914] active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e50914]/45 bg-[#e50914]/15 text-[#ff4d5a]">
                    <IconMail className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-extrabold tracking-wider text-white/45">BOOKING</span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-black tracking-wide text-white">EPK / ФИТЫ</p>
                  <p className="mt-0.5 text-[11px] text-white/55">Концерты, синк, пресса</p>
                </div>
              </button>
            </section>

            {/* v11 LIVE DEBUT RELEASE POLL */}
            <section className="s7-glass rounded-[24px] border border-[#e50914]/45 p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#ff4d5a]">
                    ГОЛОСОВАНИЕ ФАНАТОВ
                  </p>
                  <h3 className="mt-0.5 text-sm font-black tracking-wide text-white">
                    КАКОЙ ТИЗЕР ВЫПУСТИТЬ ПЕРВЫМ?
                  </h3>
                </div>
                <span className="rounded-full border border-white/12 bg-black/50 px-2.5 py-1 text-[10px] font-bold text-white/65">
                  {Object.values(pollVotes).reduce((a, b) => a + b, 0)} голосов
                </span>
              </div>
              <div className="space-y-2">
                {SNIPPETS.map((s) => {
                  const total = Math.max(
                    1,
                    Object.values(pollVotes).reduce((a, b) => a + b, 0)
                  );
                  const count = pollVotes[s.slug] || 0;
                  const pct = Math.round((count / total) * 100);
                  const picked = userVote === s.slug;
                  return (
                    <button
                      key={s.slug}
                      type="button"
                      onClick={() => castDebutVote(s.slug, s.title)}
                      className={`relative w-full overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition active:scale-[0.985] ${
                        picked
                          ? "border-[#e50914] bg-[#1a060a]"
                          : "border-white/10 bg-black/50 hover:border-[#e50914]/60"
                      }`}
                    >
                      <div
                        className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#e50914]/35 to-[#e50914]/10 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                      <div className="relative flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={s.cover}
                            alt={s.title}
                            className="h-8 w-8 rounded-lg object-cover border border-white/15"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-extrabold text-white">
                              {s.title}
                            </p>
                            <p className="text-[10px] text-white/55">
                              {picked ? "Твой выбор ✓" : s.bpm}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-black text-[#ff5a66]">{pct}%</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* v11 3D HOLOGRAPHIC VIP BACKSTAGE PASS CTA */}
            <button
              type="button"
              onClick={() => setVipOpen(true)}
              className="s7-shimmer-btn group relative flex w-full items-center justify-between overflow-hidden rounded-[22px] border border-[#e50914]/65 bg-gradient-to-r from-[#190509] via-[#0c0c12] to-[#1a0509] px-4 py-3.5 text-left transition hover:border-[#e50914] active:scale-[0.985]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#e50914]/70 bg-[#e50914]/20 text-[#ff4d5a]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M7 15h4" />
                    <path d="M15 15h2" />
                    <path d="M7 10h10" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-black tracking-[0.12em] text-white">
                    S7FAR VIP PASS · #{vipSerial.slice(-4)}
                  </p>
                  <p className="text-[10px] text-white/60">
                    Именная 3D-карта первой волны + скачать PNG
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#e50914]/60 bg-[#e50914]/20 px-3 py-1 text-[10px] font-extrabold text-[#ff5a66]">
                ОТКРЫТЬ
              </span>
            </button>

            {/* #3 INSTALLABLE PWA APP BANNER */}
            {!isStandalone && (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="s7-glass group flex w-full items-center justify-between rounded-[20px] border border-white/15 px-4 py-3 text-left transition hover:border-[#e50914] active:scale-[0.985]"
              >
                <div className="flex items-center gap-3">
                  <img
                    src="/icon-192.png"
                    alt="S7FAR App"
                    className="h-10 w-10 rounded-xl border border-[#e50914]/70 object-cover"
                  />
                  <div>
                    <p className="text-xs font-black tracking-[0.08em] text-white">
                      УСТАНОВИТЬ S7FAR НА ЭКРАН
                    </p>
                    <p className="text-[10px] text-white/55">
                      Как нативное приложение без браузера
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#e50914] px-3 py-1 text-[10px] font-extrabold tracking-wider text-white">
                  + APP
                </span>
              </button>
            )}

            {/* TELEGRAM HERO CTA */}
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noopener noreferrer"
              className="s7-shimmer-btn flex items-center justify-between rounded-[22px] border border-[#e50914] bg-gradient-to-r from-[#2c070c] via-[#17080b] to-[#0c0c10] px-4 py-4 shadow-[0_0_28px_rgba(229,9,20,0.28)] transition hover:shadow-[0_0_38px_rgba(229,9,20,0.48)] active:scale-[0.985]"
            >
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e50914] text-white shadow-[0_0_18px_rgba(229,9,20,0.7)]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21.9 4.2 18.7 19.4c-.2 1.1-.9 1.4-1.8.9l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.3-.1-.5-.6-.2l-11.2 7.1-4.8-1.5c-1-.3-1-1 .2-1.5l18.8-7.2c.9-.3 1.7.2 1.4 1.2z" />
                  </svg>
                </span>
                <div>
                  <p className="text-sm font-black tracking-[0.12em] text-white">
                    TELEGRAM @SAFARHALLIEV
                  </p>
                  <p className="text-[11px] text-white/65">
                    Премьера дебютного релиза и бэкстейдж
                  </p>
                </div>
              </div>
              <span className="text-xl font-bold text-[#ff4d5a]">→</span>
            </a>
          </div>
        )}

        {/* ================= TAB 2: SNIPPETS + LIVE STUDIO FX RACK ================= */}
        {tab === "music" && (
          <div className="s7-card-in space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black tracking-[0.14em] text-white">
                  ОТРЫВКИ И FX
                </h2>
                <p className="text-xs text-white/55">
                  Короткие тизеры · 3-полосный живой EQ
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-full border border-[#e50914] bg-[#e50914]/20 px-3.5 py-1.5 text-[10px] font-extrabold tracking-[0.12em] text-[#ff5a66] hover:bg-[#e50914] hover:text-white"
              >
                + СВОЙ MP3
              </button>
            </div>

            <section className="s7-glass rounded-[24px] border border-[#e50914]/55 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] font-black tracking-[0.18em] text-[#ff4d5a]">
                  S7FAR LIVE STUDIO FX
                </span>
                <div className="flex items-center gap-1.5">
                  {[0, 15, 30].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setSleepMin(m);
                        showToast(m ? `Таймер сна: ${m} мин` : "Таймер сна выкл");
                      }}
                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        sleepMin === m
                          ? "bg-[#e50914] text-white"
                          : "bg-white/10 text-white/60"
                      }`}
                    >
                      {m === 0 ? "SLEEP OFF" : `${m}M`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4 grid grid-cols-4 gap-1.5">
                {SOUND_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applySoundPreset(p.id)}
                    className={`rounded-xl border py-2 text-[10px] font-extrabold tracking-wider transition ${
                      soundPreset === p.id
                        ? "border-[#e50914] bg-[#e50914] text-white shadow-[0_0_16px_rgba(229,9,20,0.5)]"
                        : "border-white/10 bg-black/45 text-white/70 hover:border-[#e50914]/60"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {[
                  { label: "BASS (85 Hz)", val: eqBass, set: setEqBass },
                  { label: "VOCAL (2.4 kHz)", val: eqVocal, set: setEqVocal },
                  { label: "AIR (9.5 kHz)", val: eqAir, set: setEqAir },
                ].map((band) => (
                  <div key={band.label} className="flex items-center gap-3">
                    <span className="w-28 text-[10px] font-bold tracking-wider text-white/65">
                      {band.label}
                    </span>
                    <input
                      type="range"
                      min={-8}
                      max={10}
                      step={0.5}
                      value={band.val}
                      onChange={(e) => band.set(Number(e.target.value))}
                      className="s7-range h-2 flex-1 rounded-full bg-white/15"
                    />
                    <span className="w-10 text-right text-[10px] font-bold tabular-nums text-[#ff5a66]">
                      {band.val > 0 ? `+${band.val}` : band.val}dB
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <div className="space-y-2.5">
              {SNIPPETS.map((t, idx) => {
                const active = !customTrack && trackIdx === idx;
                const liked = !!likedSlugs[t.slug];
                const showLyrics = lyricsSlug === t.slug;
                return (
                  <div
                    key={t.slug}
                    className={`rounded-[22px] border p-3 transition ${
                      active
                        ? "border-[#e50914] bg-[#1a080c] shadow-[0_0_26px_rgba(229,9,20,0.24)]"
                        : "border-white/10 bg-[#0d0d13]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => (active ? togglePlay() : playSnippet(idx))}
                        className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black"
                      >
                        <img src={t.cover} alt={t.title} className="h-full w-full object-cover" />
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
                          <span className="rounded bg-[#e50914]/25 px-1.5 py-0.5 text-[9px] font-extrabold text-[#ff5a66]">
                            ОТРЫВОК
                          </span>
                          <span className="text-[10px] text-white/45">{t.durationLabel}</span>
                        </div>
                        <p className="mt-0.5 truncate text-sm font-extrabold text-white">
                          {t.title}
                        </p>
                        <p className="text-[11px] text-white/50">{t.bpm}</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleLike(t.slug)}
                          aria-label="Лайк"
                          className={`flex h-8 w-8 items-center justify-center rounded-full border transition active:scale-90 ${
                            liked
                              ? "border-[#e50914] bg-[#e50914]/25 text-[#ff4d5a]"
                              : "border-white/12 text-white/50 hover:text-white"
                          }`}
                        >
                          {liked ? "♥" : "♡"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setLyricsSlug(showLyrics ? null : t.slug)}
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                            showLyrics
                              ? "border-[#e50914] bg-[#e50914] text-white"
                              : "border-white/15 text-white/70"
                          }`}
                        >
                          ТЕКСТ
                        </button>
                      </div>
                    </div>

                    {showLyrics && (
                      <div className="mt-3 rounded-xl border border-white/10 bg-black/55 p-3 text-xs leading-relaxed whitespace-pre-line text-white/80">
                        {t.lyrics}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* v11 INTERACTIVE 808 PAD LAB (0 KB WEBAUDIO SYNTH) */}
              <section className="s7-glass rounded-[24px] border border-[#e50914]/50 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#ff4d5a]">
                      WEBAUDIO SYNTH · LIVE
                    </p>
                    <h3 className="text-sm font-black tracking-[0.1em] text-white">
                      S7FAR 808 PAD LAB
                    </h3>
                  </div>
                  <span className="rounded-full border border-white/12 bg-black/55 px-2.5 py-1 text-[9px] font-bold tracking-wider text-white/60">
                    ТАПАЙ В БИТ
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "sub808", label: "SUB 808", sub: "38 Hz" },
                    { id: "kick", label: "KICK", sub: "PUNCH" },
                    { id: "rim", label: "RIM", sub: "SNAP" },
                    { id: "hat", label: "HAT", sub: "TRAP" },
                    { id: "chord", label: "CHORD", sub: "D MINOR" },
                    { id: "drop", label: "SUB DROP", sub: "CINEMA" },
                  ].map((p) => {
                    const hit = activePad === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onPointerDown={() => triggerPad(p.id)}
                        className={`flex flex-col items-center justify-center rounded-2xl border py-4 transition active:scale-95 ${
                          hit
                            ? "s7-pad-hit border-[#e50914] bg-[#e50914]/35 text-white"
                            : "border-white/12 bg-gradient-to-b from-[#14141c] to-[#09090e] text-white/90 hover:border-[#e50914]/60"
                        }`}
                      >
                        <span className="text-[11px] font-black tracking-[0.12em]">
                          {p.label}
                        </span>
                        <span className="mt-1 text-[9px] font-bold tracking-widest text-[#ff5a66]">
                          {p.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <div className="rounded-2xl border border-white/10 bg-[#0d0d13] p-4 text-center">
                <p className="text-xs font-extrabold tracking-wider text-white">
                  ПОЛНЫЕ ТРЕКИ ЕЩЁ НЕ ВЫШЛИ
                </p>
                <p className="mt-1 text-[11px] text-white/55">
                  Новые утверждённые отрывки и дата дебютного релиза появятся первыми в Telegram.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: 9:16 REELS CINEMA ================= */}
        {tab === "videos" && (
          <div className="s7-card-in space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black tracking-[0.14em] text-white">
                  ТИЗЕРЫ 9:16
                </h2>
                <p className="text-xs text-white/55">
                  {clipIdx + 1} / {clips.length} · Свайпай влево или вправо
                </p>
              </div>
              <button
                type="button"
                onClick={() => setClipMuted((m) => !m)}
                className="rounded-full border border-[#e50914]/70 bg-[#e50914]/20 px-3 py-1.5 text-[10px] font-extrabold text-white"
              >
                {clipMuted ? "ЗВУК ВЫКЛ" : "ЗВУК ВКЛ"}
              </button>
            </div>

            <div
              className="s7-border-glow relative mx-auto aspect-[9/14.5] max-h-[60vh] w-full max-w-[310px] overflow-hidden rounded-[26px] border border-[#e50914]/70 bg-black"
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
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent p-3">
                <span className="rounded-full bg-[#e50914] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white">
                  {activeClip.lang} · {activeClip.durationSec}s
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setClipIdx((c) => (c - 1 + clips.length) % clips.length)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lg text-white hover:border-[#e50914]"
              >
                ‹
              </button>
              <p className="truncate text-center text-xs font-extrabold tracking-wide text-white">
                {activeClip.title}
              </p>
              <button
                type="button"
                onClick={() => setClipIdx((c) => (c + 1) % clips.length)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lg text-white hover:border-[#e50914]"
              >
                ›
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {clips.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setClipIdx(idx)}
                  className={`relative aspect-[9/14] overflow-hidden rounded-xl border transition ${
                    idx === clipIdx
                      ? "border-[#e50914] ring-2 ring-[#e50914]/55"
                      : "border-white/10 opacity-65 hover:opacity-100"
                  }`}
                >
                  <img src={c.poster} alt={c.title} className="h-full w-full object-cover" />
                  <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 text-[9px] font-bold text-white">
                    {idx + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: LIVE SUPABASE FAN WALL ================= */}
        {tab === "wall" && (
          <div className="s7-card-in space-y-4">
            <div>
              <h2 className="text-lg font-black tracking-[0.14em] text-white">
                СТЕНА ФАНАТОВ
              </h2>
              <p className="text-xs text-white/55">
                Живые сообщения и поддержка перед дебютом S7FAR
              </p>
            </div>

            <form
              onSubmit={handleFanSubmit}
              className="s7-glass space-y-3 rounded-[24px] border border-[#e50914]/50 p-4"
            >
              <div className="flex flex-wrap gap-1.5">
                {FAN_BADGES.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setFanTag(b)}
                    className={`rounded-full border px-3 py-1 text-[10px] font-extrabold transition ${
                      fanTag === b
                        ? "border-[#e50914] bg-[#e50914] text-white"
                        : "border-white/12 bg-black/45 text-white/70"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={fanName}
                onChange={(e) => setFanName(e.target.value)}
                placeholder="Твоё имя или город"
                className="w-full rounded-xl border border-white/12 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#e50914] focus:outline-none"
              />
              <textarea
                rows={2}
                required
                value={fanMessage}
                onChange={(e) => setFanMessage(e.target.value)}
                placeholder="Напиши, какой тизер зацепил больше всего..."
                className="w-full resize-none rounded-xl border border-white/12 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#e50914] focus:outline-none"
              />
              <button
                type="submit"
                disabled={fanSending}
                className="s7-shimmer-btn w-full rounded-xl bg-[#e50914] py-3 text-xs font-extrabold tracking-[0.16em] text-white shadow-[0_0_24px_rgba(229,9,20,0.45)] disabled:opacity-50"
              >
                {fanSending ? "ПУБЛИКАЦИЯ..." : "ОТПРАВИТЬ НА СТЕНУ"}
              </button>
            </form>

            <div className="space-y-2.5">
              {signals.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-white/10 bg-[#0d0d13]/90 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold tracking-wide text-[#ff5a66]">
                      {s.city}
                    </span>
                    <span className="text-[10px] text-white/35">LIVE</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-snug text-white/90">{s.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 5: MORE (PHOTOS / S7FAR AI / EPK) ================= */}
        {tab === "more" && (
          <div className="s7-card-in space-y-4">
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#0b0b10] p-1">
              {[
                { id: "photos" as MoreSubTab, label: "ФОТО" },
                { id: "ai" as MoreSubTab, label: "S7FAR AI" },
                { id: "epk" as MoreSubTab, label: "БУКИНГ" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMoreTab(m.id)}
                  className={`rounded-xl py-2.5 text-[11px] font-extrabold tracking-wider transition ${
                    moreTab === m.id
                      ? "bg-[#e50914] text-white shadow-[0_0_18px_rgba(229,9,20,0.5)]"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {moreTab === "photos" && (
              <div className="space-y-3">
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                  {[
                    { id: "all" as PhotoCat, label: "ВСЕ (10)" },
                    { id: "portrait" as PhotoCat, label: "ПОРТРЕТЫ" },
                    { id: "cover" as PhotoCat, label: "АРТ-КАДРЫ" },
                    { id: "studio" as PhotoCat, label: "СТУДИЯ" },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setPhotoCat(c.id)}
                      className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-extrabold tracking-wider ${
                        photoCat === c.id
                          ? "border-[#e50914] bg-[#e50914]/25 text-white"
                          : "border-white/12 bg-white/5 text-white/60"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {filteredPhotos.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setLightboxIdx(REAL_PHOTOS.findIndex((x) => x.id === p.id))
                      }
                      className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-black text-left transition hover:border-[#e50914] ${
                        idx === 0 ? "col-span-2 aspect-[16/10]" : "aspect-square"
                      }`}
                    >
                      <img
                        src={p.src}
                        alt={p.title}
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-3">
                        <p className="truncate text-xs font-bold text-white">{p.title}</p>
                        <p className="truncate text-[10px] text-white/60">{p.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {moreTab === "ai" && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {AI_QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendAiPrompt(q)}
                      className="rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/80 hover:border-[#e50914] hover:text-white"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <div className="s7-glass space-y-3 rounded-[24px] border border-white/12 p-4">
                  <div className="no-scrollbar max-h-[42vh] space-y-2.5 overflow-y-auto">
                    {aiMessages.map((m, i) => (
                      <div
                        key={i}
                        className={`flex flex-col ${
                          m.role === "user" ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                            m.role === "user"
                              ? "bg-[#e50914] text-white"
                              : "border border-white/10 bg-black/60 text-white/90"
                          }`}
                        >
                          {m.text}
                          {m.role === "ai" &&
                            typeof m.trackIndex === "number" &&
                            SNIPPETS[m.trackIndex] && (
                              <button
                                type="button"
                                onClick={() => playSnippet(m.trackIndex!)}
                                className="mt-2.5 flex w-full items-center justify-between rounded-xl border border-[#e50914]/65 bg-[#e50914]/20 px-3 py-2 text-[11px] font-extrabold text-white hover:bg-[#e50914]"
                              >
                                <span>▶ {SNIPPETS[m.trackIndex].title}</span>
                                <span>{SNIPPETS[m.trackIndex].durationLabel}</span>
                              </button>
                            )}
                        </div>
                      </div>
                    ))}
                    {aiLoading && (
                      <p className="animate-pulse text-xs text-[#ff5a66]">S7FAR AI печатает...</p>
                    )}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendAiPrompt();
                    }}
                    className="flex gap-2 border-t border-white/10 pt-2"
                  >
                    <input
                      type="text"
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      placeholder="Спроси про релиз, тизеры или фиты..."
                      className="flex-1 rounded-xl border border-white/12 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#e50914] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={aiLoading}
                      className="rounded-xl bg-[#e50914] px-4 py-2.5 text-xs font-extrabold text-white"
                    >
                      →
                    </button>
                  </form>
                </div>
              </div>
            )}

            {moreTab === "epk" && (
              <div className="space-y-4">
                <div className="s7-glass rounded-[24px] border border-white/12 p-4">
                  <div className="flex items-center gap-3.5">
                    <img
                      src="/media/real/studio_s7far.webp"
                      alt="S7FAR Studio"
                      className="h-16 w-16 rounded-2xl border border-[#e50914]/60 object-cover"
                    />
                    <div>
                      <p className="text-sm font-black tracking-[0.1em] text-white">
                        S7FAR · ДМИТРИЙ САФАРГАЛИЕВ
                      </p>
                      <p className="mt-1 text-xs text-white/65">
                        Артист · Продюсер · Готовит дебютный релиз
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(PRESS_BIO_TEXT);
                        showToast("Пресс-био скопировано");
                      } catch {
                        showToast("Био готово");
                      }
                    }}
                    className="mt-3 w-full rounded-xl border border-white/15 bg-white/5 py-2 text-[11px] font-bold tracking-wider text-white/85 hover:border-[#e50914]"
                  >
                    СКОПИРОВАТЬ ПРЕСС-БИО (EPK)
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href="https://t.me/safarhalliev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-[#e50914] bg-[#e50914]/20 py-3 text-center text-xs font-extrabold tracking-wider text-white hover:bg-[#e50914]"
                  >
                    @SAFARHALLIEV
                  </a>
                  <a
                    href="https://t.me/safarhalliev_music"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-white/15 bg-white/5 py-3 text-center text-xs font-extrabold tracking-wider text-white hover:border-[#e50914]"
                  >
                    MUSIC CHANNEL
                  </a>
                </div>

                <form
                  onSubmit={handleBooking}
                  className="s7-glass space-y-3 rounded-[24px] border border-white/12 p-4"
                >
                  <div className="flex flex-wrap gap-1.5">
                    {INQUIRY_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setInquiryType(t)}
                        className={`rounded-full border px-3 py-1 text-[10px] font-extrabold ${
                          inquiryType === t
                            ? "border-[#e50914] bg-[#e50914] text-white"
                            : "border-white/12 bg-black/45 text-white/65"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    required
                    value={bookName}
                    onChange={(e) => setBookName(e.target.value)}
                    placeholder="Ваше имя или проект"
                    className="w-full rounded-xl border border-white/12 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#e50914] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={bookContact}
                    onChange={(e) => setBookContact(e.target.value)}
                    placeholder="Telegram (@username) или Email"
                    className="w-full rounded-xl border border-white/12 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#e50914] focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    value={bookBrief}
                    onChange={(e) => setBookBrief(e.target.value)}
                    placeholder="Детали предложения, даты или задача..."
                    className="w-full resize-none rounded-xl border border-white/12 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#e50914] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={bookSending}
                    className="s7-shimmer-btn w-full rounded-xl bg-[#e50914] py-3.5 text-xs font-extrabold tracking-[0.16em] text-white shadow-[0_0_24px_rgba(229,9,20,0.45)] disabled:opacity-50"
                  >
                    {bookSending ? "ОТПРАВКА..." : "ОТПРАВИТЬ ЗАЯВКУ"}
                  </button>
                  {bookSentMsg && (
                    <p className="text-center text-xs font-semibold text-[#ff6b74]">
                      {bookSentMsg}
                    </p>
                  )}
                </form>
              </div>
            )}
          </div>
        )}
      </main>

      {/* PERSISTENT FLOATING MINI-PLAYER */}
      {tab !== "home" && (
        <div className="fixed inset-x-0 bottom-[74px] z-30 mx-auto w-full max-w-[460px] px-3">
          <div className="s7-glass flex items-center gap-3 rounded-2xl border border-[#e50914]/65 px-3 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.85)]">
            <button
              type="button"
              onClick={() => setPlayerExpanded(true)}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
            >
              <img
                src={currentCover}
                alt={currentTitle}
                className={`h-10 w-10 rounded-full border border-[#e50914]/70 object-cover ${
                  isPlaying ? "s7-spin-slow" : "s7-spin-paused"
                }`}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-white">{currentTitle}</p>
                <p className="text-[10px] text-white/55">
                  {fmtTime(currentTime)} / {duration ? fmtTime(duration) : activeSnippet.durationLabel}
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e50914] text-white shadow-[0_0_16px_rgba(229,9,20,0.6)]"
            >
              {isPlaying ? "❚❚" : "▶"}
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM FLOATING GLASS NAVIGATION DOCK (CRISP VECTOR SVGs) */}
      <nav
        aria-label="Нижняя навигация"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#06060a]/92 backdrop-blur-2xl"
      >
        <div className="mx-auto grid h-16 w-full max-w-[460px] grid-cols-5 items-center px-2">
          {[
            { id: "home" as MainTab, label: "Главная", icon: <IconHome className="h-[18px] w-[18px]" /> },
            { id: "music" as MainTab, label: "Отрывки", icon: <IconSliders className="h-[18px] w-[18px]" /> },
            { id: "videos" as MainTab, label: "Клипы", icon: <IconFilm className="h-[18px] w-[18px]" /> },
            { id: "wall" as MainTab, label: "Стена", icon: <IconFlame className="h-[18px] w-[18px]" /> },
            { id: "more" as MainTab, label: "Ещё", icon: <IconSpark className="h-[18px] w-[18px]" /> },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 py-1 transition active:scale-90 ${
                  active ? "text-white" : "text-white/45 hover:text-white/80"
                }`}
              >
                {active && (
                  <span className="absolute -top-1 h-1 w-7 rounded-full bg-[#e50914] shadow-[0_0_12px_#e50914]" />
                )}
                <span className={active ? "text-[#ff4d5a]" : ""}>{item.icon}</span>
                <span className="text-[10px] font-bold tracking-wide">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* FULLSCREEN CINEMA VINYL PLAYER WITH #7 64-RAY 3D AUDIO HALO */}
      {playerExpanded && (
        <div className="s7-fade-in fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#050507]">
          <div className="pointer-events-none absolute inset-0 opacity-35">
            <img
              src={currentCover}
              alt=""
              className="h-full w-full scale-125 object-cover blur-3xl"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-[#180509]/80 to-[#050507]" />
          </div>

          <div className="relative z-10 mx-auto flex h-full w-full max-w-[460px] flex-col px-5 pb-8 pt-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setPlayerExpanded(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white"
              >
                ↓
              </button>
              <span className="text-[11px] font-black tracking-[0.22em] text-white/75">
                S7FAR · TEASER PLAYER
              </span>
              <button
                type="button"
                onClick={() => setExpandedLyrics((x) => !x)}
                className={`rounded-full border px-3 py-1.5 text-[10px] font-extrabold ${
                  expandedLyrics
                    ? "border-[#e50914] bg-[#e50914] text-white"
                    : "border-white/15 bg-black/50 text-white/80"
                }`}
              >
                ТЕКСТ
              </button>
            </div>

            {/* #7 64-Ray Audio-Reactive Halo + Spinning Vinyl OR Live Karaoke */}
            <div className="my-auto flex flex-col items-center justify-center py-2">
              {expandedLyrics ? (
                <div className="s7-glass no-scrollbar max-h-[40vh] w-full space-y-2.5 overflow-y-auto rounded-[24px] border border-white/12 p-4">
                  {activeLines.length === 0 ? (
                    <p className="text-center text-sm text-white/60">
                      Локальный файл — текст недоступен.
                    </p>
                  ) : (
                    activeLines.map((line, idx) => {
                      const isCurrent = idx === activeLineIdx;
                      const isPast = idx < activeLineIdx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => seekToPct(line.pct)}
                          className={`block w-full rounded-xl px-3 py-2 text-center transition-all duration-300 ${
                            isCurrent
                              ? "scale-[1.03] bg-[#e50914]/20 text-base font-black text-white shadow-[0_0_24px_rgba(229,9,20,0.3)]"
                              : isPast
                                ? "text-xs font-medium text-white/35"
                                : "text-sm font-semibold text-white/55"
                          }`}
                        >
                          {line.text}
                        </button>
                      );
                    })
                  )}
                </div>
              ) : (
                <div className="relative flex h-72 w-72 items-center justify-center">
                  {/* 64-Ray Circular FFT Spectrum Canvas */}
                  <canvas
                    ref={haloCanvasRef}
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  />
                  {/* Spinning Vinyl */}
                  <div
                    className={`relative h-48 w-48 overflow-hidden rounded-full border-4 border-[#181820] shadow-[0_0_55px_rgba(229,9,20,0.45)] ${
                      isPlaying ? "s7-spin-slow" : "s7-spin-paused"
                    }`}
                  >
                    <img
                      src={currentCover}
                      alt={currentTitle}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/20" />
                    <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#e50914] bg-[#050507]" />
                  </div>
                </div>
              )}

              <div className="mt-3 w-full text-center">
                <h3 className="truncate text-xl font-black tracking-wide text-white">
                  {currentTitle}
                </h3>
                <p className="mt-1 text-xs tracking-[0.14em] text-white/60">{currentSub}</p>
              </div>
            </div>

            {/* Seek Bar */}
            <div className="flex items-center gap-2.5">
              <span className="w-9 text-[11px] tabular-nums text-white/60">
                {fmtTime(currentTime)}
              </span>
              <div className="relative flex h-5 flex-1 items-center">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#b50710] to-[#ff4d5a]"
                    style={{ width: `${Math.max(2, progressPct)}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.2}
                  value={progressPct}
                  onChange={onSeek}
                  className="s7-range absolute inset-0 h-5 w-full"
                />
              </div>
              <span className="w-9 text-right text-[11px] tabular-nums text-white/60">
                {duration ? fmtTime(duration) : activeSnippet.durationLabel}
              </span>
            </div>

            {/* Transport */}
            <div className="mt-4 flex items-center justify-between px-3">
              <button
                type="button"
                onClick={() => setIsRepeat((r) => !r)}
                className={`text-sm font-bold ${isRepeat ? "text-[#ff4d5a]" : "text-white/45"}`}
              >
                ↻
              </button>
              <button
                type="button"
                onClick={() => playSnippet(trackIdx - 1)}
                className="text-2xl text-white/85 active:scale-90"
              >
                ⏮
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e50914] text-2xl text-white shadow-[0_0_34px_rgba(229,9,20,0.7)] active:scale-95"
              >
                {isPlaying ? "❚❚" : "▶"}
              </button>
              <button
                type="button"
                onClick={() => playSnippet(trackIdx + 1)}
                className="text-2xl text-white/85 active:scale-90"
              >
                ⏭
              </button>
              <button
                type="button"
                onClick={generateStoryCard}
                className="rounded-full border border-[#e50914]/65 px-2.5 py-1 text-[10px] font-extrabold text-[#ff5a66]"
              >
                9:16
              </button>
            </div>

            {/* Sound FX Strip */}
            <div className="mt-5 grid grid-cols-4 gap-1.5">
              {SOUND_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applySoundPreset(p.id)}
                  className={`rounded-xl border py-2 text-[10px] font-extrabold ${
                    soundPreset === p.id
                      ? "border-[#e50914] bg-[#e50914] text-white"
                      : "border-white/12 bg-black/50 text-white/65"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* #1 FULLSCREEN STORIES VIEWER */}
      {activeStoryIdx !== null && STORIES[activeStoryIdx] && (
        <div className="s7-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black">
          <div className="relative h-full max-h-[96vh] w-full max-w-[440px] overflow-hidden bg-[#050507] sm:rounded-[28px] sm:border sm:border-white/15">
            {/* Top Progress Segments */}
            <div className="absolute inset-x-3 top-3 z-20 flex gap-1.5">
              {STORIES.map((s, idx) => (
                <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
                  <div
                    className={`h-full rounded-full bg-[#e50914] transition-all duration-300 ${
                      idx <= activeStoryIdx ? "w-full" : "w-0"
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="absolute inset-x-4 top-7 z-20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/media/real/hero_s7far.webp"
                  alt="S7FAR"
                  className="h-8 w-8 rounded-full border border-[#e50914] object-cover object-top"
                />
                <span className="text-xs font-black tracking-[0.14em] text-white drop-shadow">
                  {STORIES[activeStoryIdx].title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveStoryIdx(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
              >
                ✕
              </button>
            </div>

            {/* Story Media */}
            {STORIES[activeStoryIdx].mediaType === "video" ? (
              <video
                key={STORIES[activeStoryIdx].mediaSrc}
                src={STORIES[activeStoryIdx].mediaSrc}
                autoPlay
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={STORIES[activeStoryIdx].mediaSrc}
                alt={STORIES[activeStoryIdx].title}
                className="h-full w-full object-cover object-top"
              />
            )}

            {/* Tap Left / Right Zones */}
            <div className="absolute inset-y-20 inset-x-0 z-10 flex">
              <button
                type="button"
                aria-label="Предыдущая сторис"
                onClick={() =>
                  setActiveStoryIdx((i) =>
                    i === null ? null : i > 0 ? i - 1 : STORIES.length - 1
                  )
                }
                className="h-full w-1/3"
              />
              <button
                type="button"
                aria-label="Следующая сторис"
                onClick={() =>
                  setActiveStoryIdx((i) =>
                    i === null ? null : i < STORIES.length - 1 ? i + 1 : null
                  )
                }
                className="h-full w-2/3"
              />
            </div>

            {/* Caption */}
            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-6">
              <p className="text-sm font-bold text-white">{STORIES[activeStoryIdx].caption}</p>
              <a
                href="https://t.me/safarhalliev"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block rounded-full bg-[#e50914] px-4 py-2 text-[11px] font-extrabold tracking-wider text-white"
              >
                ОТКРЫТЬ @SAFARHALLIEV →
              </a>
            </div>
          </div>
        </div>
      )}

      {/* #5 GENERATED 9:16 SHARE STORY CARD MODAL */}
      {shareCardUrl && (
        <div
          className="s7-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setShareCardUrl(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="s7-sheet-up flex w-full max-w-[360px] flex-col items-center rounded-[26px] border border-[#e50914]/65 bg-[#09090d] p-4"
          >
            <div className="mb-3 flex w-full items-center justify-between">
              <span className="text-xs font-black tracking-[0.16em] text-white">
                КАРТОЧКА ДЛЯ СТОРИС 9:16
              </span>
              <button
                type="button"
                onClick={() => setShareCardUrl(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white"
              >
                ✕
              </button>
            </div>
            <img
              src={shareCardUrl}
              alt="S7FAR Story Card"
              className="max-h-[58vh] rounded-2xl border border-white/12 object-contain"
            />
            <div className="mt-4 flex w-full gap-2">
              <a
                href={shareCardUrl}
                download={`S7FAR_${activeSnippet.slug}_9x16.png`}
                className="flex-1 rounded-xl bg-[#e50914] py-3 text-center text-xs font-extrabold tracking-wider text-white"
              >
                СКАЧАТЬ PNG
              </a>
              <button
                type="button"
                onClick={() => handleShare(`S7FAR — ${currentTitle}`)}
                className="rounded-xl border border-white/15 px-4 py-3 text-xs font-bold text-white"
              >
                ССЫЛКА
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SLIDE-OVER MEGA MENU DRAWER */}
      {menuOpen && (
        <div className="s7-fade-in fixed inset-0 z-50 flex bg-black/80 backdrop-blur-sm">
          <div className="flex h-full w-[305px] max-w-[85vw] flex-col border-r border-white/10 bg-[#08080c] p-5 shadow-[24px_0_60px_rgba(0,0,0,0.9)]">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/media/real/hero_s7far.webp"
                  alt="S7FAR"
                  className="h-11 w-11 rounded-full border-2 border-[#e50914] object-cover object-top"
                />
                <div>
                  <p className="text-sm font-black tracking-[0.2em] text-white">S7FAR</p>
                  <p className="text-[10px] tracking-[0.14em] text-white/50">CINEMA PORTAL v11</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-white/75"
              >
                ✕
              </button>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-[10px] font-extrabold tracking-[0.18em] text-white/45">
                РЕЖИМ СВЕТА
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(["crimson", "pulse", "noir"] as VisualVibe[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVibe(v)}
                    className={`rounded-xl border py-1.5 text-[10px] font-extrabold uppercase ${
                      vibe === v
                        ? "border-[#e50914] bg-[#e50914] text-white"
                        : "border-white/10 bg-white/5 text-white/60"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="no-scrollbar mt-4 flex flex-col gap-1.5 overflow-y-auto">
              {[
                { label: "Главная", fn: () => switchTab("home") },
                { label: `Отрывки + Studio FX (${SNIPPETS.length})`, fn: () => switchTab("music") },
                { label: `Тизеры 9:16 (${clips.length})`, fn: () => switchTab("videos") },
                { label: "Стена фанатов (LIVE)", fn: () => switchTab("wall") },
                { label: `Фото и студия (${REAL_PHOTOS.length})`, fn: () => switchTab("more", "photos") },
                { label: "S7FAR AI Ассистент", fn: () => switchTab("more", "ai") },
                { label: "EPK / Букинг и фиты", fn: () => switchTab("more", "epk") },
                { label: "Сделать сторис-карточку 9:16", fn: () => { setMenuOpen(false); generateStoryCard(); } },
                { label: "Получить S7FAR VIP Pass (3D PNG)", fn: () => { setMenuOpen(false); setVipOpen(true); } },
                { label: "Установить как приложение (PWA)", fn: () => { setMenuOpen(false); handleInstallPwa(); } },
                { label: "Повторить интро-заставку", fn: replayIntro },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.fn}
                  className="rounded-xl border border-white/5 bg-white/[0.03] px-3.5 py-2.5 text-left text-xs font-bold text-white/90 transition hover:border-[#e50914]/65 hover:bg-[#1a080c]"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mt-auto space-y-2.5 border-t border-white/10 pt-4">
              <a
                href="https://t.me/safarhalliev"
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl bg-[#e50914] py-2.5 text-center text-xs font-extrabold tracking-[0.14em] text-white"
              >
                TELEGRAM @SAFARHALLIEV
              </a>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMenuOpen(false)} />
        </div>
      )}

      {/* FULLSCREEN PHOTO LIGHTBOX */}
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
                className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-bold text-white/85 hover:border-[#e50914]"
              >
                СКАЧАТЬ
              </a>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white"
              >
                ✕
              </button>
            </div>
          </div>

          <img
            src={REAL_PHOTOS[lightboxIdx].src}
            alt={REAL_PHOTOS[lightboxIdx].title}
            className="max-h-[72vh] w-full max-w-[440px] rounded-2xl border border-white/12 object-contain"
          />

          <div className="mt-4 flex w-full max-w-[440px] items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx - 1 + REAL_PHOTOS.length) % REAL_PHOTOS.length)
              }
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lg text-white"
            >
              ‹
            </button>
            <div className="text-center">
              <p className="text-sm font-bold text-white">{REAL_PHOTOS[lightboxIdx].title}</p>
              <p className="text-[11px] text-white/55">{REAL_PHOTOS[lightboxIdx].sub}</p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % REAL_PHOTOS.length)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lg text-white"
            >
              ›
            </button>
          </div>
        </div>
      )}

      {/* v11 3D HOLOGRAPHIC S7FAR VIP PASS MODAL (s7v11_vip_pass) */}
      {vipOpen && (
        <div
          className="s7-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-lg"
          onClick={() => setVipOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="s7-sheet-up w-full max-w-[380px] space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-black tracking-[0.2em] text-[#ff4d5a]">
                S7FAR VIP BACKSTAGE PASS
              </p>
              <button
                type="button"
                onClick={() => setVipOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white"
              >
                ✕
              </button>
            </div>

            <div
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width;
                const y = (e.clientY - r.top) / r.height;
                setVipTilt({
                  rx: (0.5 - y) * 16,
                  ry: (x - 0.5) * 16,
                  gx: Math.round(x * 100),
                  gy: Math.round(y * 100),
                });
              }}
              onPointerLeave={() => setVipTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
              style={{
                transform: `perspective(900px) rotateX(${vipTilt.rx}deg) rotateY(${vipTilt.ry}deg)`,
                transition: "transform 0.14s ease-out",
              }}
              className="relative overflow-hidden rounded-[26px] border border-[#e50914]/75 bg-gradient-to-br from-[#140407] via-[#09090d] to-[#1a0509] p-4 shadow-[0_0_50px_rgba(229,9,20,0.35)]"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                  background: `radial-gradient(circle at ${vipTilt.gx}% ${vipTilt.gy}%, rgba(255,255,255,0.18) 0%, rgba(229,9,20,0.16) 30%, transparent 65%)`,
                }}
              />
              <div className="relative">
                <div className="flex items-center justify-between text-[9px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                  <span>PRE-DEBUT ACCESS</span>
                  <span>FIRST WAVE</span>
                </div>

                <div className="relative mt-3 aspect-[4/3.6] overflow-hidden rounded-2xl border border-white/15">
                  <img
                    src="/media/real/hero_s7far.webp"
                    alt="S7FAR VIP"
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                  <div className="absolute inset-x-3 bottom-3 flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-black tracking-[0.14em] text-white">S7FAR</p>
                      <p className="text-[10px] font-bold tracking-[0.18em] text-white/65">
                        SAFARHALLIEV
                      </p>
                    </div>
                    <span className="rounded-lg border border-[#e50914]/70 bg-black/75 px-2.5 py-1 font-mono text-[10px] font-bold text-[#ff5a66]">
                      {vipSerial}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.18em] text-white/45">
                      ВЛАДЕЛЕЦ КАРТЫ
                    </p>
                    <p className="text-sm font-black tracking-wider text-white uppercase">
                      {vipName.trim() || "FIRST LISTENER"}
                    </p>
                  </div>
                  <div className="flex items-end gap-[2px] opacity-75">
                    {[18, 12, 22, 14, 24, 10, 20, 16, 24, 12, 18].map((h, i) => (
                      <span
                        key={i}
                        style={{ height: `${h}px` }}
                        className="w-[2px] rounded-full bg-white"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <input
              type="text"
              maxLength={22}
              value={vipName}
              onChange={(e) => setVipName(e.target.value)}
              placeholder="Введи свой ник (например, @alex)"
              className="w-full rounded-xl border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none"
            />

            <button
              type="button"
              onClick={downloadVipPass}
              className="s7-shimmer-btn w-full rounded-xl bg-[#e50914] py-3.5 text-xs font-extrabold tracking-[0.16em] text-white shadow-[0_0_28px_rgba(229,9,20,0.55)] active:scale-95"
            >
              СКАЧАТЬ VIP PASS (PNG)
            </button>
          </div>
        </div>
      )}

      {/* #3 PWA INSTALL MODAL */}
      {pwaModalOpen && (
        <div
          className="s7-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-4 backdrop-blur-md sm:items-center"
          onClick={() => setPwaModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="s7-sheet-up w-full max-w-[400px] rounded-[26px] border border-[#e50914]/65 bg-[#09090d] p-5 shadow-[0_0_45px_rgba(229,9,20,0.3)]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src="/icon-192.png"
                  alt="S7FAR"
                  className="h-11 w-11 rounded-xl border border-[#e50914]"
                />
                <div>
                  <p className="text-sm font-black tracking-[0.12em] text-white">
                    УСТАНОВИТЬ S7FAR
                  </p>
                  <p className="text-[11px] text-white/55">На рабочий стол за 5 секунд</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPwaModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/75"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-white/80">
              <div className="rounded-xl border border-white/10 bg-black/50 p-3">
                <p className="font-extrabold text-[#ff4d5a]">Android (Chrome)</p>
                <p className="mt-1">
                  Нажми <b>⋮</b> в правом верхнем углу браузера → <b>«Установить приложение»</b> или <b>«Добавить на гл. экран»</b>.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/50 p-3">
                <p className="font-extrabold text-[#ff4d5a]">iPhone (Safari)</p>
                <p className="mt-1">
                  Нажми <b>«Поделиться» (↑)</b> внизу → <b>«На экран «Домой»»</b> → <b>Добавить</b>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPwaModalOpen(false)}
              className="mt-4 w-full rounded-xl bg-[#e50914] py-3 text-xs font-extrabold tracking-[0.16em] text-white"
            >
              ПОНЯТНО
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
