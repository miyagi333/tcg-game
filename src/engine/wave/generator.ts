import { darkenColor, lightenColor, mixColors } from "@/engine/color";
import { paletteColor } from "@/engine/palette";
import { createRandom, hashSeed, type SeededRandom } from "@/engine/random";
import { openCatmullRomPath, type Point } from "@/engine/spline";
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

import { waveConfigSchema, type WaveConfig } from "./schema";

const WAVE_ID = "wave" as const;
const TAU = Math.PI * 2;

const n = formatNumber;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

interface WaveLayer {
  readonly index: number;
  readonly color: string;
  readonly curve: string;
  readonly closed: string;
  readonly crest: string;
  readonly progress: number;
  readonly baseline: number;
}

interface WaveLayers {
  readonly defs: string[];
  readonly body: string[];
}

/**
 * Samples each layer's curve. The primary wave carries most of the motion,
 * with two quieter harmonics and a per-layer amplitude scale so stacked
 * layers drift at slightly different heights instead of echoing each other.
 * With `amplitude: 0` every harmonic collapses and the result is a flat band
 * that is identical across seeds.
 */
function sampleLayers(config: WaveConfig, random: SeededRandom): WaveLayer[] {
  const { width, height, colors, layers, frequency } = config;
  const amplitude = Math.min(config.amplitude, height * 0.42);
  const topBaseline = amplitude + height * 0.06;
  const bottomBaseline = height - amplitude - height * 0.04;
  const baselineSpan = Math.max(bottomBaseline - topBaseline, 0);
  const samples = Math.max(24, Math.ceil(frequency * 16));

  const result: WaveLayer[] = [];
  for (let layer = 0; layer < layers; layer += 1) {
    const progress = layers === 1 ? 0.5 : layer / (layers - 1);
    const baseline = topBaseline + progress * baselineSpan;
    const phaseA = random.float(0, TAU);
    const phaseB = random.float(0, TAU);
    const phaseC = random.float(0, TAU);
    const layerScale = random.float(0.78, 1);

    const points: Point[] = [];
    for (let sample = 0; sample <= samples; sample += 1) {
      const progressX = sample / samples;
      const angle = TAU * frequency * progressX;
      const offset =
        amplitude *
        layerScale *
        (0.7 * Math.sin(angle + phaseA) +
          0.22 * Math.sin(angle * 2 + phaseB) +
          0.08 * Math.sin(angle * 3 + phaseC));
      points.push({
        x: progressX * width,
        y: clamp(baseline + offset, 0, height),
      });
    }

    const curve = openCatmullRomPath(points);
    result.push({
      index: layer,
      color: paletteColor(colors, layer),
      curve,
      closed: `${curve} L${n(width)} ${n(height)} L0 ${n(height)} Z`,
      crest: points.map((point) => `${n(point.x, 1)},${n(point.y, 1)}`).join(" "),
      progress,
      baseline,
    });
  }
  return result;
}

function layerGradient(
  id: string,
  color: string,
  stops: GradientStopSpec[] = [
    { offset: 0, color: lightenColor(color, 0.42), opacity: 0.96 },
    { offset: 0.5, color, opacity: 1 },
    { offset: 1, color: darkenColor(color, 0.18) },
  ],
): string {
  return linearGradientDef({ id, x1: 0, y1: 0, x2: 0, y2: 1, stops });
}

/* -------------------------------------------------------------------------- */
/* Style renderers                                                             */
/* -------------------------------------------------------------------------- */

function renderMinimal(layers: WaveLayer[]): WaveLayers {
  const body = layers.map(
    (layer) =>
      `<path d="${layer.closed}" fill="${layer.color}" fill-opacity="${n(0.84 + 0.16 * layer.progress)}"/>`,
  );
  return { defs: [], body };
}

