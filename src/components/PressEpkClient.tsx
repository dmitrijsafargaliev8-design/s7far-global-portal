"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BRAND_PALETTE, REAL_S7FAR_PHOTOS } from "@/data/brandData";
import { submitBookingInquiry } from "@/lib/supabase";

const BIOS = {
  shortRu:
    "S7FAR (Дмитрий Сафаргалиев / SAFARHALLIEV) — независимый артист и основатель SAFAR BRAND 2.0. Проект объединяет 35mm-кинематографию, монохромный визуальный код (#050507 × #e50914) и инженерную эстетику. Статус: подготовка дебютного релиза.",
  shortEn:
    "S7FAR (Dmitry Safargaliev / SAFARHALLIEV) is an independent artist and founder of SAFAR BRAND 2.0. Merging 35mm cinema aesthetics, Pitch Black × Electric Crimson visual identity, and engineered design. Status: Pre-Debut.",
  longRu:
    "S7FAR (Дмитрий Сафаргалиев) — независимый артист из Одессы, выстраивающий цельную мультидисциплинарную вселенную на стыке звука, 35mm-визуала и собственного бренда одежды SAFAR BRAND 2.0. Сейчас проект находится в закрытом предрелизном этапе: официальные треки и отрывки не публикуются до старта дебютного релиза. Все анонсы и прямые коммуникации ведутся через официальный портал и Telegram @safarhalliev.",
  longEn:
    "S7FAR (Dmitry Safargaliev) is an independent artist from Odesa building a cohesive multidisciplinary universe across sound, 35mm nocturnal visuals, and the engineered apparel label SAFAR BRAND 2.0. Currently in a focused pre-debut stage with zero publicly released tracks or snippets prior to the official debut launch. All premieres and press inquiries are coordinated directly via @safarhalliev.",
};

