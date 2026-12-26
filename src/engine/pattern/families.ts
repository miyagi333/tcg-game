import { darkenColor, lightenColor, luminance } from "@/engine/color";
import { paletteColor } from "@/engine/palette";
import type { SeededRandom } from "@/engine/random";
import { closedCatmullRomPath, openCatmullRomPath, type Point } from "@/engine/spline";
import { formatNumber } from "@/engine/svg";
import { radialGradientDef } from "@/engine/style-kit";

import type { PatternConfig } from "./schema";

/**
 * Pattern Studio family renderers.
 *
 * Every family draws a self-contained 2×2-cell repeating tile inside a
 * `<pattern>` definition, so the result is seamless and lightweight at any
 * canvas size. Hybrid families are intentionally distinct: each one has its
 * own motif vocabulary instead of recolouring the same grid.
 */

export interface PatternLayers {
  readonly defs: string[];
  readonly body: string[];
  readonly patternId: string;
  readonly tileSize: number;
}

const n = formatNumber;
const TILE_CELLS = 2;

interface Cell {
  readonly row: number;
  readonly column: number;
  readonly index: number;
  readonly cx: number;
  readonly cy: number;
}

function tileCellsOf(pitch: number): Cell[] {
  const result: Cell[] = [];
  for (let row = 0; row < TILE_CELLS; row += 1) {
    for (let column = 0; column < TILE_CELLS; column += 1) {
      result.push({
        row,
        column,
        index: row * TILE_CELLS + column,
        cx: (column + 0.5) * pitch,
        cy: (row + 0.5) * pitch,
      });
    }
  }
  return result;
}

export function patternGeometry(config: PatternConfig): { pitch: number; tileSize: number } {
  const pitch = config.spacing * config.scale;
  return { pitch, tileSize: pitch * TILE_CELLS };
}

function patternOpen(id: string, tileSize: number, rotation: number): string {
  const spin = ((rotation % 360) + 360) % 360;
  const transform =
    spin !== 0
      ? ` patternTransform="rotate(${n(spin)} ${n(tileSize / 2)} ${n(tileSize / 2)})"`
      : "";
  return `<pattern id="${id}" width="${n(tileSize)}" height="${n(tileSize)}" patternUnits="userSpaceOnUse"${transform}>`;
}

function tileMarkup(id: string, tileSize: number, rotation: number, lines: readonly string[]) {
  return [
    patternOpen(id, tileSize, rotation),
    ...lines.map((line) => `  ${line}`),
    "</pattern>",
  ].join("\n");
}

function tileRectMarkup(width: number, height: number, patternId: string): string {
  return `<rect width="${n(width)}" height="${n(height)}" fill="url(#${patternId})"/>`;
}

/**
 * Normalises a sometimes-tiny palette into at least three tones so every
 * family stays legible even with a single selected colour.
 */
function expandPalette(colors: readonly string[]): readonly string[] {
  if (colors.length >= 3) {
    return colors;
  }
  const first = paletteColor(colors, 0);
  if (colors.length === 2) {
    const second = paletteColor(colors, 1);
    return [first, second, darkenColor(second, 0.3), lightenColor(first, 0.35)];
  }
  return [first, darkenColor(first, 0.32), lightenColor(first, 0.38), lightenColor(first, 0.64)];
}

function darkestOf(colors: readonly string[]): string {
  let result = paletteColor(colors, 0);
  let best = luminance(result);
  for (let index = 1; index < colors.length; index += 1) {
    const candidate = paletteColor(colors, index);
    const value = luminance(candidate);
    if (value < best) {
      best = value;
      result = candidate;
    }
  }
  return result;
}

function polygonPoints(
  cx: number,
  cy: number,
  radius: number,
  sides: number,
  startAngle: number,
): string {
  const points: string[] = [];
  for (let side = 0; side < sides; side += 1) {
    const angle = startAngle + (side * Math.PI * 2) / sides;
    points.push(`${n(cx + Math.cos(angle) * radius)},${n(cy + Math.sin(angle) * radius)}`);
  }
  return points.join(" ");
}

