import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import {
  blobConfigSchema,
  gradientConfigSchema,
  patternConfigSchema,
  waveConfigSchema,
} from "@/engine";

function expectInvalid(
  schema: { safeParse: (input: unknown) => { success: boolean } },
  input: unknown,
) {
  const result = schema.safeParse(input);
  expect(result.success).toBe(false);
}

describe("canvas validation", () => {
  const validBlob = { colors: ["#7c3aed"] };

  it("applies defaults for canvas size and seed", () => {
    const parsed = blobConfigSchema.parse(validBlob);
    expect(parsed.width).toBe(1200);
    expect(parsed.height).toBe(800);
    expect(parsed.seed).toBe("svg-studio");
  });

  it("accepts hexadecimal colours in 3, 4, 6 and 8 digit forms", () => {
    for (const color of ["#fff", "#fff8", "#7c3aed", "#7c3aedcc"]) {
      expect(blobConfigSchema.safeParse({ colors: [color] }).success).toBe(true);
    }
  });

  it("rejects malformed colours", () => {
    for (const color of ["7c3aed", "red", "#12", "#12345", "#gggggg", "", "rgb(0,0,0)"]) {
      expectInvalid(blobConfigSchema, { colors: [color] });
    }
  });

  it("requires at least one colour and caps the palette", () => {
    expectInvalid(blobConfigSchema, { colors: [] });
    expectInvalid(blobConfigSchema, { colors: undefined });
    expectInvalid(blobConfigSchema, {
      colors: ["#111", "#222", "#333", "#444", "#555"],
    });
  });

  it("rejects invalid canvas dimensions", () => {
    for (const dimension of [15, 4097, 100.5, Number.NaN, "800"]) {
      expectInvalid(blobConfigSchema, { ...validBlob, width: dimension });
      expectInvalid(blobConfigSchema, { ...validBlob, height: dimension });
    }
  });

  it("accepts the smallest and largest canvases", () => {
    expect(blobConfigSchema.safeParse({ ...validBlob, width: 16, height: 16 }).success).toBe(true);
    expect(blobConfigSchema.safeParse({ ...validBlob, width: 4096, height: 4096 }).success).toBe(
      true,
    );
  });

  it("accepts string and integer seeds, rejects everything else", () => {
    expect(blobConfigSchema.safeParse({ ...validBlob, seed: "hello" }).success).toBe(true);
    expect(blobConfigSchema.safeParse({ ...validBlob, seed: 123 }).success).toBe(true);
    expectInvalid(blobConfigSchema, { ...validBlob, seed: "" });
    expectInvalid(blobConfigSchema, { ...validBlob, seed: 1.5 });
    expectInvalid(blobConfigSchema, { ...validBlob, seed: null });
    expectInvalid(blobConfigSchema, { ...validBlob, seed: {} });
    expectInvalid(blobConfigSchema, { ...validBlob, seed: "x".repeat(129) });
  });

  it("rejects an invalid background colour", () => {
    expectInvalid(blobConfigSchema, { ...validBlob, background: "white" });
  });

  it("throws a ZodError from generate() on invalid input", () => {
    expect(() => blobConfigSchema.parse({ colors: [] })).toThrow(ZodError);
  });
});

describe("blob validation", () => {
  const base = { colors: ["#7c3aed"] };

  it("accepts defaults and boundary values", () => {
    expect(blobConfigSchema.safeParse(base).success).toBe(true);
    expect(
      blobConfigSchema.safeParse({ ...base, complexity: 3, contrast: 0, scale: 0.2 }).success,
    ).toBe(true);
    expect(
      blobConfigSchema.safeParse({ ...base, complexity: 16, contrast: 1, scale: 1 }).success,
    ).toBe(true);
  });

  it("rejects out-of-range complexity", () => {
    for (const complexity of [2, 17, 6.5, -1]) {
      expectInvalid(blobConfigSchema, { ...base, complexity });
    }
  });

  it("rejects out-of-range contrast", () => {
    for (const contrast of [-0.01, 1.01, 2]) {
      expectInvalid(blobConfigSchema, { ...base, contrast });
    }
  });

  it("rejects out-of-range scale", () => {
    for (const scale of [0.19, 1.01, 0, 5]) {
      expectInvalid(blobConfigSchema, { ...base, scale });
    }
  });
});

