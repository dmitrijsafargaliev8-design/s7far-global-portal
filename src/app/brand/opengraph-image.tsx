import { renderS7farOgCard } from "@/lib/ogCard";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "SAFAR BRAND 2.0 — Architecture & Lookbook";

export default function BrandOpenGraphImage() {
  return renderS7farOgCard({
    badge: "SAFAR BRAND 2.0 · LOCK #1–#6",
    title: "BLACK TIDE",
    subtitle:
      "520 GSM French Terry · 8 узлов архитектуры отделки · Grade 5 Titanium & 316L Matte Obsidian PVD.",
    footerRight: "PRE-LAUNCH SHOWCASE",
  });
}
