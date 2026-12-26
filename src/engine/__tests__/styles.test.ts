import { describe, expect, it } from "vitest";

import { expectValidSvg } from "@/engine/__tests__/helpers";
import {
  DEFAULT_ENGINE_STYLE,
  GENERATOR_IDS,
  STYLE_BACKGROUNDS,
  STYLE_IDS,
  STYLE_INFO,
  STYLE_PALETTE_POOLS,
  STYLE_PRESETS,
  STYLES,
  blobConfigSchema,
  generateSvg,
  getStyleInfo,
  getStylePreset,
  gradientConfigSchema,
  patternConfigSchema,
  styleSchema,
  waveConfigSchema,
  type GeneratorId,
  type StyleId,
} from "@/engine";

const schemas = {
  blob: blobConfigSchema,
  wave: waveConfigSchema,
  gradient: gradientConfigSchema,
  pattern: patternConfigSchema,
} as const;

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

describe("style catalog", () => {
  it("exposes the six art-directed styles in a stable order", () => {
    expect(STYLE_IDS).toEqual(["minimal", "vibrant", "futuristic", "organic", "retro", "luxury"]);
    expect(STYLES.map((style) => style.id)).toEqual([...STYLE_IDS]);
    expect(STYLE_IDS).toContain(DEFAULT_ENGINE_STYLE);
    expect(styleSchema.safeParse("vibrant").success).toBe(true);
    expect(styleSchema.safeParse("brutalist").success).toBe(false);
  });

  it.each(STYLE_IDS)("%s has complete, unique presentation metadata", (style) => {
    const info = getStyleInfo(style);
    expect(info).toBe(STYLE_INFO[style]);
    expect(info.name.length).toBeGreaterThan(2);
    expect(info.tagline.length).toBeGreaterThan(8);
    expect(info.description.length).toBeGreaterThan(20);
    expect(info.swatches).toHaveLength(3);
    for (const swatch of info.swatches) {
      expect(swatch).toMatch(HEX_COLOR);
    }
    expect(STYLE_BACKGROUNDS[style]).toMatch(HEX_COLOR);
    const pool = STYLE_PALETTE_POOLS[style];
    expect(pool.length).toBeGreaterThanOrEqual(4);
    expect(new Set(pool).size).toBe(pool.length);
    for (const color of pool) {
      expect(color).toMatch(HEX_COLOR);
    }
  });
});

describe("curated presets", () => {
  it("provides a schema-valid preset for all 24 generator × style pairs", () => {
    let count = 0;
    for (const generator of GENERATOR_IDS) {
      for (const style of STYLE_IDS) {
        const preset = getStylePreset(generator, style);
        expect(preset.style).toBe(style);
        if ("background" in preset && preset.background !== undefined) {
          expect(preset.background).toMatch(HEX_COLOR);
        }
        const parsed = schemas[generator].safeParse({ ...preset, seed: "preset-check" });
        expect(parsed.success, `${generator}/${style}: ${parsed.error?.message ?? ""}`).toBe(true);
        count += 1;
      }
    }
    expect(count).toBe(GENERATOR_IDS.length * STYLE_IDS.length);
    expect(count).toBe(24);
  });

  it("keeps every preset distinct within a generator", () => {
    for (const generator of GENERATOR_IDS) {
      const serialised = STYLE_IDS.map((style) => JSON.stringify(STYLE_PRESETS[generator][style]));
      expect(new Set(serialised).size).toBe(STYLE_IDS.length);
    }
  });
});

