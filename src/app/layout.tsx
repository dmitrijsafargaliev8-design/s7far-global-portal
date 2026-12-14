import type { Metadata } from "next";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "S7FAR — Global Sound Universe",
  description: "Official global music universe of S7FAR: 6 multi-genre sound worlds, WebGL 3D shaders, 7 real 9:16 A24 cinema cuts & CLUB 07.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ru"
      style={{
        "--font-syne": '"Syne", sans-serif',
        "--font-cormorant": '"Cormorant Garamond", Georgia, serif',
        "--font-inter": '"Inter", system-ui, sans-serif',
        "--font-mono": '"JetBrains Mono", monospace',
      } as React.CSSProperties}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600&family=Syne:wght@700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-obsidian text-ivory font-sans antialiased overflow-x-hidden selection:bg-crimson selection:text-white">
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
