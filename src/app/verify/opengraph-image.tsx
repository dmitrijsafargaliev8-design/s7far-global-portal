import { renderS7farOgCard } from "@/lib/ogCard";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "S7FAR — NFC Titanium Vault Verification";

export default function VerifyOpenGraphImage() {
  return renderS7farOgCard({
    badge: "NFC TITANIUM VAULT · NTAG 424 DNA",
    title: "VERIFY OBJECT",
    subtitle:
      "Прототип криптографической верификации серийных пластин SAFAR BRAND 2.0 (Ti-Gr5 · BLACK TIDE).",
    footerRight: "PROTOTYPE PREVIEW",
  });
}
