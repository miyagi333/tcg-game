import { z } from "zod";

import { canvasSchema, hexColorSchema } from "@/engine/schemas";
import { DEFAULT_ENGINE_STYLE, styleSchema } from "@/engine/styles";

/**
 * Blob configuration.
 *
 * - `style`: art direction preset (composition, palette treatment, finish).
 * - `complexity`: number of control points around the outline (3–16).
 * - `contrast`: how strongly the radius varies between points (0 = circle-ish,
 *   1 = strongly irregular lobes).
 * - `scale`: how much of the canvas' short side the blob may occupy (0.2–1).
 * - `colors`: palette driving fills, gradients and accents.
 * - `texture`: overlays a subtle grain on the artwork.
 */
export const blobConfigSchema = canvasSchema.extend({
  style: styleSchema.default(DEFAULT_ENGINE_STYLE),
  colors: z.array(hexColorSchema).min(1).max(4),
  complexity: z.number().int().min(3).max(16).default(6),
  contrast: z.number().min(0).max(1).default(0.55),
  scale: z.number().min(0.2).max(1).default(0.85),
  texture: z.boolean().default(false),
});

export type BlobConfig = z.infer<typeof blobConfigSchema>;
