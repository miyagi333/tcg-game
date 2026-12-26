import { darkenColor, lightenColor, mixColors } from "@/engine/color";
import { paletteColor } from "@/engine/palette";
import { createRandom, hashSeed, type SeededRandom } from "@/engine/random";
import { closedCatmullRomPath, openCatmullRomPath, type Point } from "@/engine/spline";
import {
  blurFilterDef,
  glowFilterDef,
  linearGradientDef,
  radialGradientDef,
  sparklePath,
  textureFilterDef,
  type GradientStopSpec,
} from "@/engine/style-kit";
import { formatNumber, renderSvgDocument, seedSuffix } from "@/engine/svg";
import { defineGenerator, type GenerationResult } from "@/engine/types";

import { blobConfigSchema, type BlobConfig } from "./schema";

const BLOB_ID = "blob" as const;
const TAU = Math.PI * 2;

const n = formatNumber;

/* -------------------------------------------------------------------------- */
/* Geometry                                                                    */
/* -------------------------------------------------------------------------- */

interface LayerPathOptions {
  readonly cx: number;
  readonly cy: number;
  readonly radius: number;
  readonly complexity: number;
  readonly contrast: number;
  readonly random: SeededRandom;
  readonly rotation?: number;
  readonly stretchX?: number;
  readonly stretchY?: number;
}

/**
 * Organic closed outline. Angular spacing is near-even with a little seeded
 * jitter; the radius is shaped by three low-frequency harmonics whose weight
 * is controlled by `contrast` (`0` yields a clean circle-ish spline, `1`
 * pronounced lobes). Because angles are absolute, rotation and harmonic
 * phases produce coherent, art-directed silhouettes instead of random spikes.
 */
function layerPath({
  cx,
  cy,
  radius,
  complexity,
  contrast,
  random,
  rotation = 0,
  stretchX = 1,
  stretchY = 1,
}: LayerPathOptions): string {
  const phases = [random.float(0, TAU), random.float(0, TAU), random.float(0, TAU)] as const;
  const step = TAU / complexity;
  const points: Point[] = [];

  for (let index = 0; index < complexity; index += 1) {
    const angle = rotation + index * step + random.float(-0.24, 0.24) * step;
    const harmonic =
      0.56 * Math.sin(2 * angle + phases[0]) +
      0.3 * Math.sin(3 * angle + phases[1]) +
      0.14 * Math.sin(5 * angle + phases[2]);
    const modulation = 1 + contrast * (0.34 * harmonic - 0.07);
    const localRadius = Math.max(radius * 0.24, radius * modulation);
    points.push({
      x: cx + Math.cos(angle) * localRadius * stretchX,
      y: cy + Math.sin(angle) * localRadius * stretchY,
    });
  }

  return closedCatmullRomPath(points);
}

function shapeRadius(width: number, height: number, scale: number): number {
  return (Math.min(width, height) / 2) * 0.86 * scale;
}

/* -------------------------------------------------------------------------- */
/* Shared helpers                                                              */
/* -------------------------------------------------------------------------- */

function paletteStops(colors: readonly string[], offsets?: readonly number[]): GradientStopSpec[] {
  return colors.map((color, index) => ({
    offset: offsets?.[index] ?? (colors.length === 1 ? 0 : index / Math.max(1, colors.length - 1)),
    color,
  }));
}

/** Wraps artwork elements in an optional grain filter group. */
function finishArtwork(
  layers: readonly string[],
  texture: boolean,
  filterId: string,
  defs: string[],
  seed: string,
): string[] {
  if (!texture) {
    return [...layers];
  }
  defs.push(
    textureFilterDef(filterId, hashSeed(`${seed}:texture`), {
      frequency: 0.86,
      strength: 0.24,
    }),
  );
  return [`<g filter="url(#${filterId})">`, ...layers.map((line) => `  ${line}`), "</g>"];
}

function textStar(cx: number, cy: number, outer: number, color: string, opacity: number): string {
  return `<path d="${sparklePath({ cx, cy, outer, inner: outer * 0.28 })}" fill="${color}" opacity="${n(opacity)}"/>`;
}

/* -------------------------------------------------------------------------- */
/* Style renderers                                                             */
/* -------------------------------------------------------------------------- */

interface BlobLayers {
  readonly defs: string[];
  readonly body: string[];
}

function renderMinimal(config: BlobConfig, random: SeededRandom, suffix: string): BlobLayers {
  const { width, height, colors, complexity, contrast, scale, texture, seed } = config;
  const defs: string[] = [];

  let fill = paletteColor(colors, 0);
  if (colors.length > 1) {
    const fillId = `blob-fill-${suffix}`;
    defs.push(linearGradientDef({ id: fillId, stops: paletteStops(colors) }));
    fill = `url(#${fillId})`;
  }

  const path = layerPath({
    cx: width / 2,
    cy: height / 2,
    radius: shapeRadius(width, height, scale),
    complexity,
    contrast,
    random,
  });

  const artwork = finishArtwork(
    [`<path d="${path}" fill="${fill}"/>`],
    texture,
    `blob-grain-${suffix}`,
    defs,
    seed,
  );
  return { defs, body: artwork };
}

