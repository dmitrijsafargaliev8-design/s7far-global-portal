import { renderS7farOgCard } from "@/lib/ogCard";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "S7FAR — Official Artist Portal";

export default function OpenGraphImage() {
  return renderS7farOgCard({
    badge: "OFFICIAL ARTIST PORTAL · PRE-DEBUT",
    title: "S7FAR",
    subtitle:
      "Независимый артист. 35mm монохромный визуальный архив, SAFAR BRAND 2.0 и закрытый вход в первую волну.",
    footerRight: "V15 · LIVE",
  });
}
