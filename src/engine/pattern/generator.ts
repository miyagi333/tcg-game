import { darkenColor, lightenColor } from "@/engine/color";
import { paletteColor } from "@/engine/palette";
import { createRandom, hashSeed, type SeededRandom } from "@/engine/random";
import {
  glowFilterDef,
  linearGradientDef,
  radialGradientDef,
  sparklePath,
  textureFilterDef,
} from "@/engine/style-kit";
import { formatNumber, renderSvgDocument, seedSuffix } from "@/engine/svg";
import { defineGenerator, type GenerationResult } from "@/engine/types";

import { patternConfigSchema, type PatternConfig, type PatternShape } from "./schema";
import { patternGeometry, renderFamilyLayers, type PatternLayers } from "./families";

const PATTERN_ID = "pattern" as const;
const TILE_CELLS = 2;

const n = formatNumber;

interface LegacyLayers {
  readonly defs: string[];
  readonly body: string[];
}

interface Cell {
  readonly row: number;
  readonly column: number;
  readonly index: number;
  readonly cx: number;
  readonly cy: number;
}

function tileCells(spacing: number): Cell[] {
  const result: Cell[] = [];
  for (let row = 0; row < TILE_CELLS; row += 1) {
    for (let column = 0; column < TILE_CELLS; column += 1) {
      result.push({
        row,
        column,
        index: row * TILE_CELLS + column,
        cx: (column + 0.5) * spacing,
        cy: (row + 0.5) * spacing,
      });
    }
  }
  return result;
}

/** Regular polygon points around (cx, cy); `startAngle` in radians. */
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
    points.push(
      `${formatNumber(cx + Math.cos(angle) * radius)},${formatNumber(cy + Math.sin(angle) * radius)}`,
    );
  }
  return points.join(" ");
}

function shapeMarkup(
  shape: PatternShape,
  cx: number,
  cy: number,
  radius: number,
  rotation: number,
  attrs: string,
): string {
  const centerX = formatNumber(cx);
  const centerY = formatNumber(cy);
  const r = formatNumber(radius);
  const needsTransform = shape !== "circle" && rotation % 360 !== 0;
  const transform = needsTransform
    ? ` transform="rotate(${formatNumber(rotation % 360)} ${centerX} ${centerY})"`
    : "";

  switch (shape) {
    case "circle":
      return `<circle cx="${centerX}" cy="${centerY}" r="${r}"${attrs}${transform}/>`;
    case "square":
      return `<rect x="${formatNumber(cx - radius)}" y="${formatNumber(cy - radius)}" width="${formatNumber(radius * 2)}" height="${formatNumber(radius * 2)}"${attrs}${transform}/>`;
    case "triangle":
      return `<polygon points="${polygonPoints(cx, cy, radius, 3, -Math.PI / 2)}"${attrs}${transform}/>`;
    case "diamond":
      return `<polygon points="${polygonPoints(cx, cy, radius, 4, -Math.PI / 2)}"${attrs}${transform}/>`;
    case "hexagon":
      return `<polygon points="${polygonPoints(cx, cy, radius, 6, -Math.PI / 2)}"${attrs}${transform}/>`;
  }
}

function patternOpen(id: string, tileSize: number): string {
  return `<pattern id="${id}" width="${n(tileSize)}" height="${n(tileSize)}" patternUnits="userSpaceOnUse">`;
}

function tileRectMarkup(width: number, height: number, patternId: string): string {
  return `<rect width="${width}" height="${height}" fill="url(#${patternId})"/>`;
}

function paletteGradientId(index: number, suffix: string): string {
  return `pattern-fill-${index}-${suffix}`;
}

function colorGradients(
  config: PatternConfig,
  suffix: string,
): {
  defs: string[];
  fills: string[];
} {
  const { colors } = config;
  if (colors.length === 1) {
    return { defs: [], fills: [paletteColor(colors, 0)] };
  }
  const defs = colors.map((color, index) =>
    linearGradientDef({
      id: paletteGradientId(index, suffix),
      x1: 0.15,
      y1: 0,
      x2: 0.85,
      y2: 1,
      stops: [
        { offset: 0, color: lightenColor(color, 0.34) },
        { offset: 0.55, color },
        { offset: 1, color: darkenColor(color, 0.14) },
      ],
    }),
  );
  return {
    defs,
    fills: colors.map((_, index) => `url(#${paletteGradientId(index, suffix)})`),
  };
}

