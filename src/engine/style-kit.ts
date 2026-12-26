/**
 * SVG building blocks shared by the style-aware generators: gradient
 * definitions, filters (blur, glow, grain), decorative geometry and the
 * background rectangle. Every helper returns plain markup; nothing here is
 * randomized, so generators stay in control of seeded determinism.
 */
import { formatNumber } from "./svg";

export interface GradientStopSpec {
  /** Position along the gradient, `0`–`1`. */
  readonly offset: number;
  /** Hex colour. */
  readonly color: string;
  /** Optional `stop-opacity` (`0`–`1`). */
  readonly opacity?: number | undefined;
}

function stopOpacityAttribute(opacity: number | undefined): string {
  if (opacity === undefined || opacity >= 1) {
    return "";
  }
  return ` stop-opacity="${formatNumber(Math.max(0, opacity), 2)}"`;
}

/** `<stop>` elements indented for inclusion in a gradient definition. */
export function stopsMarkup(stops: readonly GradientStopSpec[]): string[] {
  return stops.map(
    (stop) =>
      `  <stop offset="${formatNumber(stop.offset * 100)}%" stop-color="${stop.color}"${stopOpacityAttribute(stop.opacity)}/>`,
  );
}

/**
 * Linear gradient definition. Defaults to object-bounding-box coordinates
 * (`0`–`1`); pass `userSpaceOnUse` for absolute canvas coordinates.
 */
export function linearGradientDef({
  id,
  stops,
  x1 = 0,
  y1 = 0,
  x2 = 1,
  y2 = 1,
  userSpaceOnUse = false,
}: {
  readonly id: string;
  readonly stops: readonly GradientStopSpec[];
  readonly x1?: number;
  readonly y1?: number;
  readonly x2?: number;
  readonly y2?: number;
  readonly userSpaceOnUse?: boolean;
}): string {
  const units = userSpaceOnUse ? ` gradientUnits="userSpaceOnUse"` : "";
  return [
    `<linearGradient id="${id}"${units} x1="${formatNumber(x1)}" y1="${formatNumber(y1)}" x2="${formatNumber(x2)}" y2="${formatNumber(y2)}">`,
    ...stopsMarkup(stops),
    "</linearGradient>",
  ].join("\n");
}

/** Radial gradient definition, optionally with a focal point. */
export function radialGradientDef({
  id,
  stops,
  cx = 0.5,
  cy = 0.5,
  r = 0.5,
  fx,
  fy,
  userSpaceOnUse = false,
}: {
  readonly id: string;
  readonly stops: readonly GradientStopSpec[];
  readonly cx?: number;
  readonly cy?: number;
  readonly r?: number;
  readonly fx?: number | undefined;
  readonly fy?: number | undefined;
  readonly userSpaceOnUse?: boolean;
}): string {
  const units = userSpaceOnUse ? ` gradientUnits="userSpaceOnUse"` : "";
  const focal =
    fx !== undefined || fy !== undefined
      ? ` fx="${formatNumber(fx ?? cx)}" fy="${formatNumber(fy ?? cy)}"`
      : "";
  return [
    `<radialGradient id="${id}"${units} cx="${formatNumber(cx)}" cy="${formatNumber(cy)}" r="${formatNumber(r)}"${focal}>`,
    ...stopsMarkup(stops),
    "</radialGradient>",
  ].join("\n");
}

/** Flat background rectangle; `null` when no background colour is configured. */
export function backgroundRect(
  width: number,
  height: number,
  background: string | undefined,
): string | null {
  if (!background) {
    return null;
  }
  return `<rect width="${width}" height="${height}" fill="${background}"/>`;
}

/** Soft gaussian blur used for glows, backplates and atmospheric washes. */
export function blurFilterDef(id: string, deviation: number): string {
  return `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${formatNumber(deviation)}"/></filter>`;
}

/** Neon-style double blur merged with the source shape. */
export function glowFilterDef(id: string, deviation: number, strength = 1): string {
  const first = `<feGaussianBlur in="SourceGraphic" stdDeviation="${formatNumber(deviation)}" result="blur"/>`;
  return [
    `<filter id="${id}" x="-70%" y="-70%" width="240%" height="240%" color-interpolation-filters="sRGB">`,
    `  ${first}`,
    `  <feComponentTransfer in="blur" result="halo"><feFuncA type="linear" slope="${formatNumber(strength)}"/></feComponentTransfer>`,
    `  <feMerge>`,
    `    <feMergeNode in="halo"/>`,
    `    <feMergeNode in="halo"/>`,
    `    <feMergeNode in="SourceGraphic"/>`,
    `  </feMerge>`,
    `</filter>`,
  ].join("\n");
}

/**
 * Adds a fine monochrome grain to whatever the filter is applied to. Grain is
 * generated with `feTurbulence` and clipped to the element's own alpha, so
 * applying it to a `<g>` textures only the artwork inside without overlaying
 * the surrounding canvas.
 */
export function textureFilterDef(
  id: string,
  seedNumber: number,
  options: { readonly frequency?: number; readonly strength?: number } = {},
): string {
  const frequency = formatNumber(options.frequency ?? 0.9, 2);
  const strength = formatNumber(options.strength ?? 0.28, 2);
  const seed = Math.abs(Math.trunc(seedNumber)) % 997;
  return [
    `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">`,
    `  <feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="2" seed="${seed}" stitchTiles="stitch" result="noise"/>`,
    `  <feColorMatrix in="noise" type="saturate" values="0" result="mono"/>`,
    `  <feComponentTransfer in="mono" result="soft"><feFuncA type="linear" slope="${strength}"/></feComponentTransfer>`,
    `  <feComposite in="soft" in2="SourceAlpha" operator="in" result="grain"/>`,
    `  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="grain"/></feMerge>`,
    `</filter>`,
  ].join("\n");
}

/** Wraps arbitrary markup as a clip path definition. */
export function clipPathDef(id: string, content: string): string {
  return `<clipPath id="${id}">${content}</clipPath>`;
}

/**
 * Concave sparkle / star polygon around `(cx, cy)` with `points` tips.
 */
export function sparklePath({
  cx,
  cy,
  outer,
  inner,
  points = 4,
  rotation = 0,
}: {
  readonly cx: number;
  readonly cy: number;
  readonly outer: number;
  readonly inner: number;
  readonly points?: number;
  readonly rotation?: number;
}): string {
  const tips = Math.max(3, points);
  const start = (rotation * Math.PI) / 180 - Math.PI / 2;
  const step = Math.PI / tips;
  const commands: string[] = [];

  for (let index = 0; index < tips * 2; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = start + index * step;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    commands.push(`${index === 0 ? "M" : "L"}${formatNumber(x)} ${formatNumber(y)}`);
  }

  return `${commands.join(" ")} Z`;
}

/** Deterministic small integer suitable for `seed` attributes on filters. */
export function filterSeed(value: number): number {
  return Math.abs(Math.trunc(value)) % 997;
}