function quarterWedge(
  cx: number,
  cy: number,
  radius: number,
  sx: 1 | -1,
  sy: 1 | -1,
  attrs: string,
): string {
  if (radius <= 0) {
    return "";
  }
  const sweep = sx === sy ? 1 : 0;
  return `<path d="M${n(cx)} ${n(cy)} L${n(cx + sx * radius)} ${n(cy)} A${n(radius)} ${n(radius)} 0 0 ${sweep} ${n(cx)} ${n(cy + sy * radius)} Z"${attrs}/>`;
}

function quarterArc(cx: number, cy: number, radius: number, sx: 1 | -1, sy: 1 | -1): string {
  const sweep = sx === sy ? 1 : 0;
  return `M${n(cx + sx * radius)} ${n(cy)} A${n(radius)} ${n(radius)} 0 0 ${sweep} ${n(cx)} ${n(cy + sy * radius)}`;
}

/* -------------------------------------------------------------------------- */
/* Minimal — hairline rings and quiet dots                                     */
/* -------------------------------------------------------------------------- */

function renderMinimalFamily(
  config: PatternConfig,
  random: SeededRandom,
  suffix: string,
): PatternLayers {
  const { width, height, colors, density, complexity, rotation } = config;
  const { pitch, tileSize } = patternGeometry(config);
  const patternId = `pattern-minimal-tile-${suffix}`;
  const pal = expandPalette(colors);
  const primary = paletteColor(pal, 0);
  const secondary = paletteColor(pal, 1);
  const rings = Math.max(1, Math.min(4, Math.round(complexity / 2.2)));
  const baseRadius = pitch * (0.16 + density * 0.24);
  const lineWidth = Math.max(0.7, pitch * 0.022);
  const lines: string[] = [];

  for (const cell of tileCellsOf(pitch)) {
    for (let ring = rings; ring >= 1; ring -= 1) {
      const radius = baseRadius * (ring / rings);
      lines.push(
        `<circle cx="${n(cell.cx)}" cy="${n(cell.cy)}" r="${n(radius)}" fill="none" stroke="${ring % 2 === 0 ? secondary : primary}" stroke-width="${n(lineWidth)}" opacity="${ring === 1 ? "0.92" : "0.45"}"/>`,
      );
    }

    lines.push(
      `<circle cx="${n(cell.cx)}" cy="${n(cell.cy)}" r="${n(Math.max(1, baseRadius * 0.14))}" fill="${secondary}"/>`,
    );

    // One tiny accent mark per cell, kept inside the cell so the tile repeats cleanly.
    const accentAngle = random.float(0, Math.PI * 2);
    const accentDistance = baseRadius * 1.28;
    const accentX = cell.cx + Math.cos(accentAngle) * accentDistance * 0.62;
    const accentY = cell.cy + Math.sin(accentAngle) * accentDistance * 0.62;
    const accentSize = Math.max(1, pitch * (0.018 + density * 0.016));
    lines.push(
      `<rect x="${n(accentX - accentSize / 2)}" y="${n(accentY - accentSize / 2)}" width="${n(accentSize)}" height="${n(accentSize)}" fill="${random.bool(0.55) ? primary : secondary}" transform="rotate(45 ${n(accentX)} ${n(accentY)})"/>`,
    );
  }

  return {
    defs: [tileMarkup(patternId, tileSize, rotation, lines)],
    body: [tileRectMarkup(width, height, patternId)],
    patternId,
    tileSize,
  };
}

/* -------------------------------------------------------------------------- */
/* Organic — gradient pebbles and flowing vines                                */
/* -------------------------------------------------------------------------- */

