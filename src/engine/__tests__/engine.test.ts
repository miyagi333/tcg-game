import { describe, expect, it } from "vitest";

import {
  GENERATOR_IDS,
  blobGenerator,
  generateSvg,
  generatorEngines,
  getGeneratorEngine,
  gradientGenerator,
  patternGenerator,
  waveGenerator,
  type GeneratorId,
} from "@/engine";
import { expectValidSvg } from "@/engine/__tests__/helpers";

/** Valid, intentionally varied configurations per generator. */
const sampleConfigs: Record<GeneratorId, Record<string, unknown>> = {
  blob: {
    width: 640,
    height: 480,
    seed: "engine-seed",
    colors: ["#7c3aed", "#2f6bff", "#ff6b57"],
    complexity: 7,
    contrast: 0.6,
    scale: 0.8,
  },
  wave: {
    width: 640,
    height: 480,
    seed: "engine-seed",
    colors: ["#7c3aed", "#2f6bff"],
    amplitude: 60,
    frequency: 2.5,
    layers: 4,
  },
  gradient: {
    width: 640,
    height: 480,
    seed: "engine-seed",
    type: "linear",
    angle: 45,
    stops: [
      { color: "#7c3aed", offset: 0 },
      { color: "#2f6bff", offset: 1 },
    ],
  },
  pattern: {
    width: 640,
    height: 480,
    seed: "engine-seed",
    shape: "hexagon",
    spacing: 32,
    density: 0.7,
    rotation: 30,
    colors: ["#7c3aed", "#ff6b57"],
  },
};

describe("generator registry", () => {
  it("exposes exactly the four independent generators", () => {
    expect([...GENERATOR_IDS]).toEqual(["blob", "wave", "gradient", "pattern"]);
    expect(Object.keys(generatorEngines).sort()).toEqual(["blob", "gradient", "pattern", "wave"]);
  });

  it("maps each id to the matching generator instance", () => {
    expect(getGeneratorEngine("blob")).toBe(blobGenerator);
    expect(getGeneratorEngine("wave")).toBe(waveGenerator);
    expect(getGeneratorEngine("gradient")).toBe(gradientGenerator);
    expect(getGeneratorEngine("pattern")).toBe(patternGenerator);
  });

  it("rejects unknown generator ids", () => {
    expect(() => getGeneratorEngine("unknown" as GeneratorId)).toThrow(RangeError);
    expect(() => generateSvg("unknown" as GeneratorId, {})).toThrow(RangeError);
  });
});

describe("generateSvg", () => {
  it.each(GENERATOR_IDS)("%s returns a complete standalone SVG document", (id) => {
    const result = generateSvg(id, sampleConfigs[id]);
    expect(result.id).toBe(id);
    expect(result.width).toBe(640);
    expect(result.height).toBe(480);
    expect(result.seed).toBe("engine-seed");
    expectValidSvg(result.svg, 640, 480);
  });

  it.each(GENERATOR_IDS)("%s is deterministic across repeated runs", (id) => {
    const first = generateSvg(id, sampleConfigs[id]);
    // Interleave other generators to prove there is no shared mutable state.
    for (const other of GENERATOR_IDS) {
      generateSvg(other, sampleConfigs[other]);
    }
    const second = generateSvg(id, sampleConfigs[id]);
    expect(second.svg).toBe(first.svg);
  });

  it.each(GENERATOR_IDS)("%s reacts to a different seed", (id) => {
    const first = generateSvg(id, sampleConfigs[id]);
    const second = generateSvg(id, { ...sampleConfigs[id], seed: "another-seed" });
    expect(second.svg).not.toBe(first.svg);
  });

  it.each(GENERATOR_IDS)("%s treats numeric and string seeds identically", (id) => {
    const fromNumber = generateSvg(id, { ...sampleConfigs[id], seed: 2024 });
    const fromString = generateSvg(id, { ...sampleConfigs[id], seed: "2024" });
    expect(fromString.svg).toBe(fromNumber.svg);
    expect(fromNumber.seed).toBe("2024");
  });

  it.each(GENERATOR_IDS)("%s validates its input with Zod", (id) => {
    expect(() => generateSvg(id, { colors: "not-an-array" })).toThrow();
    expect(() => generateSvg(id, null)).toThrow();
    expect(() => generateSvg(id, { ...sampleConfigs[id], width: 8 })).toThrow();
  });

  it.each(GENERATOR_IDS)("%s supports arbitrary canvas sizes", (id) => {
    for (const [width, height] of [
      [16, 16],
      [320, 180],
      [1920, 1080],
      [400, 900],
    ] as const) {
      const result = generateSvg(id, { ...sampleConfigs[id], width, height });
      expect(result.width).toBe(width);
      expect(result.height).toBe(height);
      expectValidSvg(result.svg, width, height);
    }
  });

  it("produces distinct output for each generator with the same seed", () => {
    const outputs = GENERATOR_IDS.map((id) => generateSvg(id, sampleConfigs[id]).svg);
    expect(new Set(outputs).size).toBe(GENERATOR_IDS.length);
  });

  it("throws a ZodError so callers can report field-level problems", () => {
    const result = blobGenerator.schema.safeParse({
      ...sampleConfigs.blob,
      complexity: 99,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes("complexity"))).toBe(true);
    }
  });
});