function renderVibrant(config: BlobConfig, random: SeededRandom, suffix: string): BlobLayers {
  const { width, height, colors, complexity, contrast, scale, texture, seed } = config;
  const defs: string[] = [];
  const unit = Math.min(width, height);
  const baseR = shapeRadius(width, height, scale);

  const cA = paletteColor(colors, 0);
  const cB = paletteColor(colors, 1);
  const cC = paletteColor(colors, 2);
  const cD = paletteColor(colors, 3);

  const auraId = `blob-aura-${suffix}`;
  defs.push(
    linearGradientDef({
      id: auraId,
      x1: 0.1,
      y1: 0,
      x2: 0.9,
      y2: 1,
      stops: [
        { offset: 0, color: lightenColor(cB, 0.72) },
        { offset: 0.55, color: lightenColor(cA, 0.58) },
        { offset: 1, color: lightenColor(cC, 0.66) },
      ],
    }),
  );

  const accentId = `blob-accent-${suffix}`;
  defs.push(
    linearGradientDef({
      id: accentId,
      x1: 0.15,
      y1: 0,
      x2: 0.85,
      y2: 1,
      stops: [
        { offset: 0, color: lightenColor(cC, 0.18) },
        { offset: 0.55, color: cC },
        { offset: 1, color: mixColors(cC, cB, 0.55) },
      ],
    }),
  );

  let mainFill = cA;
  if (colors.length > 1) {
    const fillId = `blob-fill-${suffix}`;
    defs.push(
      linearGradientDef({
        id: fillId,
        x1: 0.12,
        y1: 0.02,
        x2: 0.88,
        y2: 0.98,
        stops: paletteStops(
          colors,
          colors.length === 3 ? [0, 0.52, 1] : colors.length === 4 ? [0, 0.34, 0.68, 1] : undefined,
        ),
      }),
    );
    mainFill = `url(#${fillId})`;
  }

  const sheenId = `blob-sheen-${suffix}`;
  defs.push(
    radialGradientDef({
      id: sheenId,
      cx: 0.36,
      cy: 0.3,
      r: 0.72,
      stops: [
        { offset: 0, color: "#ffffff", opacity: 0.72 },
        { offset: 0.55, color: "#ffffff", opacity: 0.2 },
        { offset: 1, color: "#ffffff", opacity: 0 },
      ],
    }),
  );

  const softId = `blob-soft-${suffix}`;
  defs.push(blurFilterDef(softId, unit * 0.042));

  const cx = width / 2 + random.float(-0.018, 0.018) * width;
  const cy = height / 2 + random.float(-0.022, 0.022) * height;

  const mainPath = layerPath({
    cx,
    cy,
    radius: baseR,
    complexity,
    contrast,
    random,
    rotation: random.float(-0.3, 0.3),
    stretchX: 1.04,
    stretchY: 0.98,
  });
  const backPath = layerPath({
    cx: cx - width * 0.06,
    cy: cy - height * 0.04,
    radius: baseR * 1.34,
    complexity,
    contrast: Math.min(1, contrast + 0.08),
    random,
    rotation: random.float(-0.5, 0.5),
    stretchX: 1.08,
    stretchY: 0.92,
  });
  const accentPath = layerPath({
    cx: cx + width * 0.2,
    cy: cy + height * 0.17,
    radius: baseR * 0.7,
    complexity: Math.max(4, complexity - 1),
    contrast: Math.min(1, contrast + 0.16),
    random,
    rotation: random.float(-0.7, 0.7),
    stretchX: 0.94,
    stretchY: 1.04,
  });
  const sheenPath = layerPath({
    cx: cx - baseR * 0.24,
    cy: cy - baseR * 0.28,
    radius: baseR * 0.56,
    complexity: Math.max(4, Math.min(complexity, 8)),
    contrast: Math.max(0.22, contrast * 0.72),
    random,
    rotation: random.float(-0.4, 0.4),
    stretchX: 1.18,
    stretchY: 0.72,
  });
  const ringPath = layerPath({
    cx,
    cy,
    radius: baseR * 1.075,
    complexity: Math.max(5, complexity),
    contrast: Math.max(0.2, contrast * 0.9),
    random,
    rotation: random.float(-0.3, 0.3),
    stretchX: 1.04,
    stretchY: 0.98,
  });

  const layers: string[] = [
    `<path d="${backPath}" fill="url(#${auraId})" opacity="0.94"/>`,
    `<path d="${accentPath}" fill="url(#${accentId})" opacity="0.95"/>`,
    `<path d="${mainPath}" transform="translate(${n(unit * 0.024)} ${n(unit * 0.032)})" fill="${cD}" opacity="0.34" filter="url(#${softId})"/>`,
    `<path d="${mainPath}" fill="${mainFill}"/>`,
    `<path d="${mainPath}" fill="none" stroke="#ffffff" stroke-opacity="0.32" stroke-width="${n(unit * 0.0022)}"/>`,
    `<path d="${sheenPath}" fill="url(#${sheenId})" opacity="0.92"/>`,
    `<path d="${ringPath}" fill="none" stroke="${cC}" stroke-opacity="0.46" stroke-width="${n(unit * 0.002)}" stroke-dasharray="${n(unit * 0.0025)} ${n(unit * 0.013)}" stroke-linecap="round"/>`,
  ];

  for (let index = 0; index < 5; index += 1) {
    const angle = random.float(0, TAU);
    const distance = baseR * random.float(1.16, 1.5);
    const x = Math.min(
      width - unit * 0.02,
      Math.max(unit * 0.02, cx + Math.cos(angle) * distance * 1.22),
    );
    const y = Math.min(
      height - unit * 0.02,
      Math.max(unit * 0.02, cy + Math.sin(angle) * distance * 0.88),
    );
    const radius = unit * random.float(0.007, 0.017);
    layers.push(
      `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radius)}" fill="${paletteColor(colors, index)}" opacity="0.78"/>`,
    );
  }
  layers.push(textStar(cx + baseR * 0.95, cy - baseR * 1.02, unit * 0.028, "#ffffff", 0.85));
  layers.push(textStar(cx - baseR * 1.18, cy + baseR * 0.78, unit * 0.018, cC, 0.75));

  return { defs, body: finishArtwork(layers, texture, `blob-grain-${suffix}`, defs, seed) };
}

