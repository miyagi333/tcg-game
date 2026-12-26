import { z } from "zod";

import { accentSchema } from "@/schemas/site";

/**
 * Generator registry contract.
 *
 * The registry drives navigation, the `/generators` index and the
 * `/generators/[slug]` placeholder routes. No generator is implemented yet —
 * every entry carries `status` so pages can render an honest "planned" state.
 */

export const generatorStatusSchema = z.enum(["planned", "in-progress", "available"]);

export const generatorCategorySchema = z.enum([
  "shapes",
  "backgrounds",
  "patterns",
  "illustrations",
  "icons",
  "data",
]);

export const generatorSchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase kebab-case"),
  name: z.string().min(1),
  summary: z.string().min(1),
  description: z.string().min(1),
  category: generatorCategorySchema,
  accent: accentSchema,
  status: generatorStatusSchema,
  tags: z.array(z.string().min(1)).min(1),
  outputs: z.array(z.enum(["svg", "png", "react", "css"])).min(1),
  plannedFeatures: z.array(z.string().min(1)).min(1),
});

export const generatorRegistrySchema = z.array(generatorSchema).min(1);

export type Generator = z.infer<typeof generatorSchema>;
export type GeneratorStatus = z.infer<typeof generatorStatusSchema>;
export type GeneratorCategory = z.infer<typeof generatorCategorySchema>;
