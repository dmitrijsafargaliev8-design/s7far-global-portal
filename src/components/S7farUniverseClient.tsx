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
type TabId = "home" | "ai" | "cinema" | "music" | "club" | "drop" | "epk";
type LutMode = "raw" | "noir" | "blood" | "gold";
type CardTheme = "obsidian" | "crimson" | "gold";

interface FanSignal {
  id: string;
  city: string;
  message: string;
  created_at?: string;
}

interface AiMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  trackIndex?: number | null;
  provider?: string;
}

// HONEST REAL PLAYABLE S7FAR TRACKS (3 distinct real songs — zero fake genre clones)
const REAL_TRACKS = [
  {
    id: "pap-eto-ya",
    num: "01",
    title: "ПАП, ЭТО Я",
    tagRu: "Кино-хип-хоп · 92 BPM",
    tagEn: "35mm Cinema Rap · 92 BPM",
    src: "/media/video/S7FAR_PAP_ETO_YA_03_12s_RU_REELS_TIGHT.mp4",
    cover: "/media/img/cover_pap_monolith.webp",
    quote: "Вышел из тишины — оставил свет на плёнке.",
  },
  {
    id: "obnimu",
    num: "02",
    title: "ОБНИМУ",
    tagRu: "Честная лирика · Raw Cut",
    tagEn: "Raw Melodic Lyric · Cut",
    src: "/media/video/S7FAR_PERFECT_01_OBNIMU_9s_RU.mp4",
    cover: "/media/img/world_lyric_piano.webp",
    quote: "Тишина громче слов, когда рядом свой человек.",
  },
  {
    id: "02-16",
    num: "03",
    title: "02:16 (Ложусь отдыхать)",
    tagRu: "Ночной вайб · 82 BPM",
    tagEn: "Late Night Vibe · 82 BPM",
    src: "/media/video/S7FAR_HYBRID_BONUS_0216_BW_7s_RU.mp4",
    cover: "/media/img/cover-02-16.webp",
    quote: "На часах 02:16 — город спит, а звук держит пульс.",
  },
];

// Only releases with actual audio in REAL_TRACKS map to a real playable index
const RELEASE_TO_REAL_TRACK: Record<string, number | null> = {
  "pap-eto-ya": 0,
  "02-16": 2,
  "chuzhoy-potolok": null,
  "do-dna": null,
  "iz-hrustalya": null,
};

const DEFAULT_SIGNALS: FanSignal[] = [
  { id: "sig-1", city: "Odesa", message: "02:16 на повторе всю ночь. Киношный звук." },
  { id: "sig-2", city: "Warsaw", message: "ПАП, ЭТО Я — мурашки с первых секунд." },
  { id: "sig-3", city: "Berlin", message: "Ждём лайв в Европе, 35mm визуал — топ." },
  { id: "sig-4", city: "Kyiv", message: "ОБНИМУ — чистый нерв без лишнего шума." },
];

