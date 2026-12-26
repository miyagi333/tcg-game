import { z } from "zod";

import { canvasSchema, hexColorSchema } from "@/engine/schemas";
import { DEFAULT_ENGINE_STYLE, styleSchema } from "@/engine/styles";

/**
 * Gradient configuration.
 *
 * - `style`: art direction preset (blooms, mesh washes, grain, deco detail).
 * - `type`: `"linear"` or `"radial"`.
 * - `angle`: direction of a linear gradient in degrees, clockwise, where
 *   `0` runs left→right and `90` runs top→bottom. Ignored for radial gradients.
 * - `stops`: two to eight colour stops with strictly increasing offsets
 *   (`0`–`1`).
 * - `cx`, `cy`, `radius`: radial geometry as fractions of the canvas; `radius`
 *   is relative to half the canvas diagonal, so `1` reaches every corner.
 */
export const gradientStopSchema = z.object({
  color: hexColorSchema,
  offset: z.number().min(0).max(1),
});

export const gradientTypeSchema = z.enum(["linear", "radial"]);

export const gradientConfigSchema = canvasSchema
  .extend({
    style: styleSchema.default(DEFAULT_ENGINE_STYLE),
    type: gradientTypeSchema.default("linear"),
    angle: z.number().min(0).max(360).default(135),
    stops: z.array(gradientStopSchema).min(2).max(8),
    cx: z.number().min(0).max(1).default(0.5),
    cy: z.number().min(0).max(1).default(0.5),
    radius: z.number().min(0.05).max(1.5).default(0.75),
  })
  .superRefine((value, context) => {
    for (let index = 1; index < value.stops.length; index += 1) {
      const previous = value.stops[index - 1];
      const current = value.stops[index];
      if (previous && current && current.offset <= previous.offset) {
        context.addIssue({
          code: "custom",
          message: "Stop offsets must be strictly increasing",
          path: ["stops", index, "offset"],
        });
      }
    }
  });

export type GradientConfig = z.infer<typeof gradientConfigSchema>;
export type GradientStop = z.infer<typeof gradientStopSchema>;
export type GradientType = z.infer<typeof gradientTypeSchema>;