function renderOrganicFamily(
  config: PatternConfig,
  random: SeededRandom,
  suffix: string,
): PatternLayers {
  const { width, height, colors, density, complexity, rotation } = config;
  const { pitch, tileSize } = patternGeometry(config);
  const patternId = `pattern-organic-tile-${suffix}`;
  const pal = expandPalette(colors);
  const lines: string[] = [];

  const fills: string[] = [];
  pal.forEach((color, index) => {
    const id = `pattern-organic-fill-${index}-${suffix}`;
    fills.push(
      radialGradientDef({
        id,
        cx: 0.38,
        cy: 0.32,
        r: 0.82,
        stops: [
          { offset: 0, color: lightenColor(color, 0.42) },
          { offset: 0.58, color },
          { offset: 1, color: darkenColor(color, 0.18) },
        ],
      }),
    );
  });

  // Periodic vines: y(0) === y(tileSize), so neighbouring tiles flow together.
  const waveCount = Math.max(1, Math.min(3, Math.floor((complexity + 1) / 3)));
  for (let wave = 0; wave < waveCount; wave += 1) {
    const phase = random.float(0, Math.PI * 2);
    const baseY = ((wave + 0.5) / waveCount) * tileSize;
    const amplitude = pitch * (0.08 + density * 0.18);
    const points: Point[] = [];
    const samples = 8;
    for (let sample = 0; sample <= samples; sample += 1) {
      const x = (sample / samples) * tileSize;
      const y = baseY + Math.sin((sample / samples) * Math.PI * 2 + phase) * amplitude;
      points.push({ x, y });
    }
    lines.push(
      `<path d="${openCatmullRomPath(points)}" fill="none" stroke="${lightenColor(paletteColor(pal, wave), 0.28)}" stroke-opacity="0.38" stroke-width="${n(Math.max(1.2, pitch * 0.032))}" stroke-linecap="round"/>`,
    );
  }

  const baseRadius = pitch * (0.15 + density * 0.21);
  const pointCount = 6 + Math.min(4, Math.floor(complexity / 2));
  for (const cell of tileCellsOf(pitch)) {
    const colorIndex = random.int(0, pal.length - 1);
    const color = paletteColor(pal, colorIndex);
    const centerX = cell.cx + random.float(-0.03, 0.03) * pitch;
    const centerY = cell.cy + random.float(-0.03, 0.03) * pitch;
    const radius = baseRadius * random.float(0.82, 1.06);
    const points: Point[] = [];
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      const angle =
        (pointIndex / pointCount) * Math.PI * 2 + random.float(-0.12, 0.12) + pointIndex * 0.21;
      const distance = radius * (0.78 + random.float(0, 0.3));
      points.push({
        x: centerX + Math.cos(angle) * distance,
        y: centerY + Math.sin(angle) * distance,
      });
    }
    lines.push(
      `<path d="${closedCatmullRomPath(points)}" fill="url(#pattern-organic-fill-${colorIndex}-${suffix})" stroke="${lightenColor(color, 0.5)}" stroke-opacity="0.4" stroke-width="${n(Math.max(0.7, pitch * 0.02))}"/>`,
    );

    const seedDots = 2;
    for (let dot = 0; dot < seedDots; dot += 1) {
      const angle = random.float(0, Math.PI * 2);
      const distance = radius * 1.22;
      const dotX = Math.min(
        cell.cx + pitch * 0.45,
        Math.max(cell.cx - pitch * 0.45, cell.cx + Math.cos(angle) * distance),
      );
      const dotY = Math.min(
        cell.cy + pitch * 0.45,
        Math.max(cell.cy - pitch * 0.45, cell.cy + Math.sin(angle) * distance),
      );
      lines.push(
        `<circle cx="${n(dotX)}" cy="${n(dotY)}" r="${n(Math.max(0.9, pitch * random.float(0.018, 0.036)))}" fill="${paletteColor(pal, colorIndex + dot + 1)}" opacity="${n(random.float(0.55, 0.9))}"/>`,
      );
    }
  }

  return {
    defs: [...fills, tileMarkup(patternId, tileSize, rotation, lines)],
    body: [tileRectMarkup(width, height, patternId)],
    patternId,
    tileSize,
  };
}

/* -------------------------------------------------------------------------- */
/* Op Art — alternating quarter-disc interference rings                        */
/* -------------------------------------------------------------------------- */

