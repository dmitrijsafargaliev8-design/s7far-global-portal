"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import portalData from "@/data/portalData.json";
import { fetchFanSignals, postFanSignal, reserveDropItem, submitBookingInquiry } from "@/lib/supabase";

const LiquidShaderCore = dynamic(() => import("./LiquidShaderCore"), { ssr: false });

const WORLD_SCALES: Record<string, number[][]> = {
  rnb: [[220, 261.6, 329.6, 392, 493.8], [174.6, 220, 261.6, 329.6]],
  lyric: [[196, 246.9, 293.6, 392], [164.8, 196, 246.9, 329.6]],
  arena: [[110, 164.8, 220, 329.6], [130.8, 196, 261.6, 392]],
  cinema: [[146.8, 174.6, 220, 261.6], [130.8, 164.8, 196, 246.9]],
  club: [[246.9, 293.6, 370, 440], [220, 261.6, 329.6, 392]],
  drive: [[138.6, 164.8, 207.6, 277.2], [123.5, 146.8, 185, 246.9]],
};

export default function S7farUniverseClient() {
  const [lang, setLang] = useState<"ru" | "en">("ru");
  const [worldIdx, setWorldIdx] = useState(0);
  const [cfIdx, setCfIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [overdrive, setOverdrive] = useState(false);
  const [heroVideo, setHeroVideo] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [customTrack, setCustomTrack] = useState("");
  const [theaterIdx, setTheaterIdx] = useState<number | null>(null);
  const [theaterLut, setTheaterLut] = useState<"raw" | "noir" | "blood" | "gold">("raw");
  const [photoIdx, setPhotoIdx] = useState<number | null>(null);
  const [vipName, setVipName] = useState("@S7FAR_GUEST");
  const [vipEd, setVipEd] = useState<"crimson" | "gold" | "chrome">("crimson");
  const [vipSerial, setVipSerial] = useState("S7-07-9042");
  const [dropSizes, setDropSizes] = useState<Record<string, string>>({
    "drop-hoodie": "L",
    "drop-vinyl": "180G LP",
    "drop-balaclava": "ONE SIZE",
  });
  const [reserved, setReserved] = useState<Record<string, boolean>>({});
  const [selCity, setSelCity] = useState("ODESA");
  const [feedInput, setFeedInput] = useState("");
  const [fanFeed, setFanFeed] = useState<Array<{ city: string; message: string }>>([
    { city: "ODESA", message: "Waiting for the global drop 🔥" },
    { city: "TOKYO", message: "Melodic R&B world hits different" },
    { city: "BERLIN", message: "35mm arena lasers look insane" },
  ]);
  const [toastMsg, setToastMsg] = useState("");

  const energyRef = useRef(0);
  const actxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toast = (m: string) => {
    setToastMsg(m);
    setTimeout(() => setToastMsg((prev) => (prev === m ? "" : prev)), 2600);
  };

  useEffect(() => {
    fetchFanSignals(10).then((rows) => {
      if (rows && rows.length) {
        setFanFeed(rows.map((r) => ({ city: r.city, message: r.message })));
      }
    });
  }, []);

  const ensureAudio = () => {
    if (actxRef.current) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const g = ctx.createGain();
    g.gain.value = 0.78;
    const an = ctx.createAnalyser();
    an.fftSize = 256;
    g.connect(an);
    an.connect(ctx.destination);
    actxRef.current = ctx;
    masterRef.current = g;
    analyserRef.current = an;
  };

  const stopAudio = () => {
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (customAudioRef.current) customAudioRef.current.pause();
    energyRef.current = 0;
  };

  const startAudio = (wIndex = worldIdx) => {
    ensureAudio();
    const ctx = actxRef.current!;
    if (ctx.state === "suspended") ctx.resume();
    setIsPlaying(true);

    if (customAudioRef.current) {
      customAudioRef.current.play().catch(() => {});
      return;
    }

    if (timerRef.current) clearInterval(timerRef.current);
    const w = portalData.worlds[wIndex];
    const tick = () => {
      const now = ctx.currentTime;
      const s = stepRef.current % 16;
      if (s === 0 || s === 6 || s === 10) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(118, now);
        o.frequency.exponentialRampToValueAtTime(34, now + 0.19);
        g.gain.setValueAtTime(0.38, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        o.connect(g).connect(masterRef.current!);
        o.start(now); o.stop(now + 0.3);
        energyRef.current = 0.92;
      } else {
        energyRef.current *= 0.75;
      }
      if (s === 0 || s === 8) {
        const sc = WORLD_SCALES[w.id] || WORLD_SCALES.rnb;
        const chord = sc[Math.floor(stepRef.current / 16) % sc.length];
        chord.forEach((f) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = w.id === "arena" ? "sawtooth" : "triangle";
          o.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.06, now + 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
          o.connect(g).connect(masterRef.current!);
          o.start(now); o.stop(now + 0.95);
        });
      }
      stepRef.current++;
    };
    timerRef.current = setInterval(tick, (60 / w.bpm / 4) * 1000);
    tick();
  };

  useEffect(() => {
    let raf = 0;
    const buf = new Uint8Array(128);
    const loop = () => {
      if (analyserRef.current && customAudioRef.current && !customAudioRef.current.paused) {
        analyserRef.current.getByteFrequencyData(buf);
        let sum = 0;
        for (let i = 0; i < 24; i++) sum += buf[i];
        energyRef.current = Math.min(1.2, (sum / (24 * 255)) * 1.15);
      } else if (!isPlaying) {
        energyRef.current *= 0.92;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const onAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    ensureAudio();
    if (customAudioRef.current) customAudioRef.current.pause();
    const audio = new Audio(URL.createObjectURL(file));
    audio.crossOrigin = "anonymous";
    audio.loop = true;
    const src = actxRef.current!.createMediaElementSource(audio);
    src.connect(masterRef.current!);
    customAudioRef.current = audio;
    const clean = file.name.replace(/\.[^.]+$/, "");
    setCustomTrack(clean);
    startAudio();
    toast(`🎧 WebGL FFT активен под трек: ${clean}`);
  };

  const downloadVipPng = () => {
    const cv = document.createElement("canvas");
    cv.width = 1200; cv.height = 740;
    const cx = cv.getContext("2d")!;
    const gr = cx.createLinearGradient(0, 0, 1200, 740);
    if (vipEd === "gold") { gr.addColorStop(0, "#2a1e08"); gr.addColorStop(0.5, "#705218"); gr.addColorStop(1, "#cfa045"); }
    else if (vipEd === "chrome") { gr.addColorStop(0, "#0f1117"); gr.addColorStop(0.5, "#383e4d"); gr.addColorStop(1, "#9099ad"); }
    else { gr.addColorStop(0, "#160407"); gr.addColorStop(0.45, "#3a0710"); gr.addColorStop(1, "#5e4418"); }
    cx.fillStyle = gr; cx.fillRect(0, 0, 1200, 740);
    cx.strokeStyle = "#faebc0"; cx.lineWidth = 4; cx.strokeRect(28, 28, 1144, 684);
    cx.fillStyle = "#fff"; cx.font = "900 56px sans-serif"; cx.fillText("S7FAR · CLUB 07 VIP", 72, 130);
    cx.fillStyle = "#faebc0"; cx.font = "bold 70px sans-serif"; cx.fillText(vipName || "@S7FAR", 72, 410);
    cx.fillStyle = "#fff"; cx.font = "600 28px monospace"; cx.fillText(`ID #${vipSerial} · GLOBAL PASS 2026`, 72, 650);
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = `S7FAR_VIP_${vipSerial}.png`;
    a.click();
    toast("⬇ VIP Pass PNG сохранён!");
  };

  const world = portalData.worlds[worldIdx];
  const curRel = portalData.releases[cfIdx];

  return (
    <div className={`min-h-screen relative ${overdrive ? "shadow-[inset_0_0_120px_rgba(255,18,38,0.34)]" : ""}`}>
      {/* Stage Laser Overdrive */}
      {overdrive && (
        <div className="fixed inset-0 pointer-events-none z-10 mix-blend-screen overflow-hidden">
          <div className="s7-beam-a absolute -top-[20%] left-[22%] w-[2px] h-[160%] bg-gradient-to-b from-crimson to-transparent shadow-[0_0_30px_6px_rgba(255,18,38,0.5)]" />
          <div className="s7-beam-b absolute -top-[20%] left-[64%] w-[2px] h-[160%] bg-gradient-to-b from-goldBright to-transparent shadow-[0_0_26px_5px_rgba(230,194,115,0.45)]" />
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="audio/*" onChange={onAudioUpload} className="hidden" />

      {/* Luxury Minimal Floating Header */}
      <header className="fixed top-0 inset-x-0 z-50 px-4 md:px-10 py-3 flex items-center justify-between bg-gradient-to-b from-obsidian/90 via-obsidian/45 to-transparent backdrop-blur-md">
        <a href="#hero" className="shrink-0">
          <img src="/brand/s7far-wordmark.svg" alt="S7FAR" className="w-[84px] md:w-[98px] drop-shadow-[0_0_14px_rgba(255,18,38,0.45)]" />
        </a>
        <nav className="hidden lg:flex items-center gap-1 p-1 rounded-full border border-white/10 bg-obsidian/70">
          {[["#hero", "Миры"], ["#discography", "Релизы"], ["#cinema", "Кино 9:16"], ["#lookbook", "35mm"], ["#drop07", "Drop 07"], ["#club07", "CLUB 07"], ["#epk", "EPK"]].map(([h, l]) => (
            <a key={h} href={h} className="px-3.5 py-1.5 rounded-full text-xs uppercase tracking-widest text-ivory/75 hover:text-white hover:bg-crimson/20 transition">{l}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={() => setOverdrive((v) => !v)} className={`h-9 px-3 rounded-full border font-mono text-xs transition ${overdrive ? "border-crimson bg-crimson/25 shadow-[0_0_18px_rgba(255,18,38,0.45)]" : "border-white/10 bg-obsidian/75 hover:border-gold"}`}>⚡ 07</button>
          <button onClick={() => setLang((l) => (l === "ru" ? "en" : "ru"))} className="h-9 px-3 rounded-full border border-white/10 bg-obsidian/75 font-mono text-xs hover:border-gold">{lang.toUpperCase()}</button>
          <button onClick={() => setMenuOpen(true)} className="lg:hidden h-9 px-3 rounded-full border border-white/10 bg-obsidian/75 font-mono text-xs">MENU</button>
        </div>
      </header>

      {/* Mobile Menu Sheet */}
      {menuOpen && (
        <div className="fixed inset-0 z-[100] bg-obsidian/95 backdrop-blur-2xl flex flex-col justify-center p-8">
          <div className="flex justify-between items-center mb-8">
            <img src="/brand/s7far-wordmark.svg" alt="S7FAR" className="w-28" />
            <button onClick={() => setMenuOpen(false)} className="px-4 py-2 rounded-full border border-white/15 font-mono text-xs">✕ CLOSE</button>
          </div>
          <div className="grid gap-4 mb-8">
            {[["#hero", "6 Звуковых Миров"], ["#discography", "3D Дискография"], ["#cinema", "7 Реальных Клипов 9:16"], ["#lookbook", "35mm Lookbook (11)"], ["#drop07", "Capsule Drop 07"], ["#club07", "CLUB 07 VIP"], ["#epk", "Global Radar & EPK"]].map(([h, l]) => (
              <a key={h} href={h} onClick={() => setMenuOpen(false)} className="text-2xl font-display font-bold border-b border-white/10 pb-2">{l}</a>
            ))}
          </div>
          <button onClick={() => { setMenuOpen(false); fileInputRef.current?.click(); }} className="py-3.5 rounded-full bg-gradient-to-r from-goldBright to-gold text-obsidian font-bold text-sm">📂 Загрузить свой MP3/WAV в WebGL</button>
        </div>
      )}

      {/* 01. FULL-BLEED CINEMATIC HERO + REAL THREE.JS WEBGL SHADER CORE */}
      <section id="hero" className="relative min-h-[100svh] flex flex-col justify-end pt-24 pb-24 px-4 md:px-12 overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 z-0 bg-obsidian">
          <img src={world.bg} alt={world.en} className="w-full h-full object-cover brightness-[0.55] contrast-[1.12] transition-all duration-700" />
          {heroVideo && portalData.clips[0] && (
            <video src={portalData.clips[0].video} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover opacity-70" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian/92 via-obsidian/50 to-obsidian/30" />
          <div className="absolute inset-0 bg-gradient-to-b from-obsidian/50 via-transparent to-obsidian" />
        </div>

        <div className="relative z-10 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-[1.15fr_400px] gap-8 items-center my-auto">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] uppercase text-goldBright mb-3">
              <span className="w-2 h-2 rounded-full bg-crimson shadow-[0_0_12px_#ff1226] animate-pulse" />
              WORLD {world.num} · {(lang === "ru" ? world.ru : world.en).toUpperCase()} · {world.bpm} BPM
            </div>
            <h1 className="font-display font-extrabold text-5xl sm:text-6xl lg:text-8xl tracking-tight leading-[0.92] text-white">
              S7FAR
              <span className="block font-serif italic font-normal text-4xl sm:text-5xl lg:text-7xl bg-gradient-to-r from-white via-goldBright to-crimson bg-clip-text text-transparent mt-1 leading-[1.06]">
                {lang === "ru" ? "Вселенная звука без границ." : "Sound without borders."}
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-ivory/80 text-base md:text-lg leading-relaxed">
              {lang === "ru" ? world.desc_ru : world.desc_en}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => (isPlaying ? stopAudio() : startAudio())} className="px-6 py-3.5 rounded-full bg-gradient-to-r from-crimson to-[#a60616] text-white font-bold text-sm shadow-[0_12px_34px_rgba(255,18,38,0.42)] hover:-translate-y-0.5 transition">
                {isPlaying ? "❚❚ Пауза" : "▶ Запустить живой звук"}
              </button>
              <button onClick={() => setTheaterIdx(0)} className="px-6 py-3.5 rounded-full bg-gradient-to-r from-goldBright to-gold text-obsidian font-bold text-sm hover:-translate-y-0.5 transition">
                🎬 7 клипов 9:16
              </button>
              <button onClick={() => fileInputRef.current?.click()} className="px-5 py-3.5 rounded-full border border-white/15 bg-obsidian/70 text-ivory font-semibold text-sm hover:border-gold transition">
                📂 Свой MP3/WAV
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <LiquidShaderCore energyRef={energyRef} overdrive={overdrive} />
            <div className="flex items-center gap-3 font-mono text-[11px] text-goldBright mt-1">
              <span>WEBGL GLSL CORE · DRAG 3D</span>
              <button onClick={() => setHeroVideo((v) => !v)} className={`px-3 py-1 rounded-full border ${heroVideo ? "border-crimson bg-crimson/25" : "border-white/15"}`}>🎥 VIDEO BG</button>
            </div>
          </div>
        </div>

        {/* 6 Multi-Genre Sound World Switcher */}
        <div className="relative z-10 max-w-7xl w-full mx-auto mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {portalData.worlds.map((w, idx) => (
            <button
              key={w.id}
              onClick={() => {
                setWorldIdx(idx);
                if (isPlaying && !customTrack) { stopAudio(); setTimeout(() => startAudio(idx), 40); }
              }}
              className={`p-3 rounded-2xl border text-left backdrop-blur-md transition ${idx === worldIdx ? "border-crimson bg-gradient-to-br from-crimson/25 to-gold/10 shadow-[0_0_24px_rgba(255,18,38,0.28)]" : "border-white/10 bg-obsidian/70 hover:border-gold"}`}
            >
              <span className="block font-mono text-[10px] text-goldBright">{w.num} · {w.bpm} BPM</span>
              <span className="block text-xs font-bold mt-1 truncate">{lang === "ru" ? w.ru : w.en}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 02. 3D COVERFLOW DISCOGRAPHY */}
      <section id="discography" data-reveal className="max-w-7xl mx-auto px-4 md:px-10 py-20">
        <div className="flex flex-wrap justify-between items-end gap-4 pb-5 mb-10 border-b border-white/10">
          <div>
            <span className="font-mono text-xs tracking-[0.18em] text-gold block mb-1">02 // 3D CATALOG</span>
            <h2 className="font-display text-3xl md:text-5xl font-extrabold">Дискография <span className="font-serif italic font-normal text-goldBright">3D Coverflow</span></h2>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setCfIdx((i) => (i - 1 + portalData.releases.length) % portalData.releases.length)} className="px-4 py-2 rounded-full border border-white/15 font-mono text-xs hover:border-gold">← PREV</button>
            <button onClick={() => setCfIdx((i) => (i + 1) % portalData.releases.length)} className="px-4 py-2 rounded-full border border-white/15 font-mono text-xs hover:border-gold">NEXT →</button>
          </div>
        </div>
        <div className="relative h-[340px] md:h-[420px] flex items-center justify-center overflow-hidden [perspective:1200px]">
          {portalData.releases.map((r, i) => {
            const n = portalData.releases.length;
            let off = i - cfIdx;
            if (off > n / 2) off -= n;
            if (off < -n / 2) off += n;
            const abs = Math.abs(off);
            return (
              <article
                key={r.slug}
                onClick={() => setCfIdx(i)}
                style={{
                  transform: `translateX(${off * 180}px) translateZ(${-abs * 130}px) rotateY(${off * -26}deg)`,
                  zIndex: 20 - abs,
                  opacity: abs > 2 ? 0 : 1 - abs * 0.28,
                }}
                className={`absolute w-[230px] md:w-[300px] rounded-2xl overflow-hidden cursor-pointer border transition-all duration-500 shadow-2xl ${off === 0 ? "border-goldBright shadow-[0_0_40px_rgba(255,18,38,0.3)]" : "border-white/10"}`}
              >
                <img src={r.cover} alt={r.title} className="w-full aspect-square object-cover" />
              </article>
            );
          })}
        </div>
        <div className="text-center mt-4">
          <div className="font-mono text-xs text-goldBright">{curRel.catalogId} · {curRel.bpm} BPM · {curRel.key}</div>
          <h3 className="text-2xl font-display font-bold mt-1">{curRel.title}</h3>
        </div>
      </section>

      {/* 03. ALL 7 REAL 9:16 CINEMA CUTS */}
      <section id="cinema" data-reveal className="max-w-7xl mx-auto px-4 md:px-10 py-20">
        <div className="flex flex-wrap justify-between items-end gap-4 pb-5 mb-10 border-b border-white/10">
          <div>
            <span className="font-mono text-xs tracking-[0.18em] text-gold block mb-1">03 // A24 VERTICAL SCREENING ROOM</span>
            <h2 className="font-display text-3xl md:text-5xl font-extrabold">7 реальных <span className="font-serif italic font-normal text-goldBright">клипов 9:16</span></h2>
          </div>
          <button onClick={() => setTheaterIdx(0)} className="px-5 py-2.5 rounded-full bg-crimson text-white font-bold text-xs">▶ Fullscreen Theater</button>
        </div>
        <div className="grid grid-flow-col auto-cols-[220px] md:auto-cols-[245px] gap-4 overflow-x-auto pb-4 snap-x">
          {portalData.clips.map((c, i) => (
            <article key={c.id} onClick={() => setTheaterIdx(i)} className="relative aspect-[9/16] rounded-2xl overflow-hidden border border-white/10 hover:border-crimson cursor-pointer snap-start group">
              <video src={c.video} poster={c.poster} muted loop playsInline preload="metadata" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              <div className="absolute top-2.5 inset-x-3 flex justify-between font-mono text-[10px]">
                <span className="text-crimson">● 0{i + 1}/0{portalData.clips.length}</span>
                <span>{c.durationSec}S</span>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-3.5 pt-10 bg-gradient-to-t from-obsidian via-obsidian/70 to-transparent">
                <div className="font-bold text-sm">{c.title}</div>
                <div className="font-mono text-[10px] text-goldBright mt-1">▶ A24 THEATER</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 04. 11-FRAME 35MM EDITORIAL LOOKBOOK */}
      <section id="lookbook" data-reveal className="max-w-7xl mx-auto px-4 md:px-10 py-20">
        <div className="pb-5 mb-10 border-b border-white/10">
          <span className="font-mono text-xs tracking-[0.18em] text-gold block mb-1">04 // 35MM VISUAL ARCHIVE · 11 FRAMES</span>
          <h2 className="font-display text-3xl md:text-5xl font-extrabold">Эстетика <span className="font-serif italic font-normal text-goldBright">35mm Lookbook</span></h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {portalData.gallery.map((g, i) => (
            <article key={g.id} onClick={() => setPhotoIdx(i)} className={`relative rounded-2xl overflow-hidden border border-white/10 hover:border-gold cursor-pointer group ${g.span === "wide" ? "md:col-span-2 aspect-video" : "aspect-[4/3]"}`}>
              <img src={g.src} alt={g.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
              <div className="absolute inset-x-0 bottom-0 p-4 pt-12 bg-gradient-to-t from-obsidian/95 to-transparent">
                <div className="font-mono text-[10px] text-crimson">● {g.tag}</div>
                <div className="font-bold text-sm mt-0.5">{g.title}</div>
                <div className="font-mono text-[10px] text-goldBright">{g.meta}</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 05. DROP 07 LUXURY CAPSULE */}
      <section id="drop07" data-reveal className="max-w-7xl mx-auto px-4 md:px-10 py-20">
        <div className="pb-5 mb-10 border-b border-white/10">
          <span className="font-mono text-xs tracking-[0.18em] text-gold block mb-1">05 // LIMITED PHYSICAL ARCHIVE</span>
          <h2 className="font-display text-3xl md:text-5xl font-extrabold">Капсула <span className="font-serif italic font-normal text-goldBright">Drop 07</span></h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {portalData.drops.map((d) => {
            const sz = dropSizes[d.id] || d.sizes[0];
            const isRes = !!reserved[d.id];
            return (
              <article key={d.id} className="rounded-2xl overflow-hidden border border-white/10 bg-white/[0.02] flex flex-col hover:border-gold transition">
                <img src={d.img} alt={d.title} className="w-full aspect-[4/3] object-cover" />
                <div className="p-5 flex flex-col gap-3 flex-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-goldBright">{d.code}</span>
                    <span className="text-crimson">{d.ed}</span>
                  </div>
                  <h3 className="font-bold text-base">{d.title}</h3>
                  <p className="text-xs text-ivory/65">{d.sub}</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {d.sizes.map((s) => (
                      <button key={s} onClick={() => setDropSizes((p) => ({ ...p, [d.id]: s }))} className={`px-2.5 py-1 rounded-lg border font-mono text-[11px] ${sz === s ? "border-goldBright bg-gold/20 text-white" : "border-white/10 text-ivory/70"}`}>{s}</button>
                    ))}
                  </div>
                  <button
                    onClick={async () => {
                      setReserved((p) => ({ ...p, [d.id]: !isRes }));
                      if (!isRes) await reserveDropItem(d.id, sz);
                      toast(!isRes ? `🔔 Забронировано (${sz})!` : "Бронь снята");
                    }}
                    className={`mt-auto py-2.5 rounded-full font-bold text-xs transition ${isRes ? "bg-gold text-obsidian" : "bg-crimson text-white"}`}
                  >
                    {isRes ? `✓ Забронировано (${sz})` : `🔔 Ранний доступ (${sz})`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 06. CLUB 07 VIP PASS + SUPABASE RADAR & BOOKING */}
      <section id="club07" data-reveal className="max-w-7xl mx-auto px-4 md:px-10 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] flex flex-col gap-4">
            <span className="font-mono text-xs text-goldBright">06 // CLUB 07 METALLIC VIP PASS</span>
            <div className={`aspect-[1.62/1] rounded-2xl p-6 flex flex-col justify-between border shadow-2xl ${vipEd === "gold" ? "bg-gradient-to-br from-[#2a1e08] via-[#705218] to-[#cfa045] border-goldBright" : vipEd === "chrome" ? "bg-gradient-to-br from-[#0f1117] via-[#383e4d] to-[#9099ad] border-slate-200" : "bg-gradient-to-br from-[#160407] via-[#3a0710] to-[#5e4418] border-gold/50"}`}>
              <div className="flex justify-between items-center">
                <img src="/brand/s7far-wordmark.svg" alt="S7FAR" className="w-24" />
                <span className="font-mono text-xs text-goldBright">ACCESS 07</span>
              </div>
              <div>
                <div className="font-mono text-[10px] text-gold">MEMBER HOLDER</div>
                <div className="text-2xl font-display font-bold">{vipName || "@S7FAR"}</div>
              </div>
              <div className="flex justify-between font-mono text-xs text-goldBright">
                <span>ID #{vipSerial}</span>
                <span>GLOBAL · 2026</span>
              </div>
            </div>
            <input value={vipName} onChange={(e) => setVipName(e.target.value)} maxLength={24} className="px-4 py-3 rounded-xl border border-white/10 bg-obsidian text-sm" placeholder="@handle" />
            <div className="flex gap-2 flex-wrap">
              {(["crimson", "gold", "chrome"] as const).map((ed) => (
                <button key={ed} onClick={() => setVipEd(ed)} className={`px-3.5 py-1.5 rounded-full border font-mono text-xs ${vipEd === ed ? "border-crimson bg-crimson/25" : "border-white/10"}`}>{ed.toUpperCase()}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={downloadVipPng} className="px-5 py-2.5 rounded-full bg-gold text-obsidian font-bold text-xs">⬇ Скачать VIP PNG</button>
              <button onClick={() => setVipSerial(`S7-07-${Math.floor(1000 + Math.random() * 8999)}`)} className="px-4 py-2.5 rounded-full border border-white/15 font-mono text-xs">↻ Новый номер</button>
            </div>
          </div>

          <div id="epk" className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] flex flex-col gap-4">
            <span className="font-mono text-xs text-goldBright">07 // LIVE SUPABASE FAN RADAR &amp; BOOKING</span>
            <div className="flex gap-1.5 flex-wrap">
              {["ODESA", "WARSAW", "BERLIN", "LONDON", "NEW YORK", "TOKYO"].map((c) => (
                <button key={c} onClick={() => setSelCity(c)} className={`px-3 py-1 rounded-full border font-mono text-[11px] ${selCity === c ? "border-crimson bg-crimson/25" : "border-white/10"}`}>{c}</button>
              ))}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!feedInput.trim()) return;
                const msg = feedInput.trim();
                setFanFeed((prev) => [{ city: selCity, message: msg }, ...prev].slice(0, 10));
                setFeedInput("");
                await postFanSignal(selCity, msg);
                toast(`📡 Сигнал из ${selCity} отправлен!`);
              }}
              className="flex gap-2"
            >
              <input value={feedInput} onChange={(e) => setFeedInput(e.target.value)} maxLength={80} className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 bg-obsidian text-sm" placeholder={`Сигнал из ${selCity}...`} />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-gold text-obsidian font-bold text-xs">Отправить</button>
            </form>
            <div className="grid gap-1.5 max-h-36 overflow-y-auto">
              {fanFeed.map((f, idx) => (
                <div key={idx} className="px-3 py-2 rounded-lg border border-white/5 bg-obsidian/80 text-xs flex justify-between">
                  <span><strong className="text-goldBright">{f.city}</strong> · {f.message}</span>
                  <span className="font-mono text-crimson">LIVE</span>
                </div>
              ))}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                await submitBookingInquiry(String(fd.get("org")), String(fd.get("contact")), String(fd.get("brief")));
                e.currentTarget.reset();
                toast("✦ Заявка отправлена в Supabase / @safarhalliev!");
              }}
              className="grid gap-2.5 pt-3 border-t border-white/10"
            >
              <input name="org" required className="px-4 py-2.5 rounded-xl border border-white/10 bg-obsidian text-sm" placeholder="Агентство / Фестиваль / Лейбл" />
              <input name="contact" required className="px-4 py-2.5 rounded-xl border border-white/10 bg-obsidian text-sm" placeholder="Email или Telegram @handle" />
              <textarea name="brief" rows={2} className="px-4 py-2.5 rounded-xl border border-white/10 bg-obsidian text-sm" placeholder="Город, даты, синк или шоу..." />
              <button type="submit" className="py-3 rounded-full bg-crimson text-white font-bold text-xs">✦ Отправить Booking / Sync бриф</button>
            </form>
          </div>
        </div>
      </section>

      <footer className="py-10 pb-28 text-center font-mono text-xs text-ivory/50 border-t border-white/10">
        S7FAR GLOBAL SOUND UNIVERSE · NEXT.JS 15 + THREE.JS WEBGL + GSAP + SUPABASE · <a href="https://t.me/safarhalliev" target="_blank" rel="noopener noreferrer" className="text-goldBright underline">@safarhalliev</a>
      </footer>

      {/* Floating Glass Audio Dock */}
      <aside className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[min(740px,calc(100%-1.2rem))] px-3 py-2 rounded-full border border-crimson/45 bg-obsidian/85 backdrop-blur-xl shadow-2xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <img src={curRel.cover} alt={curRel.title} className={`w-10 h-10 rounded-full object-cover border border-gold shrink-0 ${isPlaying ? "animate-[spin_10s_linear_infinite]" : ""}`} />
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">{customTrack || curRel.title}</div>
            <div className="font-mono text-[10px] text-goldBright truncate">{customTrack ? "LIVE WEBGL FFT · YOUR FILE" : `WORLD ${world.num} · ${world.bpm} BPM`}</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button onClick={() => fileInputRef.current?.click()} className="w-9 h-9 rounded-full border border-white/15 bg-white/5 text-xs" title="Загрузить MP3/WAV">📂</button>
          <button onClick={() => (isPlaying ? stopAudio() : startAudio())} className="w-9 h-9 rounded-full bg-crimson text-white text-xs shadow-[0_0_16px_rgba(255,18,38,0.5)]">{isPlaying ? "❚❚" : "▶"}</button>
        </div>
      </aside>

      {/* Fullscreen 9:16 A24 Cinema Theater Modal */}
      {theaterIdx !== null && (
        <div onClick={() => setTheaterIdx(null)} className="fixed inset-0 z-[120] bg-obsidian/92 backdrop-blur-xl flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="relative h-[min(88vh,780px)] aspect-[9/16] max-w-[96vw] rounded-3xl overflow-hidden border border-gold/50 bg-black">
            <video src={portalData.clips[theaterIdx].video} poster={portalData.clips[theaterIdx].poster} autoPlay loop playsInline controls className={`w-full h-full object-cover ${theaterLut === "raw" ? "" : `lut-${theaterLut}`}`} />
            <div className="absolute top-3 right-3 grid gap-2">
              <button onClick={() => setTheaterIdx(null)} className="px-3 py-1.5 rounded-full bg-obsidian/80 border border-white/20 text-xs">✕</button>
              <button onClick={() => setTheaterIdx((theaterIdx - 1 + portalData.clips.length) % portalData.clips.length)} className="px-3 py-1.5 rounded-full bg-obsidian/80 border border-white/20 text-xs">↑</button>
              <button onClick={() => setTheaterIdx((theaterIdx + 1) % portalData.clips.length)} className="px-3 py-1.5 rounded-full bg-crimson text-white text-xs">↓</button>
            </div>
            <div className="absolute bottom-14 inset-x-3 flex gap-1.5 flex-wrap">
              {(["raw", "noir", "blood", "gold"] as const).map((l) => (
                <button key={l} onClick={() => setTheaterLut(l)} className={`px-2.5 py-1 rounded-full font-mono text-[10px] border ${theaterLut === l ? "border-crimson bg-crimson/35" : "border-white/20 bg-obsidian/70"}`}>{l.toUpperCase()}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Photo Lightbox Modal */}
      {photoIdx !== null && (
        <div onClick={() => setPhotoIdx(null)} className="fixed inset-0 z-[120] bg-obsidian/92 backdrop-blur-xl flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="max-w-4xl w-full rounded-3xl border border-gold/40 bg-obsidian p-4">
            <img src={portalData.gallery[photoIdx].src} alt={portalData.gallery[photoIdx].title} className="w-full max-h-[72vh] object-contain rounded-xl bg-black" />
            <div className="flex justify-between items-center mt-3">
              <div>
                <div className="font-bold text-sm">{portalData.gallery[photoIdx].title}</div>
                <div className="font-mono text-xs text-goldBright">{portalData.gallery[photoIdx].meta}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setPhotoIdx((photoIdx - 1 + portalData.gallery.length) % portalData.gallery.length)} className="px-3 py-1.5 rounded-full border border-white/20 text-xs">←</button>
                <button onClick={() => setPhotoIdx((photoIdx + 1) % portalData.gallery.length)} className="px-3 py-1.5 rounded-full bg-crimson text-xs">→</button>
                <button onClick={() => setPhotoIdx(null)} className="px-3 py-1.5 rounded-full border border-white/20 text-xs">✕</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[140] px-5 py-2.5 rounded-full border border-gold bg-obsidian/95 font-mono text-xs text-goldBright shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