describe("styled rendering", () => {
  it.each(GENERATOR_IDS)("%s renders every style as a valid deterministic SVG", (generator) => {
    for (const style of STYLE_IDS) {
      const config = { ...getStylePreset(generator, style), seed: "art-direction" };
      const first = generateSvg(generator, config);
      const second = generateSvg(generator, config);

      expect(first.svg).toBe(second.svg);
      expect(first.seed).toBe("art-direction");
      expectValidSvg(first.svg, config.width, config.height);
      expect(first.svg).toContain("<title>");
    }
  });

  it.each(GENERATOR_IDS)(
    "%s produces visually distinct markup per style for the same seed",
    (generator) => {
      const outputs = new Map<StyleId, string>();
      for (const style of STYLE_IDS) {
        const { svg } = generateSvg(generator, {
          ...getStylePreset(generator, style),
          seed: "same-seed",
        });
        outputs.set(style, svg);
      }
      expect(new Set(outputs.values()).size).toBe(STYLE_IDS.length);
    },
  );

  it.each(GENERATOR_IDS)("%s gives each style a distinct element-id namespace", (generator) => {
    const idsByStyle = new Map<StyleId, Set<string>>();
    for (const style of STYLE_IDS) {
      const { svg } = generateSvg(generator, {
        ...getStylePreset(generator, style),
        seed: "id-check",
      });
      const ids = new Set(
        Array.from(svg.matchAll(/\bid="([^"]+)"/g), (match) => match[1] as string),
      );
      // Every id referenced by url(#…) must exist and ids must be unique.
      for (const ref of svg.matchAll(/url\(#([^)]+)\)/g)) {
        expect(ids.has(ref[1] as string), `${generator}/${style}: missing #${ref[1]}`).toBe(true);
      }
      const all = Array.from(svg.matchAll(/\bid="([^"]+)"/g), (match) => match[1] as string);
      expect(all.length).toBe(ids.size);
      idsByStyle.set(style, ids);
    }

    // Styles must not share generated ids, so examples can be composed safely.
    const seen = new Map<string, StyleId>();
    for (const [style, ids] of idsByStyle) {
      for (const id of ids) {
        expect(seen.has(id), `duplicate id ${id} in ${generator}`).toBe(false);
        seen.set(id, style);
      }
    }
  });

  it("blob texture toggles an extra grain treatment", () => {
    const base = { ...getStylePreset("blob", "minimal"), seed: "grain" };
    const plain = generateSvg("blob", { ...base, texture: false });
    const grained = generateSvg("blob", { ...base, texture: true });

    expect(grained.svg).not.toBe(plain.svg);
    expect(plain.svg).not.toContain("feTurbulence");
    expect(grained.svg).toContain("feTurbulence");
    expectValidSvg(grained.svg, base.width, base.height);
  });

  it("gradient styles include richer SVG paint servers than minimal", () => {
    const minimal = generateSvg("gradient", {
      ...getStylePreset("gradient", "minimal"),
      seed: "paint",
    }).svg;
    const vibrant = generateSvg("gradient", {
      ...getStylePreset("gradient", "vibrant"),
      seed: "paint",
    }).svg;
    const futuristic = generateSvg("gradient", {
      ...getStylePreset("gradient", "futuristic"),
      seed: "paint",
    }).svg;

    expect(minimal).not.toContain("feGaussianBlur");
    expect(vibrant).toContain("feGaussianBlur");
    expect(vibrant).toContain("feTurbulence");
    expect(futuristic).toContain("radialGradient");
    expect(futuristic).toContain("pattern");
  });

  it("wave styles layer gradients and glow where expected", () => {
    const minimal = generateSvg("wave", {
      ...getStylePreset("wave", "minimal"),
      seed: "layers",
    }).svg;
    const luxury = generateSvg("wave", {
      ...getStylePreset("wave", "luxury"),
      seed: "layers",
    }).svg;

    expect(minimal).not.toContain("linearGradient");
    expect(luxury).toContain("linearGradient");
    expect(luxury).toContain("feGaussianBlur");
    expect(luxury.match(/<path/g)?.length ?? 0).toBeGreaterThanOrEqual(4);
  });
});

describe("engine schema defaults", () => {
  it("defaults omitted styles to minimal so legacy configurations stay stable", () => {
    const generatorStyle = {
      blob: blobConfigSchema.parse({
        seed: "s",
        colors: ["#000000"],
        complexity: 5,
        contrast: 0.5,
        scale: 0.8,
      }).style,
      wave: waveConfigSchema.parse({
        seed: "s",
        colors: ["#000000"],
        amplitude: 50,
        frequency: 1,
        layers: 2,
      }).style,
      gradient: gradientConfigSchema.parse({
        seed: "s",
        type: "linear",
        stops: [
          { color: "#000000", offset: 0 },
          { color: "#ffffff", offset: 1 },
        ],
      }).style,
      pattern: patternConfigSchema.parse({
        seed: "s",
        shape: "circle",
        spacing: 40,
        density: 0.5,
        rotation: 0,
        colors: ["#000000"],
      }).style,
    } satisfies Record<GeneratorId, StyleId>;

    expect(generatorStyle).toEqual({
      blob: "minimal",
      wave: "minimal",
      gradient: "minimal",
      pattern: "minimal",
    });
    expect(
      blobConfigSchema.parse({
        seed: "s",
        colors: ["#000000"],
        complexity: 5,
        contrast: 0.5,
        scale: 0.8,
      }).texture,
    ).toBe(false);
  });
});
