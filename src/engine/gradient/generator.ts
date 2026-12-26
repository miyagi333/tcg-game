import { darkenColor, lightenColor, mixColors } from "@/engine/color";
import { paletteColor } from "@/engine/palette";
import { createRandom, hashSeed, type SeededRandom } from "@/engine/random";
import { openCatmullRomPath, type Point } from "@/engine/spline";
import {
  blurFilterDef,
  linearGradientDef,
  radialGradientDef,
  sparklePath,
  textureFilterDef,
} from "@/engine/style-kit";
import { formatNumber, renderSvgDocument, seedSuffix } from "@/engine/svg";
import { defineGenerator, type GenerationResult } from "@/engine/types";

import { gradientConfigSchema, type GradientConfig, type GradientStop } from "./schema";

const GRADIENT_ID = "gradient" as const;

const n = formatNumber;

interface Vector {
  readonly x: number;
  readonly y: number;
}

interface GradientLayers {
  readonly defs: string[];
  readonly body: string[];
}

/**
 * Endpoints of a linear gradient covering the full canvas: the gradient line
 * is centred and long enough to span the box when projected, which keeps the
 * first and last stops visible at the corners for any angle.
 */
function linearEndpoints(
  width: number,
  height: number,
  angleDegrees: number,
): { start: Vector; end: Vector } {
  const radians = (angleDegrees * Math.PI) / 180;
  const direction = { x: Math.cos(radians), y: Math.sin(radians) };
  const half = (Math.abs(width * direction.x) + Math.abs(height * direction.y)) / 2;
  const center = { x: width / 2, y: height / 2 };

  return {
    start: {
      x: center.x - direction.x * half,
      y: center.y - direction.y * half,
    },
    end: {
      x: center.x + direction.x * half,
      y: center.y + direction.y * half,
    },
  };
}

function primaryGradient(config: GradientConfig, id: string): string {
  const { width, height, type, angle, stops, cx, cy, radius } = config;
  const stopSpecs = stops.map((stop) => ({ offset: stop.offset, color: stop.color }));

  if (type === "linear") {
    const { start, end } = linearEndpoints(width, height, angle);
    return linearGradientDef({
      id,
      userSpaceOnUse: true,
      x1: start.x,
      y1: start.y,
      x2: end.x,
      y2: end.y,
      stops: stopSpecs,
    });
  }

  const centerX = cx * width;
  const centerY = cy * height;
  const gradientRadius = radius * (Math.hypot(width, height) / 2);
  return radialGradientDef({
    id,
    userSpaceOnUse: true,
    cx: centerX,
    cy: centerY,
    r: gradientRadius,
    stops: stopSpecs,
  });
}

function stopColors(stops: readonly GradientStop[]): string[] {
  return stops.map((stop) => stop.color);
}

function baseRect(width: number, height: number, gradientId: string): string {
  return `<rect width="${width}" height="${height}" fill="url(#${gradientId})"/>`;
}

/* -------------------------------------------------------------------------- */
/* Style renderers                                                             */
/* -------------------------------------------------------------------------- */

function renderMinimal(
  config: GradientConfig,
  primaryDef: string,
  gradientId: string,
): GradientLayers {
  return {
    defs: [primaryDef],
    body: [baseRect(config.width, config.height, gradientId)],
  };
}

