import type { Metadata } from "next";
import VerifyVaultClient from "@/components/VerifyVaultClient";

export const metadata: Metadata = {
  title: "NFC Titanium Vault — Prototype Verify",
  description:
    "Прототип системы проверки подлинности серийных титановых пластин SAFAR BRAND 2.0 (BLACK TIDE · Ti-Gr5 · NTAG 424 DNA).",
  alternates: { canonical: "/verify" },
};

export default function VerifyPage() {
  return <VerifyVaultClient />;
}
