import { describe, expect, it } from "vitest";

import { blobGenerator, renderBlob } from "@/engine/blob";
import { expectValidSvg } from "@/engine/__tests__/helpers";

const baseConfig = {
  width: 1200,
  height: 800,
  seed: "blob-seed",
  colors: ["#7c3aed", "#2f6bff"],
} as const;

describe("Blob Generator", () => {
  it("produces valid standalone SVG for a custom canvas", () => {
    const result = blobGenerator.generate({ ...baseConfig, width: 640, height: 480 });
    expectValidSvg(result.svg, 640, 480);
    expect(result.id).toBe("blob");
    expect(result.width).toBe(640);
    expect(result.height).toBe(480);
    expect(result.seed).toBe("blob-seed");
  });

  it("is deterministic for the same seed and configuration", () => {
    const first = blobGenerator.generate(baseConfig);
    const second = blobGenerator.generate({ ...baseConfig });
    expect(first.svg).toBe(second.svg);
    expect(renderBlob(blobGenerator.schema.parse(baseConfig)).svg).toBe(first.svg);
  });

  it("changes output when the seed changes", () => {
    const a = blobGenerator.generate(baseConfig);
    const b = blobGenerator.generate({ ...baseConfig, seed: "blob-seed-2" });
    expect(a.svg).not.toBe(b.svg);
  });

  it("normalises numeric and string seeds", () => {
    const fromNumber = blobGenerator.generate({ ...baseConfig, seed: 7 });
    const fromString = blobGenerator.generate({ ...baseConfig, seed: "7" });
    expect(fromNumber.svg).toBe(fromString.svg);
  });

  it("uses one flat colour when a single colour is supplied", () => {
    const { svg } = blobGenerator.generate({ ...baseConfig, colors: ["#ff6b57"] });
    expect(svg).toContain('fill="#ff6b57"');
    expect(svg).not.toContain("<linearGradient");
  });

  it("builds a multi-stop gradient when several colours are supplied", () => {
    const { svg } = blobGenerator.generate({
      ...baseConfig,
      colors: ["#7c3aed", "#2f6bff", "#ff6b57"],
    });
    expect(svg).toContain("<linearGradient");
    expect(svg).toContain('fill="url(#blob-fill-');
    expect(svg.match(/<stop /g)).toHaveLength(3);
    expect(svg).toContain("#7c3aed");
    expect(svg).toContain("#2f6bff");
    expect(svg).toContain("#ff6b57");
  });

  it("keeps element ids stable per seed and distinct across seeds", () => {
    const first = blobGenerator.generate(baseConfig).svg;
    const second = blobGenerator.generate({ ...baseConfig, seed: "another" }).svg;
    const idOf = (svg: string) => svg.match(/id="([^"]+)"/)?.[1];
    expect(idOf(first)).toBe(blobGenerator.generate(baseConfig).svg.match(/id="([^"]+)"/)?.[1]);
    expect(idOf(first)).not.toBe(idOf(second));
  });

  it("respects complexity (number of spline segments)", () => {
    const simple = blobGenerator.generate({ ...baseConfig, complexity: 3 }).svg;
    const complex = blobGenerator.generate({ ...baseConfig, complexity: 12 }).svg;
    expect(simple.match(/C/g)).toHaveLength(3);
    expect(complex.match(/C/g)).toHaveLength(12);
  });

  it("changes geometry with contrast and scale", () => {
    const flat = blobGenerator.generate({ ...baseConfig, contrast: 0 }).svg;
    const dramatic = blobGenerator.generate({ ...baseConfig, contrast: 1 }).svg;
    expect(flat).not.toBe(dramatic);

    const small = blobGenerator.generate({ ...baseConfig, scale: 0.3 }).svg;
    const large = blobGenerator.generate({ ...baseConfig, scale: 1 }).svg;
    expect(small).not.toBe(large);
  });

  it("paints the optional background behind the blob", () => {
    const { svg } = blobGenerator.generate({ ...baseConfig, background: "#fff4f0" });
    expect(svg).toContain('<rect width="1200" height="800" fill="#fff4f0"/>');
    expect(svg.indexOf('fill="#fff4f0"')).toBeLessThan(svg.indexOf("<path"));
  });

  it("handles extreme edge cases without breaking markup", () => {
    const cases = [
      { ...baseConfig, width: 16, height: 16 },
      { ...baseConfig, complexity: 3, contrast: 0, scale: 0.2 },
      { ...baseConfig, complexity: 16, contrast: 1, scale: 1, colors: ["#000"] },
      { ...baseConfig, width: 320, height: 1200, colors: ["#12345678"] },
    ];

    for (const config of cases) {
      const { svg } = blobGenerator.generate(config);
      expectValidSvg(svg, config.width, config.height);
    }
  });
});