function renderVibrant(
  config: WaveConfig,
  layers: WaveLayer[],
  random: SeededRandom,
  suffix: string,
): WaveLayers {
  const { width, height, colors } = config;
  const unit = Math.min(width, height);
  const defs: string[] = [];
  const body: string[] = [];

  const orbId = `wave-orb-${suffix}`;
  defs.push(
    radialGradientDef({
      id: orbId,
      cx: 0.5,
      cy: 0.5,
      r: 0.5,
      stops: [
        { offset: 0, color: "#ffffff", opacity: 0.92 },
        { offset: 0.42, color: lightenColor(paletteColor(colors, 0), 0.62), opacity: 0.5 },
        { offset: 1, color: lightenColor(paletteColor(colors, 2), 0.55), opacity: 0 },
      ],
    }),
  );

  const glowId = `wave-glow-${suffix}`;
  defs.push(blurFilterDef(glowId, unit * 0.03));

  for (const layer of layers) {
    defs.push(
      layerGradient(`wave-fill-${layer.index}-${suffix}`, layer.color, [
        { offset: 0, color: lightenColor(layer.color, 0.46), opacity: 0.97 },
        { offset: 0.48, color: layer.color, opacity: 1 },
        { offset: 1, color: mixColors(layer.color, paletteColor(colors, layer.index + 1), 0.28) },
      ]),
    );
  }

  body.push(
    `<circle cx="${n(width * 0.77)}" cy="${n(height * 0.2)}" r="${n(unit * 0.5)}" fill="url(#${orbId})" opacity="0.9"/>`,
    `<circle cx="${n(width * 0.77)}" cy="${n(height * 0.2)}" r="${n(unit * 0.235)}" fill="none" stroke="#ffffff" stroke-opacity="0.4" stroke-width="${n(unit * 0.002)}"/>`,
  );

  // Floating dots in the open sky above the waves.
  for (let index = 0; index < 10; index += 1) {
    const x = width * random.float(0.05, 0.95);
    const y = height * random.float(0.07, 0.5);
    const radius = unit * random.float(0.005, 0.016);
    const color = paletteColor(colors, index);
    if (index % 3 === 2) {
      body.push(
        `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radius)}" fill="none" stroke="${color}" stroke-opacity="0.55" stroke-width="${n(unit * 0.0022)}"/>`,
      );
    } else {
      body.push(
        `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radius)}" fill="${color}" opacity="${n(random.float(0.35, 0.72))}"/>`,
      );
    }
  }

  const artwork: string[] = [];
  for (const layer of layers) {
    const id = `wave-layer-${layer.index}-${suffix}`;
    artwork.push(
      `<use href="#${id}" filter="url(#${glowId})" opacity="0.42"/>`,
      `<path id="${id}" d="${layer.closed}" fill="url(#wave-fill-${layer.index}-${suffix})" fill-opacity="${n(0.94 + 0.06 * layer.progress)}"/>`,
      `<polyline points="${layer.crest}" fill="none" stroke="${lightenColor(layer.color, 0.7)}" stroke-opacity="0.62" stroke-width="${n(unit * 0.0024)}" stroke-linecap="round" stroke-linejoin="round"/>`,
    );
  }
  body.push(...artwork);

  // A couple of tiny white glints resting on the horizon.
  for (let index = 0; index < 3; index += 1) {
    const x = width * random.float(0.12, 0.88);
    const y = height * random.float(0.3, 0.66);
    body.push(
      `<line x1="${n(x - unit * 0.012)}" y1="${n(y)}" x2="${n(x + unit * 0.012)}" y2="${n(y)}" stroke="#ffffff" stroke-opacity="0.55" stroke-width="${n(unit * 0.0018)}" stroke-linecap="round"/>`,
      `<line x1="${n(x)}" y1="${n(y - unit * 0.012)}" x2="${n(x)}" y2="${n(y + unit * 0.012)}" stroke="#ffffff" stroke-opacity="0.55" stroke-width="${n(unit * 0.0018)}" stroke-linecap="round"/>`,
    );
  }

  return { defs, body };
}

