import { z } from "zod";

/**
 * Style preset identifiers.
 *
 * A style is an art direction, not a colour scheme: each generator reads the
 * same id and changes composition, layering, finishing (gradients, glow,
 * grain, outlines) accordingly.
 *
 * `minimal` is the engine-level default and deliberately keeps the leanest
 * structure (one form, one gradient) so direct API callers get clean output
 * without extra decoration. The editor selects `vibrant` by default.
 */
export const STYLE_IDS = [
  "minimal",
  "vibrant",
  "futuristic",
  "organic",
  "retro",
  "luxury",
] as const;

export type StyleId = (typeof STYLE_IDS)[number];

export const styleSchema = z.enum(STYLE_IDS);

/** Style applied when a configuration omits `style`. */
export const DEFAULT_ENGINE_STYLE: StyleId = "minimal";

export interface StyleInfo {
  readonly id: StyleId;
  readonly name: string;
  readonly tagline: string;
  readonly description: string;
  readonly swatches: readonly string[];
}

export const STYLE_INFO: Readonly<Record<StyleId, StyleInfo>> = {
  minimal: {
    id: "minimal",
    name: "Minimal",
    tagline: "Quiet geometry, generous space",
    description: "Restrained palettes, crisp single forms and plenty of breathing room.",
    swatches: ["#1f1f24", "#8a8a93", "#e9e4d8"],
  },
  vibrant: {
    id: "vibrant",
    name: "Vibrant",
    tagline: "Saturated colour, upbeat energy",
    description: "Bold multi-stop colour, layered composition and a light grain finish.",
    swatches: ["#4f46ff", "#b23df5", "#ff6a5c"],
  },
  futuristic: {
    id: "futuristic",
    name: "Futuristic",
    tagline: "Neon glow on deep space",
    description: "Dark canvases, luminous gradients, orbital lines and soft glow.",
    swatches: ["#22d3ee", "#6366f1", "#d946ef"],
  },
  organic: {
    id: "organic",
    name: "Organic",
    tagline: "Earthy, tactile and flowing",
    description: "Warm neutral grounds, translucent washes and paper-like grain.",
    swatches: ["#2f5d50", "#7fa37a", "#d98c5f"],
  },
  retro: {
    id: "retro",
    name: "Retro",
    tagline: "Seventies sun and ink",
    description: "Sun-baked palettes, confident outlines and halftone rhythm.",
    swatches: ["#e4572e", "#f2a541", "#1f8a8a"],
  },
  luxury: {
    id: "luxury",
    name: "Luxury",
    tagline: "Jewel tones and gold leaf",
    description: "Deep jewel grounds, metallic gradients and hairline gold detailing.",
    swatches: ["#d4af37", "#f1d592", "#1d3b34"],
  },
};

/** Ordered list of every style, ready for pickers and showcase pages. */
export const STYLES: readonly StyleInfo[] = STYLE_IDS.map((id) => STYLE_INFO[id]);

export function getStyleInfo(id: StyleId): StyleInfo {
  return STYLE_INFO[id];
}
