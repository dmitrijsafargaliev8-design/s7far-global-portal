import type { Metadata, Viewport } from "next";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import "./globals.css";

const SITE_URL = "https://s7far-global-portal-b3a2.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "S7FAR — Official Artist Portal | SAFARHALLIEV",
    template: "%s | S7FAR",
  },
  description:
    "Official digital portal of S7FAR (SAFARHALLIEV): exclusive pre-debut audio teasers, 9:16 A24 cinema reels, live 808 FX lab, VIP Pass, and debut waitlist.",
  keywords: [
    "S7FAR",
    "SAFARHALLIEV",
    "official artist portal",
    "music teasers",
    "A24 reels",
    "pre-debut",
    "dark hip-hop",
    "electronic cinema",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "S7FAR Official Portal",
    title: "S7FAR — Official Artist Portal",
    description:
      "Exclusive pre-debut teasers, 9:16 cinema visuals, live 808 Pad Lab, and First Wave VIP Pass.",
    images: [
      {
        url: "/media/real/hero_s7far.webp",
        width: 1200,
        height: 1200,
        alt: "S7FAR — Official Artist Portal",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "S7FAR — Official Artist Portal",
    description:
      "Exclusive pre-debut teasers, 9:16 cinema visuals, live 808 Pad Lab, and First Wave VIP Pass.",
    images: ["/media/real/hero_s7far.webp"],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "S7FAR",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  name: "S7FAR",
  alternateName: "SAFARHALLIEV",
  url: SITE_URL,
  image: `${SITE_URL}/media/real/hero_s7far.webp`,
  description:
    "Independent solo music artist S7FAR (SAFARHALLIEV). Pre-debut teasers, 9:16 cinema visuals, and global release hub.",
  sameAs: [
    "https://t.me/safarhalliev",
    "https://t.me/safarhalliev_music",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}
        className="bg-[#050507] text-white antialiased overflow-x-hidden selection:bg-[#e50914] selection:text-white"
      >
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