function renderFuturistic(
  config: WaveConfig,
  layers: WaveLayer[],
  random: SeededRandom,
  suffix: string,
): WaveLayers {
  const { width, height, colors } = config;
  const unit = Math.min(width, height);
  const defs: string[] = [];
  const body: string[] = [];
  const cA = paletteColor(colors, 0);
  const cC = paletteColor(colors, 2);

  const gridId = `wave-grid-${suffix}`;
  const pitch = Math.max(32, unit * 0.075);
  defs.push(
    `<pattern id="${gridId}" width="${n(pitch)}" height="${n(pitch)}" patternUnits="userSpaceOnUse">`,
    `  <line x1="0" y1="0" x2="${n(pitch)}" y2="0" stroke="${cA}" stroke-opacity="0.16" stroke-width="1"/>`,
    `  <line x1="0" y1="0" x2="0" y2="${n(pitch)}" stroke="${cA}" stroke-opacity="0.16" stroke-width="1"/>`,
    "</pattern>",
  );
  body.push(`<rect width="${width}" height="${height}" fill="url(#${gridId})" opacity="0.65"/>`);

  const glowId = `wave-glow-${suffix}`;
  defs.push(glowFilterDef(glowId, unit * 0.022, 0.85));
  const softId = `wave-soft-${suffix}`;
  defs.push(blurFilterDef(softId, unit * 0.075));

  const horizonId = `wave-horizon-${suffix}`;
  defs.push(
    linearGradientDef({
      id: horizonId,
      x1: 0,
      y1: 0,
      x2: 0,
      y2: 1,
      stops: [
        { offset: 0, color: cC, opacity: 0 },
        { offset: 0.65, color: cC, opacity: 0.3 },
        { offset: 1, color: cA, opacity: 0.62 },
      ],
    }),
  );
  body.push(
    `<rect x="0" y="${n(height * 0.42)}" width="${width}" height="${n(height * 0.3)}" fill="url(#${horizonId})" filter="url(#${softId})"/>`,
  );

  for (const layer of layers) {
    defs.push(
      layerGradient(`wave-fill-${layer.index}-${suffix}`, layer.color, [
        { offset: 0, color: lightenColor(layer.color, 0.38), opacity: 0.96 },
        { offset: 0.4, color: layer.color, opacity: 0.98 },
        { offset: 1, color: darkenColor(layer.color, 0.42) },
      ]),
    );
  }

  // Stars scattered in the upper sky.
  for (let index = 0; index < 26; index += 1) {
    const x = width * random.float(0.02, 0.98);
    const y = height * random.float(0.04, 0.55);
    const radius = unit * random.float(0.0018, 0.0048);
    body.push(
      `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radius)}" fill="${index % 4 === 0 ? cC : "#ffffff"}" opacity="${n(random.float(0.35, 0.9))}"/>`,
    );
  }

  // Distant ringed planet.
  const planetX = width * 0.8;
  const planetY = height * 0.22;
  const planetR = unit * 0.095;
  const planetId = `wave-planet-${suffix}`;
  defs.push(
    radialGradientDef({
      id: planetId,
      cx: 0.35,
      cy: 0.3,
      r: 0.8,
      stops: [
        { offset: 0, color: lightenColor(cA, 0.42) },
        { offset: 0.55, color: mixColors(cA, cC, 0.45) },
        { offset: 1, color: darkenColor(cC, 0.5) },
      ],
    }),
  );
  body.push(
    `<circle cx="${n(planetX)}" cy="${n(planetY)}" r="${n(planetR)}" fill="url(#${planetId})" filter="url(#${glowId})"/>`,
    `<ellipse cx="${n(planetX)}" cy="${n(planetY)}" rx="${n(planetR * 1.65)}" ry="${n(planetR * 0.36)}" transform="rotate(-18 ${n(planetX)} ${n(planetY)})" fill="none" stroke="${lightenColor(cA, 0.35)}" stroke-opacity="0.65" stroke-width="${n(unit * 0.0022)}"/>`,
  );

  const artwork: string[] = [];
  for (const layer of layers) {
    const id = `wave-layer-${layer.index}-${suffix}`;
    artwork.push(
      `<use href="#${id}" filter="url(#${glowId})" opacity="0.6"/>`,
      `<path id="${id}" d="${layer.closed}" fill="url(#wave-fill-${layer.index}-${suffix})"/>`,
      `<polyline points="${layer.crest}" fill="none" stroke="${lightenColor(layer.color, 0.55)}" stroke-opacity="0.8" stroke-width="${n(unit * 0.0022)}" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<polyline points="${layer.crest}" transform="translate(0 ${n(unit * 0.012)})" fill="none" stroke="${lightenColor(layer.color, 0.3)}" stroke-opacity="0.28" stroke-width="${n(unit * 0.0014)}" stroke-dasharray="${n(unit * 0.008)} ${n(unit * 0.01)}" stroke-linecap="round"/>`,
    );
  }
  body.push(...artwork);

  // Scan lines near the top-left corner.
  for (let index = 0; index < 4; index += 1) {
    const y = height * (0.1 + index * 0.022);
    body.push(
      `<line x1="${n(width * 0.055)}" y1="${n(y)}" x2="${n(width * 0.055 + width * (0.11 - index * 0.018))}" y2="${n(y)}" stroke="${lightenColor(cA, 0.25)}" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>`,
    );
  }

  return { defs, body };
}

