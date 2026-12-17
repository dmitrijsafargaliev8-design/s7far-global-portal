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
    "Официальная цифровая платформа независимого артиста S7FAR (Дмитрий Сафаргалиев / SAFARHALLIEV). Визуальная вселенная, SAFAR BRAND, пресс-кит и вход в первую волну.",
  manifest: "/manifest.json",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "S7FAR",
    title: "S7FAR — Official Artist Portal",
    description:
      "Официальный портал независимого артиста S7FAR. Визуальный архив, SAFAR BRAND и Press Center.",
    images: [{ url: "/media/real/hero_s7far.webp", width: 1200, height: 1200, alt: "S7FAR" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "S7FAR — Official Artist Portal",
    description: "Независимый артист S7FAR. Официальный портал, визуал и SAFAR BRAND.",
    images: ["/media/real/hero_s7far.webp"],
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
    "@type": "MusicGroup",
    name: "S7FAR",
    alternateName: "SAFARHALLIEV",
    url: SITE_URL,
    image: `${SITE_URL}/media/real/hero_s7far.webp`,
    sameAs: ["https://t.me/safarhalliev", "https://t.me/safarhalliev_music"],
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
