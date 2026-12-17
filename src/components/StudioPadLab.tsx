"use client";

import React, { useRef, useState } from "react";

const PADS = [
  { id: "sub808", label: "SUB 808", sub: "38 Hz" },
  { id: "kick", label: "KICK", sub: "PUNCH" },
  { id: "rim", label: "RIM", sub: "SNAP" },
  { id: "hat", label: "HAT", sub: "TRAP" },
  { id: "chord", label: "CHORD", sub: "D MINOR" },
  { id: "drop", label: "SUB DROP", sub: "CINEMA" },
];

export default function StudioPadLab() {
  const [activePad, setActivePad] = useState<string | null>(null);
  const padCtxRef = useRef<AudioContext | null>(null);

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
      // ignore WebAudio restrictions
    }
  };

  return (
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
        {PADS.map((p) => {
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
  );
}
