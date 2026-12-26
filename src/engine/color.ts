/**
 * Small colour utilities used to derive tonal variations from user palettes.
 *
 * Every helper accepts the same hex forms the Zod schemas allow
 * (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`) and returns lower-case hex, so
 * generated markup stays compact and deterministic.
 */

export interface Rgb {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export interface Rgba extends Rgb {
  /** Alpha in `[0, 1]`. */
  readonly a: number;
}

function clampChannel(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)));
}

function parseChannel(pair: string): number {
  return Number.parseInt(pair, 16);
}

/** Parses any supported hex colour into 8-bit channels and alpha. */
export function parseHexColor(color: string): Rgba {
  if (!/^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(color)) {
    throw new RangeError(`Invalid hex colour: ${color}`);
  }

  const hex = color.slice(1);
  if (hex.length === 3 || hex.length === 4) {
    const [r, g, b, a] = hex.split("");
    if (!r || !g || !b) {
      throw new RangeError(`Invalid hex colour: ${color}`);
    }
    return {
      r: parseChannel(r + r),
      g: parseChannel(g + g),
      b: parseChannel(b + b),
      a: a ? parseChannel(a + a) / 255 : 1,
    };
  }

  const r = parseChannel(hex.slice(0, 2));
  const g = parseChannel(hex.slice(2, 4));
  const b = parseChannel(hex.slice(4, 6));
  const a = hex.length === 8 ? parseChannel(hex.slice(6, 8)) / 255 : 1;
  return { r, g, b, a };
}

function channelHex(value: number): string {
  return clampChannel(value).toString(16).padStart(2, "0");
}

/** Formats RGB channels as `#rrggbb`. */
export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${channelHex(r)}${channelHex(g)}${channelHex(b)}`;
}

/** Serialises a colour as `#rrggbb` (alpha is dropped). */
export function normalizeColor(color: string): string {
  return rgbToHex(parseHexColor(color));
}

/** Linear mix in sRGB: `amount = 0` keeps `from`, `1` yields `to`. */
export function mixColors(from: string, to: string, amount: number): string {
  const t = Math.min(1, Math.max(0, amount));
  const a = parseHexColor(from);
  const b = parseHexColor(to);
  return rgbToHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  });
}

/** Blends a colour towards white. */
export function lightenColor(color: string, amount: number): string {
  return mixColors(color, "#ffffff", amount);
}

/** Blends a colour towards black. */
export function darkenColor(color: string, amount: number): string {
  return mixColors(color, "#000000", amount);
}

/** Alpha component of a hex colour in `[0, 1]`. */
export function alphaOf(color: string): number {
  return parseHexColor(color).a;
}

/** Relative luminance in `[0, 1]`; useful for contrast-aware decorations. */
export function luminance(color: string): number {
  const { r, g, b } = parseHexColor(color);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}
