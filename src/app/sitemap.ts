import type { MetadataRoute } from "next";

import { generators } from "@/config/generators";
import { siteConfig } from "@/config/site";

export const dynamic = "force-static";

/**
 * Static routes plus one entry per generator. Legal pages are intentionally
 * included; placeholder routes are indexable so the site structure is clear.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const lastModified = new Date();

  const staticRoutes = [
    "",
    "/generators",
    "/showcase",
    "/templates",
    "/gallery",
    "/pricing",
    "/docs",
    "/blog",
    "/guides",
    "/faq",
    "/about",
    "/contact",
    "/brand",
    "/changelog",
    "/legal/privacy",
    "/legal/terms",
    "/legal/licence",
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route}`,
      lastModified,
      changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
      priority:
        route === "" ? 1 : route === "/generators" ? 0.9 : route === "/showcase" ? 0.8 : 0.6,
    })),
    ...generators.map((generator) => ({
      url: `${base}/generators/${generator.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
