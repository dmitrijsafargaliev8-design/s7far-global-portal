import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://s7far-global-portal-b3a2.vercel.app/sitemap.xml",
  };
}
