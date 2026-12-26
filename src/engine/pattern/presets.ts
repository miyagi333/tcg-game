import { PATTERN_FAMILIES, type PatternConfig, type PatternFamily } from "./schema";

/**
 * Pattern Studio curated catalog: family metadata, colour palettes and 24
 * hand-tuned presets (three per family). Presets omit `seed` and `preset` from
 * their config; those are attached by `patternPresetToConfig()`.
 */

export interface PatternFamilyInfo {
  readonly id: PatternFamily;
  readonly name: string;
  readonly tagline: string;
  readonly description: string;
  readonly swatches: readonly string[];
}

export const PATTERN_FAMILY_INFO: Readonly<Record<PatternFamily, PatternFamilyInfo>> = {
  geometric: {
    id: "geometric",
    name: "Geometric",
    tagline: "Crisp tiled primitives",
    description: "Classic repeating shapes on a clean grid — dots, hexes and diamonds with finish.",
    swatches: ["#4f46ff", "#b23df5", "#ff6a5c"],
  },
  minimal: {
    id: "minimal",
    name: "Minimal",
    tagline: "Hairline rings, quiet space",
    description: "Fine concentric outlines and tiny accent marks for calm, modern surfaces.",
    swatches: ["#1f1f24", "#8c8578", "#f3f1ec"],
  },
  organic: {
    id: "organic",
    name: "Organic",
    tagline: "Soft pebbles and flowing vines",
    description: "Gradient-washed pebbles and periodic vines that drift across the tile.",
    swatches: ["#2f5d50", "#7fa37a", "#d98c5f"],
  },
  "op-art": {
    id: "op-art",
    name: "Op Art",
    tagline: "Optical interference rings",
    description: "Bold alternating quarter-disc rings that pulse and shift as the eye moves.",
    swatches: ["#111111", "#ff4d3d", "#f5f0e6"],
  },
  bauhaus: {
    id: "bauhaus",
    name: "Bauhaus",
    tagline: "Flat colour, bold modules",
    description: "Asymmetric modular compositions of arcs, bars, triangles and circles.",
    swatches: ["#1d1d1b", "#e63946", "#f1c40f"],
  },
  islamic: {
    id: "islamic",
    name: "Islamic Geometry",
    tagline: "Inspired by girih star tessellations",
    description: "Eight-point stars, octagons and interlaced lattices drawn with hairline strokes.",
    swatches: ["#d4af37", "#f1d592", "#1d3b34"],
  },
  retro: {
    id: "retro",
    name: "Retro",
    tagline: "Seventies rainbow arches",
    description: "Scalloped concentric arches and daisies in warm, sun-baked palettes.",
    swatches: ["#e4572e", "#f2a541", "#1f8a8a"],
  },
  memphis: {
    id: "memphis",
    name: "Memphis",
    tagline: "Playful post-modern confetti",
    description: "Squiggles, zigzags, rings and triangles scattered with cheeky energy.",
    swatches: ["#ff4f87", "#ffb547", "#22c1dc"],
  },
};

export const PATTERN_FAMILY_LIST: readonly PatternFamilyInfo[] = PATTERN_FAMILIES.map(
  (id) => PATTERN_FAMILY_INFO[id],
);

export interface PatternPalette {
  readonly id: string;
  readonly name: string;
  readonly colors: readonly [string, string, ...string[]];
}

/** Curated palettes offered by the Pattern Studio colour controls. */
export const PATTERN_PALETTES: readonly PatternPalette[] = [
  { id: "ultraviolet", name: "Ultraviolet", colors: ["#4f46ff", "#b23df5", "#ff6a5c"] },
  { id: "neon-circuit", name: "Neon Circuit", colors: ["#22d3ee", "#6366f1", "#d946ef"] },
  { id: "forest-floor", name: "Forest Floor", colors: ["#2f5d50", "#7fa37a", "#d98c5f"] },
  { id: "terracotta", name: "Terracotta", colors: ["#c96f4a", "#e8d3a9", "#496f5d"] },
  {
    id: "sunset-strip",
    name: "Sunset Strip",
    colors: ["#e4572e", "#f2a541", "#1f8a8a", "#f7c95c"],
  },
  { id: "monochrome", name: "Monochrome", colors: ["#1f1f24", "#6f6a60", "#d9d1c2"] },
  { id: "gilded", name: "Gilded", colors: ["#d4af37", "#f1d592", "#2d5a4c"] },
  {
    id: "midnight-bloom",
    name: "Midnight Bloom",
    colors: ["#161a4a", "#4338ca", "#d946ef", "#f472b6"],
  },
  { id: "riviera", name: "Riviera", colors: ["#1f8a8a", "#f2a541", "#e4572e", "#fbe7c6"] },
  { id: "candy-pop", name: "Candy Pop", colors: ["#ff4f87", "#ffb547", "#22c1dc", "#4f46ff"] },
  { id: "ink-cream", name: "Ink & Cream", colors: ["#111111", "#f5f0e6", "#ff4d3d"] },
  { id: "meadow", name: "Meadow", colors: ["#1f3d34", "#4f7a5c", "#a8bf8f", "#d9b26f"] },
];

