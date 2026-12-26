import { describe, expect, it } from "vitest";

import { createRandom, hashSeed } from "@/engine/random";

function draw(random: ReturnType<typeof createRandom>, count: number): number[] {
  return Array.from({ length: count }, () => random.next());
}

describe("hashSeed", () => {
  it("is stable and 32-bit unsigned", () => {
    const value = hashSeed("svg-studio");
    expect(hashSeed("svg-studio")).toBe(value);
    expect(Number.isInteger(value)).toBe(true);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThanOrEqual(0xffffffff);
  });

  it("separates similar seeds", () => {
    expect(hashSeed("seed-1")).not.toBe(hashSeed("seed-2"));
    expect(hashSeed("")).not.toBe(hashSeed("a"));
  });

  it("handles long seeds", () => {
    expect(() => hashSeed("-".repeat(200))).not.toThrow();
  });
});

describe("createRandom", () => {
  it("produces identical streams for identical seeds", () => {
    const first = draw(createRandom("same-seed"), 25);
    const second = draw(createRandom("same-seed"), 25);
    expect(first).toEqual(second);
  });

  it("produces different streams for different seeds", () => {
    const first = draw(createRandom("seed-a"), 25);
    const second = draw(createRandom("seed-b"), 25);
    expect(first).not.toEqual(second);
  });

  it("normalises numeric and string seeds", () => {
    expect(draw(createRandom(42), 10)).toEqual(draw(createRandom("42"), 10));
  });

  it("stays inside [0, 1)", () => {
    const random = createRandom("bounds");
    for (let index = 0; index < 200; index += 1) {
      const value = random.next();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("keeps float and int results within bounds", () => {
    const random = createRandom("ranges");
    for (let index = 0; index < 100; index += 1) {
      const floatValue = random.float(-3, 7);
      expect(floatValue).toBeGreaterThanOrEqual(-3);
      expect(floatValue).toBeLessThan(7);

      const intValue = random.int(2, 5);
      expect(Number.isInteger(intValue)).toBe(true);
      expect(intValue).toBeGreaterThanOrEqual(2);
      expect(intValue).toBeLessThanOrEqual(5);
    }
  });

  it("supports equality bounds and inverted ranges", () => {
    const random = createRandom("edge");
    expect(random.int(4, 4)).toBe(4);
    expect(random.int(5, 2)).toBeGreaterThanOrEqual(2);
    expect(random.int(5, 2)).toBeLessThanOrEqual(5);
  });

  it("picks deterministically and rejects empty lists", () => {
    const colors = ["#7c3aed", "#2f6bff", "#ff6b57"] as const;
    const random = createRandom("pick");
    const picks = Array.from({ length: 12 }, () => random.pick(colors));
    expect(picks.every((color) => colors.includes(color))).toBe(true);
    expect(new Set(picks).size).toBeGreaterThan(1);

    const a = createRandom("pick");
    const b = createRandom("pick");
    expect(a.pick(colors)).toBe(b.pick(colors));
    expect(() => createRandom("pick").pick([])).toThrow(RangeError);
  });

  it("shuffles without mutating the input", () => {
    const input = [1, 2, 3, 4, 5];
    const shuffled = createRandom("shuffle").shuffle(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
    expect(shuffled).toHaveLength(5);
    expect([...shuffled].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(createRandom("shuffle").shuffle(input)).toEqual(shuffled);
  });

  it("booleans honour probabilities at the extremes", () => {
    const random = createRandom("bool");
    expect(random.bool(0)).toBe(false);
    expect(random.bool(1)).toBe(true);
  });
});