/* -------------------------------------------------------------------------- */
/* Style renderers                                                             */
/* -------------------------------------------------------------------------- */

function renderMinimal(config: PatternConfig, random: SeededRandom, suffix: string): LegacyLayers {
  const { width, height, colors, shape, spacing, density, rotation } = config;
  const tileSize = spacing * TILE_CELLS;
  const radius = spacing * density * 0.33;
  const cellMarkup: string[] = [];

  for (const cell of tileCells(spacing)) {
    const color = random.pick(colors);
    cellMarkup.push(
      `  ${shapeMarkup(shape, cell.cx, cell.cy, radius, rotation, ` fill="${color}"`)}`,
    );
  }

  const patternId = `pattern-tile-${suffix}`;
  const definition = [patternOpen(patternId, tileSize), ...cellMarkup, "</pattern>"].join("\n");
  return {
    defs: [definition],
    body: [tileRectMarkup(width, height, patternId)],
  };
}

function renderVibrant(config: PatternConfig, random: SeededRandom, suffix: string): LegacyLayers {
  const { width, height, colors, shape, spacing, density, rotation, seed, background } = config;
  const tileSize = spacing * TILE_CELLS;
  const baseRadius = spacing * density * 0.33;
  const { defs, fills } = colorGradients(config, suffix);
  const cA = paletteColor(colors, 0);
  const cB = paletteColor(colors, 1);
  const tile: string[] = [];

  // A faint white veil keeps the tile crisp without hiding the canvas colour.
  tile.push(
    `  <rect width="${n(tileSize)}" height="${n(tileSize)}" fill="#ffffff" opacity="0.24"/>`,
  );
  tile.push(
    `  <line x1="0" y1="0" x2="${n(tileSize)}" y2="${n(tileSize)}" stroke="${lightenColor(cA, 0.42)}" stroke-opacity="0.24" stroke-width="0.9"/>`,
    `  <line x1="${n(tileSize)}" y1="0" x2="0" y2="${n(tileSize)}" stroke="${lightenColor(cB, 0.36)}" stroke-opacity="0.22" stroke-width="0.9"/>`,
  );

  for (const cell of tileCells(spacing)) {
    const colorIndex = random.int(0, colors.length - 1);
    const color = paletteColor(colors, colorIndex);
    const radius = baseRadius * random.float(0.86, 1.06);
    const fill = fills[colorIndex] ?? color;
    tile.push(
      `  ${shapeMarkup(shape, cell.cx, cell.cy, radius, rotation, ` fill="${fill}" stroke="${lightenColor(color, 0.62)}" stroke-opacity="0.5" stroke-width="${n(Math.max(0.8, radius * 0.09))}"`)}`,
    );
    // Rotated square accent tucked beside each shape for visual rhythm.
    const accent = spacing * 0.085;
    const accentX = cell.cx + spacing * 0.25;
    const accentY = cell.cy + spacing * 0.25;
    tile.push(
      `  <rect x="${n(accentX - accent / 2)}" y="${n(accentY - accent / 2)}" width="${n(accent)}" height="${n(accent)}" rx="${n(accent * 0.2)}" fill="${paletteColor(colors, colorIndex + 1)}" opacity="0.82" transform="rotate(${n(45 + rotation)} ${n(accentX)} ${n(accentY)})"/>`,
    );
  }

  const patternId = `pattern-tile-${suffix}`;
  defs.unshift([patternOpen(patternId, tileSize), ...tile, "</pattern>"].join("\n"));

  const spotId = `pattern-spot-${suffix}`;
  defs.push(
    radialGradientDef({
      id: spotId,
      cx: 0.5,
      cy: 0.36,
      r: 0.72,
      stops: [
        { offset: 0, color: "#ffffff", opacity: 0.4 },
        { offset: 0.55, color: "#ffffff", opacity: 0.08 },
        { offset: 1, color: "#ffffff", opacity: 0 },
      ],
    }),
  );

  const grainId = `pattern-grain-${suffix}`;
  defs.push(
    textureFilterDef(grainId, hashSeed(`${seed}:pattern-vibrant`), {
      frequency: 0.9,
      strength: 0.2,
    }),
  );

  const body: string[] = [];
  if (background) {
    body.push(`<rect width="${width}" height="${height}" fill="${background}"/>`);
  }
  body.push(
    `<g filter="url(#${grainId})">`,
    `  ${tileRectMarkup(width, height, patternId)}`,
    `  <rect width="${width}" height="${height}" fill="url(#${spotId})"/>`,
    "</g>",
  );

  return { defs, body };
}

