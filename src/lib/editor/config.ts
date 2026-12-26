import {
  PATTERN_PALETTES,
  PATTERN_PRESETS,
  STYLE_PALETTE_POOLS,
  blobConfigSchema,
  createRandom,
  getPatternPreset,
  getStylePreset,
  gradientConfigSchema,
  patternConfigSchema,
  patternPresetToConfig,
  waveConfigSchema,
  type BlobConfig,
  type GeneratorId,
  type GradientConfig,
  type PatternConfig,
  type PatternShape,
  type SeededRandom,
  type StyleId,
  type WaveConfig,
} from "@/engine";

/**
 * Editor-side configuration helpers.
 *
 * The engine owns rendering, validation and curated style presets; this module
 * supplies editor defaults, palettes and seeded "Randomize" recipes. Every
 * value that leaves here is parsed through the generator's own Zod schema, so
 * the editor can never hand `generateSvg()` an invalid configuration.
 */

export type GeneratorConfigMap = {
  blob: BlobConfig;
  wave: WaveConfig;
  gradient: GradientConfig;
  pattern: PatternConfig;
};

export type GeneratorConfig = GeneratorConfigMap[GeneratorId];

/** Style the editor opens with. Engine schemas still default to `minimal`. */
export const DEFAULT_STYLE: StyleId = "vibrant";

const DEFAULT_SEED = "svg-studio";

export const CANVAS_MIN = 16;
export const CANVAS_MAX = 4096;
export const CANVAS_PRESETS = [
  { id: "landscape", label: "Landscape", width: 1200, height: 800 },
  { id: "square", label: "Square", width: 1200, height: 1200 },
  { id: "portrait", label: "Portrait", width: 800, height: 1200 },
  { id: "social", label: "Social card", width: 1200, height: 630 },
  { id: "story", label: "Story", width: 1080, height: 1920 },
] as const;

/**
 * Palette shared by the editor's colour pickers and randomiser: the original
 * Studio accents first, followed by every style pool so curated and random
 * colours come from one place. The first two entries are pinned literals so
 * callers (and tests) can index them with a guaranteed `string` type.
 */
const PALETTE_EXTRA = Array.from(
  new Set([
    "#ff6b57",
    "#120f2b",
    "#6d4bf7",
    "#a78bfa",
    "#ffb199",
    "#f4efff",
    "#e8f0ff",
    "#ffece8",
    "#0ea5e9",
    "#f59e0b",
    ...STYLE_PALETTE_POOLS.minimal,
    ...STYLE_PALETTE_POOLS.vibrant,
    ...STYLE_PALETTE_POOLS.futuristic,
    ...STYLE_PALETTE_POOLS.organic,
    ...STYLE_PALETTE_POOLS.retro,
    ...STYLE_PALETTE_POOLS.luxury,
    ...PATTERN_PALETTES.flatMap((palette) => palette.colors),
    ...PATTERN_PRESETS.flatMap((preset) => preset.config.colors),
  ]),
).filter((color) => color !== "#7c3aed" && color !== "#2f6bff");

export const EDITOR_PALETTE = ["#7c3aed", "#2f6bff", ...PALETTE_EXTRA] as const;

const PATTERN_SHAPES = [
  "circle",
  "square",
  "triangle",
  "diamond",
  "hexagon",
] as const satisfies readonly PatternShape[];

export const DEFAULT_CONFIGS: GeneratorConfigMap = {
  blob: { ...getStylePreset("blob", DEFAULT_STYLE), seed: DEFAULT_SEED },
  wave: { ...getStylePreset("wave", DEFAULT_STYLE), seed: DEFAULT_SEED },
  gradient: { ...getStylePreset("gradient", DEFAULT_STYLE), seed: DEFAULT_SEED },
  pattern: { ...getStylePreset("pattern", DEFAULT_STYLE), seed: DEFAULT_SEED },
};

const configSchemas = {
  blob: blobConfigSchema,
  wave: waveConfigSchema,
  gradient: gradientConfigSchema,
  pattern: patternConfigSchema,
} as const;

/** Fresh copy of a generator's default configuration (optionally for a style). */
export function createDefaultConfig<K extends GeneratorId>(
  id: K,
  style: StyleId = DEFAULT_STYLE,
): GeneratorConfigMap[K] {
  const preset = getStylePreset(id, style);
  return { ...preset, seed: DEFAULT_SEED } as GeneratorConfigMap[K];
}

/**
 * Applies a curated style preset while preserving the current canvas size and
 * seed, so switching styles restyles the artwork without changing its frame.
 */
export function applyStylePreset<K extends GeneratorId>(
  id: K,
  style: StyleId,
  current: GeneratorConfigMap[K],
): GeneratorConfigMap[K] | null {
  const candidate = {
    ...getStylePreset(id, style),
    width: current.width,
    height: current.height,
    seed: current.seed,
  };
  const parsed = configSchemas[id].safeParse(candidate);
  return parsed.success ? (parsed.data as GeneratorConfigMap[K]) : null;
}

/**
 * Applies a curated Pattern Studio preset while preserving the current canvas
 * size. The preset's deterministic seed and family are applied in full.
 */
