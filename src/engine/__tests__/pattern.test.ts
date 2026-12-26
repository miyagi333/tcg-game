import { describe, expect, it } from "vitest";

import { patternGenerator } from "@/engine/pattern";
import { patternShapeSchema } from "@/engine/pattern";
import { expectValidSvg } from "@/engine/__tests__/helpers";

const baseConfig = {
  width: 1200,
  height: 800,
  seed: "pattern-seed",
  shape: "circle" as const,
  spacing: 48,
  density: 0.6,
  rotation: 0,
  colors: ["#7c3aed", "#2f6bff", "#ff6b57"],
};

const shapeTags: Record<string, string> = {
  circle: "<circle",
  square: "<rect",
  triangle: "<polygon",
  diamond: "<polygon",
  hexagon: "<polygon",
};

describe("Pattern Generator", () => {
  it("produces valid standalone SVG for a custom canvas", () => {
    const result = patternGenerator.generate({ ...baseConfig, width: 500, height: 500 });
    expectValidSvg(result.svg, 500, 500);
    expect(result.id).toBe("pattern");
  });

  it("is deterministic for the same seed and configuration", () => {
    expect(patternGenerator.generate(baseConfig).svg).toBe(
      patternGenerator.generate(baseConfig).svg,
    );
  });

  it("changes colour choices when the seed changes", () => {
    const first = patternGenerator.generate(baseConfig).svg;
    const second = patternGenerator.generate({ ...baseConfig, seed: "another-seed" }).svg;
    expect(first).not.toBe(second);
  });

  it("renders all five geometric shapes as valid primitives", () => {
    for (const shape of patternShapeSchema.options) {
      const { svg } = patternGenerator.generate({ ...baseConfig, shape });
      expectValidSvg(svg, 1200, 800);
      expect(svg).toContain("<pattern ");
      expect(svg).toContain(`fill="url(#pattern-tile-`);
      // Tile holds one shape per cell (2×2 cells); the background rect is optional.
      const tag = shapeTags[shape];
      expect(tag).toBeDefined();
      expect(svg).toContain(tag ?? "");
    }
  });

  it("draws one shape per tile cell", () => {
    for (const shape of patternShapeSchema.options) {
      const { svg } = patternGenerator.generate({ ...baseConfig, shape });
      const tile = svg.slice(svg.indexOf("<pattern "), svg.indexOf("</pattern>"));
      const tag = shapeTags[shape] ?? "<circle";
      expect(tile.match(new RegExp(`${tag} `, "g"))).toHaveLength(4);
    }
  });

  it("sizes the repeating tile from spacing", () => {
    const { svg } = patternGenerator.generate({ ...baseConfig, spacing: 60 });
    expect(svg).toContain('width="120" height="120" patternUnits="userSpaceOnUse"');
  });

  it("scales the shape with density", () => {
    const sparse = patternGenerator.generate({ ...baseConfig, density: 0.2 }).svg;
    const dense = patternGenerator.generate({ ...baseConfig, density: 1 }).svg;
    // radius = spacing * density * 0.33
    expect(sparse).toContain('r="3.17"');
    expect(dense).toContain('r="15.84"');
  });

  it("applies rotation only when requested", () => {
    const flat = patternGenerator.generate({ ...baseConfig, shape: "square", rotation: 0 }).svg;
    expect(flat).not.toContain("transform=");

    const rotated = patternGenerator.generate({
      ...baseConfig,
      shape: "square",
      rotation: 45,
    }).svg;
    expect(rotated).toContain('transform="rotate(45 ');

    // 360° is visually 0°.
    const fullTurn = patternGenerator.generate({
      ...baseConfig,
      shape: "square",
      rotation: 360,
    }).svg;
    expect(fullTurn).not.toContain("transform=");
  });

  it("uses only colours from the palette", () => {
    const palette = ["#111111", "#222222"];
    const { svg } = patternGenerator.generate({ ...baseConfig, colors: palette, shape: "circle" });
    const fills = [...svg.matchAll(/fill="#[0-9a-f]{6}"/g)].map((match) => match[0]);
    expect(fills.length).toBeGreaterThan(0);
    expect(fills.every((fill) => fill === 'fill="#111111"' || fill === 'fill="#222222"')).toBe(
      true,
    );
  });

  it("paints every cell with the single colour of a one-colour palette", () => {
    const { svg } = patternGenerator.generate({ ...baseConfig, colors: ["#ff6b57"] });
    expect(svg.match(/fill="#ff6b57"/g)).toHaveLength(4);
  });

  it("paints the optional background behind the pattern", () => {
    const { svg } = patternGenerator.generate({ ...baseConfig, background: "#fff4f0" });
    expect(svg).toContain('<rect width="1200" height="800" fill="#fff4f0"/>');
    expect(svg.indexOf('fill="#fff4f0"')).toBeLessThan(svg.indexOf("url(#pattern-tile-"));
  });

  it("keeps ids seed-dependent", () => {
    const idOf = (seed: string) =>
      patternGenerator.generate({ ...baseConfig, seed }).svg.match(/<pattern id="([^"]+)"/)?.[1];
    expect(idOf("pattern-seed")).toBe(idOf("pattern-seed"));
    expect(idOf("pattern-seed")).not.toBe(idOf("other"));
  });

  it("handles extreme edge cases", () => {
    const cases = [
      { ...baseConfig, spacing: 8, density: 1, width: 16, height: 16 },
      { ...baseConfig, spacing: 200, density: 0.1, shape: "hexagon" as const },
      { ...baseConfig, rotation: 360, shape: "triangle" as const, width: 320, height: 1200 },
      { ...baseConfig, colors: ["#12345678"], shape: "diamond" as const },
    ];

    for (const config of cases) {
      expectValidSvg(patternGenerator.generate(config).svg, config.width, config.height);
    }
  });
});
