import { paletteColor } from "./palette";
import type { BlobConfig } from "./blob";
import type { GeneratorId } from "./types";
import type { GradientConfig } from "./gradient";
import type { PatternConfig } from "./pattern";
import type { StyleId } from "./styles";
import type { WaveConfig } from "./wave";

/**
 * Curated style presets.
 *
 * Every generator × style pair has a hand-tuned configuration (palette,
 * canvas, background and generator parameters) so the first render is already
 * art-directed. Presets intentionally omit `seed`; callers supply one.
 */
export type PresetConfigMap = {
  blob: Omit<BlobConfig, "seed">;
  wave: Omit<WaveConfig, "seed">;
  gradient: Omit<GradientConfig, "seed">;
  pattern: Omit<PatternConfig, "seed">;
};

export type PresetConfig = PresetConfigMap[GeneratorId];

type StylePresetTable = {
  readonly [K in GeneratorId]: Readonly<Record<StyleId, PresetConfigMap[K]>>;
};

export const STYLE_PRESETS: StylePresetTable = {
  blob: {
    minimal: {
      width: 1200,
      height: 800,
      style: "minimal",
      background: "#f3f1ec",
      colors: ["#1f1f24", "#8c8578"],
      complexity: 7,
      contrast: 0.42,
      scale: 0.82,
      texture: false,
    },
    vibrant: {
      width: 1200,
      height: 800,
      style: "vibrant",
      background: "#f4efff",
      colors: ["#4f46ff", "#b23df5", "#ff6a5c"],
      complexity: 7,
      contrast: 0.62,
      scale: 0.86,
      texture: true,
    },
    futuristic: {
      width: 1200,
      height: 800,
      style: "futuristic",
      background: "#070a1c",
      colors: ["#22d3ee", "#6366f1", "#d946ef", "#38bdf8"],
      complexity: 7,
      contrast: 0.55,
      scale: 0.84,
      texture: false,
    },
    organic: {
      width: 1200,
      height: 800,
      style: "organic",
      background: "#f3ede1",
      colors: ["#2f5d50", "#7fa37a", "#d98c5f", "#e8d3a9"],
      complexity: 8,
      contrast: 0.58,
      scale: 0.82,
      texture: true,
    },
    retro: {
      width: 1200,
      height: 800,
      style: "retro",
      background: "#f6e7cf",
      colors: ["#e4572e", "#f2a541", "#1f8a8a", "#2d3047"],
      complexity: 7,
      contrast: 0.58,
      scale: 0.84,
      texture: true,
    },
    luxury: {
      width: 1200,
      height: 800,
      style: "luxury",
      background: "#100d0c",
      colors: ["#d4af37", "#f1d592", "#1d3b34", "#3a1f2b"],
      complexity: 8,
      contrast: 0.52,
      scale: 0.84,
      texture: true,
    },
  },

  wave: {
    minimal: {
      width: 1200,
      height: 600,
      style: "minimal",
      background: "#f4f2ed",
      colors: ["#24242a", "#a89f8f", "#d9d1c2"],
      amplitude: 95,
      frequency: 1.25,
      layers: 3,
    },
    vibrant: {
      width: 1200,
      height: 600,
      style: "vibrant",
      background: "#f3efff",
      colors: ["#3f2bff", "#7b3df5", "#ff5c8a"],
      amplitude: 112,
      frequency: 1.5,
      layers: 3,
    },
    futuristic: {
      width: 1200,
      height: 600,
      style: "futuristic",
      background: "#070a1c",
      colors: ["#22d3ee", "#6366f1", "#d946ef"],
      amplitude: 105,
      frequency: 1.35,
      layers: 3,
    },
    organic: {
      width: 1200,
      height: 600,
      style: "organic",
      background: "#f5efe3",
      colors: ["#2f5d50", "#7fa37a", "#d98c5f", "#c96f4a"],
      amplitude: 100,
      frequency: 1.15,
      layers: 4,
    },
    retro: {
      width: 1200,
      height: 600,
      style: "retro",
      background: "#f6e7cf",
      colors: ["#e4572e", "#f2a541", "#1f8a8a", "#2d3047"],
      amplitude: 105,
      frequency: 1.25,
      layers: 4,
    },
    luxury: {
      width: 1200,
      height: 600,
      style: "luxury",
      background: "#0f0d0c",
      colors: ["#d4af37", "#f1d592", "#1d3b34", "#2d5a4c"],
      amplitude: 100,
      frequency: 1.05,
      layers: 4,
    },
  },

  gradient: {
    minimal: {
      width: 1200,
      height: 800,
      style: "minimal",
      background: "#f4f2ed",
      type: "linear",
      angle: 135,
      stops: [
        { color: "#f4f0e8", offset: 0 },
        { color: "#24242a", offset: 1 },
      ],
      cx: 0.5,
      cy: 0.45,
      radius: 0.9,
    },
    vibrant: {
      width: 1200,
      height: 800,
      style: "vibrant",
      type: "linear",
      angle: 135,
      stops: [
        { color: "#4f46ff", offset: 0 },
        { color: "#b23df5", offset: 0.55 },
        { color: "#ff6a5c", offset: 1 },
      ],
      cx: 0.5,
      cy: 0.5,
      radius: 0.75,
    },
    futuristic: {
      width: 1200,
      height: 800,
      style: "futuristic",
      background: "#05060f",
      type: "radial",
      angle: 135,
      stops: [
        { color: "#161a4a", offset: 0 },
        { color: "#4338ca", offset: 0.58 },
        { color: "#d946ef", offset: 1 },
      ],
      cx: 0.44,
      cy: 0.38,
      radius: 1.05,
    },
    organic: {
      width: 1200,
      height: 800,
      style: "organic",
      background: "#f5efe3",
      type: "radial",
      angle: 135,
      stops: [
        { color: "#e8d3a9", offset: 0 },
        { color: "#7fa37a", offset: 0.52 },
        { color: "#2f5d50", offset: 1 },
      ],
      cx: 0.38,
      cy: 0.34,
      radius: 1.15,
    },
    retro: {
      width: 1200,
      height: 800,
      style: "retro",
      background: "#f6e7cf",
      type: "linear",
      angle: 155,
      stops: [
        { color: "#f2a541", offset: 0 },
        { color: "#e4572e", offset: 0.55 },
        { color: "#1f8a8a", offset: 1 },
      ],
      cx: 0.5,
      cy: 0.5,
      radius: 0.95,
    },
    luxury: {
      width: 1200,
      height: 800,
      style: "luxury",
      background: "#0f0d0c",
      type: "linear",
      angle: 135,
      stops: [
        { color: "#2d5a4c", offset: 0 },
        { color: "#1d3b34", offset: 0.48 },
        { color: "#0b0b0a", offset: 1 },
      ],
      cx: 0.5,
      cy: 0.42,
      radius: 1.05,
    },
  },

  pattern: {
    minimal: {
      width: 1200,
      height: 800,
      style: "minimal",
      family: "geometric",
      scale: 1,
      complexity: 5,
      tile: false,
      background: "#f4f2ed",
      colors: ["#222227", "#8f8778"],
      shape: "circle",
      spacing: 72,
      density: 0.32,
      rotation: 0,
    },
    vibrant: {
      width: 1200,
      height: 800,
      style: "vibrant",
      family: "geometric",
      scale: 1,
      complexity: 5,
      tile: false,
      background: "#f4efff",
      colors: ["#4f46ff", "#b23df5", "#ff6a5c"],
      shape: "circle",
      spacing: 56,
      density: 0.62,
      rotation: 15,
    },
    futuristic: {
      width: 1200,
      height: 800,
      style: "futuristic",
      family: "geometric",
      scale: 1,
      complexity: 5,
      tile: false,
      background: "#070a1c",
      colors: ["#22d3ee", "#6366f1", "#d946ef"],
      shape: "hexagon",
      spacing: 60,
      density: 0.5,
      rotation: 30,
    },
    organic: {
      width: 1200,
      height: 800,
      style: "organic",
      family: "geometric",
      scale: 1,
      complexity: 5,
      tile: false,
      background: "#f3ede1",
      colors: ["#2f5d50", "#7fa37a", "#d98c5f"],
      shape: "circle",
      spacing: 64,
      density: 0.55,
      rotation: 10,
    },
    retro: {
      width: 1200,
      height: 800,
      style: "retro",
      family: "geometric",
      scale: 1,
      complexity: 5,
      tile: false,
      background: "#f6e7cf",
      colors: ["#e4572e", "#f2a541", "#1f8a8a", "#2d3047"],
      shape: "square",
      spacing: 66,
      density: 0.5,
      rotation: 35,
    },
    luxury: {
      width: 1200,
      height: 800,
      style: "luxury",
      family: "geometric",
      scale: 1,
      complexity: 5,
      tile: false,
      background: "#0f0d0c",
      colors: ["#d4af37", "#f1d592", "#1d3b34", "#2d5a4c"],
      shape: "diamond",
      spacing: 72,
      density: 0.48,
      rotation: 0,
    },
  },
};

