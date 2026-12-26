import {
  GENERATOR_IDS,
  STYLES,
  generateSvg,
  getStyleInfo,
  getStylePreset,
  type GeneratorId,
  type StyleId,
} from "@/engine";

/**
 * Data for the static visual showcase: every generator × every curated style,
 * rendered with a handful of fixed seeds so the page is fully server-rendered
 * and byte-for-byte deterministic between builds.
 */
export const SHOWCASE_SEEDS = ["lumen", "orbit", "tide"] as const;

export interface ShowcasePreview {
  seed: string;
  svg: string;
  width: number;
  height: number;
}

export interface ShowcaseCard {
  generator: GeneratorId;
  style: StyleId;
  name: string;
  tagline: string;
  description: string;
  swatches: readonly string[];
  previews: readonly ShowcasePreview[];
}

export interface ShowcaseSection {
  generator: GeneratorId;
  cards: readonly ShowcaseCard[];
}

/** Renders one generator × style card across the requested seeds. */
export function buildShowcaseCard(
  generator: GeneratorId,
  style: StyleId,
  seeds: readonly string[] = SHOWCASE_SEEDS,
): ShowcaseCard {
  const info = getStyleInfo(style);
  const previews = seeds.map((seed) => {
    const result = generateSvg(generator, { ...getStylePreset(generator, style), seed });
    return { seed, svg: result.svg, width: result.width, height: result.height };
  });

  return {
    generator,
    style,
    name: info.name,
    tagline: info.tagline,
    description: info.description,
    swatches: info.swatches,
    previews,
  };
}

/** Full showcase matrix: four generators, each with all six styles. */
export function buildShowcase(seeds: readonly string[] = SHOWCASE_SEEDS): ShowcaseSection[] {
  return GENERATOR_IDS.map((generator) => ({
    generator,
    cards: STYLES.map((style) => buildShowcaseCard(generator, style.id, seeds)),
  }));
}