function renderOpArtFamily(
  config: PatternConfig,
  _random: SeededRandom,
  suffix: string,
): PatternLayers {
  const { width, height, colors, density, complexity, rotation } = config;
  const { pitch, tileSize } = patternGeometry(config);
  const patternId = `pattern-op-art-tile-${suffix}`;
  const pal = expandPalette(colors);
  const base = paletteColor(pal, 0);
  const ringCount = Math.min(13, 4 + Math.round(complexity * 0.8));
  const maxRadius = pitch * (0.34 + density * 0.66);
  const lines: string[] = [`<rect width="${n(tileSize)}" height="${n(tileSize)}" fill="${base}"/>`];

  for (const cell of tileCellsOf(pitch)) {
    const checker = (cell.row + cell.column) % 2;
    const cellLeft = cell.column * pitch;
    const cellTop = cell.row * pitch;
    // Alternate between the top-left and bottom-right corners of each cell.
    const anchorX = checker === 0 ? cellLeft : cellLeft + pitch;
    const anchorY = checker === 0 ? cellTop : cellTop + pitch;
    const sx: 1 | -1 = checker === 0 ? 1 : -1;
    const sy: 1 | -1 = checker === 0 ? 1 : -1;
    for (let ring = ringCount; ring >= 1; ring -= 1) {
      const radius = maxRadius * (ring / ringCount);
      const colorIndex = 1 + ((ring + checker) % (pal.length - 1));
      lines.push(
        quarterWedge(anchorX, anchorY, radius, sx, sy, ` fill="${paletteColor(pal, colorIndex)}"`),
      );
    }
  }

  return {
    defs: [tileMarkup(patternId, tileSize, rotation, lines)],
    body: [tileRectMarkup(width, height, patternId)],
    patternId,
    tileSize,
  };
}

/* -------------------------------------------------------------------------- */
/* Bauhaus — bold flat compositions in a 2×2 modular grid                      */
/* -------------------------------------------------------------------------- */

