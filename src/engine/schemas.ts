import { z } from "zod";

/**
 * Shared Zod building blocks for generator configuration.
 *
 * Every generator extends `canvasSchema`, so canvas bounds, seed handling and
 * colour validation are identical across the engine.
 */

/** `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`. */
export const HEX_COLOR_PATTERN =
  /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export const hexColorSchema = z
  .string()
  .regex(HEX_COLOR_PATTERN, "Expected a hex colour such as #7c3aed");

/**
 * Seeds accept a non-empty string or an integer. Numbers are normalised to
 * strings so `42` and `"42"` generate identical output.
 */
export const seedSchema = z
  .union([z.string().min(1).max(128), z.number().int()])
  .transform((value) => String(value));

export const canvasSchema = z.object({
  width: z.number().int().min(16).max(4096).default(1200),
  height: z.number().int().min(16).max(4096).default(800),
  seed: seedSchema.default("svg-studio"),
  background: hexColorSchema.optional(),
});

export type CanvasOptions = z.infer<typeof canvasSchema>;
