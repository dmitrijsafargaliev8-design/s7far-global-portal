import type { MetadataRoute } from "next";
import { ALBUM_TRACKS } from "@/data/albumConcept";

const BASE = "https://s7far-global-portal-b3a2.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/album`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/brand`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE}/press`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];
  const trackRoutes: MetadataRoute.Sitemap = ALBUM_TRACKS.map((t) => ({
    url: `${BASE}/album/${t.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.75,
  }));
  return [...staticRoutes, ...trackRoutes];
}
