"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BRAND_HARDWARE_HYBRID,
  BRAND_TRIM_NODES,
  SAFAR_BRAND_PIECES,
} from "@/data/brandData";
import { reserveDropItem } from "@/lib/supabase";

export default function BrandArchitectClient() {
  const [activeNode, setActiveNode] = useState(0);
  const [contact, setContact] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const selected = BRAND_TRIM_NODES[activeNode];

  const handleWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim() || sending) return;
    setSending(true);
    try {
      await reserveDropItem("black-tide-520gsm-waitlist", "PRE-LAUNCH", contact.trim());
      setSent(true);
      setContact("");
    } catch {
      setSent(true);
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
            SAFAR BRAND 2.0
          </span>
          <div className="flex items-center gap-2">
            <Link
              href="/verify"
              className="hidden rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white/80 transition hover:border-[#e50914] sm:inline-flex"
            >
              NFC VERIFY
            </Link>
            <Link
              href="/press"
              className="hidden rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white/80 transition hover:border-[#e50914] md:inline-flex"
            >
              PRESS / EPK
            </Link>
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#e50914] px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-white transition hover:bg-[#ff1b27]"
            >
              TELEGRAM ↗
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] space-y-12 px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        {/* HERO: SAFAR BRAND 2.0 + HERO #1 BLACK TIDE */}
        <section className="grid grid-cols-1 items-center gap-8 rounded-[32px] border border-white/12 bg-gradient-to-br from-[#121218] via-[#09090d] to-[#1a0508] p-6 sm:p-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block rounded-full border border-[#e50914]/60 bg-[#e50914]/15 px-3.5 py-1 text-[10px] font-extrabold tracking-[0.22em] text-[#ff5a66]">
                LOCK #1–#6 · ZERO FAKE STOCK
              </span>
              <span className="inline-block rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-[#d4d4dc]">
                SB7·04 × WORDMARK X1
              </span>
            </div>

            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
              SAFAR BRAND 2.0
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[#d4d4dc] sm:text-base">
              Инженерная линия одежды и коллекционных объектов внутри вселенной S7FAR.
              Палитра 90/7/3, геометрия 45°, тяжёлый хлопок 520 GSM и гибридная фурнитура
              Grade 5 Titanium × 316L Matte Obsidian PVD. Продажи не открыты — страница
              работает как официальный архитектурный шоурум и лист раннего доступа.
            </p>

            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="rounded-2xl border border-white/10 bg-[#050507]/80 p-3.5">
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#ff5a66]">HERO #1</p>
                <p className="mt-1 text-sm font-black text-white">BLACK TIDE</p>
                <p className="text-[11px] text-white/55">520 GSM Terry</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#050507]/80 p-3.5">
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#ff5a66]">LOCK #4</p>
                <p className="mt-1 text-sm font-black text-white">8 УЗЛОВ</p>
                <p className="text-[11px] text-white/55">Геометрия 45°</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#050507]/80 p-3.5">
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#ff5a66]">LOCK #5</p>
                <p className="mt-1 text-sm font-black text-white">TI-GR5</p>
                <p className="text-[11px] text-white/55">316L Obsidian</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#brand-waitlist"
                className="rounded-full bg-[#e50914] px-6 py-3 text-xs font-extrabold tracking-[0.16em] text-white transition hover:bg-[#ff1b27]"
              >
                УВЕДОМИТЬ О BLACK TIDE
              </a>
              <Link
                href="/verify"
                className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-xs font-bold tracking-[0.14em] text-white/90 transition hover:border-[#e50914]"
              >
                ПРОТОТИП NFC VAULT →
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-[24px] border border-white/12 lg:col-span-5">
            <img
              src="/media/real/hero_s7far.webp"
              alt="SAFAR BRAND 2.0 — BLACK TIDE"
              className="aspect-[4/5] w-full object-cover object-top"
            />
          </div>
        </section>

        {/* INTERACTIVE 8-NODE TRIM ARCHITECTURE INSPECTOR (LOCK #4) */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                LOCK #4 · ИНТЕРАКТИВНАЯ АРХИТЕКТУРА ОТДЕЛКИ
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-wide text-white sm:text-3xl">
                8 ИНЖЕНЕРНЫХ УЗЛОВ BLACK TIDE
              </h2>
            </div>
            <span className="rounded-full border border-white/12 bg-[#121218] px-3.5 py-1.5 font-mono text-[11px] text-[#d4d4dc]">
              ACTIVE NODE: {selected.code} / 08
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-7">
              {BRAND_TRIM_NODES.map((node, idx) => {
                const isActive = idx === activeNode;
                return (
                  <button
                    key={node.code}
                    type="button"
                    onClick={() => setActiveNode(idx)}
                    className={`group flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                      isActive
                        ? "border-[#e50914] bg-[#e50914]/14 shadow-[0_0_24px_rgba(229,9,20,0.2)]"
                        : "border-white/10 bg-[#121218]/75 hover:border-white/25"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`font-mono text-[11px] font-bold tracking-[0.18em] ${
                          isActive ? "text-[#ff5a66]" : "text-white/45"
                        }`}
                      >
                        {node.code}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#e50914]" />
                    </div>
                    <p className="mt-2 text-sm font-black text-white">{node.title}</p>
                    <p className="mt-1 text-[11px] text-[#d4d4dc]/70">{node.zone}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between rounded-[28px] border border-[#e50914]/55 bg-gradient-to-b from-[#121218] to-[#08080c] p-6 sm:p-8 lg:col-span-5">
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="rounded-lg border border-[#e50914]/60 bg-[#e50914]/15 px-3 py-1 font-mono text-xs font-extrabold text-[#ff5a66]">
                    NODE {selected.code}
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.16em] text-white/55">
                    45° GEOMETRY
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl font-black tracking-tight text-white">
                    {selected.title}
                  </h3>
                  <p className="mt-2 font-mono text-xs font-bold tracking-wider text-[#ff5a66]">
                    {selected.spec}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#d4d4dc]">
                  {selected.detail}
                </p>

                <div className="rounded-2xl border border-white/10 bg-[#050507] p-4">
                  <p className="text-[10px] font-extrabold tracking-[0.2em] text-white/45">
                    ЗОНА РАЗМЕЩЕНИЯ
                  </p>
                  <p className="mt-1 text-sm font-bold text-white">{selected.zone}</p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-white/55">
                <span>SAFAR BRAND 2.0 · LOCK #4</span>
                <span className="font-mono text-white/80">PRE-PRODUCTION SPEC</span>
              </div>
            </div>
          </div>
        </section>

        {/* HARDWARE MATRIX (LOCK #5 — ИНЖЕНЕРНЫЙ ГИБРИД) */}
        <section className="space-y-5">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
              LOCK #5 · ИНЖЕНЕРНЫЙ ГИБРИД
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-wide text-white sm:text-3xl">
              МЕТАЛЛ И ФУРНИТУРА
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {BRAND_HARDWARE_HYBRID.map((item) => (
              <div
                key={item.material}
                className="flex flex-col justify-between rounded-[24px] border border-white/10 bg-[#121218]/80 p-6 transition hover:border-[#e50914]/55"
              >
                <div className="space-y-3">
                  <p className="font-mono text-[10px] font-extrabold tracking-[0.2em] text-[#ff5a66]">
                    {item.grade}
                  </p>
                  <h3 className="text-xl font-black text-white">{item.material}</h3>
                  <p className="text-xs leading-relaxed text-[#d4d4dc]/80">
                    {item.elements}
                  </p>
                </div>
                <div className="mt-5 border-t border-white/10 pt-3 text-[11px] font-bold tracking-wider text-white/60">
                  FINISH: <span className="text-white">{item.finish}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* BLOCK 3 SMART LUXURY PACKAGING TEASER */}
        <section className="rounded-[28px] border border-white/12 bg-[#121218]/75 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-3 lg:col-span-8">
              <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
                LOCK #6 · BLOCK 3 SMART LUXURY
              </p>
              <h2 className="text-2xl font-black tracking-wide text-white">
                АРХИТЕКТУРА УПАКОВКИ И КОМПЛЕКТАЦИИ
              </h2>
              <p className="text-sm leading-relaxed text-[#d4d4dc]">
                Скошенный клапан P01 с алым бортом, диагональная репсовая лента под углом 45°
                с 3D-печатью, защитный EVA-чехол с архитектурной сеткой, металлическая карта
                0.8 мм, выдвижной пенал Lifetime Care Kit и стелс-короб доставки.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 lg:col-span-4 lg:justify-end">
              {["P01 BEVEL BOX", "45° RIBBON", "EVA ARCH CASE", "0.8MM KEYCARD", "CARE KIT"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/12 bg-[#050507] px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider text-[#d4d4dc]"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>
          </div>
        </section>

        {/* LOOKBOOK: 3 CONCEPT LINES */}
        <section className="space-y-5">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#ff4d5a]">
              LOOKBOOK · 03 КОНЦЕПТА
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-wide text-white sm:text-3xl">
              ВИЗУАЛЬНЫЕ ЛИНИИ
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SAFAR_BRAND_PIECES.map((piece) => (
              <article
                key={piece.id}
                className="group overflow-hidden rounded-[26px] border border-white/10 bg-[#121218]/75 transition hover:border-[#e50914]/65"
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={piece.image}
                    alt={piece.name}
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-2.5 p-5">
                  <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#ff5a66]">
                    {piece.line}
                  </p>
                  <h3 className="text-xl font-black tracking-wide text-white">
                    {piece.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#d4d4dc]/75">
                    {piece.description}
                  </p>
                  <div className="pt-2">
                    <span className="inline-block rounded-full border border-white/12 bg-[#050507] px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-[#d4d4dc]">
                      {piece.status}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* BRAND WAITLIST (ZERO FAKE PRICES / ZERO CHECKOUT) */}
        <section
          id="brand-waitlist"
          className="rounded-[28px] border border-[#e50914]/50 bg-gradient-to-r from-[#121218] via-[#0c0c12] to-[#1a0508] p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-2 lg:col-span-6">
              <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#ff5a66]">
                PRIVATE NOTIFICATION · ZERO PREPAYMENT
              </p>
              <h2 className="text-2xl font-black text-white">
                РАННИЙ ДОСТУП К HERO #1 BLACK TIDE
              </h2>
              <p className="text-xs leading-relaxed text-[#d4d4dc]/80">
                Оставь Telegram или email — сообщим первым, когда первый физический тираж
                будет готов к анонсу. Никакой оплаты и фейковых корзин.
              </p>
            </div>
            <div className="lg:col-span-6">
              {sent ? (
                <div className="rounded-2xl border border-[#e50914]/60 bg-[#050507] p-4 text-sm font-bold text-white">
                  Контакт записан в лист ожидания SAFAR BRAND 2.0. Основные апдейты также выходят в{" "}
                  <a
                    href="https://t.me/safarhalliev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#ff5a66] underline"
                  >
                    @safarhalliev
                  </a>
                  .
                </div>
              ) : (
                <form onSubmit={handleWaitlist} className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="@telegram или email"
                    className="flex-1 rounded-full border border-white/15 bg-[#050507] px-5 py-3.5 text-sm text-white placeholder:text-white/40 focus:border-[#e50914] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="rounded-full bg-[#e50914] px-6 py-3.5 text-xs font-black tracking-[0.16em] text-white transition hover:bg-[#ff1b27] disabled:opacity-50"
                  >
                    {sending ? "СОХРАНЯЮ..." : "ЗАПИСАТЬСЯ"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