function renderBauhausFamily(
  config: PatternConfig,
  random: SeededRandom,
  suffix: string,
): PatternLayers {
  const { width, height, colors, density, complexity, rotation } = config;
  const { pitch, tileSize } = patternGeometry(config);
  const patternId = `pattern-bauhaus-tile-${suffix}`;
  const pal = expandPalette(colors);
  const ink = darkestOf(pal);
  const lines: string[] = [];
  const size = pitch * (0.62 + density * 0.36);
  const strokeWidth = Math.max(1, pitch * 0.028);

  for (const cell of tileCellsOf(pitch)) {
    const x = cell.column * pitch;
    const y = cell.row * pitch;
    const motif = random.int(0, 5);
    const first = paletteColor(pal, random.int(0, pal.length - 1));
    const second = paletteColor(pal, random.int(0, pal.length - 1) + 1);
    const third = paletteColor(pal, random.int(0, pal.length - 1) + 2);
    const cx = cell.cx;
    const cy = cell.cy;

    switch (motif) {
      case 0: {
        // Quarter disc anchored to the top-left corner with a contrasting bar.
        lines.push(quarterWedge(x, y, size * 0.92, 1, 1, ` fill="${first}"`));
        lines.push(
          `<rect x="${n(x + pitch * 0.45)}" y="${n(y + pitch * 0.74)}" width="${n(size * 0.5)}" height="${n(pitch * 0.13)}" fill="${second}"/>`,
        );
        break;
      }
      case 1: {
        // Diagonal split into two flat triangles plus a floating ring.
        lines.push(
          `<polygon points="${n(x)},${n(y)} ${n(x)},${n(y + size)} ${n(x + size)},${n(y + size)}" fill="${first}"/>`,
        );
        lines.push(
          `<polygon points="${n(x + pitch)},${n(y)} ${n(x + pitch)},${n(y + size)} ${n(x + pitch - size)},${n(y + size)}" fill="${second}"/>`,
        );
        lines.push(
          `<circle cx="${n(x + pitch * 0.68)}" cy="${n(y + pitch * 0.3)}" r="${n(pitch * 0.11)}" fill="${third}" stroke="${ink}" stroke-width="${n(strokeWidth)}"/>`,
        );
        break;
      }
      case 2: {
        // Sun and block.
        lines.push(
          `<circle cx="${n(cx + pitch * 0.16)}" cy="${n(cy - pitch * 0.14)}" r="${n(size * 0.24)}" fill="${first}"/>`,
        );
        lines.push(
          `<rect x="${n(x + pitch * 0.14)}" y="${n(y + pitch * 0.48)}" width="${n(pitch * 0.3)}" height="${n(pitch * 0.38)}" fill="${second}"/>`,
        );
        lines.push(
          `<rect x="${n(x + pitch * 0.54)}" y="${n(y + pitch * 0.56)}" width="${n(pitch * 0.34)}" height="${n(pitch * 0.12)}" fill="${third}" stroke="${ink}" stroke-width="${n(strokeWidth)}"/>`,
        );
        break;
      }
      case 3: {
        // Arch built from a rectangle and a circle in the same colour.
        lines.push(
          `<circle cx="${n(cx)}" cy="${n(y + size * 0.42)}" r="${n(size * 0.3)}" fill="${first}"/>`,
        );
        lines.push(
          `<rect x="${n(cx - size * 0.3)}" y="${n(y + size * 0.42)}" width="${n(size * 0.6)}" height="${n(size * 0.44)}" fill="${first}"/>`,
        );
        lines.push(
          `<circle cx="${n(cx)}" cy="${n(y + size * 0.42)}" r="${n(size * 0.13)}" fill="${second}"/>`,
        );
        break;
      }
      case 4: {
        // Three bold bars with a counter-accent square.
        const barWidth = size * 0.2;
        for (let bar = 0; bar < 3; bar += 1) {
          lines.push(
            `<rect x="${n(x + pitch * 0.16 + bar * size * 0.28)}" y="${n(y + pitch * 0.16)}" width="${n(barWidth)}" height="${n(size * 0.62)}" fill="${bar % 2 === 0 ? first : second}"/>`,
          );
        }
        lines.push(
          `<rect x="${n(x + pitch * 0.62)}" y="${n(y + pitch * 0.66)}" width="${n(pitch * 0.16)}" height="${n(pitch * 0.16)}" fill="${third}" stroke="${ink}" stroke-width="${n(strokeWidth)}"/>`,
        );
        break;
      }
      default: {
        // Nested quarter rings from the bottom-right corner.
        lines.push(quarterWedge(x + pitch, y + pitch, size * 0.95, -1, -1, ` fill="${first}"`));
        lines.push(quarterWedge(x + pitch, y + pitch, size * 0.62, -1, -1, ` fill="${second}"`));
        lines.push(quarterWedge(x + pitch, y + pitch, size * 0.32, -1, -1, ` fill="${third}"`));
        break;
      }
    }

    if (complexity >= 7) {
      // Extra geometric echo for detailed compositions.
      lines.push(
        `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(pitch * 0.06)}" fill="${ink}" opacity="0.85"/>`,
      );
    }
  }

  return {
    defs: [tileMarkup(patternId, tileSize, rotation, lines)],
    body: [tileRectMarkup(width, height, patternId)],
    patternId,
    tileSize,
  };
}

/* -------------------------------------------------------------------------- */
/* Islamic geometry inspired — girih stars and interlaced lattices             */
/* -------------------------------------------------------------------------- */

