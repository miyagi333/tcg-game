/**
 * Palette helpers. Zod guarantees palettes are non-empty, but strict indexed
 * access still types entries as optional — these helpers centralise the check.
 */

/** Colour at `index`, wrapping around the palette. */
export function paletteColor(colors: readonly string[], index: number): string {
  const length = colors.length;
  const color = length > 0 ? colors[((index % length) + length) % length] : undefined;
  if (!color) {
    throw new RangeError("Palette must contain at least one colour");
  }
  return color;
}

/** First colour of the palette. */
export function primaryColor(colors: readonly string[]): string {
  return paletteColor(colors, 0);
}