function renderOrganic(
  config: WaveConfig,
  layers: WaveLayer[],
  random: SeededRandom,
  suffix: string,
): WaveLayers {
  const { width, height, colors, seed } = config;
  const unit = Math.min(width, height);
  const defs: string[] = [];
  const body: string[] = [];

  const washId = `wave-wash-${suffix}`;
  defs.push(
    radialGradientDef({
      id: washId,
      cx: 0.5,
      cy: 0.42,
      r: 0.55,
      stops: [
        { offset: 0, color: lightenColor(paletteColor(colors, 2), 0.68), opacity: 0.9 },
        { offset: 0.6, color: lightenColor(paletteColor(colors, 3), 0.45), opacity: 0.42 },
        { offset: 1, color: lightenColor(paletteColor(colors, 0), 0.7), opacity: 0 },
      ],
    }),
  );
  body.push(
    `<ellipse cx="${n(width * 0.52)}" cy="${n(height * 0.24)}" rx="${n(width * 0.5)}" ry="${n(height * 0.34)}" fill="url(#${washId})"/>`,
  );

  const softId = `wave-soft-${suffix}`;
  defs.push(blurFilterDef(softId, unit * 0.04));

  for (const layer of layers) {
    defs.push(
      layerGradient(`wave-fill-${layer.index}-${suffix}`, layer.color, [
        { offset: 0, color: lightenColor(layer.color, 0.4), opacity: 0.86 },
        { offset: 0.55, color: layer.color, opacity: 0.92 },
        { offset: 1, color: darkenColor(layer.color, 0.12), opacity: 0.96 },
      ]),
    );
  }

  const artwork: string[] = [];
  for (const layer of layers) {
    const id = `wave-layer-${layer.index}-${suffix}`;
    artwork.push(
      `<path id="${id}" d="${layer.closed}" fill="url(#wave-fill-${layer.index}-${suffix})"/>`,
      `<polyline points="${layer.crest}" fill="none" stroke="${lightenColor(layer.color, 0.58)}" stroke-opacity="0.5" stroke-width="${n(unit * 0.0026)}" stroke-linecap="round" stroke-linejoin="round"/>`,
    );
  }

  // Soft leaf-like sprigs drifting above the first wave.
  for (let index = 0; index < 5; index += 1) {
    const x = width * random.float(0.1, 0.9);
    const y = height * random.float(0.08, 0.34);
    const leaf = unit * random.float(0.02, 0.036);
    artwork.push(
      `<path d="${sparklePath({ cx: x, cy: y, outer: leaf, inner: leaf * 0.36, points: 4, rotation: random.float(-20, 20) })}" fill="${paletteColor(colors, index + 1)}" opacity="${n(random.float(0.35, 0.62))}"/>`,
    );
  }

  // Pollen dots.
  for (let index = 0; index < 9; index += 1) {
    const x = width * random.float(0.04, 0.96);
    const y = height * random.float(0.06, 0.5);
    artwork.push(
      `<circle cx="${n(x)}" cy="${n(y)}" r="${n(unit * random.float(0.004, 0.011))}" fill="${paletteColor(colors, index + 2)}" opacity="${n(random.float(0.35, 0.68))}"/>`,
    );
  }

  defs.push(
    textureFilterDef(`wave-grain-${suffix}`, hashSeed(`${seed}:wave-texture`), {
      frequency: 0.82,
      strength: 0.22,
    }),
  );
  body.push(
    `<g filter="url(#wave-grain-${suffix})">`,
    ...artwork.map((line) => `  ${line}`),
    "</g>",
  );

  return { defs, body };
}

