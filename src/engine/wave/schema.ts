import { z } from "zod";

import { canvasSchema, hexColorSchema } from "@/engine/schemas";
import { DEFAULT_ENGINE_STYLE, styleSchema } from "@/engine/styles";

/**
 * Wave configuration.
 *
 * - `style`: art direction preset (depth, gradients, glow, outlines, texture).
 * - `amplitude`: peak deviation from the layer's baseline, in canvas pixels.
 *   Values larger than 42% of the height are clamped at render time so waves
 *   never leave the canvas.
 * - `frequency`: number of full wave cycles across the width.
 * - `layers`: how many stacked waves to draw (1–6); each gets its own phase.
 * - `colors`: layered palette — layer `i` uses `colors[i % colors.length]`.
 */
export const waveConfigSchema = canvasSchema.extend({
  style: styleSchema.default(DEFAULT_ENGINE_STYLE),
  colors: z.array(hexColorSchema).min(1).max(6),
  amplitude: z.number().min(0).max(2000).default(90),
  frequency: z.number().min(0.25).max(12).default(2),
  layers: z.number().int().min(1).max(6).default(3),
});

export type WaveConfig = z.infer<typeof waveConfigSchema>;
