import type { Metadata } from "next";
import BrandArchitectClient from "@/components/BrandArchitectClient";

export const metadata: Metadata = {
  title: "SAFAR BRAND 2.0 — Architecture & Lookbook",
  description:
    "Интерактивная витрина SAFAR BRAND 2.0: Hero #1 BLACK TIDE (520 GSM), 8 узлов архитектуры отделки (LOCK #4), Инженерный ГИБРИД Ti-Gr5 × 316L PVD и ранний доступ без фейковых цен.",
  alternates: { canonical: "/brand" },
};

export default function BrandPage() {
  return <BrandArchitectClient />;
}
