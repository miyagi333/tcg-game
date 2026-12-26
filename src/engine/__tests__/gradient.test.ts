import { describe, expect, it } from "vitest";

import { gradientGenerator } from "@/engine/gradient";
import { expectValidSvg } from "@/engine/__tests__/helpers";

const baseConfig = {
  width: 1200,
  height: 800,
  seed: "gradient-seed",
  type: "linear" as const,
  angle: 135,
  stops: [
    { color: "#7c3aed", offset: 0 },
    { color: "#2f6bff", offset: 0.55 },
    { color: "#ff6b57", offset: 1 },
  ],
};

describe("Gradient Generator", () => {
  it("produces valid standalone SVG for a custom canvas", () => {
    const result = gradientGenerator.generate({ ...baseConfig, width: 400, height: 300 });
    expectValidSvg(result.svg, 400, 300);
    expect(result.id).toBe("gradient");
  });

  it("is deterministic for the same seed and configuration", () => {
    expect(gradientGenerator.generate(baseConfig).svg).toBe(
      gradientGenerator.generate(baseConfig).svg,
    );
  });

  it("keeps the gradient id derived from the seed", () => {
    const first = gradientGenerator.generate(baseConfig).svg.match(/id="([^"]+)"/)?.[1];
    const other = gradientGenerator
      .generate({ ...baseConfig, seed: "other" })
      .svg.match(/id="([^"]+)"/)?.[1];
    expect(first).toBeDefined();
    expect(first).toContain("gradient-fill-");
    expect(other).not.toBe(first);
  });

  it("renders a linear gradient with every stop", () => {
    const { svg } = gradientGenerator.generate(baseConfig);
    expect(svg).toContain("<linearGradient");
    expect(svg).not.toContain("<radialGradient");
    expect(svg).toContain('stop-color="#7c3aed"');
    expect(svg).toContain('offset="0%"');
    expect(svg).toContain('offset="55%"');
    expect(svg).toContain('offset="100%"');
    expect(svg.match(/<stop /g)).toHaveLength(3);
    expect(svg).toContain('fill="url(#gradient-fill-');
  });

  it("supports two-stop and eight-stop gradients", () => {
    const two = gradientGenerator.generate({
      ...baseConfig,
      stops: [
        { color: "#000", offset: 0 },
        { color: "#fff", offset: 1 },
      ],
    });
    expect(two.svg.match(/<stop /g)).toHaveLength(2);

    const eight = gradientGenerator.generate({
      ...baseConfig,
      stops: Array.from({ length: 8 }, (_, index) => ({
        color: "#7c3aed",
        offset: index / 7,
      })),
    });
    expect(eight.svg.match(/<stop /g)).toHaveLength(8);
  });

  it("maps angle 0 to left→right and 90 to top→bottom", () => {
    const horizontal = gradientGenerator.generate({ ...baseConfig, angle: 0 }).svg;
    expect(horizontal).toContain('x1="0" y1="400" x2="1200" y2="400"');

    const vertical = gradientGenerator.generate({ ...baseConfig, angle: 90 }).svg;
    expect(vertical).toContain('x1="600" y1="0" x2="600" y2="800"');
  });

  it("reverses the gradient line when the angle is flipped", () => {
    const forward = gradientGenerator.generate({ ...baseConfig, angle: 0 }).svg;
    const backward = gradientGenerator.generate({ ...baseConfig, angle: 180 }).svg;
    expect(forward).toContain('x1="0" y1="400" x2="1200" y2="400"');
    expect(backward).toContain('x1="1200" y1="400" x2="0" y2="400"');
  });

  it("renders a radial gradient with centre and radius controls", () => {
    const { svg } = gradientGenerator.generate({
      ...baseConfig,
      type: "radial",
      cx: 0.25,
      cy: 0.75,
      radius: 1,
    });
    expect(svg).toContain("<radialGradient");
    expect(svg).not.toContain("<linearGradient");
    // cx = 0.25 * 1200 = 300, cy = 0.75 * 800 = 600, r = 1 * hypot(1200, 800) / 2 ≈ 721.11
    expect(svg).toContain('cx="300" cy="600" r="721.11"');
  });

  it("ignores the angle for radial gradients", () => {
    const a = gradientGenerator.generate({ ...baseConfig, type: "radial", angle: 10 }).svg;
    const b = gradientGenerator.generate({ ...baseConfig, type: "radial", angle: 300 }).svg;
    expect(a).toBe(b);
  });

  it("paints the optional background behind the gradient", () => {
    const { svg } = gradientGenerator.generate({ ...baseConfig, background: "#ffffff" });
    expect(svg).toContain('<rect width="1200" height="800" fill="#ffffff"/>');
    expect(svg.indexOf('fill="#ffffff"')).toBeLessThan(svg.indexOf("url(#gradient-fill-"));
  });

  it("handles extreme edge cases", () => {
    const cases = [
      { ...baseConfig, width: 16, height: 16, stops: baseConfig.stops.slice(0, 2) },
      { ...baseConfig, type: "radial" as const, cx: 0, cy: 0, radius: 0.05 },
      { ...baseConfig, type: "radial" as const, cx: 1, cy: 1, radius: 1.5, angle: 360 },
      { ...baseConfig, angle: 360, stops: [baseConfig.stops[0]!, baseConfig.stops[2]!] },
    ];

    for (const config of cases) {
      expectValidSvg(gradientGenerator.generate(config).svg, config.width, config.height);
    }
  });
});