function renderRetro(
  config: WaveConfig,
  layers: WaveLayer[],
  random: SeededRandom,
  suffix: string,
): WaveLayers {
  const { width, height, colors, seed } = config;
  const unit = Math.min(width, height);
  const defs: string[] = [];
  const body: string[] = [];
  const orange = paletteColor(colors, 0);
  const mustard = paletteColor(colors, 1);
  const cream = lightenColor(mustard, 0.72);
  const ink = "#241f1c";

  const dotsId = `wave-dots-${suffix}`;
  defs.push(
    `<pattern id="${dotsId}" width="20" height="20" patternUnits="userSpaceOnUse">`,
    `  <circle cx="4" cy="4" r="2.4" fill="${ink}" fill-opacity="0.5"/>`,
    `  <circle cx="14" cy="14" r="2.4" fill="${ink}" fill-opacity="0.5"/>`,
    "</pattern>",
  );
  body.push(`<rect width="${width}" height="${height}" fill="url(#${dotsId})" opacity="0.16"/>`);

  const sunX = width * 0.76;
  const sunY = height * 0.24;
  const sunR = unit * 0.19;
  const sunClip = `wave-sun-clip-${suffix}`;
  defs.push(
    `<clipPath id="${sunClip}"><circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR)}"/></clipPath>`,
  );
  const sunStripes = `wave-sun-stripes-${suffix}`;
  defs.push(
    `<pattern id="${sunStripes}" width="22" height="22" patternUnits="userSpaceOnUse">`,
    `  <rect width="22" height="11" fill="${cream}" fill-opacity="0.85"/>`,
    "</pattern>",
  );
  body.push(
    `<circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR)}" fill="${orange}"/>`,
    `<g clip-path="url(#${sunClip})"><rect x="${n(sunX - sunR)}" y="${n(sunY - sunR)}" width="${n(sunR * 2)}" height="${n(sunR * 2)}" fill="url(#${sunStripes})"/></g>`,
    `<circle cx="${n(sunX)}" cy="${n(sunY)}" r="${n(sunR)}" fill="none" stroke="${ink}" stroke-width="${n(unit * 0.011)}"/>`,
  );

  // A few horizontal cloud bars near the sun.
  for (let index = 0; index < 3; index += 1) {
    const y = height * random.float(0.1, 0.4);
    const x = width * random.float(0.08, 0.55);
    const length = width * random.float(0.08, 0.16);
    body.push(
      `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x + length)}" y2="${n(y)}" stroke="${ink}" stroke-opacity="0.65" stroke-width="${n(unit * 0.005)}" stroke-linecap="round"/>`,
    );
  }

  for (const layer of layers) {
    defs.push(
      layerGradient(`wave-fill-${layer.index}-${suffix}`, layer.color, [
        { offset: 0, color: lightenColor(layer.color, 0.16) },
        { offset: 0.55, color: layer.color },
        { offset: 1, color: darkenColor(layer.color, 0.12) },
      ]),
    );
  }

  const artwork: string[] = [];
  for (const layer of layers) {
    const strokeWidth = n(unit * 0.009);
    artwork.push(
      `<path d="${layer.closed}" transform="translate(${n(unit * 0.012)} ${n(unit * 0.016)})" fill="${ink}" opacity="0.85"/>`,
      `<path d="${layer.closed}" fill="url(#wave-fill-${layer.index}-${suffix})" stroke="${ink}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`,
      `<polyline points="${layer.crest}" fill="none" stroke="${cream}" stroke-opacity="0.42" stroke-width="${n(unit * 0.0024)}" stroke-linecap="round" stroke-linejoin="round"/>`,
    );
  }

  defs.push(
    textureFilterDef(`wave-grain-${suffix}`, hashSeed(`${seed}:wave-retro`), {
      frequency: 0.9,
      strength: 0.24,
    }),
  );
  body.push(
    `<g filter="url(#wave-grain-${suffix})">`,
    ...artwork.map((line) => `  ${line}`),
    "</g>",
  );

  // Three retro sparkles.
  const sparkles = [
    { x: width * 0.14, y: height * 0.2, size: unit * 0.032, color: cream },
    { x: width * 0.3, y: height * 0.34, size: unit * 0.02, color: mustard },
    { x: width * 0.9, y: height * 0.42, size: unit * 0.024, color: orange },
  ];
  for (const sparkle of sparkles) {
    body.push(
      `<path d="${sparklePath({ cx: sparkle.x, cy: sparkle.y, outer: sparkle.size, inner: sparkle.size * 0.32 })}" fill="${sparkle.color}" stroke="${ink}" stroke-width="${n(unit * 0.004)}" stroke-linejoin="round"/>`,
    );
  }

  return { defs, body };
}

