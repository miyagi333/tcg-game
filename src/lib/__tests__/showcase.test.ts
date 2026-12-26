import { describe, expect, it } from "vitest";

import { expectValidSvg } from "@/engine/__tests__/helpers";
import { GENERATOR_IDS, STYLE_IDS } from "@/engine";
import { buildShowcase, buildShowcaseCard, SHOWCASE_SEEDS } from "@/lib/showcase";

describe("showcase data", () => {
  const sections = buildShowcase();

  it("covers every generator and every style", () => {
    expect(sections.map((section) => section.generator)).toEqual([...GENERATOR_IDS]);
    for (const section of sections) {
      expect(section.cards.map((card) => card.style)).toEqual([...STYLE_IDS]);
    }
  });

  it("renders multiple valid, deterministic examples per card", () => {
    expect(SHOWCASE_SEEDS.length).toBeGreaterThanOrEqual(2);
    for (const section of sections) {
      for (const card of section.cards) {
        expect(card.previews).toHaveLength(SHOWCASE_SEEDS.length);
        expect(card.previews.map((preview) => preview.seed)).toEqual([...SHOWCASE_SEEDS]);
        expect(card.name.length).toBeGreaterThan(0);
        expect(card.tagline.length).toBeGreaterThan(0);
        expect(card.swatches).toHaveLength(3);

        for (const preview of card.previews) {
          expectValidSvg(preview.svg, preview.width, preview.height);
          expect(preview.svg).not.toMatch(/NaN|undefined|Infinity/);
        }

        // Different seeds on the same card produce different artwork.
        const unique = new Set(card.previews.map((preview) => preview.svg));
        expect(unique.size).toBe(card.previews.length);
      }
    }
  });

  it("is deterministic across builds", () => {
    const again = buildShowcase();
    expect(again).toEqual(sections);
  });

  it("builds a single card for custom seeds", () => {
    const card = buildShowcaseCard("blob", "luxury", ["only-one"]);
    expect(card.generator).toBe("blob");
    expect(card.style).toBe("luxury");
    expect(card.previews).toHaveLength(1);
    expect(card.previews[0]?.seed).toBe("only-one");
    expectValidSvg(card.previews[0]!.svg, 1200, 800);
  });
});