export type PatternPresetConfig = Omit<PatternConfig, "seed" | "preset">;

type PatternPresetInput = Partial<PatternPresetConfig> &
  Pick<PatternPresetConfig, "colors" | "background" | "style">;

export interface PatternPreset {
  readonly id: string;
  readonly name: string;
  readonly family: PatternFamily;
  readonly description: string;
  readonly seed: string;
  readonly swatches: readonly string[];
  readonly config: PatternPresetConfig;
}

function definePreset(input: {
  readonly id: string;
  readonly name: string;
  readonly family: PatternFamily;
  readonly description: string;
  readonly seed: string;
  readonly config: PatternPresetInput;
}): PatternPreset {
  const config: PatternPresetConfig = {
    width: 1200,
    height: 800,
    shape: "circle",
    spacing: 64,
    scale: 1,
    density: 0.55,
    rotation: 0,
    complexity: 5,
    tile: false,
    ...input.config,
    family: input.family,
  };
  return {
    id: input.id,
    name: input.name,
    family: input.family,
    description: input.description,
    seed: input.seed,
    swatches: config.colors,
    config,
  };
}

export const PATTERN_PRESETS: readonly PatternPreset[] = [
  /* Geometric ------------------------------------------------------------ */
  definePreset({
    id: "prism-grid",
    name: "Prism Grid",
    family: "geometric",
    description: "Saturated dots with a soft gradient finish on lavender.",
    seed: "prism-grid",
    config: {
      style: "vibrant",
      shape: "circle",
      colors: ["#4f46ff", "#b23df5", "#ff6a5c"],
      background: "#f4efff",
      spacing: 56,
      density: 0.62,
      rotation: 15,
      complexity: 5,
    },
  }),
  definePreset({
    id: "midnight-hex",
    name: "Midnight Hex",
    family: "geometric",
    description: "Neon hexagons over deep space with HUD-style rings.",
    seed: "midnight-hex",
    config: {
      style: "futuristic",
      shape: "hexagon",
      colors: ["#22d3ee", "#6366f1", "#d946ef"],
      background: "#070a1c",
      spacing: 60,
      density: 0.5,
      rotation: 30,
      complexity: 6,
    },
  }),
  definePreset({
    id: "gold-lattice",
    name: "Gold Lattice",
    family: "geometric",
    description: "Champagne diamonds and hairline gold on near-black.",
    seed: "gold-lattice",
    config: {
      style: "luxury",
      shape: "diamond",
      colors: ["#d4af37", "#f1d592", "#2d5a4c"],
      background: "#0f0d0c",
      spacing: 68,
      density: 0.5,
      rotation: 0,
      complexity: 6,
    },
  }),

  /* Minimal -------------------------------------------------------------- */
  definePreset({
    id: "quiet-arcs",
    name: "Quiet Arcs",
    family: "minimal",
    description: "Hairline rings and charcoal dots on warm paper.",
    seed: "quiet-arcs",
    config: {
      style: "minimal",
      colors: ["#222227", "#8f8778"],
      background: "#f4f2ed",
      spacing: 64,
      density: 0.45,
      rotation: 0,
      complexity: 4,
    },
  }),
  definePreset({
    id: "paper-dots",
    name: "Paper Dots",
    family: "minimal",
    description: "Tiny concentric marks with generous breathing room.",
    seed: "paper-dots",
    config: {
      style: "minimal",
      colors: ["#2b2b31", "#c2b8a3"],
      background: "#f3f1ec",
      spacing: 48,
      density: 0.35,
      rotation: 0,
      complexity: 3,
    },
  }),
  definePreset({
    id: "ink-rings",
    name: "Ink Rings",
    family: "minimal",
    description: "Crisp ink rings on a cool pale ground.",
    seed: "ink-rings",
    config: {
      style: "minimal",
      colors: ["#11141c", "#4b4f58"],
      background: "#eef1f5",
      spacing: 72,
      density: 0.5,
      rotation: 15,
      complexity: 6,
    },
  }),

  /* Organic -------------------------------------------------------------- */
  definePreset({
    id: "meadow-vine",
    name: "Meadow Vine",
    family: "organic",
    description: "Watercolour pebbles and thin vines on warm sand.",
    seed: "meadow-vine",
    config: {
      style: "organic",
      colors: ["#2f5d50", "#7fa37a", "#d98c5f"],
      background: "#f3ede1",
      spacing: 72,
      density: 0.55,
      rotation: 0,
      complexity: 5,
    },
  }),
  definePreset({
    id: "clay-pebbles",
    name: "Clay Pebbles",
    family: "organic",
    description: "Terracotta, cream and sage pebbles flowing in rows.",
    seed: "clay-pebbles",
    config: {
      style: "organic",
      colors: ["#c96f4a", "#e8d3a9", "#496f5d"],
      background: "#f5efe3",
      spacing: 80,
      density: 0.6,
      rotation: 10,
      complexity: 6,
    },
  }),
  definePreset({
    id: "forest-canopy",
    name: "Forest Canopy",
    family: "organic",
    description: "Dense forest tones with layered blob contours.",
    seed: "forest-canopy",
    config: {
      style: "organic",
      colors: ["#1f3d34", "#4f7a5c", "#a8bf8f", "#d9b26f"],
      background: "#eef1e4",
      spacing: 66,
      density: 0.56,
      rotation: 0,
      complexity: 7,
    },
  }),

  /* Op Art --------------------------------------------------------------- */
  definePreset({
    id: "vortex",
    name: "Vortex",
    family: "op-art",
    description: "Razor-sharp red and ink quarter rings that vibrate.",
    seed: "vortex",
    config: {
      style: "futuristic",
      colors: ["#111111", "#f5f0e6", "#ff4d3d"],
      background: "#f5f0e6",
      spacing: 64,
      density: 0.62,
      rotation: 0,
      complexity: 6,
    },
  }),
  definePreset({
    id: "ripple",
    name: "Ripple",
    family: "op-art",
    description: "High-contrast monochrome rings with an electric blue accent.",
    seed: "ripple",
    config: {
      style: "futuristic",
      colors: ["#151515", "#ffffff", "#2f6bff"],
      background: "#ffffff",
      spacing: 56,
      density: 0.55,
      rotation: 20,
      complexity: 7,
    },
  }),
  definePreset({
    id: "solar-pulse",
    name: "Solar Pulse",
    family: "op-art",
    description: "Warm sunset interference on a soft retro cream.",
    seed: "solar-pulse",
    config: {
      style: "retro",
      colors: ["#1b1b1f", "#f2a541", "#e4572e"],
      background: "#f6e7cf",
      spacing: 72,
      density: 0.64,
      rotation: 0,
      complexity: 5,
    },
  }),

  /* Bauhaus -------------------------------------------------------------- */
  definePreset({
    id: "dessau",
    name: "Dessau",
    family: "bauhaus",
    description: "Primary red, yellow and blue in bold modular blocks.",
    seed: "dessau",
    config: {
      style: "retro",
      colors: ["#1d1d1b", "#e63946", "#f1c40f", "#2a6f97"],
      background: "#f4efe4",
      spacing: 118,
      density: 0.62,
      rotation: 0,
      complexity: 4,
    },
  }),
  definePreset({
    id: "primary-block",
    name: "Primary Block",
    family: "bauhaus",
    description: "Large-scale arcs and bars with toy-box energy.",
    seed: "primary-block",
    config: {
      style: "vibrant",
      colors: ["#111111", "#ff5a36", "#2f6bff", "#ffd166"],
      background: "#f8f3e7",
      spacing: 136,
      density: 0.55,
      rotation: 0,
      complexity: 6,
    },
  }),
  definePreset({
    id: "arch-form",
    name: "Arch Form",
    family: "bauhaus",
    description: "Earthy arches and blocks with a crafted, architectural feel.",
    seed: "arch-form",
    config: {
      style: "retro",
      colors: ["#231f20", "#d4a373", "#7a3e2b", "#f2e8cf"],
      background: "#ede0cf",
      spacing: 128,
      density: 0.58,
      rotation: 0,
      complexity: 5,
    },
  }),

  /* Islamic Geometry Inspired ------------------------------------------- */
  definePreset({
    id: "girih-gold",
    name: "Girih Gold",
    family: "islamic",
    description: "Gold eight-point stars over deep emerald-black.",
    seed: "girih-gold",
    config: {
      style: "luxury",
      colors: ["#d4af37", "#f1d592", "#1d3b34"],
      background: "#0f0d0c",
      spacing: 96,
      density: 0.55,
      rotation: 0,
      complexity: 6,
    },
  }),
  definePreset({
    id: "mosaic-sky",
    name: "Mosaic Sky",
    family: "islamic",
    description: "Sky blue and champagne star tessellation on midnight navy.",
    seed: "mosaic-sky",
    config: {
      style: "futuristic",
      colors: ["#38bdf8", "#e8d7b0", "#1e3a5f"],
      background: "#0b1f33",
      spacing: 88,
      density: 0.5,
      rotation: 0,
      complexity: 5,
    },
  }),
  definePreset({
    id: "emerald-star",
    name: "Emerald Star",
    family: "islamic",
    description: "Layered emerald octagons with dense inner geometry.",
    seed: "emerald-star",
    config: {
      style: "luxury",
      colors: ["#e8d7b0", "#2d5a4c", "#0f2e27"],
      background: "#123a32",
      spacing: 104,
      density: 0.55,
      rotation: 0,
      complexity: 8,
    },
  }),

  /* Retro ---------------------------------------------------------------- */
  definePreset({
    id: "groovy-sun",
    name: "Groovy Sun",
    family: "retro",
    description: "Warm rainbow scallops with daisies on paper cream.",
    seed: "groovy-sun",
    config: {
      style: "retro",
      colors: ["#e4572e", "#f2a541", "#f7c95c", "#1f8a8a"],
      background: "#f6e7cf",
      spacing: 84,
      density: 0.55,
      rotation: 0,
      complexity: 5,
    },
  }),
  definePreset({
    id: "disco-daisies",
    name: "Disco Daisies",
    family: "retro",
    description: "Coral, gold and teal arches in a party-ready repeat.",
    seed: "disco-daisies",
    config: {
      style: "retro",
      colors: ["#2d3047", "#ff6b57", "#f7c95c", "#2a9d8f"],
      background: "#fdf0dd",
      spacing: 90,
      density: 0.58,
      rotation: 0,
      complexity: 6,
    },
  }),
  definePreset({
    id: "pool-stripes",
    name: "Pool Stripes",
    family: "retro",
    description: "Cool poolside teal and orange scallops with tight rhythm.",
    seed: "pool-stripes",
    config: {
      style: "retro",
      colors: ["#1f8a8a", "#f2a541", "#e4572e", "#fbe7c6"],
      background: "#fff6e5",
      spacing: 74,
      density: 0.5,
      rotation: 0,
      complexity: 4,
    },
  }),

  /* Memphis -------------------------------------------------------------- */
  definePreset({
    id: "confetti-club",
    name: "Confetti Club",
    family: "memphis",
    description: "Pink, amber, cyan and violet squiggles on warm ivory.",
    seed: "confetti-club",
    config: {
      style: "vibrant",
      colors: ["#ff4f87", "#ffb547", "#22c1dc", "#4f46ff"],
      background: "#fff4e8",
      spacing: 96,
      density: 0.55,
      rotation: 0,
      complexity: 6,
    },
  }),
  definePreset({
    id: "squiggle-pop",
    name: "Squiggle Pop",
    family: "memphis",
    description: "High-energy squiggles and zigzags on pale lavender.",
    seed: "squiggle-pop",
    config: {
      style: "vibrant",
      colors: ["#1d1d1b", "#ff6a5c", "#22c1dc", "#ffe66d"],
      background: "#f4efff",
      spacing: 104,
      density: 0.58,
      rotation: 15,
      complexity: 7,
    },
  }),
  definePreset({
    id: "arcade-night",
    name: "Arcade Night",
    family: "memphis",
    description: "Neon confetti scattered over deep indigo.",
    seed: "arcade-night",
    config: {
      style: "futuristic",
      colors: ["#22d3ee", "#f472b6", "#facc15", "#1d1d1b"],
      background: "#16143a",
      spacing: 92,
      density: 0.55,
      rotation: 0,
      complexity: 6,
    },
  }),
];

export function getPatternPreset(id: string): PatternPreset | undefined {
  return PATTERN_PRESETS.find((preset) => preset.id === id);
}

export function getPatternPresetsByFamily(family: PatternFamily): readonly PatternPreset[] {
  return PATTERN_PRESETS.filter((preset) => preset.family === family);
}

export type PatternPresetOverrides = Partial<Omit<PatternConfig, "preset">>;

/** Resolves a preset into a complete configuration with its deterministic seed. */
export function patternPresetToConfig(
  preset: PatternPreset,
  overrides: PatternPresetOverrides = {},
): PatternConfig {
  return {
    ...preset.config,
    ...overrides,
    seed: overrides.seed ?? preset.seed,
    preset: preset.id,
  };
}
