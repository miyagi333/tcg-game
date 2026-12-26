import { describe, expect, it } from "vitest";

import { expectValidSvg } from "@/engine/__tests__/helpers";
import {
  PATTERN_FAMILIES,
  PATTERN_FAMILY_INFO,
  PATTERN_FAMILY_LIST,
  PATTERN_PALETTES,
  PATTERN_PRESETS,
  generateSvg,
  getPatternPreset,
  getPatternPresetsByFamily,
  patternConfigSchema,
  patternPresetToConfig,
  type PatternConfig,
  type PatternFamily,
} from "@/engine";

function baseConfig(overrides: Partial<PatternConfig> = {}): PatternConfig {
  return patternConfigSchema.parse({
    width: 1200,
    height: 800,
    seed: "studio-seed",
    colors: ["#4f46ff", "#b23df5", "#ff6a5c"],
    background: "#f4efff",
    ...overrides,
  });
}

function idsOf(svg: string): string[] {
  return Array.from(svg.matchAll(/\bid="([^"]+)"/g), (match) => match[1] as string);
}

describe("Pattern Studio families", () => {
  it("exposes the eight families with complete presentation metadata", () => {
    expect([...PATTERN_FAMILIES]).toEqual([
      "geometric",
      "minimal",
      "organic",
      "op-art",
      "bauhaus",
      "islamic",
      "retro",
      "memphis",
    ]);
    expect(PATTERN_FAMILY_LIST.map((info) => info.id)).toEqual([...PATTERN_FAMILIES]);
    for (const family of PATTERN_FAMILIES) {
      const info = PATTERN_FAMILY_INFO[family];
      expect(info.id).toBe(family);
      expect(info.name.length).toBeGreaterThan(3);
      expect(info.tagline.length).toBeGreaterThan(8);
      expect(info.description.length).toBeGreaterThan(20);
      expect(info.swatches).toHaveLength(3);
    }
  });

  it.each(PATTERN_FAMILIES)("%s renders a valid deterministic SVG", (family) => {
    const config = baseConfig({ family });
    const first = generateSvg("pattern", config);
    const second = generateSvg("pattern", config);

    expect(first.svg).toBe(second.svg);
    expect(first.id).toBe("pattern");
    expect(first.seed).toBe("studio-seed");
    expectValidSvg(first.svg, 1200, 800);
    expect(first.svg).toContain("<pattern ");
    expect(first.svg).toContain(`pattern-${family === "geometric" ? "" : `${family}-`}tile-`);
  });

  it("gives every family a distinct visual identity for the same seed and palette", () => {
    const outputs = new Map<PatternFamily, string>();
    for (const family of PATTERN_FAMILIES) {
      outputs.set(family, generateSvg("pattern", baseConfig({ family })).svg);
    }
    expect(new Set(outputs.values()).size).toBe(PATTERN_FAMILIES.length);
  });

  it("keeps element ids unique across families and resolves every url() reference", () => {
    const seen = new Set<string>();
    for (const family of PATTERN_FAMILIES) {
      const svg = generateSvg("pattern", baseConfig({ family })).svg;
      const ids = idsOf(svg);
      expect(new Set(ids).size, `${family} duplicate ids`).toBe(ids.length);
      for (const id of ids) {
        expect(seen.has(id), `duplicate id ${id} across families`).toBe(false);
        seen.add(id);
      }
      for (const match of svg.matchAll(/url\(#([^)]+)\)/g)) {
        expect(ids, `${family} missing #${match[1]}`).toContain(match[1]);
      }
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it.each(PATTERN_FAMILIES)("%s reacts to seed, palette and palette size", (family) => {
    const base = baseConfig({ family });
    const first = generateSvg("pattern", base).svg;
    const otherSeed = generateSvg("pattern", { ...base, seed: "another-seed" }).svg;
    expect(otherSeed).not.toBe(first);

    const otherColors = generateSvg("pattern", {
      ...base,
      colors: ["#104a3a", "#f3c04b", "#d94f70"],
    }).svg;
    expect(otherColors).not.toBe(first);

    for (const colors of [["#123456"], ["#123456", "#abcdef"]]) {
      const single = generateSvg("pattern", { ...base, colors }).svg;
      expectValidSvg(single, 1200, 800);
      expect(single).toContain("url(#");
      expect(idsOf(single).length).toBeGreaterThan(0);
    }
  });

  it.each(PATTERN_FAMILIES)("%s respects background and transparent options", (family) => {
    const withBackground = generateSvg(
      "pattern",
      baseConfig({ family, background: "#123456" }),
    ).svg;
    expect(withBackground).toContain('<rect width="1200" height="800" fill="#123456"/>');

    const transparent = generateSvg("pattern", baseConfig({ family, background: undefined })).svg;
    expect(transparent).not.toContain('fill="#123456"');
    expect(transparent).not.toContain('fill="#f4efff"');
    expect(transparent).not.toMatch(/<rect width="1200" height="800" fill="#[0-9a-f]{3,8}"/i);
    expectValidSvg(transparent, 1200, 800);
  });

  it.each(PATTERN_FAMILIES)(
    "%s responds to spacing, scale, density, rotation and complexity",
    (family) => {
      const base = baseConfig({
        family,
        shape: "square",
        spacing: 60,
        scale: 1,
        density: 0.5,
        rotation: 0,
        complexity: 4,
      });
      const baseSvg = generateSvg("pattern", base).svg;

      const scaled = generateSvg("pattern", { ...base, scale: 1.5 }).svg;
      expect(scaled).not.toBe(baseSvg);
      expect(scaled).toContain('width="180" height="180" patternUnits="userSpaceOnUse"');

      const rotated = generateSvg("pattern", { ...base, rotation: 90 }).svg;
      expect(rotated).toMatch(/rotate\(90[ )]/);

      const denser = generateSvg("pattern", { ...base, density: 0.95 }).svg;
      expect(denser).not.toBe(baseSvg);

      const complex = generateSvg("pattern", { ...base, complexity: 9 }).svg;
      expect(complex).not.toBe(baseSvg);
      expectValidSvg(complex, 1200, 800);
    },
  );

  it.each(PATTERN_FAMILIES)("%s supports seamless tile mode", (family) => {
    const config = baseConfig({ family, tile: true, spacing: 60, scale: 1 });
    const result = generateSvg("pattern", config);
    expect(result.width).toBe(120);
    expect(result.height).toBe(120);
    expectValidSvg(result.svg, 120, 120);
    expect(result.svg).toContain('<rect width="120" height="120" fill="#f4efff"/>');
    expect(result.svg).toContain("url(#");
  });
});

describe("Pattern Studio presets and palettes", () => {
  it("ships at least 24 unique presets spread across all eight families", () => {
    expect(PATTERN_PRESETS.length).toBeGreaterThanOrEqual(24);
    expect(new Set(PATTERN_PRESETS.map((preset) => preset.id)).size).toBe(PATTERN_PRESETS.length);
    expect(new Set(PATTERN_PRESETS.map((preset) => preset.name)).size).toBe(PATTERN_PRESETS.length);
    expect(new Set(PATTERN_PRESETS.map((preset) => preset.seed)).size).toBe(PATTERN_PRESETS.length);

    for (const family of PATTERN_FAMILIES) {
      const presets = getPatternPresetsByFamily(family);
      expect(presets.length, `${family} presets`).toBeGreaterThanOrEqual(3);
      expect(presets.every((preset) => preset.family === family)).toBe(true);
    }
  });

  it.each(PATTERN_PRESETS.map((preset) => [preset.id, preset] as const))(
    "%s is schema-valid, deterministic and renders standalone SVG",
    (id, preset) => {
      expect(getPatternPreset(id)).toBe(preset);
      expect(preset.config.family).toBe(preset.family);
      expect(preset.seed.length).toBeGreaterThan(0);
      expect(preset.swatches).toEqual(preset.config.colors);

      const config = patternPresetToConfig(preset);
      expect(config.preset).toBe(preset.id);
      expect(config.seed).toBe(preset.seed);
      expect(patternConfigSchema.safeParse(config).success).toBe(true);

      const first = generateSvg("pattern", config);
      const second = generateSvg("pattern", config);
      expect(first.svg).toBe(second.svg);
      expectValidSvg(first.svg, config.width, config.height);
      expect(first.svg).toContain("url(#");
      expect(first.svg).not.toMatch(/NaN|undefined|Infinity/);
    },
  );

  it("presets within a family are visually distinct and use curated palette colours", () => {
    for (const family of PATTERN_FAMILIES) {
      const outputs = getPatternPresetsByFamily(family).map(
        (preset) => generateSvg("pattern", patternPresetToConfig(preset)).svg,
      );
      expect(new Set(outputs).size).toBe(outputs.length);
      for (const preset of getPatternPresetsByFamily(family)) {
        expect(preset.config.colors.length).toBeGreaterThanOrEqual(2);
        expect(preset.config.background).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });

  it("patternPresetToConfig supports safe overrides without mutating presets", () => {
    const preset = getPatternPreset("prism-grid");
    expect(preset).toBeDefined();
    if (!preset) {
      return;
    }
    const original = JSON.stringify(preset);
    const config = patternPresetToConfig(preset, { width: 320, height: 240, tile: false });
    expect(config.width).toBe(320);
    expect(config.height).toBe(240);
    expect(config.seed).toBe(preset.seed);
    expect(config.preset).toBe(preset.id);
    expect(JSON.stringify(preset)).toBe(original);
  });

  it("curated palettes are unique, multi-colour and consistent with presets", () => {
    expect(PATTERN_PALETTES.length).toBeGreaterThanOrEqual(8);
    expect(new Set(PATTERN_PALETTES.map((palette) => palette.id)).size).toBe(
      PATTERN_PALETTES.length,
    );
    for (const palette of PATTERN_PALETTES) {
      expect(palette.colors.length).toBeGreaterThanOrEqual(3);
      expect(new Set(palette.colors).size).toBe(palette.colors.length);
    }
    for (const preset of PATTERN_PRESETS) {
      expect(preset.config.colors.length).toBeGreaterThanOrEqual(2);
      for (const color of preset.config.colors) {
        expect(color).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });
});
