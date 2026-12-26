import { describe, expect, it } from "vitest";

import { expectValidSvg } from "@/engine/__tests__/helpers";
import {
  GENERATOR_IDS,
  STYLE_IDS,
  STYLE_PALETTE_POOLS,
  generateSvg,
  getStylePreset,
  type GeneratorId,
  type StyleId,
} from "@/engine";
import {
  DEFAULT_CONFIGS,
  DEFAULT_STYLE,
  EDITOR_PALETTE,
  applyStylePreset,
  createDefaultConfig,
  randomizeConfig,
} from "@/lib/editor/config";

describe("style-aware editor defaults", () => {
  it("opens with the curated vibrant preset for every generator", () => {
    expect(DEFAULT_STYLE).toBe("vibrant");
    for (const id of GENERATOR_IDS) {
      expect(DEFAULT_CONFIGS[id]).toEqual({
        ...getStylePreset(id, "vibrant"),
        seed: "svg-studio",
      });
    }
  });

  it.each(GENERATOR_IDS)("%s creates independent presets for all six styles", (id) => {
    for (const style of STYLE_IDS) {
      const config = createDefaultConfig(id, style);
      expect(config.style).toBe(style);
      expect(config.seed).toBe("svg-studio");
      expect(config).toEqual({ ...getStylePreset(id, style), seed: "svg-studio" });

      // Mutating the copy must not leak into the preset table.
      config.width = 111;
      expect(createDefaultConfig(id, style).width).not.toBe(111);
    }
  });

  it("includes every style palette colour in the editor palette without duplicates", () => {
    const palette = [...EDITOR_PALETTE];
    expect(new Set(palette).size).toBe(palette.length);
    for (const style of STYLE_IDS) {
      for (const color of STYLE_PALETTE_POOLS[style]) {
        expect(palette).toContain(color);
      }
    }
  });
});

describe("applyStylePreset", () => {
  it.each(GENERATOR_IDS)("%s switches styles while preserving canvas size and seed", (id) => {
    const start = {
      ...createDefaultConfig(id, "vibrant"),
      width: 640,
      height: 480,
      seed: "keep-me",
    };

    for (const style of STYLE_IDS) {
      const next = applyStylePreset(id, style, start);
      expect(next).not.toBeNull();
      if (!next) {
        continue;
      }
      expect(next.style).toBe(style);
      expect(next.width).toBe(640);
      expect(next.height).toBe(480);
      expect(next.seed).toBe("keep-me");
      expect(next).toEqual({
        ...getStylePreset(id, style),
        width: 640,
        height: 480,
        seed: "keep-me",
      });

      const result = generateSvg(id, next);
      expectValidSvg(result.svg, 640, 480);
    }
  });

  it("restores generator parameters changed by hand", () => {
    const current = { ...createDefaultConfig("blob", "vibrant"), complexity: 15, scale: 0.3 };
    const next = applyStylePreset("blob", "minimal", current);
    expect(next?.complexity).toBe(getStylePreset("blob", "minimal").complexity);
    expect(next?.scale).toBe(getStylePreset("blob", "minimal").scale);
  });
});

describe("style-preserving randomize", () => {
  const styleFor = (index: number): StyleId => STYLE_IDS[index % STYLE_IDS.length]!;

  it.each(GENERATOR_IDS)("%s keeps the selected style for every style", (id) => {
    STYLE_IDS.forEach((style, index) => {
      const current = createDefaultConfig(id, style);
      const next = randomizeConfig(id, current, `seed-${index}`);

      expect(next.style).toBe(style);
      expect(next.width).toBe(current.width);
      expect(next.height).toBe(current.height);
      expect(next.seed).toBe(`seed-${index}`);

      const result = generateSvg(id, next);
      expectValidSvg(result.svg, next.width, next.height);

      const colors = "colors" in next ? next.colors : next.stops.map((stop) => stop.color);
      const pool = STYLE_PALETTE_POOLS[style];
      for (const color of colors) {
        expect(pool).toContain(color);
      }
    });
  });

  it("produces different artwork across styles even with the same random seed", () => {
    for (const id of GENERATOR_IDS) {
      const outputs = STYLE_IDS.map((style) => {
        const current = createDefaultConfig(id, style);
        return generateSvg(id, randomizeConfig(id, current, "comparable")).svg;
      });
      expect(new Set(outputs).size).toBe(STYLE_IDS.length);
    }
  });

  it("is deterministic for the same seed and style", () => {
    const style = styleFor(3);
    for (const id of GENERATOR_IDS) {
      const a = randomizeConfig(id, createDefaultConfig(id, style), "repeatable");
      const b = randomizeConfig(id, createDefaultConfig(id, style), "repeatable");
      expect(b).toEqual(a);
    }
  });
});

describe("typed config helper", () => {
  it("accepts all generators with an explicit style parameter", () => {
    const ids: GeneratorId[] = [...GENERATOR_IDS];
    for (const id of ids) {
      expect(createDefaultConfig(id, "retro").style).toBe("retro");
    }
  });
});