function renderFuturistic(
  config: PatternConfig,
  random: SeededRandom,
  suffix: string,
): LegacyLayers {
  const { width, height, colors, shape, spacing, density, rotation, background } = config;
  const tileSize = spacing * TILE_CELLS;
  const baseRadius = spacing * density * 0.33;
  const unit = Math.min(width, height);
  const { defs, fills } = colorGradients(config, suffix);
  const cA = paletteColor(colors, 0);
  const cC = paletteColor(colors, 2);
  const accent = lightenColor(cA, 0.32);
  const tile: string[] = [];

  const glowId = `pattern-glow-${suffix}`;
  defs.push(glowFilterDef(glowId, Math.max(2, spacing * 0.06), 0.7));

  // Crosshair lattice at cell boundaries.
  tile.push(
    `  <line x1="${n(tileSize / 2)}" y1="0" x2="${n(tileSize / 2)}" y2="${n(tileSize)}" stroke="${accent}" stroke-opacity="0.2" stroke-width="0.9"/>`,
    `  <line x1="0" y1="${n(tileSize / 2)}" x2="${n(tileSize)}" y2="${n(tileSize / 2)}" stroke="${accent}" stroke-opacity="0.2" stroke-width="0.9"/>`,
  );

  for (const cell of tileCells(spacing)) {
    const colorIndex = random.int(0, colors.length - 1);
    const color = paletteColor(colors, colorIndex);
    const radius = baseRadius * random.float(0.82, 1.02);
    const fill = fills[colorIndex] ?? color;

    // HUD ring around each primary shape.
    tile.push(
      `  <circle cx="${n(cell.cx)}" cy="${n(cell.cy)}" r="${n(radius * 1.42)}" fill="none" stroke="${accent}" stroke-opacity="0.34" stroke-width="${n(Math.max(0.8, radius * 0.075))}" stroke-dasharray="${n(radius * 0.24)} ${n(radius * 0.18)}"/>`,
    );
    tile.push(
      `  ${shapeMarkup(shape, cell.cx, cell.cy, radius, rotation, ` fill="${fill}" filter="url(#${glowId})" stroke="${lightenColor(color, 0.5)}" stroke-opacity="0.65" stroke-width="${n(Math.max(0.7, radius * 0.06))}"`)}`,
    );

    // Corner tick marks.
    const tick = spacing * 0.11;
    const cornerX = cell.column * spacing;
    const cornerY = cell.row * spacing;
    tile.push(
      `  <line x1="${n(cornerX)}" y1="${n(cornerY + tick)}" x2="${n(cornerX)}" y2="${n(cornerY)}" stroke="${accent}" stroke-opacity="0.7" stroke-width="1.4"/>`,
      `  <line x1="${n(cornerX)}" y1="${n(cornerY)}" x2="${n(cornerX + tick)}" y2="${n(cornerY)}" stroke="${accent}" stroke-opacity="0.7" stroke-width="1.4"/>`,
    );
  }

  const patternId = `pattern-tile-${suffix}`;
  defs.unshift([patternOpen(patternId, tileSize), ...tile, "</pattern>"].join("\n"));

  const gridId = `pattern-grid-${suffix}`;
  const pitch = Math.max(36, unit * 0.075);
  defs.push(
    `<pattern id="${gridId}" width="${n(pitch)}" height="${n(pitch)}" patternUnits="userSpaceOnUse">`,
    `  <line x1="0" y1="0" x2="${n(pitch)}" y2="0" stroke="${cA}" stroke-opacity="0.14" stroke-width="1"/>`,
    `  <line x1="0" y1="0" x2="0" y2="${n(pitch)}" stroke="${cA}" stroke-opacity="0.14" stroke-width="1"/>`,
    "</pattern>",
  );

  const scanId = `pattern-scan-${suffix}`;
  defs.push(
    `<pattern id="${scanId}" width="4" height="6" patternUnits="userSpaceOnUse">`,
    `  <line x1="0" y1="2" x2="4" y2="2" stroke="#000000" stroke-opacity="0.22" stroke-width="1.6"/>`,
    "</pattern>",
  );

  const vignetteId = `pattern-vignette-${suffix}`;
  defs.push(
    radialGradientDef({
      id: vignetteId,
      cx: 0.5,
      cy: 0.45,
      r: 0.72,
      stops: [
        { offset: 0, color: "#040614", opacity: 0 },
        { offset: 0.6, color: "#040614", opacity: 0.18 },
        { offset: 1, color: "#040614", opacity: 0.7 },
      ],
    }),
  );

  const body: string[] = [];
  if (background) {
    body.push(`<rect width="${width}" height="${height}" fill="${background}"/>`);
  }
  body.push(
    tileRectMarkup(width, height, patternId),
    `<rect width="${width}" height="${height}" fill="url(#${gridId})" opacity="0.5"/>`,
    `<rect width="${width}" height="${height}" fill="url(#${scanId})" opacity="0.4"/>`,
    `<rect width="${width}" height="${height}" fill="url(#${vignetteId})"/>`,
  );

  // HUD corner brackets.
  const inset = unit * 0.055;
  const arm = unit * 0.075;
  const corners = [
    { x: inset, y: inset, sx: 1, sy: 1 },
    { x: width - inset, y: inset, sx: -1, sy: 1 },
    { x: inset, y: height - inset, sx: 1, sy: -1 },
    { x: width - inset, y: height - inset, sx: -1, sy: -1 },
  ];
  for (const corner of corners) {
    body.push(
      `<line x1="${n(corner.x)}" y1="${n(corner.y)}" x2="${n(corner.x + arm * corner.sx)}" y2="${n(corner.y)}" stroke="${accent}" stroke-opacity="0.55" stroke-width="${n(unit * 0.0018)}"/>`,
      `<line x1="${n(corner.x)}" y1="${n(corner.y)}" x2="${n(corner.x)}" y2="${n(corner.y + arm * corner.sy)}" stroke="${accent}" stroke-opacity="0.55" stroke-width="${n(unit * 0.0018)}"/>`,
    );
  }
  // A few distant stars for depth.
  for (let index = 0; index < 8; index += 1) {
    body.push(
      `<circle cx="${n(width * random.float(0.05, 0.95))}" cy="${n(height * random.float(0.05, 0.95))}" r="${n(unit * random.float(0.002, 0.004))}" fill="${index % 2 === 0 ? "#ffffff" : cC}" opacity="${n(random.float(0.35, 0.8))}"/>`,
    );
  }

  return { defs, body };
}

