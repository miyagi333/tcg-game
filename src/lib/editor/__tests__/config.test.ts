import { describe, expect, it } from "vitest";

import { expectValidSvg } from "@/engine/__tests__/helpers";
import {
  GENERATOR_IDS,
  blobConfigSchema,
  generateSvg,
  gradientConfigSchema,
  patternConfigSchema,
  waveConfigSchema,
  type GeneratorId,
} from "@/engine";
import {
  CANVAS_PRESETS,
  DEFAULT_CONFIGS,
  EDITOR_PALETTE,
  createDefaultConfig,
  createSeed,
  parseGeneratorConfig,
  pickUnusedColor,
  randomizeConfig,
  type GeneratorConfigMap,
} from "@/lib/editor/config";

const schemas = {
  blob: blobConfigSchema,
  wave: waveConfigSchema,
  gradient: gradientConfigSchema,
  pattern: patternConfigSchema,
} as const;

const seeds = ["alpha", "bravo", "charlie", "delta", "echo", "foxtrot", "golf", "hotel"];

describe("editor defaults", () => {
  it.each(GENERATOR_IDS)("%s defaults are schema-valid and render an SVG", (id) => {
    const config = DEFAULT_CONFIGS[id];
    expect(schemas[id].safeParse(config).success).toBe(true);
    const result = generateSvg(id, config);
    expect(result.id).toBe(id);
    expect(result.seed).toBe("svg-studio");
    expectValidSvg(result.svg, config.width, config.height);
  });

  it("createDefaultConfig returns an independent copy", () => {
    const first = createDefaultConfig("blob");
    first.colors.push("#000000");
    const second = createDefaultConfig("blob");
    expect(second.colors).toEqual(DEFAULT_CONFIGS.blob.colors);
    expect(DEFAULT_CONFIGS.blob.colors).toHaveLength(3);
  });

  it("canvas presets are inside engine bounds and unique", () => {
    const sizes = new Set<string>();
    for (const preset of CANVAS_PRESETS) {
      expect(preset.width).toBeGreaterThanOrEqual(16);
      expect(preset.width).toBeLessThanOrEqual(4096);
      expect(preset.height).toBeGreaterThanOrEqual(16);
      expect(preset.height).toBeLessThanOrEqual(4096);
      expect(Number.isInteger(preset.width)).toBe(true);
      expect(Number.isInteger(preset.height)).toBe(true);
      sizes.add(`${preset.width}x${preset.height}`);
    }
    expect(sizes.size).toBe(CANVAS_PRESETS.length);
  });
});

describe("parseGeneratorConfig", () => {
  it.each(GENERATOR_IDS)("%s accepts its default and rejects invalid input", (id) => {
    expect(parseGeneratorConfig(id, DEFAULT_CONFIGS[id])).not.toBeNull();
    expect(parseGeneratorConfig(id, { ...DEFAULT_CONFIGS[id], width: 8 })).toBeNull();
    expect(parseGeneratorConfig(id, null)).toBeNull();
  });

  it("rejects non-increasing gradient stops", () => {
    const gradient = createDefaultConfig("gradient");
    gradient.stops[1]!.offset = 0;
    expect(parseGeneratorConfig("gradient", gradient)).toBeNull();
  });
});

describe("randomizeConfig", () => {
  it.each(GENERATOR_IDS)("%s is deterministic for an explicit seed", (id) => {
    const current = createDefaultConfig(id);
    const first = randomizeConfig(id, current, "fixed-seed");
    const second = randomizeConfig(id, createDefaultConfig(id), "fixed-seed");
    expect(second).toEqual(first);
    expect(first.seed).toBe("fixed-seed");
  });

  it.each(GENERATOR_IDS)("%s changes the seed and keeps canvas/background", (id) => {
    const current = createDefaultConfig(id);
    const next = randomizeConfig(id, current, "canvas-check");
    expect(next.seed).toBe("canvas-check");
    expect(next.width).toBe(current.width);
    expect(next.height).toBe(current.height);
    expect(next.background).toBe(current.background);
  });

  it.each(GENERATOR_IDS)("%s stays valid across many random seeds", (id) => {
    const current = createDefaultConfig(id);
    const outputs = new Set<string>();

    for (const seed of seeds) {
      const next = randomizeConfig(id, current, seed);
      expect(schemas[id].safeParse(next).success).toBe(true);
      const result = generateSvg(id, next);
      expectValidSvg(result.svg, next.width, next.height);
      outputs.add(result.svg);
    }

    // Randomization should produce meaningfully different results.
    expect(outputs.size).toBeGreaterThan(1);
  });

  it("keeps gradient stop offsets strictly increasing at integer percentages", () => {
    for (const seed of seeds) {
      const config = randomizeConfig("gradient", createDefaultConfig("gradient"), seed);
      expect(config.stops.length).toBeGreaterThanOrEqual(2);
      expect(config.stops.length).toBeLessThanOrEqual(4);
      expect(config.stops[0]?.offset).toBe(0);
      expect(config.stops.at(-1)?.offset).toBe(1);
      for (let index = 1; index < config.stops.length; index += 1) {
        const previous = config.stops[index - 1];
        const current = config.stops[index];
        expect(previous && current).toBeTruthy();
        if (previous && current) {
          expect(current.offset).toBeGreaterThan(previous.offset);
          expect(Number.isInteger(Math.round(current.offset * 100))).toBe(true);
        }
      }
    }
  });

  it("respects palette size limits for every generator", () => {
    const ranges: Record<GeneratorId, [number, number]> = {
      blob: [2, 3],
      wave: [2, 4],
      gradient: [2, 4],
      pattern: [2, 4],
    };

    for (const seed of seeds) {
      for (const id of GENERATOR_IDS) {
        const next = randomizeConfig(
          id,
          createDefaultConfig(id),
          seed,
        ) as GeneratorConfigMap[GeneratorId];
        const colors = "colors" in next ? next.colors : next.stops.map((stop) => stop.color);
        const [min, max] = ranges[id];
        expect(colors.length).toBeGreaterThanOrEqual(min);
        expect(colors.length).toBeLessThanOrEqual(max);
        for (const color of colors) {
          expect(EDITOR_PALETTE).toContain(color);
        }
      }
    }
  });
});

describe("createSeed", () => {
  it("returns a short alphanumeric seed", () => {
    const seed = createSeed();
    expect(seed).toMatch(/^[a-z0-9]{6}$/);
    expect(createSeed(10)).toHaveLength(10);
  });

  it("does not repeat across calls", () => {
    const seeds = new Set(Array.from({ length: 20 }, () => createSeed()));
    expect(seeds.size).toBeGreaterThan(1);
  });
});

describe("pickUnusedColor", () => {
  it("prefers a palette colour that is not already used", () => {
    const picked = pickUnusedColor([EDITOR_PALETTE[0], EDITOR_PALETTE[1]]);
    expect(EDITOR_PALETTE).toContain(picked);
    expect(picked).not.toBe(EDITOR_PALETTE[0]);
    expect(picked).not.toBe(EDITOR_PALETTE[1]);
  });

  it("still returns a valid colour when the whole palette is in use", () => {
    expect(EDITOR_PALETTE).toContain(pickUnusedColor([...EDITOR_PALETTE]));
  });
});