function renderLuxury(
  config: WaveConfig,
  layers: WaveLayer[],
  random: SeededRandom,
  suffix: string,
): WaveLayers {
  const { width, height, colors, seed } = config;
  const unit = Math.min(width, height);
  const defs: string[] = [];
  const body: string[] = [];
  const gold = paletteColor(colors, 0);
  const champagne = paletteColor(colors, 1);
  const deep = paletteColor(colors, 2);

  const haloId = `wave-halo-${suffix}`;
  defs.push(
    radialGradientDef({
      id: haloId,
      cx: 0.5,
      cy: 0.35,
      r: 0.5,
      stops: [
        { offset: 0, color: lightenColor(gold, 0.25), opacity: 0.34 },
        { offset: 0.55, color: gold, opacity: 0.1 },
        { offset: 1, color: deep, opacity: 0 },
      ],
    }),
  );
  body.push(
    `<ellipse cx="${n(width * 0.5)}" cy="${n(height * 0.34)}" rx="${n(width * 0.55)}" ry="${n(height * 0.52)}" fill="url(#${haloId})"/>`,
  );

  const softId = `wave-soft-${suffix}`;
  defs.push(blurFilterDef(softId, unit * 0.045));

  for (const layer of layers) {
    defs.push(
      layerGradient(`wave-fill-${layer.index}-${suffix}`, layer.color, [
        { offset: 0, color: lightenColor(layer.color, 0.32), opacity: 0.94 },
        { offset: 0.46, color: layer.color, opacity: 1 },
        { offset: 1, color: darkenColor(layer.color, 0.34) },
      ]),
    );
  }

  const artwork: string[] = [];
  for (const layer of layers) {
    const id = `wave-layer-${layer.index}-${suffix}`;
    artwork.push(
      `<use href="#${id}" filter="url(#${softId})" opacity="0.35"/>`,
      `<path id="${id}" d="${layer.closed}" fill="url(#wave-fill-${layer.index}-${suffix})"/>`,
      `<polyline points="${layer.crest}" fill="none" stroke="${champagne}" stroke-opacity="0.62" stroke-width="${n(unit * 0.0016)}" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<polyline points="${layer.crest}" transform="translate(0 ${n(unit * 0.009)})" fill="none" stroke="${gold}" stroke-opacity="0.24" stroke-width="${n(unit * 0.0012)}" stroke-linecap="round" stroke-linejoin="round"/>`,
    );
  }

  // Gold dust in the upper half.
  for (let index = 0; index < 14; index += 1) {
    const x = width * random.float(0.04, 0.96);
    const y = height * random.float(0.06, 0.52);
    artwork.push(
      `<circle cx="${n(x)}" cy="${n(y)}" r="${n(unit * random.float(0.0025, 0.007))}" fill="${index % 2 === 0 ? champagne : gold}" opacity="${n(random.float(0.4, 0.8))}"/>`,
    );
  }
  artwork.push(
    `<path d="${sparklePath({ cx: width * 0.19, cy: height * 0.2, outer: unit * 0.032, inner: unit * 0.008 })}" fill="${champagne}" opacity="0.9"/>`,
    `<path d="${sparklePath({ cx: width * 0.7, cy: height * 0.13, outer: unit * 0.02, inner: unit * 0.005 })}" fill="${gold}" opacity="0.8"/>`,
    `<path d="${sparklePath({ cx: width * 0.88, cy: height * 0.36, outer: unit * 0.016, inner: unit * 0.004 })}" fill="${champagne}" opacity="0.7"/>`,
  );

  defs.push(
    textureFilterDef(`wave-grain-${suffix}`, hashSeed(`${seed}:wave-luxury`), {
      frequency: 0.86,
      strength: 0.2,
    }),
  );
  body.push(
    `<g filter="url(#wave-grain-${suffix})">`,
    ...artwork.map((line) => `  ${line}`),
    "</g>",
  );

  return { defs, body };
}