function renderOrganic(config: PatternConfig, random: SeededRandom, suffix: string): LegacyLayers {
  const { width, height, colors, shape, spacing, density, rotation, seed, background } = config;
  const tileSize = spacing * TILE_CELLS;
  const baseRadius = spacing * density * 0.33;
  const defs: string[] = [];

  const fills: string[] = [];
  colors.forEach((color, index) => {
    const id = paletteGradientId(index, suffix);
    defs.push(
      radialGradientDef({
        id,
        cx: 0.4,
        cy: 0.34,
        r: 0.78,
        stops: [
          { offset: 0, color: lightenColor(color, 0.42) },
          { offset: 0.55, color },
          { offset: 1, color: darkenColor(color, 0.15) },
        ],
      }),
    );
    fills.push(`url(#${id})`);
  });

  const cA = paletteColor(colors, 0);
  const cB = paletteColor(colors, 1);
  const tile: string[] = [
    `  <rect width="${n(tileSize)}" height="${n(tileSize)}" fill="#ffffff" opacity="0.16"/>`,
  ];

  // Flowing vines weaving between the cells.
  tile.push(
    `  <path d="M0 ${n(spacing * 0.72)} C${n(spacing * 0.5)} ${n(spacing * 0.45)}, ${n(spacing * 0.5)} ${n(spacing * 0.98)}, ${n(tileSize)} ${n(spacing * 0.68)}" fill="none" stroke="${lightenColor(cA, 0.35)}" stroke-opacity="0.26" stroke-width="${n(Math.max(1, spacing * 0.018))}" stroke-linecap="round"/>`,
    `  <path d="M${n(spacing * 0.28)} 0 C${n(spacing * 0.06)} ${n(spacing * 0.5)}, ${n(spacing * 0.52)} ${n(spacing * 0.6)}, ${n(spacing * 0.32)} ${n(tileSize)}" fill="none" stroke="${lightenColor(cB, 0.3)}" stroke-opacity="0.24" stroke-width="${n(Math.max(1, spacing * 0.018))}" stroke-linecap="round"/>`,
  );

  for (const cell of tileCells(spacing)) {
    const colorIndex = random.int(0, colors.length - 1);
    const color = paletteColor(colors, colorIndex);
    const radius = baseRadius * random.float(0.84, 1.08);
    tile.push(
      `  ${shapeMarkup(shape, cell.cx, cell.cy, radius, rotation, ` fill="${fills[colorIndex] ?? color}" stroke="${lightenColor(color, 0.55)}" stroke-opacity="0.42" stroke-width="${n(Math.max(0.7, radius * 0.07))}"`)}`,
    );

    // Seed dots beside each shape.
    for (let seedIndex = 0; seedIndex < 2; seedIndex += 1) {
      const angle = random.float(0, Math.PI * 2);
      const distance = radius * random.float(1.45, 1.8);
      tile.push(
        `  <circle cx="${n(cell.cx + Math.cos(angle) * distance)}" cy="${n(cell.cy + Math.sin(angle) * distance)}" r="${n(spacing * random.float(0.022, 0.04))}" fill="${paletteColor(colors, colorIndex + seedIndex + 1)}" opacity="${n(random.float(0.5, 0.8))}"/>`,
      );
    }
  }

  const patternId = `pattern-tile-${suffix}`;
  defs.unshift([patternOpen(patternId, tileSize), ...tile, "</pattern>"].join("\n"));

  const washId = `pattern-wash-${suffix}`;
  defs.push(
    radialGradientDef({
      id: washId,
      cx: 0.48,
      cy: 0.4,
      r: 0.74,
      stops: [
        { offset: 0, color: lightenColor(paletteColor(colors, 0), 0.72), opacity: 0.34 },
        { offset: 0.6, color: lightenColor(paletteColor(colors, 1), 0.6), opacity: 0.12 },
        { offset: 1, color: "#ffffff", opacity: 0 },
      ],
    }),
  );

  const grainId = `pattern-grain-${suffix}`;
  defs.push(
    textureFilterDef(grainId, hashSeed(`${seed}:pattern-organic`), {
      frequency: 0.84,
      strength: 0.24,
    }),
  );

  const body: string[] = [];
  if (background) {
    body.push(`<rect width="${width}" height="${height}" fill="${background}"/>`);
  }
  body.push(
    `<g filter="url(#${grainId})">`,
    `  ${tileRectMarkup(width, height, patternId)}`,
    `  <rect width="${width}" height="${height}" fill="url(#${washId})"/>`,
    "</g>",
  );

  return { defs, body };
}

