import type { Metadata } from "next";
import PressEpkClient from "@/components/PressEpkClient";

export const metadata: Metadata = {
  title: "Press Center & Official EPK",
  description:
    "Официальный пресс-кит (EPK) артиста S7FAR: биография RU/EN, палитра, векторный логотип, реальные пресс-фото и прямая форма для СМИ, лейблов и букинга.",
  alternates: { canonical: "/press" },
};

export default function PressPage() {
  return <PressEpkClient />;
}
