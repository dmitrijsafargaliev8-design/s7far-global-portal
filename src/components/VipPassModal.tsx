"use client";

import React, { useState } from "react";

interface VipPassModalProps {
  vipSerial: string;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export default function VipPassModal({
  vipSerial,
  onClose,
  onToast,
}: VipPassModalProps) {
  const [vipName, setVipName] = useState("");
  const [vipTilt, setVipTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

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

      const rad = ctx.createRadialGradient(540, 420, 40, 540, 420, 520);
      rad.addColorStop(0, "rgba(229,9,20,0.42)");
      rad.addColorStop(1, "rgba(5,5,7,0)");
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, 1080, 1500);

      ctx.strokeStyle = "rgba(229,9,20,0.8)";
      ctx.lineWidth = 6;
      ctx.strokeRect(48, 48, 984, 1404);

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

      ctx.fillStyle = "rgba(255,255,255,0.75)";
      for (let i = 0; i < 42; i++) {
        const w = i % 3 === 0 ? 7 : i % 2 === 0 ? 3 : 5;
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
      onToast("VIP Pass PNG сохранён!");
    } catch {
      onToast("Не удалось сохранить Pass");
    }
  };

  return (
    <div
      className="s7-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-lg"
      onClick={onClose}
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
            onClick={onClose}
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
  );
}