function renderRetro(config: PatternConfig, random: SeededRandom, suffix: string): LegacyLayers {
  const { width, height, colors, shape, spacing, density, rotation, seed, background } = config;
  const tileSize = spacing * TILE_CELLS;
  const baseRadius = spacing * density * 0.33;
  const defs: string[] = [];
  const fills: string[] = colors.map((color, index) => {
    if (colors.length === 1) {
      return color;
    }
    defs.push(
      linearGradientDef({
        id: paletteGradientId(index, suffix),
        x1: 0.2,
        y1: 0,
        x2: 0.8,
        y2: 1,
        stops: [
          { offset: 0, color: lightenColor(color, 0.22) },
          { offset: 0.6, color },
          { offset: 1, color: darkenColor(color, 0.08) },
        ],
      }),
    );
    return `url(#${paletteGradientId(index, suffix)})`;
  });
  const ink = "#241f1c";
  const cream = lightenColor(paletteColor(colors, 1), 0.72);
  const orange = paletteColor(colors, 0);
  const tile: string[] = [];

  // Bold diagonal ribbons.
  tile.push(
    `  <line x1="${n(-spacing * 0.1)}" y1="${n(tileSize * 0.78)}" x2="${n(tileSize * 1.05)}" y2="${n(tileSize * 0.22)}" stroke="${cream}" stroke-opacity="0.55" stroke-width="${n(spacing * 0.26)}"/>`,
    `  <line x1="${n(-spacing * 0.1)}" y1="${n(tileSize * 0.92)}" x2="${n(tileSize * 1.05)}" y2="${n(tileSize * 0.36)}" stroke="${orange}" stroke-opacity="0.22" stroke-width="${n(spacing * 0.1)}"/>`,
  );

  const strokeWidth = Math.max(2, spacing * 0.062);
  for (const cell of tileCells(spacing)) {
    const colorIndex = random.int(0, colors.length - 1);
    const color = paletteColor(colors, colorIndex);
    const radius = baseRadius * random.float(0.9, 1.04);
    const fill = fills[colorIndex] ?? color;
    const offset = Math.max(1.5, spacing * 0.05);
    // Ink shadow copy then bold outlined shape.
    tile.push(
      `  ${shapeMarkup(shape, cell.cx + offset, cell.cy + offset, radius, rotation, ` fill="${ink}" opacity="0.92"`)}`,
    );
    tile.push(
      `  ${shapeMarkup(shape, cell.cx, cell.cy, radius, rotation, ` fill="${fill}" stroke="${ink}" stroke-width="${n(strokeWidth)}" stroke-linejoin="round"`)}`,
    );
  }

  // 70s sparkles at opposite tile corners.
  const sparkleSize = spacing * 0.15;
  tile.push(
    `  <path d="${sparklePath({ cx: spacing * 0.16, cy: spacing * 0.16, outer: sparkleSize, inner: sparkleSize * 0.32 })}" fill="${cream}" stroke="${ink}" stroke-width="${n(Math.max(1.4, spacing * 0.03))}" stroke-linejoin="round"/>`,
    `  <path d="${sparklePath({ cx: tileSize - spacing * 0.16, cy: tileSize - spacing * 0.16, outer: sparkleSize, inner: sparkleSize * 0.32 })}" fill="${cream}" stroke="${ink}" stroke-width="${n(Math.max(1.4, spacing * 0.03))}" stroke-linejoin="round"/>`,
  );

  const patternId = `pattern-tile-${suffix}`;
  defs.unshift([patternOpen(patternId, tileSize), ...tile, "</pattern>"].join("\n"));

  const dotsId = `pattern-dots-${suffix}`;
  defs.push(
    `<pattern id="${dotsId}" width="18" height="18" patternUnits="userSpaceOnUse">`,
    `  <circle cx="4" cy="4" r="2.3" fill="${ink}" fill-opacity="0.5"/>`,
    `  <circle cx="13" cy="13" r="2.3" fill="${ink}" fill-opacity="0.5"/>`,
    "</pattern>",
  );

  const grainId = `pattern-grain-${suffix}`;
  defs.push(
    textureFilterDef(grainId, hashSeed(`${seed}:pattern-retro`), {
      frequency: 0.9,
      strength: 0.24,
    }),
  );

  const body: string[] = [];
  if (background) {
    body.push(`<rect width="${width}" height="${height}" fill="${background}"/>`);
  }
  body.push(
    `<g filter="url(#${grainId})">`,
    `  ${tileRectMarkup(width, height, patternId)}`,
    `  <rect width="${width}" height="${height}" fill="url(#${dotsId})" opacity="0.17"/>`,
    "</g>",
  );

  return { defs, body };
}

