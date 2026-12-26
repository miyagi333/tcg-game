import { describe, expect, it } from "vitest";

import { closedCatmullRomPath, openCatmullRomPath } from "@/engine/spline";
import { escapeXml, formatNumber, renderSvgDocument } from "@/engine/svg";
import { findXmlProblems } from "@/engine/__tests__/helpers";

describe("formatNumber", () => {
  it("rounds to the requested precision and trims zeros", () => {
    expect(formatNumber(1.2345)).toBe("1.23");
    expect(formatNumber(1.2301)).toBe("1.23");
    expect(formatNumber(12)).toBe("12");
    expect(formatNumber(1.005, 3)).toBe("1.005");
  });

  it("never emits negative zero", () => {
    expect(formatNumber(-0)).toBe("0");
    expect(formatNumber(-0.001)).toBe("0");
  });

  it("rejects non-finite values", () => {
    expect(() => formatNumber(Number.NaN)).toThrow(RangeError);
    expect(() => formatNumber(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("escapeXml", () => {
  it("escapes markup-sensitive characters", () => {
    expect(escapeXml(`<a href="x">Tom & 'Jerry'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; &apos;Jerry&apos;&lt;/a&gt;",
    );
  });

  it("leaves plain text untouched", () => {
    expect(escapeXml("seed-123")).toBe("seed-123");
  });
});

describe("renderSvgDocument", () => {
  it("emits a standalone, well-formed document", () => {
    const svg = renderSvgDocument({
      width: 320,
      height: 200,
      title: 'Blob "A" & <friends>',
      defs: ['<linearGradient id="g1"><stop offset="0%" stop-color="#fff"/></linearGradient>'],
      body: ['<rect width="320" height="200" fill="url(#g1)"/>'],
    });

    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain('width="320"');
    expect(svg).toContain('height="200"');
    expect(svg).toContain('viewBox="0 0 320 200"');
    expect(svg).toContain('aria-label="Blob &quot;A&quot; &amp; &lt;friends&gt;"');
    expect(svg).toContain("<title>Blob &quot;A&quot; &amp; &lt;friends&gt;</title>");
    expect(svg).toContain("  <defs>");
    expect(findXmlProblems(svg)).toEqual([]);
  });

  it("omits the defs block when there are no definitions", () => {
    const svg = renderSvgDocument({
      width: 64,
      height: 64,
      title: "Empty",
      body: ['<rect width="64" height="64" fill="#000"/>'],
    });
    expect(svg).not.toContain("<defs>");
    expect(findXmlProblems(svg)).toEqual([]);
  });
});

describe("spline paths", () => {
  it("closes a blob path and keeps every point", () => {
    const path = closedCatmullRomPath([
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 50, y: 80 },
    ]);
    expect(path.startsWith("M0 0")).toBe(true);
    expect(path.endsWith(" Z")).toBe(true);
    expect(path.match(/C/g)).toHaveLength(3);
  });

  it("builds an open path for waves", () => {
    const path = openCatmullRomPath([
      { x: 0, y: 10 },
      { x: 50, y: 30 },
      { x: 100, y: 10 },
    ]);
    expect(path.startsWith("M0 10")).toBe(true);
    expect(path.match(/C/g)).toHaveLength(2);
  });

  it("degenerates gracefully for two points", () => {
    expect(
      openCatmullRomPath([
        { x: 0, y: 0 },
        { x: 10, y: 5 },
      ]),
    ).toBe("M0 0 L10 5");
  });

  it("throws when there are not enough points", () => {
    expect(() =>
      closedCatmullRomPath([
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ]),
    ).toThrow(RangeError);
    expect(() => openCatmullRomPath([{ x: 0, y: 0 }])).toThrow(RangeError);
  });
});