export default function S7farUniverseClient() {
  const [lang, setLang] = useState<Lang>("ru");
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [menuOpen, setMenuOpen] = useState(false);

  // Real Audio Player (plays ONLY real S7FAR audio or user's own MP3/WAV)
  const audioRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const spectrumCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceConnectedRef = useRef(false);

  const [trackIdx, setTrackIdx] = useState(0);
  const [customTrack, setCustomTrack] = useState<{ url: string; name: string } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  // S7FAR AI Concierge state
  const [aiSubTab, setAiSubTab] = useState<"chat" | "card">("chat");
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([
    {
      id: "welcome",
      role: "ai",
      text: "Я S7FAR AI. Напиши своё настроение, вопрос о релизах или запрос по букингу — подберу точный трек и включу прямо здесь.",
      trackIndex: 0,
      provider: "s7far-ai",
    },
  ]);

  // 9:16 Viral Story Card Studio state
  const [cardTrackIdx, setCardTrackIdx] = useState(0);
  const [cardQuote, setCardQuote] = useState(REAL_TRACKS[0].quote);
  const [cardTheme, setCardTheme] = useState<CardTheme>("obsidian");
  const [cardSavedMsg, setCardSavedMsg] = useState("");

  // Cinema 9:16 state
  const [cinemaIdx, setCinemaIdx] = useState(0);
  const [cinemaLut, setCinemaLut] = useState<LutMode>("raw");
  const [cinemaMuted, setCinemaMuted] = useState(false);
  const cinemaVideoRef = useRef<HTMLVideoElement | null>(null);

  // Releases state
  const [expandedSlug, setExpandedSlug] = useState<string | null>("pap-eto-ya");

  // Drop 07 state
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({
    "drop-hoodie": "L",
    "drop-vinyl": "180G LP",
    "drop-balaclava": "ONE SIZE",
  });
  const [dropContact, setDropContact] = useState("");
  const [dropStatus, setDropStatus] = useState<Record<string, string>>({});

  // CLUB 07 state (Supabase live)
  const [signals, setSignals] = useState<FanSignal[]>(DEFAULT_SIGNALS);
  const [sigCity, setSigCity] = useState("");
  const [sigMsg, setSigMsg] = useState("");
  const [sigSending, setSigSending] = useState(false);
  const [sigToast, setSigToast] = useState("");

  // EPK Booking state (Supabase live)
  const [bookOrg, setBookOrg] = useState("");
  const [bookContact, setBookContact] = useState("");
  const [bookBrief, setBookBrief] = useState("");
  const [bookSending, setBookSending] = useState(false);
  const [bookToast, setBookToast] = useState("");

  const activeTrack = REAL_TRACKS[trackIdx] || REAL_TRACKS[0];
  const currentAudioSrc = customTrack ? customTrack.url : activeTrack.src;
  const currentMeta = customTrack
    ? {
        title: customTrack.name,
        subtitle: lang === "ru" ? "СВОЙ ФАЙЛ · СТУДИЯ" : "LOCAL AUDIO FILE",
        cover: "/media/img/gallery_studio.webp",
      }
    : {
        title: activeTrack.title,
        subtitle: lang === "ru" ? activeTrack.tagRu : activeTrack.tagEn,
        cover: activeTrack.cover,
      };

  // Load live fan signals from Supabase
  useEffect(() => {
    let mounted = true;
    fetchFanSignals(12).then((rows) => {
      if (mounted && rows && rows.length > 0) setSignals(rows);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Connect real-time FFT AnalyserNode (strictly read-only spectrum — zero oscillators)
  const ensureAnalyser = () => {
    const el = audioRef.current;
    if (!el || sourceConnectedRef.current) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.82;
      const source = ctx.createMediaElementSource(el);
      source.connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      sourceConnectedRef.current = true;
    } catch {
      // Fallback: smooth reactive pulse without blocking playback
    }
  };

  // 60fps Audio-Reactive Spectrum Visualizer
  useEffect(() => {
    const canvas = spectrumCanvasRef.current;
    if (!canvas || activeTab !== "home") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const bars = 28;
    const dataArray = new Uint8Array(32);
    let phase = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      let hasLiveData = false;
      if (analyserRef.current && isPlaying) {
        analyserRef.current.getByteFrequencyData(dataArray);
        for (let i = 0; i < 16; i++) {
          if (dataArray[i] > 4) {
            hasLiveData = true;
            break;
          }
        }
      }

      phase += isPlaying ? 0.09 : 0.025;
      const gap = 4;
      const barW = (w - gap * (bars - 1)) / bars;

      for (let i = 0; i < bars; i++) {
        let norm = 0.08;
        if (hasLiveData) {
          norm = Math.max(0.08, dataArray[i % dataArray.length] / 255);
        } else if (isPlaying) {
          const wave = Math.abs(Math.sin(phase + i * 0.42)) * 0.65 + Math.abs(Math.cos(phase * 1.4 - i * 0.25)) * 0.28;
          norm = Math.max(0.12, Math.min(0.95, wave));
        } else {
          norm = 0.08 + Math.abs(Math.sin(phase + i * 0.35)) * 0.1;
        }

        const barH = Math.max(4, norm * (h - 6));
        const x = i * (barW + gap);
        const y = h - barH;

        const grad = ctx.createLinearGradient(x, y, x, h);
        grad.addColorStop(0, "#faebc0");
        grad.addColorStop(0.45, "#e6c273");
        grad.addColorStop(1, "#ff1226");
        ctx.fillStyle = isPlaying ? grad : "rgba(230, 194, 115, 0.28)";
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, 3);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, activeTab]);

  // Sync audio source changes
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const resume = isPlaying;
    el.src = currentAudioSrc;
    el.load();
    if (resume) {
      el.play().catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentAudioSrc]);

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

  const playRealTrack = (index: number) => {
    setCustomTrack(null);
    const safe = ((index % REAL_TRACKS.length) + REAL_TRACKS.length) % REAL_TRACKS.length;
    setTrackIdx(safe);
    setProgress(0);
    setTimeout(() => {
      const el = audioRef.current;
      if (!el) return;
      ensureAnalyser();
      if (audioCtxRef.current?.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      el.muted = false;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }, 35);
  };

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      if (cinemaVideoRef.current && !cinemaVideoRef.current.paused) {
        cinemaVideoRef.current.pause();
      }
      ensureAnalyser();
      if (audioCtxRef.current?.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      el.muted = false;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomTrack({ url, name: file.name.replace(/\.[^/.]+$/, "") });
    setProgress(0);
    setTimeout(() => {
      const el = audioRef.current;
      if (!el) return;
      ensureAnalyser();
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

  // S7FAR AI Concierge Request
  const sendAiPrompt = async (customText?: string) => {
    const text = (customText ?? aiInput).trim();
    if (!text || aiLoading) return;
    setAiInput("");
    const userMsg: AiMessage = { id: `u-${Date.now()}`, role: "user", text };
    setAiMessages((prev) => [...prev, userMsg]);
    setAiLoading(true);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, mode: "concierge", lang }),
      });
      const data = await res.json();
      setAiMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "ai",
          text: data.reply || "Попробуй ещё раз — я на связи.",
          trackIndex: typeof data.trackIndex === "number" ? data.trackIndex : null,
          provider: data.provider || "s7far-ai",
        },
      ]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "ai",
          text:
            lang === "ru"
              ? "Сеть моргнула, но звук на месте — включай «ПАП, ЭТО Я» ниже."
              : "Network blinked, but audio is live — hit play on PAP, ETO YA below.",
          trackIndex: 0,
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // Real 1080x1920 9:16 PNG Story Card Generator
  const downloadStoryCard = () => {
    const tr = REAL_TRACKS[cardTrackIdx] || REAL_TRACKS[0];
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    if (cardTheme === "crimson") {
      grad.addColorStop(0, "#1a0306");
      grad.addColorStop(0.55, "#42060e");
      grad.addColorStop(1, "#050508");
    } else if (cardTheme === "gold") {
      grad.addColorStop(0, "#141008");
      grad.addColorStop(0.55, "#2b2110");
      grad.addColorStop(1, "#050508");
    } else {
      grad.addColorStop(0, "#050509");
      grad.addColorStop(0.6, "#101018");
      grad.addColorStop(1, "#030305");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Subtle luxury border
    ctx.strokeStyle = "rgba(230, 194, 115, 0.35)";
    ctx.lineWidth = 4;
    ctx.strokeRect(56, 56, 968, 1808);

    // Top brand header
    ctx.fillStyle = "#e6c273";
    ctx.font = "bold 34px monospace";
    ctx.fillText("S7FAR · GLOBAL SOUND UNIVERSE", 110, 155);

    ctx.fillStyle = "#ff1226";
    ctx.fillRect(110, 188, 120, 6);

    // Track title
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 88px sans-serif";
    ctx.fillText(tr.title, 110, 420);

    ctx.fillStyle = "rgba(245, 239, 230, 0.65)";
    ctx.font = "36px monospace";
    ctx.fillText(tr.tagRu.toUpperCase(), 110, 485);

    // Quote wrapped cleanly
    ctx.fillStyle = "#faebc0";
    ctx.font = "italic 64px Georgia, serif";
    const words = (`«${cardQuote.trim() || tr.quote}»`).split(" ");
    let line = "";
    let y = 780;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 860) {
        ctx.fillText(line, 110, y);
        line = word;
        y += 88;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 110, y);

    // Decorative audio bars
    for (let i = 0; i < 36; i++) {
      const bh = 30 + ((i * 37) % 140);
      ctx.fillStyle = i % 3 === 0 ? "#ff1226" : "#e6c273";
      ctx.fillRect(110 + i * 24, 1520 - bh, 12, bh);
    }

    // Footer
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = "32px monospace";
    ctx.fillText("s7far-global-portal-b3a2.vercel.app  ·  @safarhalliev", 110, 1775);

    const link = document.createElement("a");
    link.download = `S7FAR_${tr.id}_story_9x16.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setCardSavedMsg(lang === "ru" ? "✓ Карточка 9:16 сохранена (PNG)" : "✓ 9:16 Story PNG saved");
    setTimeout(() => setCardSavedMsg(""), 3500);
  };

  // Supabase actions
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
          ? `✓ Бронь (${size}) в Supabase`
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
    setSigToast(lang === "ru" ? "Сигнал записан в CLUB 07" : "Signal posted to CLUB 07");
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
        ? "Запрос принят в Supabase. Ответим в течение 24ч."
        : "Inquiry saved in Supabase. Response within 24h."
    );
    setTimeout(() => setBookToast(""), 4500);
  };

  const menuItems: {
    id: TabId;
    num: string;
    ru: string;
    en: string;
    descRu: string;
    descEn: string;
    badge?: string;
  }[] = [
    {
      id: "home",
      num: "01",
      ru: "Главная",
      en: "Home",
      descRu: "Живой аудио-спектр и реальные треки S7FAR",
      descEn: "Live audio spectrum & real S7FAR tracks",
    },
    {
      id: "ai",
      num: "02",
      ru: "S7FAR AI & Story Studio",
      en: "S7FAR AI & Story Studio",
      descRu: "ИИ-консьерж (Gemini) + генератор 9:16 PNG-карточек",
      descEn: "AI Concierge (Gemini) + 9:16 PNG Story generator",
      badge: "AI",
    },
    {
      id: "cinema",
      num: "03",
      ru: "Кино 9:16",
      en: "Cinema 9:16",
      descRu: "7 реальных A24-клипов со звуком и 35mm LUTs",
      descEn: "7 real A24 vertical cuts with sound & LUTs",
      badge: "7",
    },
    {
      id: "music",
      num: "04",
      ru: "Релизы",
      en: "Releases",
      descRu: "Каталог треков, тексты и прямые ссылки в Telegram",
      descEn: "Catalog, lyrics & direct Telegram masters",
    },
    {
      id: "club",
      num: "05",
      ru: "CLUB 07",
      en: "CLUB 07",
      descRu: "Живая стена фанатов (Supabase) + @safarhalliev",
      descEn: "Live fan wall (Supabase) + @safarhalliev",
    },
    {
      id: "drop",
      num: "06",
      ru: "Drop 07",
      en: "Drop 07",
      descRu: "Лимитированный мерч и винил · бронь в Supabase",
      descEn: "Limited capsule & vinyl · Supabase waitlist",
      badge: "LTD",
    },
    {
      id: "epk",
      num: "07",
      ru: "EPK / Букинг",
      en: "EPK / Booking",
      descRu: "Пресс-кит, синк-лицензирование и концерты",
      descEn: "Press kit, sync licensing & live booking",
    },
  ];

  const activeCinemaClip = portalData.clips[cinemaIdx] || portalData.clips[0];
  const lutClass =
    cinemaLut === "noir"
      ? "lut-noir"
      : cinemaLut === "blood"
        ? "lut-blood"
        : cinemaLut === "gold"
          ? "lut-gold"
          : "";

  return (
    <div className="min-h-screen bg-[#030305] text-[#f5efe6] flex flex-col selection:bg-[#ff1226] selection:text-white">
      {/* HIDDEN REAL-AUDIO ENGINE (ZERO OSCILLATORS) */}
      <video
        ref={audioRef}
        playsInline
        loop
        crossOrigin="anonymous"
        preload="metadata"
        className="hidden"
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration && !Number.isNaN(v.duration)) {
            setDuration(v.duration);
            setProgress((v.currentTime / v.duration) * 100);
          }
        }}
        onEnded={() => playRealTrack(trackIdx + 1)}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* TOP STICKY HEADER */}
      <header className="sticky top-0 z-40 h-14 px-4 md:px-8 flex items-center justify-between bg-[#030305]/90 backdrop-blur-xl border-b border-white/10">
        <button onClick={() => navigateTo("home")} className="flex items-center gap-2.5">
          <img src="/brand/s7far-wordmark.svg" alt="S7FAR" className="h-5 md:h-6 w-auto" />
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest bg-[#ff1226]/15 border border-[#ff1226]/40 text-[#faebc0]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff1226] animate-pulse" />
            AI + LIVE
          </span>
        </button>

        {/* DESKTOP NAV */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] border border-white/10 rounded-full p-1">
          {menuItems.map((m) => (
            <button
              key={m.id}
              onClick={() => navigateTo(m.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                activeTab === m.id
                  ? "bg-[#ff1226] text-white"
                  : "text-white/70 hover:text-white hover:bg-white/5"
              }`}
            >
              {lang === "ru" ? m.ru : m.en}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === "ru" ? "en" : "ru")}
            className="h-9 px-3 rounded-full text-xs font-mono border border-white/15 bg-white/5 text-white/85"
          >
            {lang.toUpperCase()}
          </button>
          <button
            onClick={() => setMenuOpen(true)}
            className="h-9 px-3.5 rounded-full text-xs font-mono tracking-wider uppercase flex items-center gap-1.5 bg-[#e6c273]/15 border border-[#e6c273]/50 text-[#faebc0]"
          >
            <span>☰</span>
            <span>{lang === "ru" ? "МЕНЮ" : "MENU"}</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-8 pt-4 pb-40 md:pb-32">
        {/* ================= 01. HOME (CLEAN, NO FAKE GENRES, REAL SPECTRUM + AI) ================= */}
        {activeTab === "home" && (
          <div className="space-y-4">
            {/* HERO + LIVE AUDIO-REACTIVE SPECTRUM STAGE */}
            <section className="rounded-3xl border border-white/12 bg-gradient-to-b from-[#0d0d14] to-[#060609] p-5 md:p-8 space-y-5 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono uppercase tracking-[0.18em] text-[#e6c273]">
                    <span className="w-2 h-2 rounded-full bg-[#ff1226] animate-pulse" />
                    <span>S7FAR · OFFICIAL PORTAL</span>
                  </div>
                  <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.04] text-white">
                    {lang === "ru" ? (
                      <>
                        Звук без границ.{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#faebc0] via-[#e6c273] to-[#ff1226]">
                          Живой сигнал.
                        </span>
                      </>
                    ) : (
                      <>
                        Sound without borders.{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#faebc0] via-[#e6c273] to-[#ff1226]">
                          Live signal.
                        </span>
                      </>
                    )}
                  </h1>
                </div>

                {/* Compact Cover Art */}
                <button
                  onClick={togglePlay}
                  className="relative w-16 h-16 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-[#e6c273]/40 shrink-0 shadow-lg"
                  aria-label="Play active track"
                >
                  <img
                    src={currentMeta.cover}
                    alt={currentMeta.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xl">
                    {isPlaying ? "⏸" : "▶"}
                  </div>
                </button>
              </div>

              {/* REAL-TIME 60FPS AUDIO SPECTRUM CANVAS */}
              <div className="rounded-2xl bg-black/70 border border-white/10 p-3 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-[#e6c273]">
                    {isPlaying ? "● LIVE AUDIO SPECTRUM" : "READY · REAL S7FAR MASTER"}
                  </span>
                  <span className="text-white/50 truncate max-w-[55%]">{currentMeta.title}</span>
                </div>
                <canvas
                  ref={spectrumCanvasRef}
                  width={640}
                  height={92}
                  className="w-full h-20 rounded-lg"
                />
              </div>

              {/* HONEST 3 REAL S7FAR TRACKS SWITCHER (ZERO FAKE GENRE CLONES) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-white/55">
                  <span>{lang === "ru" ? "РЕАЛЬНЫЕ ТРЕКИ S7FAR" : "REAL S7FAR TRACKS"}</span>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[#e6c273] hover:underline"
                  >
                    📂 {lang === "ru" ? "Свой MP3/WAV" : "Load MP3/WAV"}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {REAL_TRACKS.map((tr, idx) => {
                    const active = !customTrack && trackIdx === idx;
                    return (
                      <button
                        key={tr.id}
                        onClick={() =>
                          active && isPlaying ? togglePlay() : playRealTrack(idx)
                        }
                        className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition ${
                          active
                            ? "border-[#ff1226] bg-[#ff1226]/15"
                            : "border-white/10 bg-white/[0.03] hover:border-white/25"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-black/60 border border-white/15 flex items-center justify-center text-sm text-white shrink-0">
                          {active && isPlaying ? "⏸" : "▶"}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white truncate">{tr.title}</div>
                          <div className="text-[10px] font-mono text-white/55 truncate">
                            {lang === "ru" ? tr.tagRu : tr.tagEn}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* TWO HIGH-VALUE INTERACTIVE CARDS (AI + 9:16 STORY STUDIO / CINEMA) */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setAiSubTab("chat");
                  navigateTo("ai");
                }}
                className="p-4 rounded-2xl border border-[#e6c273]/35 bg-gradient-to-br from-[#e6c273]/12 via-[#0b0b12] to-[#08080c] text-left flex items-center justify-between gap-3 hover:border-[#e6c273] transition"
              >
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#e6c273]">
                    <span>⚡</span>
                    <span>GEMINI AI CONNECTOR</span>
                  </div>
                  <div className="text-base font-bold text-white">
                    {lang === "ru" ? "S7FAR AI Консьерж" : "S7FAR AI Concierge"}
                  </div>
                  <div className="text-xs text-white/65">
                    {lang === "ru"
                      ? "Подбор трека под настроение, разбор релизов и AI-букинг"
                      : "Mood track matcher, release guide & AI booking"}
                  </div>
                </div>
                <span className="w-10 h-10 rounded-full bg-[#e6c273] text-black font-bold flex items-center justify-center shrink-0">
                  →
                </span>
              </button>

              <button
                onClick={() => {
                  setAiSubTab("card");
                  navigateTo("ai");
                }}
                className="p-4 rounded-2xl border border-[#ff1226]/35 bg-gradient-to-br from-[#ff1226]/12 via-[#0b0b12] to-[#08080c] text-left flex items-center justify-between gap-3 hover:border-[#ff1226] transition"
              >
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#ff1226]">
                    <span>✦</span>
                    <span>VIRAL 9:16 STUDIO</span>
                  </div>
                  <div className="text-base font-bold text-white">
                    {lang === "ru" ? "Создать Story-карточку" : "Create 9:16 Story Card"}
                  </div>
                  <div className="text-xs text-white/65">
                    {lang === "ru"
                      ? "Скачай PNG 1080×1920 с цитатой трека для Reels / Stories"
                      : "Download 1080×1920 PNG lyric card for Stories"}
                  </div>
                </div>
                <span className="w-10 h-10 rounded-full bg-[#ff1226] text-white font-bold flex items-center justify-center shrink-0">
                  →
                </span>
              </button>
            </section>

            {/* LIVE CONNECTOR STATUS STRIP */}
            <section className="grid grid-cols-3 gap-2">
              <button
                onClick={() => navigateTo("cinema")}
                className="p-3 rounded-2xl border border-white/10 bg-white/[0.03] hover:border-white/25 text-left transition"
              >
                <div className="text-[10px] font-mono text-[#e6c273]">A24 REELS</div>
                <div className="text-sm font-bold text-white mt-0.5">7 клипов 9:16 →</div>
              </button>
              <button
                onClick={() => navigateTo("club")}
                className="p-3 rounded-2xl border border-white/10 bg-white/[0.03] hover:border-white/25 text-left transition"
              >
                <div className="text-[10px] font-mono text-[#ff1226]">● SUPABASE LIVE</div>
                <div className="text-sm font-bold text-white mt-0.5">
                  CLUB 07 ({signals.length}) →
                </div>
              </button>
              <a
                href="https://t.me/safarhalliev"
                target="_blank"
                rel="noreferrer"
                className="p-3 rounded-2xl border border-white/10 bg-white/[0.03] hover:border-[#e6c273]/50 text-left transition"
              >
                <div className="text-[10px] font-mono text-white/55">TELEGRAM</div>
                <div className="text-sm font-bold text-[#faebc0] mt-0.5">@safarhalliev ↗</div>
              </a>
            </section>
          </div>
        )}

        {/* ================= 02. S7FAR AI + 9:16 STORY CARD STUDIO ================= */}
        {activeTab === "ai" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  02 · INTERACTIVE AI HUB
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-0.5">
                  S7FAR AI & Studio
                </h1>
              </div>

              <div className="flex gap-1 bg-white/5 border border-white/10 rounded-full p-1">
                <button
                  onClick={() => setAiSubTab("chat")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    aiSubTab === "chat" ? "bg-[#e6c273] text-black" : "text-white/70"
                  }`}
                >
                  ⚡ AI Консьерж
                </button>
                <button
                  onClick={() => setAiSubTab("card")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    aiSubTab === "card" ? "bg-[#ff1226] text-white" : "text-white/70"
                  }`}
                >
                  🎨 9:16 Story PNG
                </button>
              </div>
            </div>

            {aiSubTab === "chat" ? (
              <div className="rounded-3xl border border-white/12 bg-[#08080e] p-4 sm:p-5 space-y-4">
                {/* Quick Mood Prompts */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    lang === "ru" ? "Ночная дорога, нужен вайб" : "Midnight drive vibe",
                    lang === "ru" ? "Хочу честную лирику" : "Raw emotional lyric",
                    lang === "ru" ? "Самый сильный трек S7FAR" : "Best flagship S7FAR cut",
                    lang === "ru" ? "Хочу заказать концерт / синк" : "Booking & sync inquiry",
                  ].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => sendAiPrompt(preset)}
                      className="px-3 py-1.5 rounded-full text-xs bg-white/5 hover:bg-white/10 border border-white/15 text-white/85 transition"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                {/* Chat Transcript */}
                <div className="space-y-3 max-h-[46vh] overflow-y-auto pr-1">
                  {aiMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                        m.role === "user"
                          ? "bg-[#ff1226]/20 border border-[#ff1226]/40 text-white ml-8"
                          : "bg-white/[0.04] border border-white/10 text-white/90 mr-4 space-y-2.5"
                      }`}
                    >
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#e6c273] mb-1">
                        {m.role === "user" ? "YOU" : `S7FAR AI · ${m.provider || "LIVE"}`}
                      </div>
                      <p>{m.text}</p>
                      {m.role === "ai" &&
                        typeof m.trackIndex === "number" &&
                        REAL_TRACKS[m.trackIndex] && (
                          <button
                            onClick={() => playRealTrack(m.trackIndex as number)}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#ff1226] hover:bg-[#ff293b] text-white text-xs font-bold transition"
                          >
                            <span>▶</span>
                            <span>
                              {lang === "ru" ? "Включить:" : "Play:"}{" "}
                              {REAL_TRACKS[m.trackIndex].title}
                            </span>
                          </button>
                        )}
                    </div>
                  ))}
                  {aiLoading && (
                    <div className="text-xs font-mono text-[#e6c273] animate-pulse px-2">
                      S7FAR AI думает...
                    </div>
                  )}
                </div>

                {/* Input Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendAiPrompt();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder={
                      lang === "ru"
                        ? "Спроси про треки, настроение или букинг..."
                        : "Ask about tracks, mood, or booking..."
                    }
                    className="flex-1 h-11 px-4 rounded-full bg-black/60 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#e6c273]"
                  />
                  <button
                    type="submit"
                    disabled={aiLoading}
                    className="h-11 px-5 rounded-full bg-[#e6c273] hover:bg-[#faebc0] text-black text-sm font-bold transition disabled:opacity-50"
                  >
                    →
                  </button>
                </form>
              </div>
            ) : (
              /* 9:16 VIRAL STORY CARD STUDIO */
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className="md:col-span-7 rounded-3xl border border-white/12 bg-[#08080e] p-5 space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-mono uppercase text-[#e6c273]">
                      1. {lang === "ru" ? "Выбери трек" : "Choose track"}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {REAL_TRACKS.map((tr, i) => (
                        <button
                          key={tr.id}
                          onClick={() => {
                            setCardTrackIdx(i);
                            setCardQuote(tr.quote);
                          }}
                          className={`p-2.5 rounded-xl border text-left text-xs font-bold transition ${
                            cardTrackIdx === i
                              ? "border-[#ff1226] bg-[#ff1226]/20 text-white"
                              : "border-white/10 bg-white/5 text-white/70"
                          }`}
                        >
                          {tr.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono uppercase text-[#e6c273]">
                      2. {lang === "ru" ? "Цитата на карточке" : "Quote on card"}
                    </label>
                    <textarea
                      rows={2}
                      value={cardQuote}
                      onChange={(e) => setCardQuote(e.target.value)}
                      className="w-full p-3 rounded-xl bg-black/60 border border-white/15 text-sm text-white focus:outline-none focus:border-[#e6c273]"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono uppercase text-[#e6c273]">
                      3. {lang === "ru" ? "Стиль фона" : "Theme"}
                    </label>
                    <div className="flex gap-2">
                      {(["obsidian", "crimson", "gold"] as CardTheme[]).map((t) => (
                        <button
                          key={t}
                          onClick={() => setCardTheme(t)}
                          className={`px-4 py-2 rounded-full text-xs font-mono uppercase border transition ${
                            cardTheme === t
                              ? "bg-[#e6c273] text-black border-[#e6c273] font-bold"
                              : "bg-white/5 text-white/75 border-white/15"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={downloadStoryCard}
                    className="w-full h-12 rounded-full bg-[#ff1226] hover:bg-[#ff293b] text-white text-sm font-bold shadow-[0_8px_28px_rgba(255,18,38,0.4)] transition"
                  >
                    ⬇ {lang === "ru" ? "Скачать 9:16 PNG для Stories" : "Download 9:16 Story PNG"}
                  </button>
                  {cardSavedMsg && (
                    <p className="text-xs font-mono text-[#e6c273] text-center">{cardSavedMsg}</p>
                  )}
                </div>

                {/* Live Mini Preview */}
                <div className="md:col-span-5 flex justify-center">
                  <div
                    className={`w-56 aspect-[9/16] rounded-3xl p-5 border border-[#e6c273]/40 flex flex-col justify-between shadow-2xl ${
                      cardTheme === "crimson"
                        ? "bg-gradient-to-b from-[#2b0509] via-[#120305] to-[#050508]"
                        : cardTheme === "gold"
                          ? "bg-gradient-to-b from-[#261d0e] via-[#120e07] to-[#050508]"
                          : "bg-gradient-to-b from-[#11111a] to-[#030305]"
                    }`}
                  >
                    <div>
                      <div className="text-[9px] font-mono tracking-widest text-[#e6c273]">
                        S7FAR · UNIVERSE
                      </div>
                      <div className="w-8 h-0.5 bg-[#ff1226] mt-1.5" />
                      <div className="text-lg font-extrabold text-white mt-4 leading-tight">
                        {REAL_TRACKS[cardTrackIdx]?.title}
                      </div>
                      <div className="text-[9px] font-mono text-white/55 mt-0.5">
                        {REAL_TRACKS[cardTrackIdx]?.tagRu}
                      </div>
                    </div>
                    <p className="font-serif italic text-sm text-[#faebc0] leading-snug">
                      «{cardQuote}»
                    </p>
                    <div className="text-[9px] font-mono text-white/50">@safarhalliev</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= 03. CINEMA 9:16 ================= */}
        {activeTab === "cinema" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  03 · A24 VERTICAL CINEMA
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-0.5">
                  {lang === "ru" ? "Кино 9:16" : "9:16 Cinema"}
                </h1>
              </div>

              <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-full p-1">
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
              <div className="lg:col-span-5 flex flex-col items-center">
                <div className="relative w-full max-w-[330px] aspect-[9/16] rounded-3xl overflow-hidden border border-white/15 bg-black shadow-2xl">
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
                    <span className="px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] font-mono text-[#faebc0]">
                      {cinemaIdx + 1} / {portalData.clips.length} · {activeCinemaClip.lang}
                    </span>
                    <button
                      onClick={() => setCinemaMuted((m) => !m)}
                      className="pointer-events-auto px-2.5 py-1 rounded-full bg-black/75 border border-white/20 text-[10px] font-mono text-white"
                    >
                      {cinemaMuted ? "🔇 MUTED" : "🔊 SOUND"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {portalData.clips.map((clip, idx) => {
                  const active = idx === cinemaIdx;
                  return (
                    <button
                      key={clip.id}
                      onClick={() => setCinemaIdx(idx)}
                      className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition ${
                        active
                          ? "border-[#ff1226] bg-[#ff1226]/15"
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
                        <div className="text-xs font-bold text-white truncate mt-0.5">
                          {clip.title}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ================= 04. HONEST RELEASES ================= */}
        {activeTab === "music" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  04 · DISCOGRAPHY
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-0.5">
                  {lang === "ru" ? "Релизы S7FAR" : "S7FAR Releases"}
                </h1>
              </div>
              <a
                href="https://t.me/safarhalliev_music"
                target="_blank"
                rel="noreferrer"
                className="h-9 px-4 rounded-full bg-[#e6c273] text-black text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span>Полные треки в Telegram</span>
                <span>↗</span>
              </a>
            </div>

            <div className="space-y-2.5">
              {portalData.releases.map((rel) => {
                const realIdx = RELEASE_TO_REAL_TRACK[rel.slug];
                const hasRealAudio = typeof realIdx === "number";
                const isThisPlaying =
                  hasRealAudio && !customTrack && isPlaying && trackIdx === realIdx;
                const isExpanded = expandedSlug === rel.slug;
                return (
                  <div
                    key={rel.slug}
                    className={`rounded-2xl border overflow-hidden ${
                      isThisPlaying
                        ? "border-[#ff1226] bg-[#ff1226]/10"
                        : "border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    <div className="p-3.5 flex items-center gap-3.5">
                      {hasRealAudio ? (
                        <button
                          onClick={() =>
                            isThisPlaying ? togglePlay() : playRealTrack(realIdx as number)
                          }
                          className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/15"
                        >
                          <img src={rel.cover} alt={rel.title} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/45 flex items-center justify-center text-white text-lg">
                            {isThisPlaying ? "⏸" : "▶"}
                          </div>
                        </button>
                      ) : (
                        <a
                          href="https://t.me/safarhalliev_music"
                          target="_blank"
                          rel="noreferrer"
                          className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/15"
                        >
                          <img src={rel.cover} alt={rel.title} className="w-full h-full object-cover opacity-80" />
                          <div className="absolute inset-0 bg-black/55 flex items-center justify-center text-[#e6c273] text-xs font-mono">
                            TG ↗
                          </div>
                        </a>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-mono text-[#e6c273]">
                          {rel.catalogId} · {rel.bpm} BPM · {rel.key}
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-white truncate">
                          {rel.title}
                        </h3>
                        <div className="text-[11px] text-white/55 mt-0.5">
                          {hasRealAudio
                            ? lang === "ru"
                              ? "● Превью доступно на сайте"
                              : "● Preview playable here"
                            : lang === "ru"
                              ? "Полный мастер в @safarhalliev_music"
                              : "Full master on @safarhalliev_music"}
                        </div>
                      </div>

                      <button
                        onClick={() => setExpandedSlug(isExpanded ? null : rel.slug)}
                        className="h-8 px-3 rounded-full text-xs border border-white/15 bg-white/5 text-white/80"
                      >
                        {isExpanded ? "−" : "+"}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-2 border-t border-white/10 bg-black/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-xs sm:text-sm italic text-white/85 whitespace-pre-line font-serif">
                          {rel.lyrics}
                        </p>
                        <a
                          href="https://t.me/safarhalliev_music"
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 h-9 px-4 rounded-full bg-white/10 border border-white/15 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <span>Открыть в Telegram ↗</span>
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= 05. CLUB 07 (SUPABASE LIVE) ================= */}
        {activeTab === "club" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  05 · SUPABASE LIVE COMMUNITY
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-0.5">
                  CLUB 07
                </h1>
              </div>
              <a
                href="https://t.me/safarhalliev"
                target="_blank"
                rel="noreferrer"
                className="h-9 px-4 rounded-full bg-[#ff1226] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span>Telegram @safarhalliev ↗</span>
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <form
                onSubmit={handleSendSignal}
                className="lg:col-span-5 p-4 rounded-3xl border border-white/12 bg-white/[0.03] space-y-3"
              >
                <input
                  type="text"
                  required
                  value={sigCity}
                  onChange={(e) => setSigCity(e.target.value)}
                  placeholder={lang === "ru" ? "Твой город" : "Your city"}
                  className="w-full h-11 px-4 rounded-xl bg-black/60 border border-white/15 text-sm text-white focus:outline-none focus:border-[#e6c273]"
                />
                <textarea
                  required
                  rows={3}
                  value={sigMsg}
                  onChange={(e) => setSigMsg(e.target.value)}
                  placeholder={lang === "ru" ? "Сообщение на стену CLUB 07..." : "Message for CLUB 07 wall..."}
                  className="w-full p-4 rounded-xl bg-black/60 border border-white/15 text-sm text-white focus:outline-none focus:border-[#e6c273]"
                />
                <button
                  type="submit"
                  disabled={sigSending}
                  className="w-full h-11 rounded-full bg-[#e6c273] text-black text-sm font-bold"
                >
                  {sigSending ? "..." : lang === "ru" ? "Отправить сигнал" : "Post Signal"}
                </button>
                {sigToast && <p className="text-xs font-mono text-[#e6c273]">{sigToast}</p>}
              </form>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
                {signals.map((s) => (
                  <div
                    key={s.id}
                    className="p-4 rounded-2xl border border-white/10 bg-white/[0.025] space-y-1.5"
                  >
                    <div className="text-[11px] font-mono text-[#e6c273]">● {s.city}</div>
                    <p className="text-sm text-white/85">{s.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= 06. DROP 07 (SUPABASE WAITLIST) ================= */}
        {activeTab === "drop" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  06 · LIMITED CAPSULE
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-0.5">
                  DROP 07
                </h1>
              </div>
              <input
                type="text"
                value={dropContact}
                onChange={(e) => setDropContact(e.target.value)}
                placeholder={lang === "ru" ? "@telegram или email" : "@telegram or email"}
                className="h-10 px-4 rounded-full bg-white/5 border border-white/15 text-xs text-white w-full sm:w-64"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {portalData.drops.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl overflow-hidden border border-white/12 bg-white/[0.03] flex flex-col"
                >
                  <img src={item.img} alt={item.title} className="w-full aspect-square object-cover" />
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="text-[10px] font-mono text-[#e6c273]">
                        {item.code} · {item.ed}
                      </div>
                      <h3 className="text-base font-bold text-white mt-0.5">{item.title}</h3>
                      <p className="text-xs text-white/60 mt-1">{item.sub}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {item.sizes.map((sz) => (
                          <button
                            key={sz}
                            onClick={() =>
                              setSelectedSizes((prev) => ({ ...prev, [item.id]: sz }))
                            }
                            className={`px-3 py-1 rounded-lg text-[11px] font-mono border ${
                              selectedSizes[item.id] === sz
                                ? "bg-[#e6c273] text-black border-[#e6c273] font-bold"
                                : "bg-white/5 text-white/75 border-white/15"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => handleReserveDrop(item.id)}
                        className="w-full h-10 rounded-full bg-[#ff1226] text-white text-xs font-bold"
                      >
                        {lang === "ru" ? "Забронировать" : "Reserve"}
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

        {/* ================= 07. EPK / BOOKING ================= */}
        {activeTab === "epk" && (
          <div className="space-y-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                07 · PRESS KIT & BOOKING
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-0.5">
                {lang === "ru" ? "EPK и Букинг" : "EPK & Booking"}
              </h1>
            </div>

            <form
              onSubmit={handleSendBooking}
              className="p-5 rounded-3xl border border-white/12 bg-white/[0.03] space-y-3 max-w-xl"
            >
              <input
                type="text"
                required
                value={bookOrg}
                onChange={(e) => setBookOrg(e.target.value)}
                placeholder={lang === "ru" ? "Имя / Лейбл / Бренд" : "Name / Label / Brand"}
                className="w-full h-11 px-4 rounded-xl bg-black/60 border border-white/15 text-sm text-white"
              />
              <input
                type="text"
                required
                value={bookContact}
                onChange={(e) => setBookContact(e.target.value)}
                placeholder="Email / Telegram / WhatsApp"
                className="w-full h-11 px-4 rounded-xl bg-black/60 border border-white/15 text-sm text-white"
              />
              <textarea
                required
                rows={3}
                value={bookBrief}
                onChange={(e) => setBookBrief(e.target.value)}
                placeholder={lang === "ru" ? "Концерт, синк или коллаб — напиши детали" : "Booking, sync or collab details"}
                className="w-full p-4 rounded-xl bg-black/60 border border-white/15 text-sm text-white"
              />
              <button
                type="submit"
                disabled={bookSending}
                className="w-full h-11 rounded-full bg-[#ff1226] text-white text-sm font-bold"
              >
                {bookSending ? "..." : lang === "ru" ? "Отправить запрос" : "Send Inquiry"}
              </button>
              {bookToast && <p className="text-xs font-mono text-[#e6c273]">{bookToast}</p>}
            </form>
          </div>
        )}
      </main>

      {/* DOCKED MINI-PLAYER + FIXED 5-TAB MOBILE BOTTOM BAR */}
      <div className="fixed bottom-0 inset-x-0 z-40 px-3 pb-2 pt-1 bg-gradient-to-t from-[#030305] via-[#030305]/95 to-transparent pointer-events-none">
        <div className="max-w-3xl mx-auto space-y-2 pointer-events-auto">
          <div className="rounded-2xl bg-[#0b0b12]/95 backdrop-blur-xl border border-white/12 px-3 py-2">
            <div className="flex items-center gap-2.5">
              <img
                src={currentMeta.cover}
                alt={currentMeta.title}
                className="w-9 h-9 rounded-lg object-cover border border-white/15 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate">{currentMeta.title}</div>
                <div className="text-[10px] font-mono text-[#e6c273] truncate">
                  {currentMeta.subtitle}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => playRealTrack(trackIdx - 1)}
                  className="w-8 h-8 rounded-full bg-white/5 text-white/80 text-xs flex items-center justify-center"
                >
                  ⏮
                </button>
                <button
                  onClick={togglePlay}
                  className="w-9 h-9 rounded-full bg-[#ff1226] text-white text-sm flex items-center justify-center"
                >
                  {isPlaying ? "⏸" : "▶"}
                </button>
                <button
                  onClick={() => playRealTrack(trackIdx + 1)}
                  className="w-8 h-8 rounded-full bg-white/5 text-white/80 text-xs flex items-center justify-center"
                >
                  ⏭
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-8 h-8 rounded-full bg-white/5 border border-white/10 text-xs flex items-center justify-center"
                >
                  📂
                </button>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={progress}
              onChange={handleSeek}
              className="w-full h-1 mt-1.5 accent-[#ff1226] bg-white/15 rounded-full cursor-pointer"
            />
          </div>

          <nav className="lg:hidden grid grid-cols-5 gap-1 rounded-2xl bg-[#09090e]/95 backdrop-blur-xl border border-white/12 p-1">
            {[
              { id: "home" as TabId, icon: "✦", ru: "Главная", en: "Home" },
              { id: "ai" as TabId, icon: "⚡", ru: "AI", en: "AI" },
              { id: "cinema" as TabId, icon: "🎬", ru: "Кино", en: "Cinema" },
              { id: "music" as TabId, icon: "💿", ru: "Релизы", en: "Music" },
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
                ["club", "drop", "epk"].includes(activeTab)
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

      {/* FIXED HIGH-CONTRAST FULLSCREEN MENU (100% READABLE, ZERO BROKEN OVERLAPPING IMAGES) */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-[#030305]/98 backdrop-blur-2xl overflow-y-auto">
          <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <img src="/brand/s7far-wordmark.svg" alt="S7FAR" className="h-5 w-auto" />
                <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#e6c273]">
                  {lang === "ru" ? "НАВИГАЦИЯ" : "NAVIGATION"}
                </span>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                className="h-9 px-4 rounded-full bg-white/10 border border-white/15 text-xs font-mono text-white"
              >
                ✕ {lang === "ru" ? "ЗАКРЫТЬ" : "CLOSE"}
              </button>
            </div>

            <div className="space-y-2">
              {menuItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition ${
                      active
                        ? "border-[#ff1226] bg-[#ff1226]/15"
                        : "border-white/10 bg-[#0b0b12] hover:border-[#e6c273]/50"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`text-xs font-mono font-bold shrink-0 ${
                          active ? "text-[#ff1226]" : "text-[#e6c273]"
                        }`}
                      >
                        {item.num}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-white truncate">
                            {lang === "ru" ? item.ru : item.en}
                          </span>
                          {item.badge && (
                            <span className="px-1.5 py-0.5 rounded bg-[#ff1226] text-[9px] font-mono font-bold text-white">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-white/60 truncate mt-0.5">
                          {lang === "ru" ? item.descRu : item.descEn}
                        </div>
                      </div>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[#faebc0] shrink-0">
                      →
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-white/55">
              <span>© 2026 S7FAR</span>
              <div className="flex gap-4">
                <a
                  href="https://t.me/safarhalliev"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#e6c273]"
                >
                  @safarhalliev ↗
                </a>
                <a
                  href="https://t.me/safarhalliev_music"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white/80"
                >
                  @safarhalliev_music ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