/* -------------------------------------------------------------------------- */
/* Generator                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Renders stacked, smoothly curved waves in the requested style. Layers are
 * painted back-to-front with each baseline stepped down the canvas. The
 * minimal style stays one flat path per layer; richer styles add per-layer
 * gradients, glow, rim highlights, atmosphere and grain.
 */
export function renderWave(config: WaveConfig): GenerationResult {
  const { width, height, seed, style, background } = config;
  const suffix = seedSuffix(`${seed}:${style}:wave`);
  const random = createRandom(`wave:${seed}:${style}`);
  const layers = sampleLayers(config, random);

  let rendered: WaveLayers;
  switch (style) {
    case "minimal":
      rendered = renderMinimal(layers);
      break;
    case "vibrant":
      rendered = renderVibrant(config, layers, random, suffix);
      break;
    case "futuristic":
      rendered = renderFuturistic(config, layers, random, suffix);
      break;
    case "organic":
      rendered = renderOrganic(config, layers, random, suffix);
      break;
    case "retro":
      rendered = renderRetro(config, layers, random, suffix);
      break;
    case "luxury":
      rendered = renderLuxury(config, layers, random, suffix);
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
    title: `SVG Studio Wave — seed ${seed}`,
    defs: rendered.defs,
    body,
  });

  return { id: WAVE_ID, svg, width, height, seed };
}

export const waveGenerator = defineGenerator({
  id: WAVE_ID,
  name: "Wave Generator",
  description: "Layered waves with varied curves, depth, gradients and style-driven atmosphere.",
  schema: waveConfigSchema,
  render: renderWave,
});