export default function PressEpkClient() {
  const [bioLang, setBioLang] = useState<"ru" | "en">("ru");
  const [toast, setToast] = useState<string | null>(null);
  const [org, setOrg] = useState("");
  const [contact, setContact] = useState("");
  const [brief, setBrief] = useState("");
  const [sending, setSending] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${label} скопировано`);
    } catch {
      notify("Скопируй текст вручную");
    }
  };

  const handlePressInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!org.trim() || !contact.trim() || sending) return;
    setSending(true);
    try {
      await submitBookingInquiry(
        `PRESS/EPK · ${org.trim()}`,
        contact.trim(),
        brief.trim() || "Медиа/лейбл запрос со страницы /press"
      );
      setOrg("");
      setContact("");
      setBrief("");
      notify("Запрос для прессы отправлен");
    } catch {
      notify("Сохранено локально — продублируй в @safarhalliev");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white selection:bg-[#e50914] selection:text-white">
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#050507]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-bold tracking-wider text-white/90 transition hover:border-[#e50914]"
          >
            ← S7FAR PORTAL
          </Link>
          <span className="text-xs font-black tracking-[0.26em] text-white">
            PRESS CENTER · EPK PRO
          </span>
          <div className="flex items-center gap-2">
            <Link
              href="/brand"
              className="hidden rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white/80 hover:border-[#e50914] sm:inline-flex"
            >
              SAFAR BRAND
            </Link>
            <Link
              href="/verify"
              className="hidden rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white/80 hover:border-[#e50914] md:inline-flex"
            >
              NFC VERIFY
            </Link>
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#e50914] px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-white"
            >
              CONTACT ↗
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] space-y-12 px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        {/* TOP EPK + KEY FACTS */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-5 rounded-[28px] border border-white/12 bg-[#121218]/80 p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-block rounded-full border border-[#e50914]/60 bg-[#e50914]/15 px-3.5 py-1 text-[10px] font-extrabold tracking-[0.22em] text-[#ff5a66]">
                OFFICIAL ELECTRONIC PRESS KIT
              </span>
              <div className="flex items-center gap-1 rounded-full border border-white/12 bg-[#050507] p-1">
                {(["ru", "en"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setBioLang(code)}
                    className={`rounded-full px-3 py-1 text-[10px] font-black tracking-widest transition ${
                      bioLang === code
                        ? "bg-[#e50914] text-white"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
              S7FAR (SAFARHALLIEV)
            </h1>

            <div className="space-y-3 rounded-2xl border border-white/10 bg-[#050507]/85 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold tracking-[0.2em] text-[#ff5a66]">
                  SHORT BIO · {bioLang.toUpperCase()}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyText(bioLang === "ru" ? BIOS.shortRu : BIOS.shortEn, "Короткое био")
                  }
                  className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[10px] font-bold tracking-wider text-white transition hover:border-[#e50914]"
                >
                  КОПИРОВАТЬ
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[#d4d4dc]">
                {bioLang === "ru" ? BIOS.shortRu : BIOS.shortEn}
              </p>
            </div>

            <div className="space-y-3 rounded-2xl border border-white/10 bg-[#050507]/85 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold tracking-[0.2em] text-[#ff5a66]">
                  FULL PRESS BIO · {bioLang.toUpperCase()}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyText(bioLang === "ru" ? BIOS.longRu : BIOS.longEn, "Полное био")
                  }
                  className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[10px] font-bold tracking-wider text-white transition hover:border-[#e50914]"
                >
                  КОПИРОВАТЬ
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[#d4d4dc]/80 sm:text-sm">
                {bioLang === "ru" ? BIOS.longRu : BIOS.longEn}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <a
                href="https://t.me/safarhalliev"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-[#e50914]/60 bg-[#e50914]/15 px-4 py-3.5 text-xs font-extrabold tracking-wider text-white transition hover:bg-[#e50914]"
              >
                <span>TELEGRAM @SAFARHALLIEV</span>
                <span>↗</span>
              </a>
              <a
                href="https://t.me/safarhalliev_music"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3.5 text-xs font-extrabold tracking-wider text-white/90 transition hover:border-[#e50914]"
              >
                <span>CHANNEL @SAFARHALLIEV_MUSIC</span>
                <span>↗</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-[28px] border border-white/12 bg-[#121218]/80 p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-4">
              <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                KEY FACTS · GLOBAL_ONLY
              </p>
              <dl className="divide-y divide-white/10 text-sm">
                <div className="flex justify-between py-3">
                  <dt className="text-white/55">Артист</dt>
                  <dd className="font-bold text-white">S7FAR / Дмитрий Сафаргалиев</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-white/55">Статус</dt>
                  <dd className="font-bold text-[#ff5a66]">Pre-Debut (Zero Tracks)</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-white/55">Бренд</dt>
                  <dd className="font-bold text-white">SAFAR BRAND 2.0 (SB7·04)</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-white/55">Визуальный код</dt>
                  <dd className="font-mono text-xs font-bold text-white">
                    #050507 × #e50914 × #ffffff
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-white/55">Букинг и СМИ</dt>
                  <dd className="font-bold text-white">@safarhalliev</dd>
                </div>
              </dl>
            </div>

            {/* WORDMARK SVG DOWNLOAD */}
            <div className="rounded-2xl border border-white/10 bg-[#050507] p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#ff5a66]">
                    OFFICIAL VECTOR ASSET
                  </p>
                  <p className="mt-1 text-sm font-black text-white">S7FAR Wordmark (SVG)</p>
                </div>
                <a
                  href="/brand/s7far-wordmark.svg"
                  download
                  className="rounded-full border border-[#e50914]/70 bg-[#e50914]/15 px-4 py-2 text-[10px] font-extrabold tracking-widest text-white transition hover:bg-[#e50914]"
                >
                  SVG ↓
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* BRAND COLOR PALETTE (1-CLICK HEX COPY) */}
        <section className="space-y-4">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
              VISUAL IDENTITY · 90 / 7 / 3
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-wide text-white">
              ОФИЦИАЛЬНАЯ ПАЛИТРА (КЛИК ДЛЯ КОПИРОВАНИЯ HEX)
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {BRAND_PALETTE.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => copyText(swatch.hex, swatch.hex)}
                className="group rounded-2xl border border-white/12 bg-[#121218]/80 p-3 text-left transition hover:border-[#e50914]"
              >
                <div
                  className="h-14 w-full rounded-xl border border-white/15"
                  style={{ backgroundColor: swatch.hex }}
                />
                <p className="mt-3 text-xs font-black text-white">{swatch.name}</p>
                <p className="font-mono text-[11px] font-bold text-[#ff5a66]">{swatch.hex}</p>
                <p className="mt-0.5 text-[10px] text-white/50">{swatch.role}</p>
              </button>
            ))}
          </div>
        </section>

        {/* OFFICIAL PRESS PHOTOS */}
        <section className="space-y-5">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
              PRESS PHOTOS · HIGH-RES WEBP
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-wide text-white">
              ОФИЦИАЛЬНЫЕ ПРЕСС-ФОТО
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {REAL_S7FAR_PHOTOS.map((photo) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-[22px] border border-white/10 bg-[#121218]/80"
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-xs font-black tracking-wider text-white">{photo.title}</p>
                    <p className="text-[11px] text-white/55">{photo.caption}</p>
                  </div>
                  <a
                    href={photo.src}
                    download
                    className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-white transition hover:border-[#e50914]"
                  >
                    СКАЧАТЬ
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* DIRECT PRESS & LABEL INQUIRY FORM */}
        <section className="rounded-[28px] border border-white/12 bg-[#121218]/80 p-6 sm:p-8">
          <div className="mb-5">
            <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff5a66]">
              MEDIA · LABELS · SYNC · BOOKING
            </p>
            <h2 className="mt-1 text-2xl font-black text-white">ПРЯМОЙ ЗАПРОС В ПРЕСС-ЦЕНТР</h2>
          </div>
          <form onSubmit={handlePressInquiry} className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <input
              type="text"
              required
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              placeholder="Издание, лейбл или имя"
              className="rounded-2xl border border-white/15 bg-[#050507] px-4 py-3.5 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none md:col-span-4"
            />
            <input
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Telegram / Email"
              className="rounded-2xl border border-white/15 bg-[#050507] px-4 py-3.5 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none md:col-span-4"
            />
            <input
              type="text"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Коротко о запросе (интервью, съёмка, коллаб)"
              className="rounded-2xl border border-white/15 bg-[#050507] px-4 py-3.5 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none md:col-span-4"
            />
            <div className="md:col-span-12">
              <button
                type="submit"
                disabled={sending}
                className="rounded-full bg-[#e50914] px-7 py-3.5 text-xs font-black tracking-[0.16em] text-white transition hover:bg-[#ff1b27] disabled:opacity-50"
              >
                {sending ? "ОТПРАВЛЯЮ..." : "ОТПРАВИТЬ ЗАПРОС"}
              </button>
            </div>
          </form>
        </section>
      </main>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#e50914] bg-[#050507]/95 px-5 py-2.5 text-xs font-extrabold tracking-wider text-white shadow-[0_0_30px_rgba(229,9,20,0.4)]">
          {toast}
        </div>
      )}
    </div>
  );
}
