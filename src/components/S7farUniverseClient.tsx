"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { I18N, LANG_OPTIONS, type LangCode } from "@/lib/i18n";
import { REAL_S7FAR_PHOTOS } from "@/data/brandData";
import {
  fetchFanSignals,
  postFanSignal,
  submitBookingInquiry,
} from "@/lib/supabase";

const VipPassModal = dynamic(() => import("@/components/VipPassModal"), {
  ssr: false,
});

type MainTab = "home" | "visual" | "wall" | "more";
type PhotoCat = "all" | "portrait" | "studio" | "backstage";

interface FanSignalItem {
  id: string | number;
  city: string;
  message: string;
  created_at?: string;
}

interface AiMessage {
  role: "user" | "ai";
  text: string;
}

const FAN_BADGES = ["ПЕРВАЯ ВОЛНА", "ЖДУ ДЕБЮТ", "SAFAR BRAND", "ОДЕССА"];
const INQUIRY_TYPES = ["Фит / Коллаборация", "Букинг / Выступление", "СМИ / Пресса", "Бренд / Партнёрство"];

export default function S7farUniverseClient() {
  const [tab, setTab] = useState<MainTab>("home");
  const [lang, setLang] = useState<LangCode>("ru");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [liteMode, setLiteMode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [vipOpen, setVipOpen] = useState(false);
  const [vipSerial, setVipSerial] = useState("S7F-2026-0707");
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });

  // Visual gallery & Lightbox
  const [photoCat, setPhotoCat] = useState<PhotoCat>("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Waitlist
  const [waitContact, setWaitContact] = useState("");
  const [waitSent, setWaitSent] = useState(false);
  const [waitSending, setWaitSending] = useState(false);

  // Live Supabase Fan Wall
  const [signals, setSignals] = useState<FanSignalItem[]>([
    { id: "seed-1", city: "ПЕРВАЯ ВОЛНА · S7FAR", message: "Ждём официальный дебют. Визуал и стиль — уровень!" },
    { id: "seed-2", city: "ОДЕССА · СЛУШАТЕЛЬ", message: "Забрал VIP Pass, слежу за запуском в Telegram." },
  ]);
  const [fanTag, setFanTag] = useState(FAN_BADGES[0]);
  const [fanName, setFanName] = useState("");
  const [fanMessage, setFanMessage] = useState("");
  const [fanSending, setFanSending] = useState(false);

  // S7FAR AI
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([
    {
      role: "ai",
      text: "Привет! Я S7FAR AI. Треков и отрывков в открытом доступе сейчас нет — артист готовит чистый дебют. Могу рассказать о проекте, SAFAR BRAND или принять заявку на сотрудничество.",
    },
  ]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Booking / Collaboration
  const [inquiryType, setInquiryType] = useState(INQUIRY_TYPES[0]);
  const [bookName, setBookName] = useState("");
  const [bookContact, setBookContact] = useState("");
  const [bookDetails, setBookDetails] = useState("");
  const [bookSending, setBookSending] = useState(false);

  const t = I18N[lang];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
  }, []);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("s7_lang_v14") as LangCode | null;
      if (savedLang && I18N[savedLang]) {
        setLang(savedLang);
        document.documentElement.lang = savedLang;
      }
      const savedLite = localStorage.getItem("s7_lite_mode_v14");
      if (savedLite === "1") {
        setLiteMode(true);
      } else if (
        savedLite === null &&
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setLiteMode(true);
      }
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

    fetchFanSignals(18)
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setSignals(
            rows.map((r, i) => ({
              id: r.id ?? `sb-${i}`,
              city: r.city || "ПЕРВАЯ ВОЛНА",
              message: r.message || "",
              created_at: r.created_at,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  // Keyboard navigation for Desktop Lightbox
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % REAL_S7FAR_PHOTOS.length));
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + REAL_S7FAR_PHOTOS.length) % REAL_S7FAR_PHOTOS.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx]);

  const changeLang = (code: LangCode) => {
    setLang(code);
    setLangMenuOpen(false);
    try {
      localStorage.setItem("s7_lang_v14", code);
      document.documentElement.lang = code;
    } catch {
      // ignore
    }
    showToast(`LANGUAGE: ${code.toUpperCase()}`);
  };

  const toggleLiteMode = () => {
    setLiteMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("s7_lite_mode_v14", next ? "1" : "0");
      } catch {
        // ignore
      }
      showToast(next ? "ЭКО-РЕЖИМ: лёгкие эффекты" : "КИНО-РЕЖИМ: полные эффекты");
      return next;
    });
  };

  const switchTab = (next: MainTab) => {
    setTab(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const copyOfficialEpk = async () => {
    const epkText = [
      "S7FAR (SAFARHALLIEV) — Official Artist EPK",
      "Portal: https://s7far-global-portal-b3a2.vercel.app/",
      "Telegram: https://t.me/safarhalliev",
      "Channel: https://t.me/safarhalliev_music",
      "Status: Pre-Debut (no public tracks or snippets yet)",
      "Visual Code: Pitch Black #050507 x Electric Crimson #e50914 x White",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(epkText);
      showToast(t.epkCopied);
    } catch {
      showToast("https://t.me/safarhalliev");
    }
  };

  const submitWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = waitContact.trim();
    if (!val || waitSending) return;
    setWaitSending(true);
    try {
      await postFanSignal("WAITLIST", `Запрос в первую волну: ${val}`);
      setWaitSent(true);
      setWaitContact("");
      showToast("Ты в списке первой волны!");
    } catch {
      setWaitSent(true);
      showToast("Контакт сохранён!");
    } finally {
      setWaitSending(false);
    }
  };

  const submitFanSignal = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = fanMessage.trim();
    if (!msg || fanSending) return;
    setFanSending(true);
    const label = fanName.trim() ? `${fanTag} · ${fanName.trim()}` : fanTag;
    try {
      await postFanSignal(label, msg);
      setSignals((prev) => [{ id: `local-${Date.now()}`, city: label, message: msg }, ...prev]);
      setFanMessage("");
      showToast("Сигнал опубликован!");
    } catch {
      setSignals((prev) => [{ id: `local-${Date.now()}`, city: label, message: msg }, ...prev]);
      setFanMessage("");
      showToast("Сигнал добавлен!");
    } finally {
      setFanSending(false);
    }
  };

  const sendAiMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = aiInput.trim();
    if (!text || aiLoading) return;
    setAiMessages((prev) => [...prev, { role: "user", text }]);
    setAiInput("");
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, lang }),
      });
      const data = await res.json();
      setAiMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text:
            data?.reply ||
            "Напиши напрямую в Telegram @safarhalliev — там выходят все официальные анонсы.",
        },
      ]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Связь временно недоступна. Все актуальные контакты — в Telegram @safarhalliev.",
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const submitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookName.trim() || !bookContact.trim() || bookSending) return;
    setBookSending(true);
    try {
      await submitBookingInquiry(
        `${inquiryType} · ${bookName.trim()}`,
        bookContact.trim(),
        bookDetails.trim() || "Запрос с официального портала S7FAR"
      );
      setBookName("");
      setBookContact("");
      setBookDetails("");
      showToast("Заявка отправлена!");
    } catch {
      showToast("Заявка сохранена — можно продублировать в @safarhalliev");
    } finally {
      setBookSending(false);
    }
  };

  const filteredPhotos =
    photoCat === "all"
      ? REAL_S7FAR_PHOTOS
      : REAL_S7FAR_PHOTOS.filter((p) => p.cat === photoCat);

  return (
    <div
      className={`relative min-h-screen w-full bg-[#050507] text-white selection:bg-[#e50914] selection:text-white ${
        liteMode ? "s7-lite-mode" : ""
      }`}
    >
      {/* Subtle Desktop & Mobile Ambient Crimson Glow (no heavy canvas, instant render) */}
      {!liteMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div className="absolute -top-40 left-1/2 h-[520px] w-[780px] -translate-x-1/2 rounded-full bg-[#e50914]/[0.09] blur-[140px]" />
          <div className="s7-film-grain absolute inset-0 opacity-[0.06]" />
        </div>
      )}

      {/* DESKTOP & MOBILE STICKY TOP HEADER */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#050507]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => switchTab("home")}
            className="flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.03] px-4 py-1.5 transition hover:border-[#e50914]/70"
          >
            <span className="h-2 w-2 rounded-full bg-[#e50914]" />
            <span className="text-xs font-black tracking-[0.28em] text-white">S7FAR</span>
          </button>

          {/* Desktop Center Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Основная навигация">
            {[
              { id: "home" as MainTab, label: t.navHome },
              { id: "visual" as MainTab, label: t.navVisual },
              { id: "wall" as MainTab, label: t.navWall },
              { id: "more" as MainTab, label: t.navMore },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={`rounded-full px-4 py-2 text-xs font-bold tracking-wider transition ${
                  tab === item.id
                    ? "bg-[#e50914] text-white"
                    : "text-white/70 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
            <span className="mx-1.5 h-4 w-px bg-white/12" />
            <Link
              href="/brand"
              className="rounded-full px-3.5 py-2 text-xs font-bold tracking-wider text-white/75 transition hover:bg-white/[0.06] hover:text-white"
            >
              BRAND
            </Link>
            <Link
              href="/press"
              className="rounded-full px-3.5 py-2 text-xs font-bold tracking-wider text-white/75 transition hover:bg-white/[0.06] hover:text-white"
            >
              PRESS
            </Link>
            <Link
              href="/verify"
              className="rounded-full px-3.5 py-2 text-xs font-bold tracking-wider text-[#ff5a66] transition hover:bg-[#e50914]/15 hover:text-white"
            >
              VERIFY
            </Link>
          </nav>

          {/* Right Action Controls */}
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLiteMode}
              title="Отключить тяжёлые эффекты"
              className={`flex h-9 items-center rounded-full border px-3 text-[10px] font-black tracking-[0.12em] transition ${
                liteMode
                  ? "border-[#e50914] bg-[#e50914]/25 text-white"
                  : "border-white/12 bg-white/[0.04] text-white/75 hover:border-[#e50914]"
              }`}
            >
              ЭКО
            </button>

            <button
              type="button"
              onClick={() => setLangMenuOpen((o) => !o)}
              aria-label="Language"
              className="flex h-9 items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] px-3 text-[10px] font-black tracking-[0.12em] text-white/90 transition hover:border-[#e50914]"
            >
              <span>{lang.toUpperCase()}</span>
              <span className="text-[8px] text-[#ff4d5a]">▾</span>
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 top-12 z-50 grid w-[160px] grid-cols-2 gap-1 rounded-2xl border border-[#e50914]/55 bg-[#09090e]/95 p-2 shadow-2xl backdrop-blur-xl">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => changeLang(opt.code)}
                    className={`rounded-xl py-1.5 text-[10px] font-extrabold tracking-widest transition ${
                      lang === opt.code
                        ? "bg-[#e50914] text-white"
                        : "bg-white/[0.04] text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setVipOpen(true)}
              className="hidden h-9 items-center rounded-full border border-[#e50914]/65 bg-[#e50914]/15 px-3.5 text-[10px] font-black tracking-[0.14em] text-[#ff5a66] transition hover:bg-[#e50914] hover:text-white sm:inline-flex"
            >
              VIP PASS
            </button>

            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-9 items-center rounded-full bg-[#e50914] px-4 text-[10px] font-black tracking-[0.14em] text-white transition hover:bg-[#ff1b27] lg:inline-flex"
            >
              TELEGRAM ↗
            </a>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT — RESPONSIVE WIDESCREEN DESKTOP (1280px) & MOBILE */}
      <main className="relative z-10 mx-auto max-w-[1280px] px-4 pb-28 pt-6 sm:px-6 md:pb-16 lg:px-8 lg:pt-10">
        {/* ================= TAB 1: HOME ================= */}
        {tab === "home" && (
          <div className="space-y-10 lg:space-y-14">
            {/* WIDESCREEN 2-COLUMN CINEMATIC HERO */}
            <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="space-y-6 lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#e50914]/55 bg-[#e50914]/12 px-4 py-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#e50914]" />
                  <span className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff5a66]">
                    {t.badge}
                  </span>
                </div>

                <div className="space-y-3">
                  <h1 className="text-5xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl">
                    S7FAR
                  </h1>
                  <p className="text-xs font-extrabold tracking-[0.22em] text-[#d4d4dc] sm:text-sm">
                    {t.heroTagline}
                  </p>
                  <p className="max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                    {t.heroDesc}
                  </p>
                </div>

                {/* HONEST ZERO-TRACKS STATUS CARD */}
                <div className="rounded-2xl border border-white/12 bg-[#0d0d13]/90 p-5">
                  <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                    {t.noTracksTitle}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                    {t.noTracksText}
                  </p>
                </div>

                {/* PRIMARY CTAs */}
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="https://t.me/safarhalliev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#e50914] px-6 py-3.5 text-xs font-black tracking-[0.16em] text-white shadow-[0_0_28px_rgba(229,9,20,0.4)] transition hover:bg-[#ff1b27] active:scale-95"
                  >
                    <span>{t.tgBtn}</span>
                    <span>↗</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setVipOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-6 py-3.5 text-xs font-extrabold tracking-[0.14em] text-white transition hover:border-[#e50914] active:scale-95"
                  >
                    <span>{t.vipBtn}</span>
                    <span className="font-mono text-[#ff5a66]">#{vipSerial.slice(-4)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab("visual")}
                    className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.02] px-5 py-3.5 text-xs font-bold tracking-[0.14em] text-white/80 transition hover:border-white/35 hover:text-white"
                  >
                    ВИЗУАЛЬНЫЙ АРХИВ →
                  </button>
                </div>
              </div>

              {/* HERO 35MM FRAMED PORTRAIT */}
              <div className="lg:col-span-5">
                <div
                  onMouseMove={(e) => {
                    if (liteMode) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = (e.clientX - rect.left) / rect.width - 0.5;
                    const y = (e.clientY - rect.top) / rect.height - 0.5;
                    setHeroTilt({ rx: -y * 7, ry: x * 7 });
                  }}
                  onMouseLeave={() => setHeroTilt({ rx: 0, ry: 0 })}
                  style={
                    liteMode
                      ? undefined
                      : {
                          transform: `perspective(1000px) rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
                          transition: "transform 180ms ease-out",
                        }
                  }
                  className="relative overflow-hidden rounded-[30px] border border-[#e50914]/50 bg-[#0b0b10] shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
                >
                  <img
                    src="/media/real/hero_s7far.webp"
                    alt="S7FAR Official Portrait"
                    className="aspect-[4/5] w-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                    <div>
                      <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff5a66]">
                        MONOLITH 07 · 35MM
                      </p>
                      <p className="mt-0.5 text-lg font-black tracking-[0.12em] text-white">
                        S7FAR
                      </p>
                    </div>
                    <span className="rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[10px] text-white/80">
                      PRE-DEBUT
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* LIVE SIGNAL TELEMETRY MILESTONES (ZERO TRACKS / ZERO SPOILERS) */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#121218]/75 px-5 py-4">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-white/50">
                    PORTAL ENGINE
                  </p>
                  <p className="mt-1 text-sm font-black text-white">v15 ARCHITECT · LIVE</p>
                </div>
                <span className="rounded-full border border-[#e50914]/60 bg-[#e50914]/15 px-2.5 py-1 font-mono text-[10px] font-bold text-[#ff5a66]">
                  ONLINE
                </span>
              </div>

              <Link
                href="/brand"
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#121218]/75 px-5 py-4 transition hover:border-[#e50914]/65"
              >
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-white/50">
                    SAFAR BRAND 2.0
                  </p>
                  <p className="mt-1 text-sm font-black text-white">LOCK #1–#6 · BLACK TIDE</p>
                </div>
                <span className="font-mono text-xs font-bold text-[#ff5a66]">→</span>
              </Link>

              <Link
                href="/verify"
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#121218]/75 px-5 py-4 transition hover:border-[#e50914]/65"
              >
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-white/50">
                    DEBUT & NFC VAULT
                  </p>
                  <p className="mt-1 text-sm font-black text-white">PRE-DEBUT · TI-GR5 DEMO</p>
                </div>
                <span className="font-mono text-xs font-bold text-[#ff5a66]">→</span>
              </Link>
            </section>

            {/* 01 · THE STORY (3-COLUMN DESKTOP EDITORIAL) */}
            <section className="space-y-5">
              <div>
                <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                  {t.storyTag}
                </p>
                <h2 className="mt-1 text-2xl font-black tracking-wide text-white sm:text-3xl">
                  {t.storyTitle}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {[
                  { title: t.ch1Title, text: t.ch1Text },
                  { title: t.ch2Title, text: t.ch2Text },
                  { title: t.ch3Title, text: t.ch3Text },
                ].map((ch) => (
                  <article
                    key={ch.title}
                    className="rounded-[24px] border border-white/10 bg-[#0c0c12] p-6 transition hover:border-[#e50914]/55"
                  >
                    <h3 className="text-xs font-black tracking-[0.18em] text-[#ff5a66]">
                      {ch.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/75">{ch.text}</p>
                  </article>
                ))}
              </div>
            </section>

            {/* 02 · VISUAL ARCHIVE PREVIEW (6 REAL PHOTOS) */}
            <section className="space-y-5">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                    VISUAL ARCHIVE · 35MM
                  </p>
                  <h2 className="mt-1 text-2xl font-black tracking-wide text-white sm:text-3xl">
                    ОФИЦИАЛЬНЫЕ КАДРЫ
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => switchTab("visual")}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-[11px] font-extrabold tracking-wider text-white/85 transition hover:border-[#e50914]"
                >
                  ОТКРЫТЬ ГАЛЕРЕЮ →
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {REAL_S7FAR_PHOTOS.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative overflow-hidden rounded-[22px] border border-white/10 bg-[#0c0c12] text-left transition hover:border-[#e50914]/70"
                  >
                    <div className="aspect-[4/5] w-full overflow-hidden">
                      <img
                        src={photo.src}
                        alt={photo.title}
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4">
                      <p className="text-xs font-black tracking-wider text-white">{photo.title}</p>
                      <p className="text-[11px] text-white/65">{photo.caption}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* 03 · UNIVERSE HUB (BRAND + PRESS + TELEGRAM) */}
            <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Link
                href="/brand"
                className="group rounded-[26px] border border-white/12 bg-gradient-to-br from-[#14141d] to-[#09090d] p-6 transition hover:border-[#e50914]"
              >
                <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#ff5a66]">
                  SAFAR BRAND 2.0 · LOOKBOOK
                </p>
                <h3 className="mt-2 text-xl font-black tracking-wide text-white">
                  BLACK TIDE &amp; КАПСУЛА
                </h3>
                <p className="mt-2 text-sm text-white/65">
                  Концептуальная витрина линии одежды и закрытый ранний доступ →
                </p>
              </Link>

              <Link
                href="/press"
                className="group rounded-[26px] border border-white/12 bg-gradient-to-br from-[#14141d] to-[#09090d] p-6 transition hover:border-[#e50914]"
              >
                <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#ff5a66]">
                  PRESS CENTER · EPK
                </p>
                <h3 className="mt-2 text-xl font-black tracking-wide text-white">
                  ДЛЯ СМИ И ЛЕЙБЛОВ
                </h3>
                <p className="mt-2 text-sm text-white/65">
                  Официальная биография, пресс-фото высокого качества и контакты →
                </p>
              </Link>

              <a
                href="https://t.me/safarhalliev"
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-[26px] border border-[#e50914]/65 bg-gradient-to-br from-[#2b070c] to-[#0a0a0f] p-6 transition hover:border-[#e50914]"
              >
                <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#ff5a66]">
                  OFFICIAL CHANNEL · GLOBAL
                </p>
                <h3 className="mt-2 text-xl font-black tracking-wide text-white">
                  TELEGRAM @SAFARHALLIEV
                </h3>
                <p className="mt-2 text-sm text-white/75">
                  Главный штаб новостей: первый релиз выйдет здесь ↗
                </p>
              </a>
            </section>

            {/* 04 · WIDESCREEN WAITLIST BAR */}
            <section className="grid grid-cols-1 items-center gap-6 rounded-[28px] border border-[#e50914]/45 bg-gradient-to-r from-[#18060a] via-[#0e0e14] to-[#0a0a0f] p-6 sm:p-8 lg:grid-cols-12">
              <div className="space-y-1.5 lg:col-span-6">
                <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff5a66]">
                  {t.waitlistTag}
                </p>
                <h2 className="text-2xl font-black tracking-wide text-white">{t.waitlistTitle}</h2>
                <p className="text-sm text-white/70">{t.waitlistSub}</p>
              </div>
              <form onSubmit={submitWaitlist} className="flex flex-col gap-3 sm:flex-row lg:col-span-6">
                <input
                  type="text"
                  value={waitContact}
                  onChange={(e) => setWaitContact(e.target.value)}
                  placeholder="@telegram или email"
                  className="flex-1 rounded-full border border-white/15 bg-black/60 px-5 py-3.5 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={waitSending || waitSent}
                  className="rounded-full bg-[#e50914] px-6 py-3.5 text-xs font-black tracking-[0.14em] text-white transition hover:bg-[#ff1b27] disabled:opacity-60"
                >
                  {waitSent ? "В СПИСКЕ ✓" : waitSending ? "ОТПРАВКА…" : t.waitlistBtn}
                </button>
              </form>
            </section>
          </div>
        )}

        {/* ================= TAB 2: VISUAL GALLERY ================= */}
        {tab === "visual" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                  S7FAR VISUAL ARCHIVE
                </p>
                <h1 className="mt-1 text-3xl font-black tracking-wide text-white">
                  ФОТО И ЗАКУЛИСЬЕ
                </h1>
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "all", label: "Все (6)" },
                    { id: "portrait", label: "Портреты" },
                    { id: "studio", label: "Студия" },
                    { id: "backstage", label: "Закулисье" },
                  ] as { id: PhotoCat; label: string }[]
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setPhotoCat(c.id)}
                    className={`rounded-full px-4 py-2 text-xs font-extrabold tracking-wider transition ${
                      photoCat === c.id
                        ? "bg-[#e50914] text-white"
                        : "border border-white/12 bg-white/[0.04] text-white/75 hover:border-[#e50914]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPhotos.map((photo) => {
                const realIdx = REAL_S7FAR_PHOTOS.findIndex((p) => p.id === photo.id);
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxIdx(realIdx)}
                    className="group overflow-hidden rounded-[24px] border border-white/10 bg-[#0c0c12] text-left transition hover:border-[#e50914]/75"
                  >
                    <div className="aspect-[4/5] w-full overflow-hidden">
                      <img
                        src={photo.src}
                        alt={photo.title}
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-black tracking-wider text-white">{photo.title}</p>
                      <p className="mt-1 text-xs text-white/60">{photo.caption}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 3: LIVE FAN WALL ================= */}
        {tab === "wall" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="sticky top-24 space-y-5 rounded-[28px] border border-white/12 bg-[#0c0c12] p-6">
                <div>
                  <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                    LIVE SUPABASE FEED
                  </p>
                  <h1 className="mt-1 text-2xl font-black tracking-wide text-white">
                    СТЕНА ПЕРВОЙ ВОЛНЫ
                  </h1>
                  <p className="mt-1 text-xs text-white/60">
                    Оставь сигнал поддержки перед официальным дебютом S7FAR.
                  </p>
                </div>

                <form onSubmit={submitFanSignal} className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {FAN_BADGES.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setFanTag(b)}
                        className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold tracking-wider transition ${
                          fanTag === b
                            ? "bg-[#e50914] text-white"
                            : "border border-white/12 bg-white/[0.04] text-white/70"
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
                    placeholder="Твоё имя или город (необязательно)"
                    className="w-full rounded-2xl border border-white/12 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    value={fanMessage}
                    onChange={(e) => setFanMessage(e.target.value)}
                    placeholder="Напиши сообщение на стену S7FAR…"
                    className="w-full rounded-2xl border border-white/12 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={fanSending}
                    className="w-full rounded-full bg-[#e50914] py-3.5 text-xs font-black tracking-[0.16em] text-white transition hover:bg-[#ff1b27] disabled:opacity-60"
                  >
                    {fanSending ? "ОТПРАВКА…" : "ОТПРАВИТЬ СИГНАЛ"}
                  </button>
                </form>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {signals.map((sig) => (
                <article
                  key={sig.id}
                  className="rounded-[22px] border border-white/10 bg-[#0c0c12] p-5"
                >
                  <p className="text-[10px] font-extrabold tracking-[0.18em] text-[#ff5a66]">
                    {sig.city}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-white/85">{sig.message}</p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: AI & BOOKING ================= */}
        {tab === "more" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* S7FAR AI */}
            <section className="flex flex-col justify-between rounded-[28px] border border-white/12 bg-[#0c0c12] p-6 lg:col-span-6">
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                  INTERACTIVE ASSISTANT
                </p>
                <h1 className="mt-1 text-2xl font-black tracking-wide text-white">S7FAR AI</h1>
                <div className="mt-4 max-h-[380px] space-y-3 overflow-y-auto pr-1">
                  {aiMessages.map((m, i) => (
                    <div
                      key={i}
                      className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        m.role === "user"
                          ? "ml-8 bg-[#e50914] text-white"
                          : "mr-8 border border-white/10 bg-white/[0.04] text-white/85"
                      }`}
                    >
                      {m.text}
                    </div>
                  ))}
                  {aiLoading && (
                    <div className="mr-8 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-white/55">
                      S7FAR AI печатает…
                    </div>
                  )}
                </div>
              </div>

              <form onSubmit={sendAiMessage} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Спроси о S7FAR, SAFAR BRAND или сотрудничестве…"
                  className="flex-1 rounded-full border border-white/15 bg-black/55 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="rounded-full bg-[#e50914] px-5 py-3 text-xs font-black tracking-wider text-white hover:bg-[#ff1b27]"
                >
                  →
                </button>
              </form>
            </section>

            {/* BOOKING & EPK */}
            <section className="space-y-5 rounded-[28px] border border-white/12 bg-[#0c0c12] p-6 lg:col-span-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                    BOOKING · PRESS · COLLAB
                  </p>
                  <h2 className="mt-1 text-2xl font-black tracking-wide text-white">
                    ЗАЯВКА И EPK
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={copyOfficialEpk}
                  className="rounded-full border border-[#e50914]/60 bg-[#e50914]/15 px-4 py-2 text-[10px] font-extrabold tracking-wider text-[#ff5a66] transition hover:bg-[#e50914] hover:text-white"
                >
                  {t.copyEpk}
                </button>
              </div>

              <form onSubmit={submitBooking} className="space-y-3.5">
                <div className="flex flex-wrap gap-1.5">
                  {INQUIRY_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setInquiryType(type)}
                      className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold tracking-wider transition ${
                        inquiryType === type
                          ? "bg-[#e50914] text-white"
                          : "border border-white/12 bg-white/[0.04] text-white/70"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={bookName}
                  onChange={(e) => setBookName(e.target.value)}
                  placeholder="Имя / Компания / Артист"
                  required
                  className="w-full rounded-2xl border border-white/12 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none"
                />
                <input
                  type="text"
                  value={bookContact}
                  onChange={(e) => setBookContact(e.target.value)}
                  placeholder="Telegram, Instagram или Email"
                  required
                  className="w-full rounded-2xl border border-white/12 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={bookDetails}
                  onChange={(e) => setBookDetails(e.target.value)}
                  placeholder="Кратко о предложении…"
                  className="w-full rounded-2xl border border-white/12 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={bookSending}
                  className="w-full rounded-full bg-[#e50914] py-3.5 text-xs font-black tracking-[0.16em] text-white transition hover:bg-[#ff1b27] disabled:opacity-60"
                >
                  {bookSending ? "ОТПРАВКА…" : "ОТПРАВИТЬ ЗАЯВКУ"}
                </button>
              </form>
            </section>
          </div>
        )}
      </main>

      {/* DESKTOP FOOTER */}
      <footer className="hidden border-t border-white/[0.08] bg-[#050507] md:block">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-6 text-xs text-white/50 lg:px-8">
          <p className="font-bold tracking-[0.18em] text-white/75">
            © 2026 S7FAR · OFFICIAL ARTIST PORTAL
          </p>
          <div className="flex items-center gap-5">
            <Link href="/brand" className="hover:text-white">
              SAFAR BRAND
            </Link>
            <Link href="/press" className="hover:text-white">
              PRESS / EPK
            </Link>
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#ff5a66] hover:text-white"
            >
              TELEGRAM @SAFARHALLIEV ↗
            </a>
          </div>
        </div>
      </footer>

      {/* MOBILE BOTTOM NAV (HIDDEN ON DESKTOP md:hidden) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#07070b]/95 px-2 py-2 backdrop-blur-xl md:hidden"
        aria-label="Мобильная навигация"
      >
        <div className="mx-auto grid max-w-[460px] grid-cols-4 gap-1">
          {[
            { id: "home" as MainTab, label: t.navHome },
            { id: "visual" as MainTab, label: t.navVisual },
            { id: "wall" as MainTab, label: t.navWall },
            { id: "more" as MainTab, label: "Ещё" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => switchTab(item.id)}
              className={`rounded-xl py-2.5 text-[11px] font-extrabold tracking-wider transition ${
                tab === item.id
                  ? "bg-[#e50914] text-white"
                  : "text-white/65 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* FULLSCREEN PHOTO LIGHTBOX (DESKTOP KEYBOARD + CLICK + MOBILE) */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-lg"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-[780px] flex-col items-center gap-4"
          >
            <div className="flex w-full items-center justify-between">
              <p className="text-xs font-black tracking-[0.2em] text-white/80">
                {REAL_S7FAR_PHOTOS[lightboxIdx].title} ({lightboxIdx + 1}/{REAL_S7FAR_PHOTOS.length})
              </p>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:border-[#e50914]"
              >
                ✕
              </button>
            </div>
            <img
              src={REAL_S7FAR_PHOTOS[lightboxIdx].src}
              alt={REAL_S7FAR_PHOTOS[lightboxIdx].title}
              className="max-h-[72vh] w-auto rounded-2xl border border-white/15 object-contain"
            />
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + REAL_S7FAR_PHOTOS.length) % REAL_S7FAR_PHOTOS.length
                  )
                }
                className="rounded-full border border-white/15 bg-white/[0.06] px-5 py-2 text-xs font-bold text-white hover:border-[#e50914]"
              >
                ← Назад
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % REAL_S7FAR_PHOTOS.length)
                }
                className="rounded-full border border-white/15 bg-white/[0.06] px-5 py-2 text-xs font-bold text-white hover:border-[#e50914]"
              >
                Далее →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LAZY-LOADED 3D VIP PASS MODAL */}
      {vipOpen && (
        <VipPassModal
          vipSerial={vipSerial}
          onClose={() => setVipOpen(false)}
          onToast={showToast}
        />
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#e50914]/70 bg-[#09090f]/95 px-5 py-2.5 text-xs font-extrabold tracking-wider text-white shadow-2xl md:bottom-8">
          {toast}
        </div>
      )}
    </div>
  );
}