function renderVibrant(
  config: GradientConfig,
  random: SeededRandom,
  suffix: string,
  primaryDef: string,
  gradientId: string,
): GradientLayers {
  const { width, height, stops, seed } = config;
  const unit = Math.min(width, height);
  const colors = stopColors(stops);
  const defs: string[] = [primaryDef];
  const body: string[] = [baseRect(width, height, gradientId)];

  const softId = `gradient-soft-${suffix}`;
  defs.push(blurFilterDef(softId, unit * 0.09));
  const grainId = `gradient-grain-${suffix}`;
  defs.push(
    textureFilterDef(grainId, hashSeed(`${seed}:gradient-texture`), {
      frequency: 0.95,
      strength: 0.2,
    }),
  );

  // Soft colour blooms: large blurred circles that behave like a lightweight
  // mesh over the base gradient without introducing extra gradient stops.
  const bloomCount = 5;
  for (let index = 0; index < bloomCount; index += 1) {
    const source = paletteColor(colors, index);
    const color =
      index % 3 === 0
        ? lightenColor(source, 0.3)
        : index === 4
          ? darkenColor(source, 0.22)
          : source;
    const cx = width * random.float(0.1, 0.9);
    const cy = height * random.float(0.12, 0.88);
    const radius = unit * random.float(0.22, 0.4);
    body.push(
      `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(radius)}" fill="${color}" opacity="${n(index === 4 ? 0.38 : random.float(0.34, 0.52))}" filter="url(#${softId})"/>`,
    );
  }

  // Delicate glass rings add structure over the soft blooms.
  for (let index = 0; index < 2; index += 1) {
    const cx = width * random.float(0.24, 0.76);
    const cy = height * random.float(0.24, 0.76);
    const radius = unit * random.float(0.16, 0.3);
    body.push(
      `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(radius)}" fill="none" stroke="#ffffff" stroke-opacity="0.26" stroke-width="${n(unit * 0.0022)}"/>`,
    );
  }

  for (let index = 0; index < 5; index += 1) {
    const x = width * random.float(0.08, 0.92);
    const y = height * random.float(0.08, 0.92);
    body.push(
      `<circle cx="${n(x)}" cy="${n(y)}" r="${n(unit * random.float(0.0035, 0.008))}" fill="#ffffff" opacity="${n(random.float(0.35, 0.7))}"/>`,
    );
  }

  return {
    defs,
    body: [`<g filter="url(#${grainId})">`, ...body.map((line) => `  ${line}`), "</g>"],
  };
}

function renderFuturistic(
  config: GradientConfig,
  random: SeededRandom,
  suffix: string,
  primaryDef: string,
  gradientId: string,
): GradientLayers {
  const { width, height, stops } = config;
  const unit = Math.min(width, height);
  const diagonal = Math.hypot(width, height);
  const colors = stopColors(stops);
  const defs: string[] = [primaryDef];
  const body: string[] = [baseRect(width, height, gradientId)];

  // Mesh glows: layered radial gradients placed across the canvas.
  const meshCount = 5;
  for (let index = 0; index < meshCount; index += 1) {
    const source = paletteColor(colors, index);
    const color = index % 2 === 0 ? lightenColor(source, 0.18) : source;
    const cx = width * random.float(0.12, 0.88);
    const cy = height * random.float(0.12, 0.88);
    const radius = unit * random.float(0.42, 0.78);
    const id = `gradient-mesh-${index}-${suffix}`;
    defs.push(
      radialGradientDef({
        id,
        userSpaceOnUse: true,
        cx,
        cy,
        r: radius,
        stops: [
          { offset: 0, color, opacity: 0.82 },
          { offset: 0.45, color, opacity: 0.34 },
          { offset: 1, color, opacity: 0 },
        ],
      }),
    );
    body.push(`<rect width="${width}" height="${height}" fill="url(#${id})"/>`);
  }

  // Deep vignette keeps the mesh luminous in the centre.
  const vignetteId = `gradient-vignette-${suffix}`;
  defs.push(
    radialGradientDef({
      id: vignetteId,
      userSpaceOnUse: true,
      cx: width * 0.5,
      cy: height * 0.48,
      r: diagonal * 0.62,
      stops: [
        { offset: 0, color: "#05060f", opacity: 0 },
        { offset: 0.62, color: "#05060f", opacity: 0.16 },
        { offset: 1, color: "#05060f", opacity: 0.72 },
      ],
    }),
  );
  body.push(`<rect width="${width}" height="${height}" fill="url(#${vignetteId})"/>`);

  const gridId = `gradient-grid-${suffix}`;
  const pitch = Math.max(36, unit * 0.08);
  defs.push(
    `<pattern id="${gridId}" width="${n(pitch)}" height="${n(pitch)}" patternUnits="userSpaceOnUse">`,
    `  <line x1="0" y1="0" x2="${n(pitch)}" y2="0" stroke="${lightenColor(paletteColor(colors, 0), 0.4)}" stroke-opacity="0.18" stroke-width="1"/>`,
    `  <line x1="0" y1="0" x2="0" y2="${n(pitch)}" stroke="${lightenColor(paletteColor(colors, 0), 0.4)}" stroke-opacity="0.18" stroke-width="1"/>`,
    "</pattern>",
  );
  body.push(`<rect width="${width}" height="${height}" fill="url(#${gridId})" opacity="0.55"/>`);

  // Horizon glow and bright core ring.
  const glowId = `gradient-glow-${suffix}`;
  defs.push(blurFilterDef(glowId, unit * 0.035));
  const accent = lightenColor(paletteColor(colors, 0), 0.35);
  const coreX = width * random.float(0.38, 0.62);
  const coreY = height * random.float(0.4, 0.58);
  body.push(
    `<circle cx="${n(coreX)}" cy="${n(coreY)}" r="${n(unit * 0.21)}" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="${n(unit * 0.0026)}" filter="url(#${glowId})"/>`,
    `<circle cx="${n(coreX)}" cy="${n(coreY)}" r="${n(unit * 0.21)}" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1.5"/>`,
    `<ellipse cx="${n(coreX)}" cy="${n(coreY)}" rx="${n(unit * 0.33)}" ry="${n(unit * 0.1)}" transform="rotate(-24 ${n(coreX)} ${n(coreY)})" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.4" stroke-dasharray="${n(unit * 0.006)} ${n(unit * 0.014)}"/>`,
  );

  // Stars and scan ticks.
  for (let index = 0; index < 24; index += 1) {
    const x = width * random.float(0.02, 0.98);
    const y = height * random.float(0.03, 0.97);
    body.push(
      `<circle cx="${n(x)}" cy="${n(y)}" r="${n(unit * random.float(0.0016, 0.0044))}" fill="#ffffff" opacity="${n(random.float(0.3, 0.85))}"/>`,
    );
  }
  for (let index = 0; index < 4; index += 1) {
    const y = height * random.float(0.1, 0.9);
    const x = index % 2 === 0 ? width * 0.06 : width * 0.94 - width * 0.1;
    body.push(
      `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x + width * 0.1)}" y2="${n(y)}" stroke="${accent}" stroke-opacity="0.5" stroke-width="1.2" stroke-linecap="round"/>`,
    );
  }

  return { defs, body };
}

