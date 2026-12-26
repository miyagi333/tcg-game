/**
 * Deterministic pseudo-random numbers.
 *
 * Everything in the engine derives its randomness from the user-provided seed
 * through these helpers — `Math.random`, `Date.now` and friends are never used,
 * so the same seed and configuration always produce byte-identical SVG.
 */

/** Small surface used by the generators. */
export interface SeededRandom {
  /** Float in `[0, 1)`. */
  next(): number;
  /** Float in `[min, max)`. */
  float(min: number, max: number): number;
  /** Integer in `[min, max]` (both bounds inclusive). */
  int(min: number, max: number): number;
  /** `true` with the given probability (defaults to 0.5). */
  bool(probability?: number): boolean;
  /** One element of a non-empty list. */
  pick<T>(items: readonly T[]): T;
  /** Shuffled copy (Fisher–Yates), input is left untouched. */
  shuffle<T>(items: readonly T[]): T[];
}

/** Murmur3-style string hash — spreads short seeds across 32 bits. */
export function hashSeed(seed: string): number {
  let hash = 0xdeadbeef ^ seed.length;
  for (let index = 0; index < seed.length; index += 1) {
    const code = seed.charCodeAt(index);
    hash = Math.imul(hash ^ code, 0x5bd1e995);
    hash ^= hash >>> 15;
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

/**
 * Creates a seeded generator (mulberry32). Accepts a string seed or a numeric
 * one; numeric seeds are normalised so `42` and `"42"` behave identically.
 */
export function createRandom(seed: string | number): SeededRandom {
  const initial = typeof seed === "number" ? hashSeed(String(seed)) : hashSeed(seed);
  let state = initial >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 0x100000000;
  };

  const float = (min: number, max: number): number => min + next() * (max - min);

  const int = (min: number, max: number): number => {
    const low = Math.ceil(Math.min(min, max));
    const high = Math.floor(Math.max(min, max));
    return low + Math.floor(next() * (high - low + 1));
  };

  const bool = (probability = 0.5): boolean => next() < probability;

  const pick = <T>(items: readonly T[]): T => {
    if (items.length === 0) {
      throw new RangeError("Cannot pick from an empty list");
    }
    const value = items[int(0, items.length - 1)];
    if (value === undefined) {
      throw new RangeError("Seeded pick produced no value");
    }
    return value;
  };

  const shuffle = <T>(items: readonly T[]): T[] => {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swapIndex = int(0, index);
      const current = copy[index];
      const other = copy[swapIndex];
      if (current !== undefined && other !== undefined) {
        copy[index] = other;
        copy[swapIndex] = current;
      }
    }
    return copy;
  };

  return { next, float, int, bool, pick, shuffle };
}
