import type { MetadataRoute } from "next";

const BASE = "https://s7far-global-portal-b3a2.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/brand`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/press`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE}/verify`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];
}