function renderLuxury(config: PatternConfig, random: SeededRandom, suffix: string): LegacyLayers {
  const { width, height, colors, shape, spacing, density, rotation, seed, background } = config;
  const tileSize = spacing * TILE_CELLS;
  const baseRadius = spacing * density * 0.33;
  const unit = Math.min(width, height);
  const defs: string[] = [];
  const fills: string[] = colors.map((color, index) => {
    if (colors.length === 1) {
      return color;
    }
    defs.push(
      linearGradientDef({
        id: paletteGradientId(index, suffix),
        x1: 0.12,
        y1: 0.04,
        x2: 0.88,
        y2: 0.96,
        stops: [
          { offset: 0, color: lightenColor(color, 0.46) },
          { offset: 0.42, color },
          { offset: 1, color: darkenColor(color, 0.34) },
        ],
      }),
    );
    return `url(#${paletteGradientId(index, suffix)})`;
  });

  const gold = paletteColor(colors, 0);
  const champagne = lightenColor(paletteColor(colors, 1), 0.25);
  const tile: string[] = [];

  tile.push(
    `  <line x1="0" y1="0" x2="${n(tileSize)}" y2="${n(tileSize)}" stroke="${gold}" stroke-opacity="0.16" stroke-width="1"/>`,
    `  <line x1="${n(tileSize)}" y1="0" x2="0" y2="${n(tileSize)}" stroke="${gold}" stroke-opacity="0.12" stroke-width="1"/>`,
  );

  for (const cell of tileCells(spacing)) {
    const colorIndex = random.int(0, colors.length - 1);
    const color = paletteColor(colors, colorIndex);
    const radius = baseRadius * random.float(0.88, 1.04);
    const fill = fills[colorIndex] ?? color;

    // Hairline outer halo, then the metallic shape, then an inner glint.
    tile.push(
      `  ${shapeMarkup(shape, cell.cx, cell.cy, radius * 1.34, rotation, ` fill="none" stroke="${gold}" stroke-opacity="0.46" stroke-width="${n(Math.max(0.8, radius * 0.045))}"`)}`,
    );
    tile.push(
      `  ${shapeMarkup(shape, cell.cx, cell.cy, radius, rotation, ` fill="${fill}" stroke="${champagne}" stroke-opacity="0.72" stroke-width="${n(Math.max(0.9, radius * 0.07))}"`)}`,
    );
    tile.push(
      `  ${shapeMarkup(shape, cell.cx, cell.cy, radius * 0.48, rotation, ` fill="none" stroke="${champagne}" stroke-opacity="0.4" stroke-width="${n(Math.max(0.6, radius * 0.04))}"`)}`,
    );

    // Tiny rotated diamonds at the corners of each cell.
    const diamond = spacing * 0.075;
    const diamondX = cell.cx + spacing * 0.3;
    const diamondY = cell.cy - spacing * 0.3;
    tile.push(
      `  <rect x="${n(diamondX - diamond / 2)}" y="${n(diamondY - diamond / 2)}" width="${n(diamond)}" height="${n(diamond)}" fill="${gold}" opacity="0.8" transform="rotate(45 ${n(diamondX)} ${n(diamondY)})"/>`,
    );
  }

  const patternId = `pattern-tile-${suffix}`;
  defs.unshift([patternOpen(patternId, tileSize), ...tile, "</pattern>"].join("\n"));

  const vignetteId = `pattern-vignette-${suffix}`;
  defs.push(
    radialGradientDef({
      id: vignetteId,
      cx: 0.5,
      cy: 0.44,
      r: 0.72,
      stops: [
        { offset: 0, color: lightenColor(gold, 0.4), opacity: 0.16 },
        { offset: 0.52, color: "#050505", opacity: 0 },
        { offset: 1, color: "#050505", opacity: 0.68 },
      ],
    }),
  );

  const grainId = `pattern-grain-${suffix}`;
  defs.push(
    textureFilterDef(grainId, hashSeed(`${seed}:pattern-luxury`), {
      frequency: 0.86,
      strength: 0.22,
    }),
  );

  const body: string[] = [];
  if (background) {
    body.push(`<rect width="${width}" height="${height}" fill="${background}"/>`);
  }
  body.push(
    `<g filter="url(#${grainId})">`,
    `  ${tileRectMarkup(width, height, patternId)}`,
    `  <rect width="${width}" height="${height}" fill="url(#${vignetteId})"/>`,
    "</g>",
  );

  // Foil-stamped inner frame for an editorial finish.
  const inset = unit * 0.045;
  body.push(
    `<rect x="${n(inset)}" y="${n(inset)}" width="${n(width - inset * 2)}" height="${n(height - inset * 2)}" fill="none" stroke="${champagne}" stroke-opacity="0.42" stroke-width="${n(Math.max(1, unit * 0.0016))}"/>`,
    `<rect x="${n(inset * 1.4)}" y="${n(inset * 1.4)}" width="${n(width - inset * 2.8)}" height="${n(height - inset * 2.8)}" fill="none" stroke="${gold}" stroke-opacity="0.22" stroke-width="1"/>`,
  );

  // Sparse gold sparkles.
  for (let index = 0; index < 4; index += 1) {
    const x = width * random.float(0.1, 0.9);
    const y = height * random.float(0.1, 0.9);
    const size = unit * random.float(0.01, 0.022);
    body.push(
      `<path d="${sparklePath({ cx: x, cy: y, outer: size, inner: size * 0.24 })}" fill="${index % 2 === 0 ? champagne : gold}" opacity="0.8"/>`,
    );
  }

  return { defs, body };
}