function renderFuturistic(config: BlobConfig, random: SeededRandom, suffix: string): BlobLayers {
  const { width, height, colors, complexity, contrast, scale, texture, seed } = config;
  const defs: string[] = [];
  const body: string[] = [];
  const unit = Math.min(width, height);
  const baseR = shapeRadius(width, height, scale);

  const cA = paletteColor(colors, 0);
  const cB = paletteColor(colors, 1);
  const cC = paletteColor(colors, 2);
  const cD = paletteColor(colors, 3);

  let mainFill = cA;
  if (colors.length > 1) {
    const fillId = `blob-fill-${suffix}`;
    defs.push(
      linearGradientDef({
        id: fillId,
        x1: 0.08,
        y1: 0,
        x2: 0.92,
        y2: 1,
        stops: paletteStops(
          colors,
          colors.length === 3 ? [0, 0.48, 1] : colors.length === 4 ? [0, 0.36, 0.7, 1] : undefined,
        ),
      }),
    );
    mainFill = `url(#${fillId})`;
  }

  const sheenId = `blob-sheen-${suffix}`;
  defs.push(
    radialGradientDef({
      id: sheenId,
      cx: 0.32,
      cy: 0.26,
      r: 0.66,
      stops: [
        { offset: 0, color: "#ffffff", opacity: 0.78 },
        { offset: 0.45, color: lightenColor(cA, 0.65), opacity: 0.28 },
        { offset: 1, color: "#ffffff", opacity: 0 },
      ],
    }),
  );

  const orbitId = `blob-orbit-${suffix}`;
  defs.push(
    linearGradientDef({
      id: orbitId,
      x1: 0,
      y1: 0,
      x2: 1,
      y2: 1,
      stops: [
        { offset: 0, color: lightenColor(cA, 0.35), opacity: 0 },
        { offset: 0.45, color: cA, opacity: 0.9 },
        { offset: 0.75, color: cC, opacity: 0.65 },
        { offset: 1, color: cB, opacity: 0 },
      ],
    }),
  );

  const softId = `blob-soft-${suffix}`;
  defs.push(blurFilterDef(softId, unit * 0.07));
  const glowId = `blob-glow-${suffix}`;
  defs.push(glowFilterDef(glowId, unit * 0.018, 0.9));

  const gridId = `blob-grid-${suffix}`;
  const pitch = Math.max(28, unit * 0.07);
  defs.push(
    `<pattern id="${gridId}" width="${n(pitch)}" height="${n(pitch)}" patternUnits="userSpaceOnUse">`,
    `  <path d="M${n(pitch)} 0 L0 0 L0 ${n(pitch)}" fill="none" stroke="${cA}" stroke-opacity="0.14" stroke-width="1"/>`,
    "</pattern>",
  );

  const cx = width / 2 + random.float(-0.03, 0.03) * width;
  const cy = height / 2 + random.float(-0.03, 0.03) * height;

  const mainPath = layerPath({
    cx,
    cy,
    radius: baseR,
    complexity,
    contrast,
    random,
    rotation: random.float(-0.35, 0.35),
  });
  const innerPath = layerPath({
    cx,
    cy,
    radius: baseR * 0.72,
    complexity,
    contrast: Math.max(0.15, contrast * 0.8),
    random,
    rotation: random.float(-0.4, 0.4),
  });
  const sheenPath = layerPath({
    cx: cx - baseR * 0.26,
    cy: cy - baseR * 0.32,
    radius: baseR * 0.52,
    complexity: Math.max(4, Math.min(complexity, 7)),
    contrast: Math.max(0.2, contrast * 0.7),
    random,
    rotation: random.float(-0.5, 0.5),
    stretchX: 1.28,
    stretchY: 0.66,
  });

  const layers: string[] = [];
  layers.push(
    `<ellipse cx="${n(cx - baseR * 0.55)}" cy="${n(cy - baseR * 0.35)}" rx="${n(baseR * 1.25)}" ry="${n(baseR * 0.95)}" fill="${cB}" opacity="0.34" filter="url(#${softId})"/>`,
  );
  layers.push(
    `<ellipse cx="${n(cx + baseR * 0.8)}" cy="${n(cy + baseR * 0.55)}" rx="${n(baseR * 0.95)}" ry="${n(baseR * 0.85)}" fill="${cC}" opacity="0.3" filter="url(#${softId})"/>`,
  );

  const orbits = [
    { rx: baseR * 1.34, ry: baseR * 0.62, angle: random.float(-32, -18), dash: "" },
    {
      rx: baseR * 1.18,
      ry: baseR * 0.86,
      angle: random.float(18, 38),
      dash: `${n(unit * 0.003)} ${n(unit * 0.014)}`,
    },
  ];
  for (const orbit of orbits) {
    layers.push(
      `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(orbit.rx)}" ry="${n(orbit.ry)}" transform="rotate(${n(orbit.angle)} ${n(cx)} ${n(cy)})" fill="none" stroke="url(#${orbitId})" stroke-width="${n(unit * 0.0022)}"${orbit.dash ? ` stroke-dasharray="${orbit.dash}" stroke-linecap="round"` : ""}/>`,
    );
  }
  const firstOrbit = orbits[0];
  if (firstOrbit) {
    const orbitAngle = (firstOrbit.angle * Math.PI) / 180;
    layers.push(
      `<circle cx="${n(cx + Math.cos(orbitAngle) * firstOrbit.rx)}" cy="${n(cy + Math.sin(orbitAngle) * firstOrbit.ry)}" r="${n(unit * 0.014)}" fill="${lightenColor(cA, 0.35)}" filter="url(#${glowId})"/>`,
    );
    layers.push(
      `<circle cx="${n(cx - Math.cos(orbitAngle) * firstOrbit.rx)}" cy="${n(cy - Math.sin(orbitAngle) * firstOrbit.ry)}" r="${n(unit * 0.008)}" fill="${cC}"/>`,
    );
  }

  layers.push(`<path d="${mainPath}" fill="${cB}" opacity="0.55" filter="url(#${softId})"/>`);
  layers.push(`<path d="${mainPath}" fill="${mainFill}" filter="url(#${glowId})"/>`);
  layers.push(
    `<path d="${innerPath}" fill="none" stroke="${lightenColor(cA, 0.45)}" stroke-opacity="0.42" stroke-width="${n(unit * 0.0018)}"/>`,
  );
  layers.push(
    `<path d="${mainPath}" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="${n(unit * 0.002)}"/>`,
  );
  layers.push(`<path d="${sheenPath}" fill="url(#${sheenId})" opacity="0.88"/>`);

  for (let index = 0; index < 3; index += 1) {
    const y = height * random.float(0.14, 0.86);
    const length = width * random.float(0.06, 0.14);
    const x = index % 2 === 0 ? width * 0.06 : width * 0.94 - length;
    layers.push(
      `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x + length)}" y2="${n(y)}" stroke="${lightenColor(cA, 0.3)}" stroke-opacity="0.4" stroke-width="1.4" stroke-linecap="round"/>`,
    );
  }
  layers.push(
    textStar(cx + baseR * 0.9, cy - baseR * 0.95, unit * 0.03, lightenColor(cA, 0.35), 0.95),
  );
  layers.push(textStar(cx - baseR * 1.2, cy + baseR * 0.6, unit * 0.018, cC, 0.85));
  layers.push(
    `<circle cx="${n(cx - baseR * 0.95)}" cy="${n(cy - baseR * 0.9)}" r="${n(unit * 0.006)}" fill="${cD}"/>`,
  );

  if (config.background) {
    body.push(`<rect width="${width}" height="${height}" fill="${config.background}"/>`);
  }
  body.push(`<rect width="${width}" height="${height}" fill="url(#${gridId})" opacity="0.6"/>`);
  body.push(...finishArtwork(layers, texture, `blob-grain-${suffix}`, defs, seed));
  return { defs, body };
}