function renderIslamicFamily(
  config: PatternConfig,
  _random: SeededRandom,
  suffix: string,
): PatternLayers {
  const { width, height, colors, density, complexity, rotation } = config;
  const { pitch, tileSize } = patternGeometry(config);
  const patternId = `pattern-islamic-tile-${suffix}`;
  const pal = expandPalette(colors);
  const line = paletteColor(pal, 0);
  const accent = paletteColor(pal, 1);
  const soft = lightenColor(paletteColor(pal, 2), 0.14);
  const radius = pitch * (0.28 + density * 0.18);
  const strokeMain = Math.max(0.8, pitch * 0.022);
  const strokeFine = Math.max(0.6, pitch * 0.014);
  const lines: string[] = [];

  // Underlying girih lattice: lines through every cell centre in both axes.
  for (let row = 0; row < TILE_CELLS; row += 1) {
    const y = (row + 0.5) * pitch;
    lines.push(
      `<line x1="0" y1="${n(y)}" x2="${n(tileSize)}" y2="${n(y)}" stroke="${line}" stroke-opacity="0.28" stroke-width="${n(strokeFine)}"/>`,
    );
  }
  for (let column = 0; column < TILE_CELLS; column += 1) {
    const x = (column + 0.5) * pitch;
    lines.push(
      `<line x1="${n(x)}" y1="0" x2="${n(x)}" y2="${n(tileSize)}" stroke="${line}" stroke-opacity="0.28" stroke-width="${n(strokeFine)}"/>`,
    );
  }

  // Small diamond nodes at cell corners; the four quarters meet across tile seams.
  for (let row = 0; row <= TILE_CELLS; row += 1) {
    for (let column = 0; column <= TILE_CELLS; column += 1) {
      const px = column * pitch;
      const py = row * pitch;
      const node = pitch * 0.055;
      lines.push(
        `<rect x="${n(px - node)}" y="${n(py - node)}" width="${n(node * 2)}" height="${n(node * 2)}" fill="${accent}" opacity="0.55" transform="rotate(45 ${n(px)} ${n(py)})"/>`,
      );
    }
  }

  const nestedLayers = complexity >= 8 ? 2 : complexity >= 5 ? 1 : 0;

  for (const cell of tileCellsOf(pitch)) {
    // Outer octagon.
    lines.push(
      `<polygon points="${polygonPoints(cell.cx, cell.cy, radius, 8, Math.PI / 8)}" fill="none" stroke="${line}" stroke-opacity="0.88" stroke-width="${n(strokeMain)}"/>`,
    );
    // Eight-point star: two overlapping squares.
    const starRadius = radius * 0.82;
    lines.push(
      `<polygon points="${polygonPoints(cell.cx, cell.cy, starRadius, 4, -Math.PI / 4)}" fill="none" stroke="${accent}" stroke-opacity="0.9" stroke-width="${n(strokeMain)}"/>`,
      `<polygon points="${polygonPoints(cell.cx, cell.cy, starRadius, 4, 0)}" fill="none" stroke="${accent}" stroke-opacity="0.9" stroke-width="${n(strokeMain)}"/>`,
    );
    // Soft translucent core plus concentric fine octagons for intricate variants.
    lines.push(
      `<polygon points="${polygonPoints(cell.cx, cell.cy, radius * 0.42, 8, Math.PI / 8)}" fill="${soft}" fill-opacity="0.22" stroke="${line}" stroke-opacity="0.6" stroke-width="${n(strokeFine)}"/>`,
    );
    for (let layer = 1; layer <= nestedLayers; layer += 1) {
      const innerRadius = radius * (0.42 - layer * 0.1);
      lines.push(
        `<polygon points="${polygonPoints(cell.cx, cell.cy, Math.max(innerRadius, radius * 0.14), 8, Math.PI / 8 + layer * 0.39)}" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="${n(strokeFine)}"/>`,
      );
    }
    lines.push(
      `<circle cx="${n(cell.cx)}" cy="${n(cell.cy)}" r="${n(Math.max(1, radius * 0.075))}" fill="${line}"/>`,
    );
  }

  return {
    defs: [tileMarkup(patternId, tileSize, rotation, lines)],
    body: [tileRectMarkup(width, height, patternId)],
    patternId,
    tileSize,
  };
}

/* -------------------------------------------------------------------------- */
/* Retro — rainbow scalloped arches and daisies                                */
/* -------------------------------------------------------------------------- */

