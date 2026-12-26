# SVG Studio

A free online SVG creative generator for designers, developers, indie hackers and content creators.

This repository contains the **application foundation**, the **landing page**, the **SVG generation engine**, the **interactive editor UI**, **Pattern Studio** and the **style showcase**: four independent, deterministic generators written in pure TypeScript. Blob, Wave and Gradient each render in six art-directed styles (Minimal, Vibrant, Futuristic, Organic, Retro, Luxury), while Pattern Studio adds eight pattern families, 24 curated pattern presets, seamless tile output and SVG/PNG export.

---

## Tech stack

| Layer      | Choice                                                                                        |
| ---------- | --------------------------------------------------------------------------------------------- |
| Framework  | [Next.js 16](https://nextjs.org) (App Router, Turbopack)                                      |
| Language   | [TypeScript](https://www.typescriptlang.org) 5.9, `strict` + extra checks                     |
| Styling    | [Tailwind CSS](https://tailwindcss.com) v4 (CSS-first tokens)                                 |
| Components | [shadcn/ui](https://ui.shadcn.com) pattern on [Radix UI](https://www.radix-ui.com) primitives |
| State      | [Zustand](https://zustand-demo.pmnd.rs)                                                       |
| Validation | [Zod](https://zod.dev) v4                                                                     |
| Icons      | [lucide-react](https://lucide.dev)                                                            |
| Fonts      | [Geist](https://vercel.com/font) (self-hosted, no network at build time)                      |
| Linting    | ESLint 9 (flat config) + `eslint-config-next`                                                 |
| Formatting | Prettier 3 + `prettier-plugin-tailwindcss`                                                    |
| Testing    | [Vitest](https://vitest.dev)                                                                  |

## Requirements

- **Node.js ≥ 20.9** (developed on 22.x)
- **pnpm** (recommended) — npm also works

## Getting started

```bash
# 1. Install dependencies
pnpm install

# 2. Start the dev server
pnpm dev
```

Open <http://localhost:3000>.

Other commands:

```bash
pnpm build          # Static export to out/ (Next.js output: "export")
pnpm start          # Serve out/ over HTTP on http://localhost:3000
pnpm export:offline # Build + produce offline/ with relative URLs for file:// viewing
pnpm typecheck      # Generate route types + tsc --noEmit
pnpm lint           # ESLint
pnpm lint:fix       # ESLint with autofix
pnpm format         # Prettier write
pnpm format:check   # Prettier check
pnpm test           # Vitest unit tests (engine)
pnpm check          # typecheck + lint + format:check + test
```

> `pnpm typecheck` runs `next typegen` first so that the generated route types in `.next/types` exist — this is required because `typedRoutes` is enabled.

### Viewing the site without a Node.js server

The project is configured for **static export** (`output: "export"` in `next.config.ts`), so `pnpm build` writes plain HTML, CSS, JS and image files into `out/`.

- **Hosted / HTTP:** upload the contents of `out/` to any static host (Vercel, Netlify, GitHub Pages, Cloudflare Pages, Nginx), or run `pnpm start` to preview it locally.
- **Double-click offline:** run `pnpm export:offline`, then open `offline/index.html` directly in a browser. `scripts/make-offline.mjs` copies `out/` to `offline/` and rewrites Next.js's root-absolute `/_next/...` URLs into relative paths so styles, fonts and page links work from `file://`. `out/` itself stays untouched and deployment-ready; the JS-driven menus and drawer need HTTP, so use `pnpm start` (or a host) for the full experience.

Metadata routes (`sitemap.ts`, `robots.ts`, `opengraph-image.tsx`) declare `export const dynamic = "force-static"` so they can be emitted at build time. Dynamic server routes such as Route Handlers are not compatible with static export.

## Project structure

```
src/
├── app/                        # App Router routes (server components by default)
│   ├── layout.tsx              # Root layout: fonts, metadata defaults, header + footer
│   ├── page.tsx                # Home
│   ├── globals.css             # Design tokens + Tailwind v4 theme
│   ├── opengraph-image.tsx     # Default OG / Twitter card (generated at build time)
│   ├── icon.svg                # Favicon
│   ├── sitemap.ts, robots.ts   # SEO routes
│   ├── error.tsx, not-found.tsx, loading.tsx
│   ├── generators/             # /generators and /generators/[slug]
│   ├── showcase/               # Static visual showcase: 4 generators × 6 styles × 3 seeds
│   └── …                       # templates, gallery, pricing, docs, blog, guides,
│                               # faq, about, contact, brand, changelog, legal/*
├── components/
│   ├── ui/                     # shadcn/ui primitives (button, card, badge, sheet, navigation-menu)
│   ├── layout/                 # Container, Section, SiteHeader, DesktopNav, MobileNav, SiteFooter
│   ├── landing/                # Landing page sections + original SVG artwork
│   ├── editor/                 # Live editor shell + shared controls + per-generator controls
│   └── shared/                 # Logo, AppLink, GeneratorCard, PlaceholderPage, AccentSwatch
├── config/                     # Data, not markup: site, navigation, generator registry
├── lib/                        # cn(), metadata helpers, editor defaults/randomisers, showcase data
├── engine/                     # Pure SVG generation engine (no React imports)
│   ├── types.ts                # SvgGenerator / GeneratorEngine interfaces + defineGenerator
│   ├── random.ts               # Seeded PRNG (mulberry32 + Murmur3 hash)
│   ├── spline.ts               # Catmull-Rom → cubic Bézier paths
│   ├── svg.ts                  # XML escaping, number formatting, document wrapper
│   ├── schemas.ts              # Shared canvas / colour / seed Zod schemas
│   ├── styles.ts               # Style catalog: ids, metadata, swatches
│   ├── presets.ts              # 24 curated presets (4 generators × 6 styles) + style palettes
│   ├── color.ts                # Hex parsing, mixing, lighten/darken, luminance
│   ├── style-kit.ts            # Gradient/filter/clip-path/sparkle SVG building blocks
│   ├── blob/ wave/ gradient/ pattern/   # One folder per generator: schema + renderer
│   │                                    # pattern/ also holds families.ts (8 rendering families)
│   │                                    # and presets.ts (family metadata, palettes, 24 presets)
│   └── __tests__/              # Vitest suites (output, styles, determinism, validation, edges)
├── schemas/                    # Zod contracts for everything in config/
└── store/                      # Zustand stores (UI state, preferences, editor configs)
scripts/
├── make-offline.mjs            # Copies out/ → offline/ with relative paths for file://
└── serve-static.mjs            # Minimal static server for `pnpm start`
```

### Conventions

- **Server components by default.** `"use client"` is added only where interactivity is needed (navigation links, the mobile drawer, the error boundary).
- **Config is validated.** `src/config/*` files parse through the Zod schemas in `src/schemas/*` at module load, so a typo fails fast instead of rendering a broken page.
- **Routes are typed.** `typedRoutes` is enabled; links that come from config go through `AppLink`, the single place where a runtime-validated string meets the typed router.
- **Styling uses semantic tokens.** Components use `bg-background`, `text-muted-foreground`, `border-border`, `bg-brand-purple` and friends — never raw hex values.
- **Imports use the `@/*` alias**, never long relative paths.
- **The engine stays pure.** `src/engine/**` must not import React, Next.js or browser APIs; React components only call `generate()` and render the returned string.

## Generation engine

`src/engine` is a dependency-free TypeScript library that turns a validated configuration into standalone SVG markup. It never imports React, never calls an AI service, never makes network requests and never touches `Math.random` or the clock — every render happens client-side or at build time.

```ts
import { generateSvg } from "@/engine";

const { svg } = generateSvg("blob", {
  width: 1200,
  height: 800,
  seed: "aurora",
  style: "vibrant",
  colors: ["#7c3aed", "#2f6bff", "#ff6b57"],
  complexity: 7,
  contrast: 0.6,
  scale: 0.85,
});
```

Every generator implements the same contract (`SvgGenerator<TConfig>`):

- `schema` — a Zod schema for its configuration.
- `render(config)` — typed renderer for already-validated input.
- `generate(input)` — validates with Zod, then renders; throws `ZodError` on bad input.

`generatorEngines` and `getGeneratorEngine(id)` expose the four engines at runtime.

### Shared configuration

Every generator accepts `width` (16–4096, integer), `height` (16–4096, integer), `seed` (non-empty string or integer, normalised to a string), `style` (`minimal` | `vibrant` | `futuristic` | `organic` | `retro` | `luxury`, default `minimal` so legacy configs render unchanged) and an optional `background` hex colour. Colours are validated as `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`.

Seeds are hashed with Murmur3 and fed into a mulberry32 PRNG, so the same seed and configuration always produce byte-identical output — including element ids, which are derived from the seed, generator and style so multiple SVGs (and multiple styles) can sit in one document without collisions.

### Style presets

`STYLE_PRESETS` in `src/engine/presets.ts` holds a hand-tuned configuration for all **24 generator × style pairs** (palette, background, canvas and generator parameters). `getStylePreset(id, style)` returns an independent copy; `STYLE_PALETTE_POOLS`, `STYLE_BACKGROUNDS` and `STYLE_INFO` expose the palettes and presentation metadata used by the editor and showcase.

Each style is a distinct art direction, not just a palette swap:

- **Minimal** — restrained geometry, flat marks and quiet neutral palettes.
- **Vibrant** — multi-stop gradients, blurred colour auras, glass sheen and grain.
- **Futuristic** — dark canvases, neon gradients, grids, orbits, glow filters and HUD details.
- **Organic** — layered translucent shapes, soft washes, botanical lines, seed dots and grain.
- **Retro** — warm paper palettes, ink outlines, offset shadows, halftone stripes and sunbursts.
- **Luxury** — near-black grounds, metallic gold gradients, deco frames, halos and sparkles.

### Generators

| Generator                | File        | Specific controls                                                                                                                                                                                                                                                                                                                              |
| ------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Blob                     | `blob/`     | `complexity` (3–16 points), `contrast` (0–1 radius variation), `scale` (0.2–1), `colors` (1–4), `texture` (optional film grain), plus rich per-style layers, rings, highlights and sparkles                                                                                                                                                    |
| Wave                     | `wave/`     | `amplitude` (px, clamped to 42% of height), `frequency`, `layers` (1–6, multi-harmonic curves), `colors` (per-layer palette cycling with gradients, highlights and depth)                                                                                                                                                                      |
| Gradient                 | `gradient/` | `type` (`linear` / `radial`), `angle` (0–360° clockwise, 0° = left→right), `stops` (2–8 `{ color, offset }` with strictly increasing offsets), `cx` / `cy` / `radius` for radial, and style-specific blurred meshes, grain and vignettes                                                                                                       |
| Pattern (Pattern Studio) | `pattern/`  | `family` (`geometric`, `minimal`, `organic`, `op-art`, `bauhaus`, `islamic`, `retro`, `memphis`), `preset` id, `spacing` (tile cell px), `scale` (0.5–2), `density` (0.1–1), `rotation` (0–360°), `complexity` (1–10), `tile` (single seamless tile), `colors` (1–6); `geometric` keeps the legacy `shape` picker and style-specific rendering |

### Pattern Studio

Pattern Studio lives inside the existing `pattern` generator, so it reuses the same `generateSvg("pattern", config)` contract, Zod schema, deterministic PRNG and element-id isolation. New config fields default to the legacy behaviour (`family: "geometric"`, `scale: 1`, `complexity: 5`, `tile: false`), which keeps every pre-existing pattern test and style preset byte-compatible.

- **Eight families** (`src/engine/pattern/families.ts`): each family has its own composition logic rather than a recolour — `geometric` (legacy 6-style renderer), `minimal` (concentric line rings), `organic` (gradient pebbles + periodic vines), `op-art` (interference quarter-disc fans), `bauhaus` (six module archetypes), `islamic` (girih skeleton, octagons and star rosettes), `retro` (scallop arcs + daisies) and `memphis` (rotated squiggles, zigzags, rings and confetti).
- **Seamless tiling**: every family draws into a `<pattern patternUnits="userSpaceOnUse">` covering a 2 × 2 cell tile; `patternTransform="rotate(...)"` applies rotation, and optional `tile: true` outputs a single square tile document. The texture is periodic across tile boundaries by construction.
- **Curated presets** (`src/engine/pattern/presets.ts`): 24 presets (three per family), each with a name, description, swatches, deterministic seed, full configuration and family tag. `PATTERN_PALETTES` adds 12 curated colour palettes and `getPatternPresetsByFamily()` powers the editor thumbnails, which are rendered live by the engine.
- **PNG export** (`src/lib/editor/export.ts`): `svgToPngBlob(svg, width, height)` rasterises the current SVG in the browser via `Blob` → `Image` → `<canvas>`, so no server or external service is involved. SVG export, copy and download keep using the existing blob-based flow.
- **Editor actions**: Randomize preserves the selected family (and preset), Reset restores the selected preset's defaults, the seed field stays deterministic, and family switching applies that family's first preset while preserving canvas size.

### Tests

`pnpm test` runs Vitest over `src/engine/__tests__` (223 tests) plus the editor, store and showcase suites (98 tests) — **321 tests** in total — covering:

- **Valid SVG output** — every document is checked for `xmlns`, size, `viewBox`, well-formed XML tags, unique ids, resolved `url(#…)` references and no `NaN`/`undefined` leaks.
- **Deterministic generation** — identical seed + config yields identical markup across runs; numeric and string seeds match; all 24 presets are deterministic and distinct per style.
- **Style system** — every generator × style pair validates through Zod, renders, uses isolated id namespaces and exposes complete metadata; blob texture toggles grain.
- **Configuration validation** — out-of-range values, malformed colours, missing palettes, unsorted gradient stops and unknown enum values all fail with field-level Zod issues.
- **Edge cases** — minimum canvas, maximum complexity/layers, zero amplitude, oversized amplitudes, 360° rotation, single-colour palettes, alpha hex colours.
- **Pattern Studio** — all 8 families produce valid, deterministic and mutually distinct output with isolated id namespaces; seeds, palettes, background/transparency, scale, spacing, density, rotation, complexity and tile mode are exercised; all 24 presets validate, render and stay distinct; the palette catalogue is complete.

## Editor UI

`/generators/[slug]` mounts `GeneratorEditor` for generators marked `status: "available"` in the registry (Blob, Wave, Gradient, Pattern). Planned entries keep their roadmap placeholder.

- **State** — `src/store/editor-store.ts` keeps an independent Zustand slice per generator. Every update is merged and validated through the generator's own Zod schema before it is committed, so `generateSvg()` never receives an invalid configuration.
- **Preview first** — `GeneratorEditor` renders the live SVG preview as the default view; the SVG markup sits behind a secondary **Code** tab (panel kept in the DOM with `hidden` so exports/tests keep working). Preview and controls sit side by side on desktop (controls sticky with their own scroll) and stack preview-first on mobile.
- **Live preview** — `generateSvg(id, config)` runs in a memo and the returned SVG is rendered inline next to the style/family/preset/size/seed badges.
- **Style picker** — `StylePicker` shows all six curated styles at the top of the controls panel. Switching style applies that style's preset while preserving the current canvas size and seed; `setStyle` goes through `applyStylePreset()` and Zod validation.
- **Control order** — Style → Colours (plus the curated `PalettePicker` for Pattern Studio) → Background → Canvas size → main generator parameters → Advanced settings (collapsible group) → Seed. Shared primitives live in `controls.tsx` (`RangeControl`, `ColorListControl`, `PalettePicker`, `AdvancedSection`, …); `CanvasControls`, `BlobControls`, `WaveControls`, `GradientControls` and `PatternControls` are split into primary and advanced parts.
- **Pattern Studio controls** — family picker (8 swatch tiles), preset cards with engine-rendered SVG thumbnails, Scale/Density/Spacing, and Rotation/Complexity/Seamless tile under Advanced settings.
- **Actions** — Randomize generates a new composition from a fresh seed while preserving the selected style (and, for Pattern Studio, the selected family); Reset restores the current style preset or selected Pattern Studio preset; Copy SVG, Download SVG and Download PNG write the current output. PNG export reports an inline error if the browser cannot rasterise the SVG.
- **Tests** — `src/lib/editor/__tests__` (defaults, style presets, randomiser validity), `src/store/__tests__` (store validation/isolation, style switching, style-preserving randomize/reset), `src/components/editor/__tests__` (jsdom integration: live preview, style switching, controls, randomize/reset, clipboard) and `src/lib/__tests__/showcase.test.ts` (showcase coverage and validity).

## Showcase

`/showcase` is a fully static, server-rendered visual index of the style system: four generator sections, each showing all six styles with a hero example and two additional seeds (72 live SVG previews in total). `buildShowcase()` in `src/lib/showcase.ts` renders the previews at build time from the same public `generateSvg()` API, so the page doubles as a regression view of the art direction. It is linked from the header's Explore menu, the footer and `sitemap.xml`.

## Design system

Tokens live in `src/app/globals.css` as CSS custom properties and are exposed to Tailwind through `@theme inline`.

| Token                                               | Value                             | Usage                              |
| --------------------------------------------------- | --------------------------------- | ---------------------------------- |
| `--background`                                      | `#ffffff`                         | Page background                    |
| `--surface` / `--surface-strong`                    | `#fafafb` / `#f4f4f7`             | Soft neutral sections, muted fills |
| `--foreground`                                      | `#0b0b12`                         | Primary text                       |
| `--muted-foreground`                                | `#5c5c70`                         | Secondary text                     |
| `--subtle-foreground`                               | `#6e6e84`                         | Tertiary text (AA on white)        |
| `--border`                                          | `#e7e7ee`                         | Hairline borders                   |
| `--primary`                                         | `#6d3bf5`                         | Primary actions (purple)           |
| `--brand-purple` / `--brand-blue` / `--brand-coral` | `#7c3aed` / `#2f6bff` / `#ff6b57` | Accents, fills and illustration    |
| `--brand-blue-ink` / `--brand-coral-ink`            | `#1d4ed8` / `#b93a25`             | Accent text on soft tinted fills   |
| `--radius`                                          | `0.875rem`                        | Base corner radius (`rounded-lg`)  |

Elevation uses four custom shadows (`shadow-xs` → `shadow-lg`) plus `shadow-brand` for primary buttons. The theme is intentionally **light-only**: the brief calls for a white / soft-neutral canvas with dark typography. Adding dark mode later means adding a `.dark` token block — no component changes.

## Routes

| Route                                                                     | Status                                                                 |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `/`                                                                       | Landing page — hero, generator cards, how it works, community showcase |
| `/generators`                                                             | Registry index                                                         |
| `/generators/[slug]`                                                      | Live editor for available generators; placeholder for planned entries  |
| `/showcase`                                                               | Static style showcase: every generator × six styles × three seeds      |
| `/templates`, `/gallery`, `/pricing`, `/docs`, `/blog`, `/guides`, `/faq` | Placeholder                                                            |
| `/about`, `/contact`, `/brand`, `/changelog`                              | Placeholder                                                            |
| `/legal/privacy`, `/legal/terms`, `/legal/licence`                        | Placeholder                                                            |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/icon.svg`            | Generated at build time                                                |

Placeholder pages compose `PlaceholderPage` / `PlaceholderPanel`, so replacing one with a real page is a local change.

## Adding a generator

1. Append an entry to `src/config/generators.ts` (validated by `generatorSchema`).
2. The index page, sitemap and `/generators/[slug]` route pick it up automatically.
3. Add its engine entry, defaults and randomiser (`src/lib/editor/config.ts`), and controls (`src/components/editor/`), then set `status: "available"` in the registry.

## Metadata & Open Graph

Defaults are declared once in `src/app/layout.tsx` (`metadataBase`, title template, Open Graph, Twitter, robots). Pages build their own metadata with `createMetadata()` from `src/lib/metadata.ts`, which fills in canonical URL, Open Graph and Twitter fields. The default social image is generated by `src/app/opengraph-image.tsx`; override it per route by adding another `opengraph-image.tsx`.

## Adding shadcn/ui components

`components.json` is configured for the Tailwind v4 / CSS-variables setup, so the CLI works out of the box:

```bash
pnpm dlx shadcn@latest add button card badge
```

## Quality gates

All four must pass before shipping:

```bash
pnpm typecheck   # tsc --noEmit
pnpm lint        # eslint .
pnpm test        # vitest run
pnpm build       # next build
```

## Licence

Unpublished project scaffold. Add a licence before distributing.