function renderOrganic(config: BlobConfig, random: SeededRandom, suffix: string): BlobLayers {
  const { width, height, colors, complexity, contrast, scale, texture, seed } = config;
  const defs: string[] = [];
  const unit = Math.min(width, height);
  const baseR = shapeRadius(width, height, scale);

  const cA = paletteColor(colors, 0);
  const cB = paletteColor(colors, 1);
  const cC = paletteColor(colors, 2);
  const cD = paletteColor(colors, 3);

  let mainFill = cA;
  if (colors.length > 1) {
    const fillId = `blob-fill-${suffix}`;
    defs.push(
      linearGradientDef({
        id: fillId,
        x1: 0.1,
        y1: 0,
        x2: 0.9,
        y2: 1,
        stops: paletteStops(colors, colors.length === 3 ? [0, 0.56, 1] : undefined),
      }),
    );
    mainFill = `url(#${fillId})`;
  }

  const washId = `blob-wash-${suffix}`;
  defs.push(
    radialGradientDef({
      id: washId,
      cx: 0.5,
      cy: 0.45,
      r: 0.62,
      stops: [
        { offset: 0, color: lightenColor(cD, 0.2), opacity: 0.95 },
        { offset: 0.55, color: lightenColor(cC, 0.45), opacity: 0.6 },
        { offset: 1, color: lightenColor(cC, 0.75), opacity: 0 },
      ],
    }),
  );

  const warmId = `blob-warm-${suffix}`;
  defs.push(
    radialGradientDef({
      id: warmId,
      cx: 0.7,
      cy: 0.32,
      r: 0.55,
      stops: [
        { offset: 0, color: lightenColor(cC, 0.35) },
        { offset: 0.65, color: cC },
        { offset: 1, color: mixColors(cC, cB, 0.55) },
      ],
    }),
  );

  const softId = `blob-soft-${suffix}`;
  defs.push(blurFilterDef(softId, unit * 0.05));

  const cx = width / 2 + random.float(-0.035, 0.035) * width;
  const cy = height / 2 + random.float(-0.03, 0.03) * height;

  const mainPath = layerPath({
    cx,
    cy,
    radius: baseR,
    complexity,
    contrast,
    random,
    rotation: random.float(-0.5, 0.5),
    stretchX: 1.06,
    stretchY: 0.96,
  });
  const underPath = layerPath({
    cx: cx - width * 0.075,
    cy: cy + height * 0.07,
    radius: baseR * 1.18,
    complexity,
    contrast: Math.min(1, contrast + 0.06),
    random,
    rotation: random.float(-0.6, 0.6),
    stretchX: 1.1,
    stretchY: 0.9,
  });
  const overPath = layerPath({
    cx: cx + width * 0.19,
    cy: cy - height * 0.12,
    radius: baseR * 0.62,
    complexity: Math.max(4, complexity - 1),
    contrast: Math.min(1, contrast + 0.12),
    random,
    rotation: random.float(-0.8, 0.8),
    stretchX: 1.06,
    stretchY: 0.92,
  });
  const smallPath = layerPath({
    cx: cx - width * 0.19,
    cy: cy + height * 0.2,
    radius: baseR * 0.38,
    complexity: Math.max(3, Math.min(complexity, 6)),
    contrast: Math.min(1, contrast + 0.18),
    random,
    rotation: random.float(-0.8, 0.8),
  });

  const layers: string[] = [];
  layers.push(
    `<ellipse cx="${n(cx + width * 0.02)}" cy="${n(cy - height * 0.04)}" rx="${n(baseR * 1.55)}" ry="${n(baseR * 1.22)}" fill="url(#${washId})" filter="url(#${softId})" opacity="0.85"/>`,
  );
  layers.push(`<path d="${underPath}" fill="${mixColors(cB, cA, 0.35)}" opacity="0.42"/>`);
  layers.push(`<path d="${mainPath}" fill="${mainFill}" opacity="0.94"/>`);
  layers.push(`<path d="${overPath}" fill="url(#${warmId})" opacity="0.9"/>`);
  layers.push(`<path d="${smallPath}" fill="${mixColors(cD, cA, 0.4)}" opacity="0.88"/>`);

  const veinPoints: Point[] = [];
  for (let index = 0; index <= 6; index += 1) {
    const t = index / 6;
    veinPoints.push({
      x: cx - baseR * 0.86 + t * baseR * 1.65,
      y:
        cy +
        baseR * 0.06 +
        Math.sin(t * Math.PI * 1.4) * baseR * 0.3 +
        random.float(-0.02, 0.02) * baseR,
    });
  }
  layers.push(
    `<path d="${openCatmullRomPath(veinPoints)}" fill="none" stroke="${lightenColor(cD, 0.5)}" stroke-opacity="0.42" stroke-width="${n(unit * 0.0022)}" stroke-linecap="round"/>`,
  );

  for (let index = 0; index < 7; index += 1) {
    const angle = random.float(0, TAU);
    const distance = baseR * random.float(0.95, 1.5);
    const x = Math.min(
      width - unit * 0.03,
      Math.max(unit * 0.03, cx + Math.cos(angle) * distance * 1.15),
    );
    const y = Math.min(
      height - unit * 0.03,
      Math.max(unit * 0.03, cy + Math.sin(angle) * distance * 0.85),
    );
    layers.push(
      `<circle cx="${n(x)}" cy="${n(y)}" r="${n(unit * random.float(0.006, 0.02))}" fill="${paletteColor(colors, index + 1)}" opacity="${n(random.float(0.55, 0.85))}"/>`,
    );
  }

  return { defs, body: finishArtwork(layers, texture, `blob-grain-${suffix}`, defs, seed) };
}