export function applyPatternPreset(current: PatternConfig, presetId: string): PatternConfig | null {
  const preset = getPatternPreset(presetId);
  if (!preset) {
    return null;
  }
  const parsed = patternConfigSchema.safeParse(
    patternPresetToConfig(preset, { width: current.width, height: current.height }),
  );
  return parsed.success ? parsed.data : null;
}

/**
 * Resets Pattern Studio to the selected preset's defaults (canvas included),
 * falling back to the current style's default configuration.
 */
export function resetPatternConfig(current: PatternConfig): PatternConfig {
  const preset = current.preset ? getPatternPreset(current.preset) : undefined;
  if (preset) {
    const parsed = patternConfigSchema.safeParse(patternPresetToConfig(preset));
    if (parsed.success) {
      return parsed.data;
    }
  }
  return createDefaultConfig("pattern", current.style);
}

/** Validates an arbitrary candidate with the generator's own Zod schema. */
export function parseGeneratorConfig(id: GeneratorId, input: unknown): GeneratorConfig | null {
  const parsed = configSchemas[id].safeParse(input);
  return parsed.success ? (parsed.data as GeneratorConfig) : null;
}

/** Short, URL-safe seed made from cryptographic randomness when available. */
export function createSeed(length = 6): string {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(length);

  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }

  let seed = "";
  for (const byte of bytes) {
    seed += alphabet.charAt(byte % alphabet.length);
  }
  return seed;
}

/** First palette colour not already in `colors`, wrapping when all are used. */
export function pickUnusedColor(colors: readonly string[]): string {
  const used = new Set(colors);
  const unused = EDITOR_PALETTE.find((color) => !used.has(color));
  if (unused) {
    return unused;
  }
  return EDITOR_PALETTE[colors.length % EDITOR_PALETTE.length] ?? "#7c3aed";
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function randomColors(
  random: SeededRandom,
  pool: readonly string[],
  min: number,
  max: number,
): string[] {
  const count = Math.min(pool.length, random.int(min, max));
  return random.shuffle(pool).slice(0, count);
}

function randomGradientStops(random: SeededRandom, pool: readonly string[], count: number) {
  const colors = randomColors(random, pool, count, count);

  let percents: number[];
  if (count === 2) {
    percents = [0, 100];
  } else if (count === 3) {
    percents = [0, random.int(30, 70), 100];
  } else {
    const middle = random.int(20, 40);
    const upper = random.int(middle + 20, 80);
    percents = [0, middle, upper, 100];
  }

  return percents.map((percent, index) => ({
    color: colors[index] ?? pool[0] ?? "#7c3aed",
    offset: percent / 100,
  }));
}

/**
 * Builds a new valid configuration for `id` from `current`. The selected
 * style drives the palette pool and curve choices and is always preserved;
 * canvas size and background are kept too — Randomize changes the artwork,
 * not the frame. Passing an explicit `seed` makes the result deterministic.
 */
export function randomizeConfig<K extends GeneratorId>(
  id: K,
  current: GeneratorConfigMap[K],
  seed: string = createSeed(),
): GeneratorConfigMap[K] {
  const random = createRandom(`editor:${id}:${seed}`);
  const pool = STYLE_PALETTE_POOLS[current.style];

  switch (id) {
    case "blob": {
      const source = current as BlobConfig;
      const config = blobConfigSchema.parse({
        ...source,
        seed,
        style: source.style,
        colors: randomColors(random, pool, 2, 3),
        complexity: random.int(4, 10),
        contrast: roundTo(random.float(0.3, 0.86), 2),
        scale: roundTo(random.float(0.58, 0.94), 2),
      });
      return config as GeneratorConfigMap[K];
    }
    case "wave": {
      const source = current as WaveConfig;
      const maxAmplitude = Math.min(220, Math.max(24, Math.floor(source.height * 0.35)));
      const config = waveConfigSchema.parse({
        ...source,
        seed,
        style: source.style,
        colors: randomColors(random, pool, 2, 4),
        amplitude: random.int(24, maxAmplitude),
        frequency: Math.round(random.float(1, 4.5) * 4) / 4,
        layers: random.int(2, 5),
      });
      return config as GeneratorConfigMap[K];
    }
    case "gradient": {
      const source = current as GradientConfig;
      const config = gradientConfigSchema.parse({
        ...source,
        seed,
        style: source.style,
        type: random.bool(0.6) ? "linear" : "radial",
        angle: random.int(0, 23) * 15,
        stops: randomGradientStops(random, pool, random.int(2, 4)),
        cx: roundTo(random.float(0.25, 0.75), 2),
        cy: roundTo(random.float(0.25, 0.75), 2),
        radius: roundTo(random.float(0.6, 1.05), 2),
      });
      return config as GeneratorConfigMap[K];
    }
    case "pattern": {
      const source = current as PatternConfig;
      const config = patternConfigSchema.parse({
        ...source,
        seed,
        style: source.style,
        family: source.family,
        colors: randomColors(random, pool, 2, 4),
        shape: random.pick(PATTERN_SHAPES),
        spacing: random.int(9, 19) * 4,
        scale: roundTo(random.float(0.9, 1.2), 2),
        density: roundTo(random.float(0.35, 0.85), 2),
        rotation: random.int(0, 23) * 15,
        complexity: random.int(3, 8),
      });
      return config as GeneratorConfigMap[K];
    }
  }
}
