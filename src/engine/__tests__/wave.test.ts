import { describe, expect, it } from "vitest";

import { waveGenerator } from "@/engine/wave";
import { expectValidSvg, pathPoints } from "@/engine/__tests__/helpers";

const baseConfig = {
  width: 1200,
  height: 600,
  seed: "wave-seed",
  colors: ["#7c3aed", "#2f6bff", "#ff6b57"],
  amplitude: 80,
  frequency: 2,
  layers: 3,
};

describe("Wave Generator", () => {
  it("produces valid standalone SVG for a custom canvas", () => {
    const result = waveGenerator.generate({ ...baseConfig, width: 800, height: 320 });
    expectValidSvg(result.svg, 800, 320);
    expect(result.id).toBe("wave");
  });

  it("is deterministic for the same seed and configuration", () => {
    expect(waveGenerator.generate(baseConfig).svg).toBe(waveGenerator.generate(baseConfig).svg);
  });

  it("changes output when the seed changes", () => {
    expect(waveGenerator.generate(baseConfig).svg).not.toBe(
      waveGenerator.generate({ ...baseConfig, seed: "elsewhere" }).svg,
    );
  });

  it("draws exactly one path per layer", () => {
    for (const layers of [1, 3, 6]) {
      const { svg } = waveGenerator.generate({ ...baseConfig, layers });
      expect(svg.match(/<path /g)).toHaveLength(layers);
    }
  });

  it("cycles layer colours through the palette", () => {
    const { svg } = waveGenerator.generate({
      ...baseConfig,
      layers: 4,
      colors: ["#111111", "#222222"],
    });
    const fills = [...svg.matchAll(/<path [^>]*fill="([^"]+)"/g)].map((match) => match[1]);
    expect(fills).toEqual(["#111111", "#222222", "#111111", "#222222"]);
  });

  it("reuses the first colour for every layer in a single-colour palette", () => {
    const { svg } = waveGenerator.generate({
      ...baseConfig,
      layers: 3,
      colors: ["#0f172a"],
    });
    expect(svg.match(/fill="#0f172a"/g)).toHaveLength(3);
  });

  it("changes geometry with amplitude, frequency and layers", () => {
    const soft = waveGenerator.generate({ ...baseConfig, amplitude: 10 }).svg;
    const tall = waveGenerator.generate({ ...baseConfig, amplitude: 180 }).svg;
    expect(soft).not.toBe(tall);

    const slow = waveGenerator.generate({ ...baseConfig, frequency: 1 }).svg;
    const fast = waveGenerator.generate({ ...baseConfig, frequency: 6 }).svg;
    expect(slow).not.toBe(fast);
    expect(fast.match(/C/g)?.length ?? 0).toBeGreaterThan(slow.match(/C/g)?.length ?? 0);

    expect(waveGenerator.generate({ ...baseConfig, layers: 1 }).svg).not.toBe(
      waveGenerator.generate({ ...baseConfig, layers: 2 }).svg,
    );
  });

  it("flattens the waves when amplitude is zero", () => {
    const pathOf = (seed: string) => {
      const { svg } = waveGenerator.generate({
        ...baseConfig,
        amplitude: 0,
        layers: 1,
        frequency: 3,
        seed,
      });
      return svg.match(/d="([^"]+)"/)?.[1];
    };

    const flat = pathOf("wave-seed");
    expect(flat).toBeDefined();
    // No amplitude means phases no longer affect geometry, so the path is
    // identical across seeds (only the <title> differs).
    expect(flat).toBe(pathOf("another-seed"));

    const wavy = waveGenerator.generate(baseConfig).svg.match(/d="([^"]+)"/)?.[1];
    expect(flat).not.toBe(wavy);
  });

  it("clamps oversized amplitudes inside the canvas", () => {
    const { svg } = waveGenerator.generate({
      ...baseConfig,
      height: 200,
      amplitude: 2000,
    });
    expectValidSvg(svg, 1200, 200);

    const points = pathPoints(svg);
    expect(points.length).toBeGreaterThan(0);
    expect(points.every((point) => point.y >= -5 && point.y <= 205)).toBe(true);
  });

  it("paints the optional background first", () => {
    const { svg } = waveGenerator.generate({ ...baseConfig, background: "#f8fafc" });
    expect(svg).toContain('<rect width="1200" height="600" fill="#f8fafc"/>');
    expect(svg.indexOf('fill="#f8fafc"')).toBeLessThan(svg.indexOf("<path"));
  });

  it("handles extreme edge cases without breaking markup", () => {
    const cases = [
      { ...baseConfig, width: 16, height: 16, layers: 1, amplitude: 0 },
      { ...baseConfig, width: 320, height: 1200, layers: 6, amplitude: 2000, frequency: 12 },
      { ...baseConfig, colors: ["#000", "#fff"], layers: 6, frequency: 0.25 },
    ];

    for (const config of cases) {
      expectValidSvg(waveGenerator.generate(config).svg, config.width, config.height);
    }
  });
});