function renderRetro(config: BlobConfig, random: SeededRandom, suffix: string): BlobLayers {
  const { width, height, colors, complexity, contrast, scale, texture, seed } = config;
  const defs: string[] = [];
  const unit = Math.min(width, height);
  const baseR = shapeRadius(width, height, scale);

  const orange = paletteColor(colors, 0);
  const mustard = paletteColor(colors, 1);
  const teal = paletteColor(colors, 2);
  const ink = "#27221f";
  const cream = lightenColor(mustard, 0.72);

  let mainFill = orange;
  if (colors.length > 1) {
    const fillId = `blob-fill-${suffix}`;
    defs.push(
      linearGradientDef({
        id: fillId,
        x1: 0.1,
        y1: 0,
        x2: 0.9,
        y2: 1,
        stops: paletteStops(colors),
      }),
    );
    mainFill = `url(#${fillId})`;
  }

  const stripeId = `blob-stripes-${suffix}`;
  defs.push(
    `<pattern id="${stripeId}" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">`,
    `  <rect width="26" height="12" fill="${cream}" fill-opacity="0.92"/>`,
    "</pattern>",
  );

  const dotsId = `blob-dots-${suffix}`;
  defs.push(
    `<pattern id="${dotsId}" width="18" height="18" patternUnits="userSpaceOnUse">`,
    `  <circle cx="4" cy="4" r="2.3" fill="${ink}" fill-opacity="0.5"/>`,
    `  <circle cx="13" cy="13" r="2.3" fill="${ink}" fill-opacity="0.5"/>`,
    "</pattern>",
  );

  const cx = width / 2 + random.float(-0.03, 0.03) * width;
  const cy = height / 2 + height * 0.035;
  const mainPath = layerPath({
    cx,
    cy,
    radius: baseR,
    complexity,
    contrast,
    random,
    rotation: random.float(-0.3, 0.3),
    stretchX: 1.08,
    stretchY: 0.9,
  });
  const clipId = `blob-clip-${suffix}`;
  defs.push(`<clipPath id="${clipId}"><path d="${mainPath}"/></clipPath>`);

  const sunX = cx + width * 0.215;
  const sunY = cy - height * 0.2;
  const sunR = unit * 0.185;
  const sunClip = `blob-sun-clip-${suffix}`;
  defs.push(
    `<clipPath id="${sunClip}"><circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR)}"/></clipPath>`,
  );
  const sunStripes = `blob-sun-stripes-${suffix}`;
  defs.push(
    `<pattern id="${sunStripes}" width="20" height="20" patternUnits="userSpaceOnUse">`,
    `  <rect width="20" height="11" fill="${cream}" fill-opacity="0.85"/>`,
    "</pattern>",
  );

  const layers: string[] = [];
  layers.push(`<rect width="${width}" height="${height}" fill="url(#${dotsId})" opacity="0.16"/>`);
  layers.push(
    `<circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR)}" fill="${orange}" opacity="0.9"/>`,
  );
  layers.push(
    `<g clip-path="url(#${sunClip})"><rect x="${n(sunX - sunR)}" y="${n(sunY - sunR)}" width="${n(sunR * 2)}" height="${n(sunR * 2)}" fill="url(#${sunStripes})"/></g>`,
  );
  layers.push(
    `<circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR)}" fill="none" stroke="${ink}" stroke-width="${n(unit * 0.008)}"/>`,
  );
  layers.push(
    `<path d="${mainPath}" transform="translate(${n(unit * 0.028)} ${n(unit * 0.034)})" fill="${teal}"/>`,
  );
  layers.push(
    `<path d="${mainPath}" fill="${mainFill}" stroke="${ink}" stroke-width="${n(unit * 0.014)}" stroke-linejoin="round"/>`,
  );
  layers.push(
    `<g clip-path="url(#${clipId})"><rect x="${n(cx - baseR * 1.4)}" y="${n(cy - baseR * 1.2)}" width="${n(baseR * 2.8)}" height="${n(baseR * 2.4)}" fill="url(#${stripeId})" opacity="0.4"/></g>`,
  );
  layers.push(
    `<path d="${mainPath}" fill="none" stroke="${ink}" stroke-width="${n(unit * 0.014)}" stroke-linejoin="round"/>`,
  );

  const sparkles = [
    { x: cx - baseR * 1.25, y: cy - baseR * 0.85, size: unit * 0.034, color: teal },
    { x: cx + baseR * 1.32, y: cy + baseR * 0.75, size: unit * 0.026, color: mustard },
    { x: cx - baseR * 0.4, y: cy + baseR * 1.08, size: unit * 0.02, color: orange },
  ];
  for (const sparkle of sparkles) {
    layers.push(
      `<path d="${sparklePath({ cx: sparkle.x, cy: sparkle.y, outer: sparkle.size, inner: sparkle.size * 0.32 })}" fill="${sparkle.color}" stroke="${ink}" stroke-width="${n(unit * 0.0035)}" stroke-linejoin="round"/>`,
    );
  }

  return { defs, body: finishArtwork(layers, texture, `blob-grain-${suffix}`, defs, seed) };
}

