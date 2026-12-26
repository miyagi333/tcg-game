/**
 * SVG Studio generation engine.
 *
 * Four independent, deterministic generators share only small utilities
 * (seeded randomness, spline maths, SVG serialisation, colour maths and style
 * kits). Generation logic is pure TypeScript with no React or network
 * dependency — React components only call `generate()` and render the
 * returned markup.
 */
import { blobGenerator } from "./blob";
import { gradientGenerator } from "./gradient";
import { patternGenerator } from "./pattern";
import {
  GENERATOR_IDS,
  type GenerationResult,
  type GeneratorEngine,
  type GeneratorId,
} from "./types";
import { waveGenerator } from "./wave";

export const generatorEngines: Readonly<Record<GeneratorId, GeneratorEngine>> = {
  blob: blobGenerator,
  wave: waveGenerator,
  gradient: gradientGenerator,
  pattern: patternGenerator,
};

export function getGeneratorEngine(id: GeneratorId): GeneratorEngine {
  const engine = generatorEngines[id];
  if (!engine) {
    throw new RangeError(`Unknown generator: ${String(id)}`);
  }
  return engine;
}

/**
 * Validates `input` against the generator's Zod schema and returns the
 * rendered SVG. Throws `ZodError` when the configuration is invalid.
 */
export function generateSvg(id: GeneratorId, input: unknown): GenerationResult {
  return getGeneratorEngine(id).generate(input);
}

export { GENERATOR_IDS };
export type { GenerationResult, GeneratorEngine, GeneratorId };

export { blobGenerator, renderBlob } from "./blob";
export { blobConfigSchema, type BlobConfig } from "./blob";

export { waveGenerator, renderWave } from "./wave";
export { waveConfigSchema, type WaveConfig } from "./wave";

export { gradientGenerator, renderGradient } from "./gradient";
export {
  gradientConfigSchema,
  gradientStopSchema,
  gradientTypeSchema,
  type GradientConfig,
  type GradientStop,
  type GradientType,
} from "./gradient";

export { patternGenerator, renderPattern } from "./pattern";
export {
  PATTERN_FAMILIES,
  PATTERN_FAMILY_INFO,
  PATTERN_FAMILY_LIST,
  PATTERN_PALETTES,
  PATTERN_PRESETS,
  getPatternPreset,
  getPatternPresetsByFamily,
  patternConfigSchema,
  patternFamilySchema,
  patternPresetToConfig,
  patternShapeSchema,
  type PatternConfig,
  type PatternFamily,
  type PatternFamilyInfo,
  type PatternPalette,
  type PatternPreset,
  type PatternPresetConfig,
  type PatternPresetOverrides,
  type PatternShape,
} from "./pattern";

/* Style system & curated presets */
export {
  DEFAULT_ENGINE_STYLE,
  STYLE_IDS,
  STYLE_INFO,
  STYLES,
  getStyleInfo,
  styleSchema,
  type StyleId,
  type StyleInfo,
} from "./styles";
export {
  STYLE_BACKGROUNDS,
  STYLE_PALETTE_POOLS,
  STYLE_PRESETS,
  getStylePreset,
  stylePaletteColor,
  type PresetConfig,
  type PresetConfigMap,
} from "./presets";

/* Shared utilities */
export { createRandom, hashSeed, type SeededRandom } from "./random";
export { canvasSchema, hexColorSchema, seedSchema, type CanvasOptions } from "./schemas";
export { closedCatmullRomPath, openCatmullRomPath, type Point } from "./spline";
export {
  escapeXml,
  formatNumber,
  renderSvgDocument,
  seedSuffix,
  SVG_NAMESPACE,
  type SvgDocumentOptions,
} from "./svg";
export {
  alphaOf,
  darkenColor,
  lightenColor,
  luminance,
  mixColors,
  normalizeColor,
  parseHexColor,
  rgbToHex,
  type Rgb,
  type Rgba,
} from "./color";
export { defineGenerator, type CanvasConfig, type SvgGenerator } from "./types";
