import { z } from "zod";

import { canvasSchema, hexColorSchema } from "@/engine/schemas";
import { DEFAULT_ENGINE_STYLE, styleSchema } from "@/engine/styles";

/** Primitive shapes the classic geometric family can tile. */
export const patternShapeSchema = z.enum(["circle", "square", "triangle", "diamond", "hexagon"]);

/** Pattern Studio families — each one has its own generation logic. */
export const PATTERN_FAMILIES = [
  "geometric",
  "minimal",
  "organic",
  "op-art",
  "bauhaus",
  "islamic",
  "retro",
  "memphis",
] as const;

export const patternFamilySchema = z.enum(PATTERN_FAMILIES);

export type PatternFamily = (typeof PATTERN_FAMILIES)[number];

/**
 * Pattern configuration.
 *
 * - `style`: art direction preset (drives the classic geometric family and
 *   keeps the pre-Pattern-Studio renders byte-compatible).
 * - `family`: Pattern Studio family. `geometric` keeps the original tiled
 *   primitives renderer; the other seven families have dedicated renderers.
 * - `preset`: optional curated Pattern Studio preset id, used by the editor so
 *   Reset can return to the selected preset. Not rendered.
 * - `shape`: primitive drawn in every tile cell of the geometric family.
 * - `spacing`: grid pitch in pixels; the repeating tile is 2×2 cells.
 * - `scale`: overall tile zoom multiplier applied on top of `spacing`.
 * - `density`: how much of a cell the motif fills (0.1–1).
 * - `rotation`: rotation of the pattern, in degrees.
 * - `complexity`: motif detail level (1–10); families map it to ring/line
 *   counts or motif subdivisions.
 * - `tile`: emit a single seamless repeating tile instead of the full canvas.
 * - `colors`: palette; cells/motifs pick from it with the seeded random stream.
 */
export const patternConfigSchema = canvasSchema.extend({
  style: styleSchema.default(DEFAULT_ENGINE_STYLE),
  family: patternFamilySchema.default("geometric"),
  preset: z.string().min(1).max(64).optional(),
  shape: patternShapeSchema.default("circle"),
  spacing: z.number().min(8).max(200).default(48),
  scale: z.number().min(0.5).max(2).default(1),
  density: z.number().min(0.1).max(1).default(0.6),
  rotation: z.number().min(0).max(360).default(0),
  complexity: z.number().int().min(1).max(10).default(5),
  tile: z.boolean().default(false),
  colors: z.array(hexColorSchema).min(1).max(6),
});

export type PatternConfig = z.infer<typeof patternConfigSchema>;
export type PatternShape = z.infer<typeof patternShapeSchema>;