function renderLuxury(config: BlobConfig, random: SeededRandom, suffix: string): BlobLayers {
  const { width, height, colors, complexity, contrast, scale, texture, seed } = config;
  const defs: string[] = [];
  const unit = Math.min(width, height);
  const baseR = shapeRadius(width, height, scale);

  const gold = paletteColor(colors, 0);
  const champagne = paletteColor(colors, 1);
  const burgundy = paletteColor(colors, 3);

  let mainFill = gold;
  if (colors.length > 1) {
    const fillId = `blob-fill-${suffix}`;
    defs.push(
      linearGradientDef({
        id: fillId,
        x1: 0.12,
        y1: 0.04,
        x2: 0.86,
        y2: 0.96,
        stops: paletteStops(
          colors,
          colors.length === 2 ? [0, 1] : colors.length === 3 ? [0, 0.42, 1] : [0, 0.3, 0.68, 1],
        ),
      }),
    );
    mainFill = `url(#${fillId})`;
  }

  const haloId = `blob-halo-${suffix}`;
  defs.push(
    radialGradientDef({
      id: haloId,
      cx: 0.5,
      cy: 0.5,
      r: 0.5,
      stops: [
        { offset: 0, color: lightenColor(gold, 0.3), opacity: 0.52 },
        { offset: 0.6, color: gold, opacity: 0.14 },
        { offset: 1, color: gold, opacity: 0 },
      ],
    }),
  );

  const sheenId = `blob-sheen-${suffix}`;
  defs.push(
    radialGradientDef({
      id: sheenId,
      cx: 0.38,
      cy: 0.28,
      r: 0.7,
      stops: [
        { offset: 0, color: "#ffffff", opacity: 0.62 },
        { offset: 0.5, color: champagne, opacity: 0.2 },
        { offset: 1, color: champagne, opacity: 0 },
      ],
    }),
  );

  const ringId = `blob-ring-${suffix}`;
  defs.push(
    linearGradientDef({
      id: ringId,
      x1: 0,
      y1: 0,
      x2: 1,
      y2: 1,
      stops: [
        { offset: 0, color: champagne },
        { offset: 0.5, color: gold },
        { offset: 1, color: darkenColor(gold, 0.25) },
      ],
    }),
  );

  const softId = `blob-soft-${suffix}`;
  defs.push(blurFilterDef(softId, unit * 0.06));

  const cx = width / 2 + random.float(-0.02, 0.02) * width;
  const cy = height / 2 + random.float(-0.02, 0.02) * height;

  const mainPath = layerPath({
    cx,
    cy,
    radius: baseR,
    complexity,
    contrast,
    random,
    rotation: random.float(-0.22, 0.22),
    stretchY: 1.02,
  });
  const underPath = layerPath({
    cx: cx + width * 0.05,
    cy: cy + height * 0.05,
    radius: baseR * 1.13,
    complexity,
    contrast: Math.max(0.2, contrast * 0.92),
    random,
    rotation: random.float(-0.4, 0.4),
  });
  const sheenPath = layerPath({
    cx: cx - baseR * 0.24,
    cy: cy - baseR * 0.3,
    radius: baseR * 0.58,
    complexity: Math.max(4, Math.min(complexity, 8)),
    contrast: Math.max(0.2, contrast * 0.7),
    random,
    rotation: random.float(-0.4, 0.4),
    stretchX: 1.16,
    stretchY: 0.7,
  });

  const layers: string[] = [];
  layers.push(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(baseR * 2.1)}" fill="url(#${haloId})"/>`);
  layers.push(`<path d="${underPath}" fill="${burgundy}" opacity="0.88"/>`);
  layers.push(
    `<path d="${mainPath}" transform="translate(${n(unit * 0.018)} ${n(unit * 0.024)})" fill="${darkenColor(burgundy, 0.45)}" opacity="0.75" filter="url(#${softId})"/>`,
  );
  layers.push(`<path d="${mainPath}" fill="${mainFill}"/>`);
  layers.push(
    `<path d="${mainPath}" fill="none" stroke="url(#${ringId})" stroke-width="${n(unit * 0.0036)}"/>`,
  );
  layers.push(`<path d="${sheenPath}" fill="url(#${sheenId})" opacity="0.85"/>`);

  const orbitR = baseR * 1.32;
  layers.push(
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(orbitR)}" fill="none" stroke="url(#${ringId})" stroke-width="${n(unit * 0.0014)}" opacity="0.5"/>`,
  );
  layers.push(
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(orbitR * 1.12)}" fill="none" stroke="${gold}" stroke-opacity="0.28" stroke-width="${n(unit * 0.0012)}" stroke-dasharray="${n(unit * 0.0025)} ${n(unit * 0.018)}" stroke-linecap="round"/>`,
  );
  layers.push(
    `<path d="${underPath}" fill="none" stroke="${gold}" stroke-opacity="0.42" stroke-width="${n(unit * 0.0014)}"/>`,
  );

  for (let index = 0; index < 9; index += 1) {
    const angle = random.float(0, TAU);
    const distance = baseR * random.float(1.12, 1.75);
    const x = Math.min(
      width - unit * 0.025,
      Math.max(unit * 0.025, cx + Math.cos(angle) * distance),
    );
    const y = Math.min(
      height - unit * 0.025,
      Math.max(unit * 0.025, cy + Math.sin(angle) * distance),
    );
    layers.push(
      `<circle cx="${n(x)}" cy="${n(y)}" r="${n(unit * random.float(0.0035, 0.009))}" fill="${index % 2 === 0 ? champagne : gold}" opacity="${n(random.float(0.45, 0.85))}"/>`,
    );
  }
  layers.push(textStar(cx - baseR * 1.2, cy - baseR * 0.92, unit * 0.036, champagne, 0.92));
  layers.push(textStar(cx + baseR * 1.08, cy - baseR * 0.24, unit * 0.02, gold, 0.85));
  layers.push(textStar(cx + baseR * 0.6, cy + baseR * 1.12, unit * 0.016, champagne, 0.75));

  return { defs, body: finishArtwork(layers, texture, `blob-grain-${suffix}`, defs, seed) };
}