/** Independent copy of the curated preset for a generator/style pair. */
export function getStylePreset<K extends GeneratorId>(id: K, style: StyleId): PresetConfigMap[K] {
  return structuredClone(STYLE_PRESETS[id][style]);
}

/**
 * Colour pools used by the editor's Randomize action. Every entry belongs to
 * `EDITOR_PALETTE` so manual colour controls and randomisation stay in sync.
 */
export const STYLE_PALETTE_POOLS: Readonly<Record<StyleId, readonly string[]>> = {
  minimal: ["#1f1f24", "#2b2b31", "#6f6a60", "#a39c8d", "#d9d1c2", "#ece6da", "#4b4f58", "#c2b8a3"],
  vibrant: ["#4f46ff", "#6d3bf5", "#b23df5", "#ff4f87", "#ff6a5c", "#ffb547", "#22c1dc", "#3b82f6"],
  futuristic: [
    "#22d3ee",
    "#38bdf8",
    "#6366f1",
    "#8b5cf6",
    "#d946ef",
    "#f472b6",
    "#2dd4bf",
    "#a5f3fc",
  ],
  organic: ["#2f5d50", "#496f5d", "#7fa37a", "#a8bf8f", "#d98c5f", "#c96f4a", "#e8d3a9", "#b98b5e"],
  retro: ["#e4572e", "#f2a541", "#f7c95c", "#1f8a8a", "#2a9d8f", "#2d3047", "#c84630", "#7a3e2b"],
  luxury: ["#d4af37", "#f1d592", "#b8892b", "#e8d7b0", "#1d3b34", "#2d5a4c", "#3a1f2b", "#6b2d3c"],
};

/** A soft background colour for each style when the seed-driven randomiser runs. */
export const STYLE_BACKGROUNDS: Readonly<Record<StyleId, string>> = {
  minimal: "#f3f1ec",
  vibrant: "#f4efff",
  futuristic: "#070a1c",
  organic: "#f3ede1",
  retro: "#f6e7cf",
  luxury: "#100d0c",
};

/** Convenience helper for callers that only need a palette colour per style. */
export function stylePaletteColor(style: StyleId, index: number): string {
  return paletteColor(STYLE_PALETTE_POOLS[style], index);
}
