import { z } from "zod";

/**
 * Runtime contract for the site-wide configuration object.
 *
 * Keeping the shape in Zod means a typo in `src/config/site.ts` fails fast at
 * module evaluation instead of silently rendering a broken page.
 */

export const accentSchema = z.enum(["purple", "blue", "coral"]);

export const siteConfigSchema = z.object({
  name: z.string().min(1),
  shortName: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  url: z.url(),
  ogImage: z.string().min(1),
  locale: z.string().min(2),
  twitterHandle: z.string().startsWith("@"),
  keywords: z.array(z.string().min(1)).min(1),
  contact: z.object({
    email: z.email(),
    support: z.email(),
  }),
  repository: z.url().optional(),
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;
export type Accent = z.infer<typeof accentSchema>;
