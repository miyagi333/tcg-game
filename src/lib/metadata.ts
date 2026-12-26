import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

/**
 * Builds page metadata from a small set of inputs while inheriting the
 * site-wide Open Graph / Twitter defaults declared in the root layout.
 *
 * `path` should be an absolute, locale-less path such as `/generators`.
 * The social image defaults to the generated `/opengraph-image` route; pass
 * `image` to override it for a specific page.
 */
export function createMetadata({
  title,
  description,
  path = "/",
  keywords,
  image = siteConfig.ogImage,
  noIndex = false,
}: {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const canonical = new URL(path, siteConfig.url).toString();
  const socialImage = new URL(image, siteConfig.url).toString();

  return {
    title,
    description,
    keywords: keywords ?? siteConfig.keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      images: [
        {
          url: socialImage,
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} — ${siteConfig.tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: siteConfig.twitterHandle,
      images: [socialImage],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