describe("wave validation", () => {
  const base = { colors: ["#7c3aed"] };

  it("accepts defaults and boundaries", () => {
    expect(waveConfigSchema.safeParse(base).success).toBe(true);
    expect(
      waveConfigSchema.safeParse({
        ...base,
        amplitude: 0,
        frequency: 0.25,
        layers: 1,
      }).success,
    ).toBe(true);
    expect(
      waveConfigSchema.safeParse({
        ...base,
        amplitude: 2000,
        frequency: 12,
        layers: 6,
      }).success,
    ).toBe(true);
  });

  it("rejects out-of-range amplitude", () => {
    for (const amplitude of [-1, 2001]) {
      expectInvalid(waveConfigSchema, { ...base, amplitude });
    }
  });

  it("rejects out-of-range frequency", () => {
    for (const frequency of [0.2, 12.1, 0, -2]) {
      expectInvalid(waveConfigSchema, { ...base, frequency });
    }
  });

  it("rejects invalid layer counts", () => {
    for (const layers of [0, 7, 2.5, -1]) {
      expectInvalid(waveConfigSchema, { ...base, layers });
    }
  });

  it("caps the palette at six colours", () => {
    expectInvalid(waveConfigSchema, {
      colors: ["#111", "#222", "#333", "#444", "#555", "#666", "#777"],
    });
  });
});

describe("gradient validation", () => {
  const stops = [
    { color: "#7c3aed", offset: 0 },
    { color: "#2f6bff", offset: 1 },
  ];

  it("accepts linear and radial configurations", () => {
    expect(gradientConfigSchema.safeParse({ stops }).success).toBe(true);
    expect(
      gradientConfigSchema.safeParse({
        stops,
        type: "radial",
        cx: 0,
        cy: 1,
        radius: 1.5,
      }).success,
    ).toBe(true);
  });

  it("requires two to eight stops", () => {
    expectInvalid(gradientConfigSchema, { stops: [] });
    expectInvalid(gradientConfigSchema, { stops: [{ color: "#fff", offset: 0 }] });
    expectInvalid(gradientConfigSchema, {
      stops: Array.from({ length: 9 }, (_, index) => ({
        color: "#fff",
        offset: index / 8,
      })),
    });
  });

  it("requires strictly increasing stop offsets", () => {
    expectInvalid(gradientConfigSchema, {
      stops: [
        { color: "#000", offset: 0 },
        { color: "#fff", offset: 0 },
      ],
    });
    expectInvalid(gradientConfigSchema, {
      stops: [
        { color: "#000", offset: 0.6 },
        { color: "#fff", offset: 0.4 },
      ],
    });
  });

  it("rejects stop offsets outside 0–1 and invalid colours", () => {
    expectInvalid(gradientConfigSchema, {
      stops: [
        { color: "#000", offset: -0.1 },
        { color: "#fff", offset: 1 },
      ],
    });
    expectInvalid(gradientConfigSchema, {
      stops: [
        { color: "#000", offset: 0 },
        { color: "blue", offset: 1 },
      ],
    });
  });

  it("rejects invalid types, angles and radial geometry", () => {
    expectInvalid(gradientConfigSchema, { stops, type: "conic" });
    for (const angle of [-1, 361, 90.5 + 400]) {
      expectInvalid(gradientConfigSchema, { stops, angle });
    }
    for (const radius of [0, 0.04, 1.51, -1]) {
      expectInvalid(gradientConfigSchema, { stops, radius });
    }
    expectInvalid(gradientConfigSchema, { stops, cx: 1.1 });
    expectInvalid(gradientConfigSchema, { stops, cy: -0.1 });
  });
});

describe("pattern validation", () => {
  const base = { colors: ["#7c3aed"] };

  it("accepts defaults and every shape", () => {
    expect(patternConfigSchema.safeParse(base).success).toBe(true);
    for (const shape of ["circle", "square", "triangle", "diamond", "hexagon"]) {
      expect(patternConfigSchema.safeParse({ ...base, shape }).success).toBe(true);
    }
  });

  it("rejects unknown shapes", () => {
    expectInvalid(patternConfigSchema, { ...base, shape: "star" });
    expectInvalid(patternConfigSchema, { ...base, shape: "" });
  });

  it("rejects out-of-range spacing", () => {
    for (const spacing of [7, 201, 0, -4]) {
      expectInvalid(patternConfigSchema, { ...base, spacing });
    }
  });

  it("rejects out-of-range density", () => {
    for (const density of [0.09, 1.01, 0]) {
      expectInvalid(patternConfigSchema, { ...base, density });
    }
  });

  it("rejects out-of-range rotation", () => {
    for (const rotation of [-1, 361, 720]) {
      expectInvalid(patternConfigSchema, { ...base, rotation });
    }
  });

  it("reports the failing field as a ZodError issue", () => {
    const result = patternConfigSchema.safeParse({ ...base, density: 5 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["density"]);
    }
    expect(() => patternConfigSchema.parse({ ...base, density: 5 })).toThrow(ZodError);
  });
});