/* -------------------------------------------------------------------------- */
/* Generator                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Renders a seamlessly tiling pattern. `family: "geometric"` keeps the
 * original 2×2-cell primitive renderer (driven by `style`), while the seven
 * Pattern Studio families dispatch to their own dedicated motif renderers.
 */
export function renderPattern(config: PatternConfig): GenerationResult {
  const { width, height, seed, style, background, family, tile } = config;
  const suffix = seedSuffix(`${seed}:${style}:${family}:${width}x${height}:pattern`);
  const random = createRandom(`pattern:${seed}:${style}:${family}`);

  let rendered: PatternLayers;
  let paintsBackground = false;

  if (family === "geometric") {
    const effectiveSpacing = config.spacing * config.scale;
    // Complexity nudges motif weight; at the neutral default (5) the legacy
    // render is byte-for-byte unchanged.
    const complexityFactor = 1 + (config.complexity - 5) * 0.025;
    const effectiveDensity = Math.min(
      1,
      Math.max(0.1, Number((config.density * complexityFactor).toFixed(3))),
    );
    const effectiveConfig = { ...config, spacing: effectiveSpacing, density: effectiveDensity };
    let legacy: LegacyLayers;
    switch (style) {
      case "minimal":
        legacy = renderMinimal(effectiveConfig, random, suffix);
        break;
      case "vibrant":
        legacy = renderVibrant(effectiveConfig, random, suffix);
        paintsBackground = true;
        break;
      case "futuristic":
        legacy = renderFuturistic(effectiveConfig, random, suffix);
        paintsBackground = true;
        break;
      case "organic":
        legacy = renderOrganic(effectiveConfig, random, suffix);
        paintsBackground = true;
        break;
      case "retro":
        legacy = renderRetro(effectiveConfig, random, suffix);
        paintsBackground = true;
        break;
      case "luxury":
        legacy = renderLuxury(effectiveConfig, random, suffix);
        paintsBackground = true;
        break;
    }
    const geometry = patternGeometry({ ...config, spacing: effectiveSpacing, scale: 1 });
    rendered = {
      ...legacy,
      body: legacy.body,
      defs: legacy.defs,
      patternId: `pattern-tile-${suffix}`,
      tileSize: geometry.tileSize,
    };
  } else {
    rendered = renderFamilyLayers(config, random, suffix);
  }

  const title = `SVG Studio Pattern — seed ${seed}`;

  // Seamless tile mode: emit just one repeating tile so the file can be used
  // directly as a background tile without cropping a full canvas.
  if (tile) {
    const size = Math.max(16, Math.round(rendered.tileSize));
    const tileBody: string[] = [];
    if (background) {
      tileBody.push(`<rect width="${size}" height="${size}" fill="${background}"/>`);
    }
    tileBody.push(`<rect width="${size}" height="${size}" fill="url(#${rendered.patternId})"/>`);
    const svg = renderSvgDocument({
      width: size,
      height: size,
      title,
      defs: rendered.defs,
      body: tileBody,
    });
    return { id: PATTERN_ID, svg, width: size, height: size, seed };
  }

  const body: string[] = [];
  if (!paintsBackground && background) {
    body.push(`<rect width="${width}" height="${height}" fill="${background}"/>`);
  }
  body.push(...rendered.body);

  const svg = renderSvgDocument({
    width,
    height,
    title,
    defs: rendered.defs,
    body,
  });

  return { id: PATTERN_ID, svg, width, height, seed };
}

export const patternGenerator = defineGenerator({
  id: PATTERN_ID,
  name: "Pattern Studio",
  description:
    "Seamless patterns across eight families — geometric, minimal, organic, Op Art, Bauhaus, Islamic geometry, retro and Memphis — with curated presets and seamless tile output.",
  schema: patternConfigSchema,
  render: renderPattern,
});