/* -------------------------------------------------------------------------- */
/* Generator                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Renders an organic blob in the requested style. Every style builds on the
 * same seeded silhouette; the style layers on its own composition, palette
 * treatment and finish (gradients, glow, grain, outlines).
 */
export function renderBlob(config: BlobConfig): GenerationResult {
  const { width, height, seed, style, background } = config;
  const suffix = seedSuffix(`${seed}:${style}:blob`);
  const random = createRandom(`blob:${seed}:${style}`);

  let rendered: BlobLayers;
  let paintsOwnBackground = false;
  switch (style) {
    case "minimal":
      rendered = renderMinimal(config, random, suffix);
      break;
    case "vibrant":
      rendered = renderVibrant(config, random, suffix);
      break;
    case "futuristic":
      rendered = renderFuturistic(config, random, suffix);
      paintsOwnBackground = true;
      break;
    case "organic":
      rendered = renderOrganic(config, random, suffix);
      break;
    case "retro":
      rendered = renderRetro(config, random, suffix);
      break;
    case "luxury":
      rendered = renderLuxury(config, random, suffix);
      break;
  }

  const body: string[] = [];
  if (!paintsOwnBackground && background) {
    body.push(`<rect width="${width}" height="${height}" fill="${background}"/>`);
  }
  body.push(...rendered.body);

  const svg = renderSvgDocument({
    width,
    height,
    title: `SVG Studio Blob — seed ${seed}`,
    defs: rendered.defs,
    body,
  });

  return { id: BLOB_ID, svg, width, height, seed };
}

export const blobGenerator = defineGenerator({
  id: BLOB_ID,
  name: "Blob Generator",
  description:
    "Art-directed organic blobs with layered compositions, gradients and optional texture.",
  schema: blobConfigSchema,
  render: renderBlob,
});