function renderRetroFamily(
  config: PatternConfig,
  random: SeededRandom,
  suffix: string,
): PatternLayers {
  const { width, height, colors, density, complexity, rotation } = config;
  const { pitch, tileSize } = patternGeometry(config);
  const patternId = `pattern-retro-tile-${suffix}`;
  const pal = expandPalette(colors);
  const lines: string[] = [];
  const arcCount = Math.max(2, Math.min(6, 2 + Math.round(complexity * 0.5)));
  const maxRadius = pitch * (0.52 + density * 0.38);
  const arcWidth = Math.max(2, pitch * 0.068);
  const flowerRadius = pitch * (0.045 + density * 0.045);

  for (const cell of tileCellsOf(pitch)) {
    const anchorX = cell.column * pitch;
    const anchorY = (cell.row + 1) * pitch;
    for (let arc = arcCount; arc >= 1; arc -= 1) {
      const radius = maxRadius * (arc / arcCount);
      const color = paletteColor(pal, arc + cell.row + cell.column);
      lines.push(
        `<path d="${quarterArc(anchorX, anchorY, radius, 1, -1)}" fill="none" stroke="${color}" stroke-width="${n(arcWidth)}" stroke-linecap="round"/>`,
      );
    }

    // Daisy in the open corner of the cell.
    const flowerX = cell.column * pitch + pitch * 0.74;
    const flowerY = cell.row * pitch + pitch * 0.26;
    const petals = 5 + (Math.round(complexity) % 3);
    const phase = random.float(0, Math.PI * 2);
    for (let petal = 0; petal < petals; petal += 1) {
      const angle = phase + (petal / petals) * Math.PI * 2;
      lines.push(
        `<circle cx="${n(flowerX + Math.cos(angle) * flowerRadius * 1.15)}" cy="${n(flowerY + Math.sin(angle) * flowerRadius * 1.15)}" r="${n(flowerRadius)}" fill="${paletteColor(pal, petal + 1)}"/>`,
      );
    }
    lines.push(
      `<circle cx="${n(flowerX)}" cy="${n(flowerY)}" r="${n(flowerRadius * 0.62)}" fill="${paletteColor(pal, 0)}"/>`,
    );
  }

  return {
    defs: [tileMarkup(patternId, tileSize, rotation, lines)],
    body: [tileRectMarkup(width, height, patternId)],
    patternId,
    tileSize,
  };
}

/* -------------------------------------------------------------------------- */
/* Memphis — playful confetti squiggles, zigzags and shapes                    */
/* -------------------------------------------------------------------------- */

