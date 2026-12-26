import type { ZodType } from "zod";

/**
 * Identifiers of the generators implemented by the SVG generation engine.
 * They mirror the slugs used by the generator registry in `src/config`.
 */
export const GENERATOR_IDS = ["blob", "wave", "gradient", "pattern"] as const;

export type GeneratorId = (typeof GENERATOR_IDS)[number];

/** Settings every generator shares. */
export interface CanvasConfig {
  /** Canvas width in CSS pixels (integer). */
  width: number;
  /** Canvas height in CSS pixels (integer). */
  height: number;
  /** Seed driving every pseudo-random decision. */
  seed: string;
  /** Optional background colour painted behind the artwork. */
  background?: string | undefined;
}

/** Output of a single generation run. */
export interface GenerationResult {
  readonly id: GeneratorId;
  readonly svg: string;
  readonly width: number;
  readonly height: number;
  readonly seed: string;
}

/**
 * Runtime-friendly view of a generator: only what callers need to render an
 * untrusted payload. Every concrete generator also exposes a typed `render`
 * and its Zod `schema`.
 */
export interface GeneratorEngine {
  readonly id: GeneratorId;
  readonly name: string;
  readonly description: string;
  /** Validates the input with Zod, then renders the SVG. Throws on invalid input. */
  generate(input: unknown): GenerationResult;
}

/** Full, strongly typed contract every generator implements. */
export interface SvgGenerator<TConfig extends CanvasConfig> extends GeneratorEngine {
  readonly schema: ZodType<TConfig>;
  /** Renders an already validated configuration. */
  render(config: TConfig): GenerationResult;
}

/**
 * Identity helper that binds `generate()` to the generator's Zod schema so no
 * generator can skip validation by accident.
 */
export function defineGenerator<TConfig extends CanvasConfig>(spec: {
  readonly id: GeneratorId;
  readonly name: string;
  readonly description: string;
  readonly schema: ZodType<TConfig>;
  readonly render: (config: TConfig) => GenerationResult;
}): SvgGenerator<TConfig> {
  return {
    id: spec.id,
    name: spec.name,
    description: spec.description,
    schema: spec.schema,
    render: spec.render,
    generate(input: unknown): GenerationResult {
      return spec.render(spec.schema.parse(input));
    },
  };
}
