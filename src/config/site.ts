import { siteConfigSchema, type SiteConfig } from "@/schemas/site";

/**
 * Single source of truth for site-wide metadata, branding and contact details.
 * Validated against `siteConfigSchema` so invalid values fail at startup.
 */
const rawSiteConfig = {
  name: "SVG Studio",
  shortName: "SVG Studio",
  tagline: "Craft beautiful SVG graphics in seconds.",
  description:
    "SVG Studio is a free online SVG creative generator for designers, developers, indie hackers and content creators. Create clean, production-ready vector graphics and export them in one click.",
  url: "https://svgstudio.app",
  ogImage: "/opengraph-image",
  locale: "en_US",
  twitterHandle: "@svgstudio",
  keywords: [
    "SVG generator",
    "SVG creator",
    "vector graphics",
    "SVG background generator",
    "SVG blob generator",
    "SVG pattern generator",
    "design tools",
    "free SVG tools",
  ],
  contact: {
    email: "hello@svgstudio.app",
    support: "support@svgstudio.app",
  },
  repository: "https://github.com/svg-studio/svg-studio",
} satisfies SiteConfig;

export const siteConfig: SiteConfig = siteConfigSchema.parse(rawSiteConfig);