function renderMemphisFamily(
  config: PatternConfig,
  random: SeededRandom,
  suffix: string,
): PatternLayers {
  const { width, height, colors, density, complexity, rotation } = config;
  const { pitch, tileSize } = patternGeometry(config);
  const patternId = `pattern-memphis-tile-${suffix}`;
  const pal = expandPalette(colors);
  const ink = darkestOf(pal);
  const lines: string[] = [];
  const motifCount = Math.max(1, Math.min(4, 1 + Math.round(complexity * 0.42)));
  const unit = pitch * (0.13 + density * 0.14);
  const stroke = Math.max(1.4, unit * 0.22);
  const margin = unit * 1.15;

  for (const cell of tileCellsOf(pitch)) {
    const cellLeft = cell.column * pitch;
    const cellTop = cell.row * pitch;
    const motifOrder = random.shuffle([0, 1, 2, 3, 4, 5]);
    for (let slot = 0; slot < motifCount; slot += 1) {
      const type = motifOrder[slot] ?? 0;
      const cx = cellLeft + pitch * random.float(0.28, 0.72);
      const cy = cellTop + pitch * random.float(0.3, 0.7);
      const angle = random.int(0, 11) * 30;
      const primary = paletteColor(pal, random.int(0, pal.length - 1));
      const secondary = paletteColor(pal, random.int(0, pal.length - 1) + 1);
      const safeCx = Math.min(cellLeft + pitch - margin, Math.max(cellLeft + margin, cx));
      const safeCy = Math.min(cellTop + pitch - margin, Math.max(cellTop + margin, cy));
      const wrap = (markup: string) =>
        `<g transform="rotate(${angle} ${n(safeCx)} ${n(safeCy)})">${markup}</g>`;

      switch (type) {
        case 0: {
          // Squiggle.
          const points: Point[] = [];
          for (let sample = 0; sample <= 4; sample += 1) {
            points.push({
              x: safeCx - unit + (sample / 4) * unit * 2,
              y: safeCy + (sample % 2 === 0 ? -1 : 1) * unit * 0.45,
            });
          }
          lines.push(
            wrap(
              `<path d="${openCatmullRomPath(points)}" fill="none" stroke="${primary}" stroke-width="${n(stroke)}" stroke-linecap="round"/>`,
            ),
          );
          break;
        }
        case 1: {
          // Zigzag.
          const zig: string[] = [];
          for (let sample = 0; sample <= 4; sample += 1) {
            zig.push(
              `${n(safeCx - unit + (sample / 4) * unit * 2)} ${n(safeCy + (sample % 2 === 0 ? -1 : 1) * unit * 0.5)}`,
            );
          }
          lines.push(
            wrap(
              `<polyline points="${zig.join(" ")}" fill="none" stroke="${secondary}" stroke-width="${n(stroke)}" stroke-linecap="round" stroke-linejoin="round"/>`,
            ),
          );
          break;
        }
        case 2: {
          // Ring with a dot.
          lines.push(
            wrap(
              `<circle cx="${n(safeCx)}" cy="${n(safeCy)}" r="${n(unit * 0.58)}" fill="none" stroke="${ink}" stroke-width="${n(stroke * 0.85)}"/><circle cx="${n(safeCx)}" cy="${n(safeCy)}" r="${n(unit * 0.2)}" fill="${primary}"/>`,
            ),
          );
          break;
        }
        case 3: {
          // Bold triangle.
          lines.push(
            wrap(
              `<polygon points="${polygonPoints(safeCx, safeCy, unit * 0.68, 3, -Math.PI / 2)}" fill="${primary}" stroke="${ink}" stroke-width="${n(stroke * 0.6)}" stroke-linejoin="round"/>`,
            ),
          );
          break;
        }
        case 4: {
          // Plus sign.
          lines.push(
            wrap(
              `<path d="M${n(safeCx - unit * 0.55)} ${n(safeCy)} H${n(safeCx + unit * 0.55)} M${n(safeCx)} ${n(safeCy - unit * 0.55)} V${n(safeCy + unit * 0.55)}" stroke="${primary}" stroke-width="${n(stroke)}" stroke-linecap="round"/>`,
            ),
          );
          break;
        }
        default: {
          // Confetti dot trio.
          lines.push(
            wrap(
              `<circle cx="${n(safeCx - unit * 0.42)}" cy="${n(safeCy + unit * 0.2)}" r="${n(unit * 0.18)}" fill="${primary}"/><circle cx="${n(safeCx + unit * 0.08)}" cy="${n(safeCy - unit * 0.34)}" r="${n(unit * 0.14)}" fill="${secondary}"/><circle cx="${n(safeCx + unit * 0.46)}" cy="${n(safeCy + unit * 0.26)}" r="${n(unit * 0.12)}" fill="${ink}"/>`,
            ),
          );
          break;
        }
      }
    }
  }

  return {
    defs: [tileMarkup(patternId, tileSize, rotation, lines)],
    body: [tileRectMarkup(width, height, patternId)],
    patternId,
    tileSize,
  };
}

/* -------------------------------------------------------------------------- */
/* Dispatcher                                                                  */
/* -------------------------------------------------------------------------- */

export function renderFamilyLayers(
  config: PatternConfig,
  random: SeededRandom,
  suffix: string,
): PatternLayers {
  switch (config.family) {
    case "minimal":
      return renderMinimalFamily(config, random, suffix);
    case "organic":
      return renderOrganicFamily(config, random, suffix);
    case "op-art":
      return renderOpArtFamily(config, random, suffix);
    case "bauhaus":
      return renderBauhausFamily(config, random, suffix);
    case "islamic":
      return renderIslamicFamily(config, random, suffix);
    case "retro":
      return renderRetroFamily(config, random, suffix);
    case "memphis":
      return renderMemphisFamily(config, random, suffix);
    case "geometric":
      return renderMinimalFamily(config, random, suffix);
  }
}
