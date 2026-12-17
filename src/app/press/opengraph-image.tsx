import { renderS7farOgCard } from "@/lib/ogCard";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "S7FAR — Press Center & Official EPK";

export default function PressOpenGraphImage() {
  return renderS7farOgCard({
    badge: "OFFICIAL ELECTRONIC PRESS KIT",
    title: "PRESS / EPK",
    subtitle:
      "Официальные пресс-фото 35mm, биография RU/EN, бренд-палитра и прямые контакты для СМИ, лейблов и букинга.",
    footerRight: "MEDIA READY",
  });
}
