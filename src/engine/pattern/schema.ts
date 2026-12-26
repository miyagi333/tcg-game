import { z } from "zod";

import { canvasSchema, hexColorSchema } from "@/engine/schemas";
import { DEFAULT_ENGINE_STYLE, styleSchema } from "@/engine/styles";

/** Primitive shapes the pattern generator can tile. */
export const patternShapeSchema = z.enum(["circle", "square", "triangle", "diamond", "hexagon"]);

/**
 * Pattern configuration.
 *
 * - `style`: art direction preset (fills, rhythm marks, outlines, texture).
 * - `shape`: primitive drawn in every tile cell.
 * - `spacing`: grid pitch in pixels; the repeating tile is 2×2 cells.
 * - `density`: how much of a cell the shape fills (0.1–1). The shape is capped
 *   so rotated corners never clip at tile edges, keeping the pattern seamless.
 * - `rotation`: rotation of every shape around its own centre, in degrees.
 * - `colors`: palette; cells pick from it with the seeded random stream.
 */
export const patternConfigSchema = canvasSchema.extend({
  style: styleSchema.default(DEFAULT_ENGINE_STYLE),
  shape: patternShapeSchema.default("circle"),
  spacing: z.number().min(8).max(200).default(48),
  density: z.number().min(0.1).max(1).default(0.6),
  rotation: z.number().min(0).max(360).default(0),
  colors: z.array(hexColorSchema).min(1).max(6),
});

export type PatternConfig = z.infer<typeof patternConfigSchema>;
export type PatternShape = z.infer<typeof patternShapeSchema>;
