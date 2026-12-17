"use client";

import React, { useState } from "react";
import Link from "next/link";

interface PrototypeRecord {
  serial: string;
  objectName: string;
  edition: string;
  material: string;
  fabric: string;
  chip: string;
  status: string;
  note: string;
}

const DEMO_RECORDS: Record<string, PrototypeRecord> = {
  "BT-001-100": {
    serial: "BLACK TIDE · 001/100 · TI-GR5",
    objectName: "HERO #1: BLACK TIDE",
    edition: "PROTOTYPE #001 (PRE-LAUNCH DEMO)",
    material: "Grade 5 Titanium + 316L Matte Obsidian PVD + #8 Excella",
    fabric: "520 GSM French Terry · 90/7/3 Monochrome",
    chip: "NTAG 424 DNA · AES-128 SUN Tap Preview",
    status: "PRE-LAUNCH PROTOTYPE · NOT FOR SALE",
    note: "Эталонная демонстрация будущей NFC-верификации серийной титановой пластины SAFAR BRAND 2.0.",
  },
  "BT-007-100": {
    serial: "BLACK TIDE · 007/100 · TI-GR5",
    objectName: "HERO #1: BLACK TIDE",
    edition: "PROTOTYPE #007 (ARCHIVE DEMO)",
    material: "Grade 5 Titanium + 316L Matte Obsidian PVD + #8 Excella",
    fabric: "520 GSM French Terry · 8-Node Trim Architecture",
    chip: "NTAG 424 DNA · Ferrite Shielded TPU Vault",
    status: "PRE-LAUNCH PROTOTYPE · NOT FOR SALE",
    note: "Физический выпуск ещё не стартовал. Реальные криптоключи активируются только в момент запуска тиража.",
  },
};

export default function VerifyVaultClient() {
  const [inputCode, setInputCode] = useState("BT-001-100");
  const [checkedCode, setCheckedCode] = useState("BT-001-100");

  const normalized = checkedCode.trim().toUpperCase();
  const record = DEMO_RECORDS[normalized] || null;

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckedCode(inputCode);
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
            NFC TITANIUM VAULT
          </span>
          <div className="flex items-center gap-2">
            <Link
              href="/brand"
              className="hidden rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-white/80 hover:border-[#e50914] sm:inline-flex"
            >
              SAFAR BRAND
            </Link>
            <a
              href="https://t.me/safarhalliev"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#e50914] px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-white"
            >
              TELEGRAM ↗
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] space-y-10 px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* LEFT: VERIFICATION CONSOLE */}
          <div className="space-y-6 rounded-[30px] border border-white/12 bg-[#121218]/80 p-6 sm:p-8 lg:col-span-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#e50914]/60 bg-[#e50914]/15 px-3.5 py-1 text-[10px] font-extrabold tracking-[0.22em] text-[#ff5a66]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e50914]" />
                PROTOTYPE PREVIEW · NTAG 424 DNA
              </span>
              <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
                NFC VAULT VERIFY
              </h1>
              <p className="text-sm leading-relaxed text-[#d4d4dc]">
                Демонстрация протокола проверки подлинности для титановых пластин SAFAR
                BRAND 2.0 (`Ti-Gr5 · 95×70 mm`). Продажи ещё не открыты — сейчас доступны
                только эталонные прототип-коды.
              </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-3">
              <label
                htmlFor="vault-serial"
                className="block font-mono text-[10px] font-bold tracking-[0.22em] text-white/55"
              >
                СЕРИЙНЫЙ КОД ПЛАСТИНЫ (DEMO)
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="vault-serial"
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="Например: BT-001-100"
                  className="flex-1 rounded-2xl border border-white/15 bg-[#050507] px-4 py-3.5 font-mono text-sm uppercase text-white placeholder:text-white/35 focus:border-[#e50914] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-2xl bg-[#e50914] px-6 py-3.5 text-xs font-black tracking-[0.16em] text-white transition hover:bg-[#ff1b27]"
                >
                  ПРОВЕРИТЬ
                </button>
              </div>
            </form>

            <div className="space-y-2">
              <p className="font-mono text-[10px] tracking-[0.2em] text-white/45">
                БЫСТРЫЕ ПРОТОТИП-КОДЫ:
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.keys(DEMO_RECORDS).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setInputCode(code);
                      setCheckedCode(code);
                    }}
                    className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold transition ${
                      normalized === code
                        ? "border-[#e50914] bg-[#e50914]/20 text-white"
                        : "border-white/15 bg-[#050507] text-[#d4d4dc] hover:border-white/35"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: TITANIUM PLATE RESULT CARD */}
          <div className="flex flex-col justify-between rounded-[30px] border border-[#e50914]/55 bg-gradient-to-br from-[#121218] via-[#09090d] to-[#1a0508] p-6 sm:p-8 lg:col-span-6">
            {record ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-mono text-xs font-extrabold tracking-[0.18em] text-[#ff5a66]">
                    {record.serial}
                  </span>
                  <span className="rounded-full border border-[#e50914]/60 bg-[#e50914]/15 px-3 py-1 font-mono text-[10px] font-bold text-white">
                    DEMO PASS
                  </span>
                </div>

                <div>
                  <p className="font-mono text-[10px] tracking-[0.22em] text-white/50">
                    {record.edition}
                  </p>
                  <h2 className="mt-1 text-2xl font-black text-white sm:text-3xl">
                    {record.objectName}
                  </h2>
                </div>

                <dl className="divide-y divide-white/10 text-xs sm:text-sm">
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="text-white/50">Статус</dt>
                    <dd className="font-mono font-bold text-[#ff5a66]">{record.status}</dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="text-white/50">Ткань</dt>
                    <dd className="font-bold text-white sm:text-right">{record.fabric}</dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="text-white/50">Фурнитура</dt>
                    <dd className="font-bold text-white sm:text-right">{record.material}</dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                    <dt className="text-white/50">NFC-модуль</dt>
                    <dd className="font-mono text-xs font-bold text-[#d4d4dc] sm:text-right">
                      {record.chip}
                    </dd>
                  </div>
                </dl>

                <p className="rounded-2xl border border-white/10 bg-[#050507]/85 p-4 text-xs leading-relaxed text-[#d4d4dc]">
                  {record.note}
                </p>
              </div>
            ) : (
              <div className="flex h-full flex-col justify-center space-y-4 py-10 text-center">
                <p className="font-mono text-xs font-extrabold tracking-[0.22em] text-[#ff5a66]">
                  SERIAL NOT FOUND IN PROTOTYPE REGISTRY
                </p>
                <h2 className="text-2xl font-black text-white">КОД НЕ АКТИВИРОВАН</h2>
                <p className="mx-auto max-w-md text-xs leading-relaxed text-[#d4d4dc]/75">
                  Код <span className="font-mono text-white">{normalized || "—"}</span> не
                  найден. Физический тираж SAFAR BRAND 2.0 ещё не запущен — используй
                  демо-коды <span className="font-mono text-white">BT-001-100</span> или{" "}
                  <span className="font-mono text-white">BT-007-100</span>.
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <Link
                href="/brand"
                className="text-xs font-extrabold tracking-wider text-white/85 transition hover:text-[#ff5a66]"
              >
                ← СМОТРЕТЬ 8 УЗЛОВ BLACK TIDE
              </Link>
              <a
                href="https://t.me/safarhalliev"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[11px] font-bold text-[#ff5a66] hover:underline"
              >
                @SAFARHALLIEV ↗
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
