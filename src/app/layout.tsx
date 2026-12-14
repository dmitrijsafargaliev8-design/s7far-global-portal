import type { Metadata } from "next";
import { Syne, Cormorant_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import "./globals.css";

const syne = Syne({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-syne" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "600"],
  style: ["italic", "normal"],
  variable: "--font-cormorant",
});
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin", "cyrillic"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "S7FAR — Global Sound Universe",
  description:
    "Official global music universe of S7FAR: 6 multi-genre sound worlds, WebGL 3D audio-reactive visuals, 7 real 9:16 A24 cinema cuts, live beat lab & CLUB 07.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${syne.variable} ${cormorant.variable} ${inter.variable} ${mono.variable}`}>
      <body className="bg-obsidian text-ivory font-sans antialiased overflow-x-hidden selection:bg-crimson selection:text-white">
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
