import {
  generatorRegistrySchema,
  type Generator,
  type GeneratorCategory,
} from "@/schemas/generator";

/**
 * Registry of every generator.
 *
 * Entries with `status: "available"` have an implementation in the SVG
 * engine (`src/engine`) and mount their editor at
 * `src/app/generators/[slug]`. Entries still marked `"planned"` render the
 * roadmap placeholder.
 */
const rawGenerators = [
  {
    slug: "blob",
    name: "Blob Generator",
    summary: "Organic, smooth blobs for heroes and avatars.",
    description:
      "Generate smooth, organic blob shapes with controllable complexity, randomness and edge softness. Ideal for hero backgrounds, avatars and abstract brand marks.",
    category: "shapes",
    accent: "purple",
    status: "available",
    tags: ["organic", "hero", "background"],
    outputs: ["svg", "png", "react"],
    plannedFeatures: [
      "Complexity, randomness and smoothness controls",
      "Seed-based reproducible output with shareable URLs",
      "Gradient fill and stroke presets",
      "One-click SVG, PNG and React component export",
    ],
  },
  {
    slug: "gradient",
    name: "Gradient Generator",
    summary: "Soft mesh and linear gradients with clean colour stops.",
    description:
      "Compose soft mesh gradients and multi-stop linear or radial gradients that render identically in every browser. Export as SVG, CSS or a React component.",
    category: "backgrounds",
    accent: "blue",
    status: "available",
    tags: ["gradient", "mesh", "background"],
    outputs: ["svg", "css", "react"],
    plannedFeatures: [
      "Drag-to-position mesh control points",
      "Curated colour palettes and randomiser",
      "Noise and grain overlay options",
      "SVG, CSS and React export",
    ],
  },
  {
    slug: "pattern",
    name: "Pattern Studio",
    summary: "Eight seamless pattern families with curated presets and PNG export.",
    description:
      "Pattern Studio builds seamless repeating patterns across eight families — Geometric, Minimal, Organic, Op Art, Bauhaus, Islamic Geometry, Retro and Memphis — with 24 curated presets, palette controls and one-click SVG or PNG export.",
    category: "patterns",
    accent: "coral",
    status: "available",
    tags: ["pattern", "seamless", "memphis", "op-art"],
    outputs: ["svg", "png", "css", "react"],
    plannedFeatures: [
      "Eight pattern families with dedicated generation logic",
      "24 curated presets with deterministic seeds",
      "Seamless tile mode plus SVG and PNG export",
      "Live tiling preview with palette controls",
    ],
  },
  {
    slug: "wave",
    name: "Wave Generator",
    summary: "Layered waves and dividers that stay crisp at any size.",
    description:
      "Create smooth wave dividers and layered section separators that scale cleanly across breakpoints without rasterisation.",
    category: "shapes",
    accent: "blue",
    status: "available",
    tags: ["wave", "divider", "section"],
    outputs: ["svg", "react"],
    plannedFeatures: [
      "Multi-layer waves with independent amplitude and phase",
      "Curve tension and direction controls",
      "Responsive preserveAspectRatio presets",
      "Copy-ready React and Tailwind snippets",
    ],
  },
  {
    slug: "grid",
    name: "Grid & Dots",
    summary: "Subtle grids, dot matrices and blueprint backgrounds.",
    description:
      "Generate understated structural backgrounds — grids, dot matrices and blueprint lines — with fade masks that blend into any layout.",
    category: "backgrounds",
    accent: "purple",
    status: "planned",
    tags: ["grid", "dots", "background"],
    outputs: ["svg", "css", "react"],
    plannedFeatures: [
      "Grid, dot and isometric line modes",
      "Radial and linear fade masks",
      "Cell size, line weight and opacity controls",
      "SVG and CSS background-image export",
    ],
  },
  {
    slug: "icon",
    name: "Icon Set Builder",
    summary: "Consistent stroke icons on a shared grid.",
    description:
      "Compose icon sets that share stroke width, corner radius and optical size so your interface icons look like they came from one family.",
    category: "icons",
    accent: "coral",
    status: "planned",
    tags: ["icon", "stroke", "ui"],
    outputs: ["svg", "react"],
    plannedFeatures: [
      "Shared stroke width, cap and join settings",
      "Pixel-snapped keyline grid",
      "Batch export as SVG sprite or React components",
      "Colour and size token presets",
    ],
  },
  {
    slug: "chart",
    name: "Chart Primitives",
    summary: "Accessible, themeable charts as pure SVG.",
    description:
      "Produce crisp bar, line, area and donut charts as dependency-free SVG with sensible defaults, accessible titles and themeable tokens.",
    category: "data",
    accent: "blue",
    status: "planned",
    tags: ["chart", "data", "dashboard"],
    outputs: ["svg", "react"],
    plannedFeatures: [
      "Bar, line, area and donut chart types",
      "CSV and JSON data import",
      "Accessible titles and descriptions",
      "Themeable colour tokens",
    ],
  },
  {
    slug: "illustration",
    name: "Abstract Shapes",
    summary: "Composed abstract scenes for cards and covers.",
    description:
      "Assemble abstract compositions from geometric primitives — arcs, circles, quarter-rounds and stripes — for cards, covers and social graphics.",
    category: "illustrations",
    accent: "purple",
    status: "planned",
    tags: ["abstract", "composition", "cover"],
    outputs: ["svg", "png", "react"],
    plannedFeatures: [
      "Primitive library with snapping",
      "Palette-locked composition randomiser",
      "Aspect ratio presets for social and cards",
      "High-resolution PNG export",
    ],
  },
] satisfies Generator[];

export const generators: Generator[] = generatorRegistrySchema.parse(rawGenerators);

export const generatorBySlug = new Map(generators.map((generator) => [generator.slug, generator]));

export function getGenerator(slug: string): Generator | undefined {
  return generatorBySlug.get(slug);
}

export const generatorCategories: { value: GeneratorCategory; label: string }[] = [
  { value: "shapes", label: "Shapes" },
  { value: "backgrounds", label: "Backgrounds" },
  { value: "patterns", label: "Patterns" },
  { value: "illustrations", label: "Illustrations" },
  { value: "icons", label: "Icons" },
  { value: "data", label: "Data" },
];
