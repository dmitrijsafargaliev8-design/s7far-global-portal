import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL = "https://s7far-global-portal-b3a2.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "S7FAR — Official Artist Portal",
    template: "%s · S7FAR",
  },
  description:
    "Официальная цифровая платформа независимого артиста S7FAR (Дмитрий Сафаргалиев / SAFARHALLIEV). Визуальная вселенная, SAFAR BRAND 2.0, NFC Vault и Press Center.",
  manifest: "/manifest.json",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "S7FAR",
    title: "S7FAR — Official Artist Portal",
    description:
      "Официальный портал независимого артиста S7FAR. Визуальный архив, SAFAR BRAND 2.0 и Press Center.",
  },
  twitter: {
    card: "summary_large_image",
    title: "S7FAR — Official Artist Portal",
    description:
      "Независимый артист S7FAR. Официальный портал, SAFAR BRAND 2.0 и Press Center.",
  },
};

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MusicGroup",
        "@id": `${SITE_URL}/#artist`,
        name: "S7FAR",
        alternateName: ["SAFARHALLIEV", "SFR"],
        url: SITE_URL,
        image: `${SITE_URL}/media/real/hero_s7far.webp`,
        sameAs: ["https://t.me/safarhalliev", "https://t.me/safarhalliev_music"],
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#founder`,
        name: "Dmitry Safargaliev",
        alternateName: "S7FAR",
        url: SITE_URL,
        sameAs: ["https://t.me/safarhalliev", "https://t.me/safarhalliev_music"],
      },
      {
        "@type": "Brand",
        "@id": `${SITE_URL}/brand#safar-brand`,
        name: "SAFAR BRAND 2.0",
        url: `${SITE_URL}/brand`,
        logo: `${SITE_URL}/brand/s7far-wordmark.svg`,
      },
    ],
  };

  return (
    <html lang="ru" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-[#050507] text-white antialiased">
        {children}
      </body>
    </html>
  );
}