function renderOrganic(
  config: GradientConfig,
  random: SeededRandom,
  suffix: string,
  primaryDef: string,
  gradientId: string,
): GradientLayers {
  const { width, height, stops, seed } = config;
  const unit = Math.min(width, height);
  const colors = stopColors(stops);
  const defs: string[] = [primaryDef];
  const artwork: string[] = [];

  // Watercolour-like washes built from radial gradients.
  const washCount = 4;
  for (let index = 0; index < washCount; index += 1) {
    const source = paletteColor(colors, index);
    const color = index % 2 === 0 ? lightenColor(source, 0.38) : mixColors(source, "#f7f1e3", 0.35);
    const cx = width * random.float(0.16, 0.84);
    const cy = height * random.float(0.18, 0.82);
    const radius = unit * random.float(0.34, 0.6);
    const id = `gradient-wash-${index}-${suffix}`;
    defs.push(
      radialGradientDef({
        id,
        userSpaceOnUse: true,
        cx,
        cy,
        r: radius,
        stops: [
          { offset: 0, color, opacity: 0.7 },
          { offset: 0.5, color, opacity: 0.32 },
          { offset: 1, color, opacity: 0 },
        ],
      }),
    );
    artwork.push(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(radius)}" fill="url(#${id})"/>`);
  }

  // Flowing contour lines.
  for (let wave = 0; wave < 3; wave += 1) {
    const points: Point[] = [];
    const baseY = height * random.float(0.28, 0.72);
    const amplitude = unit * random.float(0.04, 0.09);
    for (let sample = 0; sample <= 8; sample += 1) {
      const x = -width * 0.05 + (sample / 8) * width * 1.1;
      points.push({
        x,
        y: baseY + Math.sin(sample * 0.9 + wave * 1.7) * amplitude,
      });
    }
    artwork.push(
      `<path d="${openCatmullRomPath(points)}" fill="none" stroke="${lightenColor(paletteColor(colors, wave), 0.55)}" stroke-opacity="0.35" stroke-width="${n(unit * 0.002)}" stroke-linecap="round"/>`,
    );
  }

  for (let index = 0; index < 8; index += 1) {
    const x = width * random.float(0.05, 0.95);
    const y = height * random.float(0.06, 0.94);
    artwork.push(
      `<circle cx="${n(x)}" cy="${n(y)}" r="${n(unit * random.float(0.004, 0.012))}" fill="${lightenColor(paletteColor(colors, index), 0.35)}" opacity="${n(random.float(0.35, 0.65))}"/>`,
    );
  }

  const softId = `gradient-wash-soft-${suffix}`;
  defs.push(blurFilterDef(softId, unit * 0.06));
  const grainId = `gradient-grain-${suffix}`;
  defs.push(
    textureFilterDef(grainId, hashSeed(`${seed}:gradient-organic`), {
      frequency: 0.84,
      strength: 0.26,
    }),
  );

  const grained = [
    baseRect(width, height, gradientId),
    `<g filter="url(#${softId})" opacity="0.9">`,
    ...artwork.map((line) => `  ${line}`),
    "</g>",
  ];
  return {
    defs,
    body: [`<g filter="url(#${grainId})">`, ...grained.map((line) => `  ${line}`), "</g>"],
  };
}

function renderRetro(
  config: GradientConfig,
  random: SeededRandom,
  suffix: string,
  primaryDef: string,
  gradientId: string,
): GradientLayers {
  const { width, height, stops, seed } = config;
  const unit = Math.min(width, height);
  const colors = stopColors(stops);
  const orange = paletteColor(colors, 0);
  const mustard = paletteColor(colors, 1);
  const teal = paletteColor(colors, 2);
  const ink = "#241f1c";
  const cream = lightenColor(mustard, 0.72);
  const defs: string[] = [primaryDef];

  const dotsId = `gradient-dots-${suffix}`;
  defs.push(
    `<pattern id="${dotsId}" width="22" height="22" patternUnits="userSpaceOnUse">`,
    `  <circle cx="4.5" cy="4.5" r="2.5" fill="${ink}" fill-opacity="0.5"/>`,
    `  <circle cx="15.5" cy="15.5" r="2.5" fill="${ink}" fill-opacity="0.5"/>`,
    "</pattern>",
  );

  const body: string[] = [];
  const artwork: string[] = [baseRect(width, height, gradientId)];
  artwork.push(`<rect width="${width}" height="${height}" fill="url(#${dotsId})" opacity="0.17"/>`);

  // Retro sun with horizontal stripes.
  const sunX = width * 0.72;
  const sunY = height * 0.34;
  const sunR = unit * 0.26;
  const sunClip = `gradient-sun-clip-${suffix}`;
  defs.push(
    `<clipPath id="${sunClip}"><circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR)}"/></clipPath>`,
  );
  const sunStripes = `gradient-sun-stripes-${suffix}`;
  defs.push(
    `<pattern id="${sunStripes}" width="26" height="26" patternUnits="userSpaceOnUse">`,
    `  <rect width="26" height="13" fill="${cream}" fill-opacity="0.88"/>`,
    "</pattern>",
  );
  artwork.push(
    `<circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR)}" fill="${mustard}"/>`,
    `<g clip-path="url(#${sunClip})"><rect x="${n(sunX - sunR)}" y="${n(sunY - sunR)}" width="${n(sunR * 2)}" height="${n(sunR * 2)}" fill="url(#${sunStripes})"/></g>`,
    `<circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR)}" fill="none" stroke="${ink}" stroke-width="${n(unit * 0.012)}"/>`,
  );

  // Poster-like horizon bands.
  const bandColors = [cream, orange, teal, ink];
  for (let index = 0; index < 4; index += 1) {
    const bandHeight = unit * (0.022 + index * 0.006);
    const y = height * 0.82 + index * height * 0.042;
    artwork.push(
      `<rect x="${n(width * 0.05)}" y="${n(y)}" width="${n(width * 0.9)}" height="${n(bandHeight)}" fill="${paletteColor(bandColors, index)}" opacity="${n(0.85 - index * 0.14)}"/>`,
    );
  }

  // Sparkles.
  const sparkles = [
    { x: width * 0.17, y: height * 0.22, size: unit * 0.04, color: cream },
    { x: width * 0.87, y: height * 0.68, size: unit * 0.03, color: cream },
    { x: width * 0.3, y: height * 0.78, size: unit * 0.022, color: mustard },
  ];
  for (const sparkle of sparkles) {
    artwork.push(
      `<path d="${sparklePath({ cx: sparkle.x, cy: sparkle.y, outer: sparkle.size, inner: sparkle.size * 0.32, rotation: random.float(-12, 12) })}" fill="${sparkle.color}" stroke="${ink}" stroke-width="${n(unit * 0.0045)}" stroke-linejoin="round"/>`,
    );
  }

  const grainId = `gradient-grain-${suffix}`;
  defs.push(
    textureFilterDef(grainId, hashSeed(`${seed}:gradient-retro`), {
      frequency: 0.9,
      strength: 0.24,
    }),
  );
  body.push(`<g filter="url(#${grainId})">`, ...artwork.map((line) => `  ${line}`), "</g>");
  return { defs, body };
}

function renderLuxury(
  config: GradientConfig,
  random: SeededRandom,
  suffix: string,
  primaryDef: string,
  gradientId: string,
): GradientLayers {
  const { width, height, stops, seed } = config;
  const unit = Math.min(width, height);
  const diagonal = Math.hypot(width, height);
  const colors = stopColors(stops);
  const gold = paletteColor(colors, 0);
  const champagne = lightenColor(paletteColor(colors, 1), 0.25);
  const defs: string[] = [primaryDef];

  const glowsId = `gradient-lux-glow-${suffix}`;
  defs.push(
    radialGradientDef({
      id: glowsId,
      userSpaceOnUse: true,
      cx: width * 0.3,
      cy: height * 0.24,
      r: diagonal * 0.52,
      stops: [
        { offset: 0, color: champagne, opacity: 0.42 },
        { offset: 0.55, color: gold, opacity: 0.14 },
        { offset: 1, color: gold, opacity: 0 },
      ],
    }),
  );

  const vignetteId = `gradient-lux-vignette-${suffix}`;
  defs.push(
    radialGradientDef({
      id: vignetteId,
      userSpaceOnUse: true,
      cx: width * 0.5,
      cy: height * 0.48,
      r: diagonal * 0.66,
      stops: [
        { offset: 0, color: "#050505", opacity: 0 },
        { offset: 0.58, color: "#050505", opacity: 0.12 },
        { offset: 1, color: "#050505", opacity: 0.6 },
      ],
    }),
  );

  const sheenId = `gradient-lux-sheen-${suffix}`;
  defs.push(
    linearGradientDef({
      id: sheenId,
      x1: 0.1,
      y1: 0,
      x2: 0.72,
      y2: 1,
      stops: [
        { offset: 0, color: "#ffffff", opacity: 0 },
        { offset: 0.42, color: champagne, opacity: 0.2 },
        { offset: 0.55, color: "#ffffff", opacity: 0.06 },
        { offset: 1, color: "#ffffff", opacity: 0 },
      ],
    }),
  );

  const grainId = `gradient-grain-${suffix}`;
  defs.push(
    textureFilterDef(grainId, hashSeed(`${seed}:gradient-luxury`), {
      frequency: 0.88,
      strength: 0.2,
    }),
  );

  const artwork: string[] = [
    baseRect(width, height, gradientId),
    `<rect width="${width}" height="${height}" fill="url(#${glowsId})"/>`,
    `<rect width="${width}" height="${height}" fill="url(#${vignetteId})"/>`,
    `<rect width="${width}" height="${height}" fill="url(#${sheenId})"/>`,
  ];

  // Art-deco hairline arcs radiating from the lower-left corner.
  const originX = -width * 0.04;
  const originY = height * 1.06;
  for (let index = 0; index < 5; index += 1) {
    const radius = unit * (0.5 + index * 0.2);
    artwork.push(
      `<circle cx="${n(originX)}" cy="${n(originY)}" r="${n(radius)}" fill="none" stroke="${gold}" stroke-opacity="${n(0.36 - index * 0.055)}" stroke-width="${n(unit * 0.0014)}"/>`,
    );
  }

  // Thin inset frame, like a foil-stamped border.
  const inset = unit * 0.045;
  artwork.push(
    `<rect x="${n(inset)}" y="${n(inset)}" width="${n(width - inset * 2)}" height="${n(height - inset * 2)}" fill="none" stroke="${champagne}" stroke-opacity="0.42" stroke-width="${n(unit * 0.0016)}"/>`,
    `<rect x="${n(inset * 1.35)}" y="${n(inset * 1.35)}" width="${n(width - inset * 2.7)}" height="${n(height - inset * 2.7)}" fill="none" stroke="${gold}" stroke-opacity="0.2" stroke-width="1"/>`,
  );

  // Gold dust.
  for (let index = 0; index < 14; index += 1) {
    const x = width * random.float(0.06, 0.94);
    const y = height * random.float(0.06, 0.94);
    artwork.push(
      `<circle cx="${n(x)}" cy="${n(y)}" r="${n(unit * random.float(0.002, 0.006))}" fill="${index % 2 === 0 ? champagne : gold}" opacity="${n(random.float(0.35, 0.8))}"/>`,
    );
  }

  // Sparkles.
  const sparkles = [
    { x: width * 0.2, y: height * 0.24, size: unit * 0.04, color: champagne },
    { x: width * 0.82, y: height * 0.3, size: unit * 0.026, color: gold },
    { x: width * 0.72, y: height * 0.76, size: unit * 0.02, color: champagne },
    { x: width * 0.34, y: height * 0.68, size: unit * 0.016, color: gold },
  ];
  for (const sparkle of sparkles) {
    artwork.push(
      `<path d="${sparklePath({ cx: sparkle.x, cy: sparkle.y, outer: sparkle.size, inner: sparkle.size * 0.24 })}" fill="${sparkle.color}" opacity="0.88"/>`,
    );
  }

  return {
    defs,
    body: [`<g filter="url(#${grainId})">`, ...artwork.map((line) => `  ${line}`), "</g>"],
  };
}

/* -------------------------------------------------------------------------- */
/* Generator                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Renders a full-canvas gradient. Minimal keeps the lean legacy output (one
 * gradient definition, one fill rect); every other style layers blooms, mesh
 * washes, grain or deco details on top while preserving the configured stops.
 */
export function renderGradient(config: GradientConfig): GenerationResult {
  const { width, height, seed, style, background } = config;
  const gradientId = `gradient-fill-${seedSuffix(`${seed}:${style}:gradient`)}`;
  const random = createRandom(`gradient:${seed}:${style}`);
  const primaryDef = primaryGradient(config, gradientId);
  const suffix = seedSuffix(`${seed}:${style}:gradient`);

  let rendered: GradientLayers;
  switch (style) {
    case "minimal":
      rendered = renderMinimal(config, primaryDef, gradientId);
      break;
    case "vibrant":
      rendered = renderVibrant(config, random, suffix, primaryDef, gradientId);
      break;
    case "futuristic":
      rendered = renderFuturistic(config, random, suffix, primaryDef, gradientId);
      break;
    case "organic":
      rendered = renderOrganic(config, random, suffix, primaryDef, gradientId);
      break;
    case "retro":
      rendered = renderRetro(config, random, suffix, primaryDef, gradientId);
      break;
    case "luxury":
      rendered = renderLuxury(config, random, suffix, primaryDef, gradientId);
      break;
  }

  const body: string[] = [];
  if (background) {
    body.push(`<rect width="${width}" height="${height}" fill="${background}"/>`);
  }
  body.push(...rendered.body);

  const svg = renderSvgDocument({
    width,
    height,
    title: `SVG Studio Gradient — seed ${seed}`,
    defs: rendered.defs,
    body,
  });

  return { id: GRADIENT_ID, svg, width, height, seed };
}

export const gradientGenerator = defineGenerator({
  id: GRADIENT_ID,
  name: "Gradient Generator",
  description:
    "Linear, radial and mesh-like gradients with rich colour transitions and style-driven finishing.",
  schema: gradientConfigSchema,
  render: renderGradient,
});
