import { formatNumber } from "./svg";

/**
 * Smooth curves through points, built from Catmull-Rom splines converted to
 * cubic Béziers. No dependency on any graphics library.
 */

export interface Point {
  readonly x: number;
  readonly y: number;
}

function pointAt(points: readonly Point[], index: number): Point {
  const point = points[index];
  if (!point) {
    throw new RangeError(`Spline point ${index} is out of range`);
  }
  return point;
}

function cubicControlPoints(p0: Point, p1: Point, p2: Point, p3: Point): { c1: Point; c2: Point } {
  return {
    c1: { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 },
    c2: { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 },
  };
}

/**
 * Closed, smooth path through every point (for blobs). Needs at least three
 * points; the curve is C1-continuous across the seam.
 */
export function closedCatmullRomPath(points: readonly Point[]): string {
  const count = points.length;
  if (count < 3) {
    throw new RangeError("A closed spline needs at least 3 points");
  }

  const first = pointAt(points, 0);
  let path = `M${formatNumber(first.x)} ${formatNumber(first.y)}`;

  for (let index = 0; index < count; index += 1) {
    const p0 = pointAt(points, (index - 1 + count) % count);
    const p1 = pointAt(points, index);
    const p2 = pointAt(points, (index + 1) % count);
    const p3 = pointAt(points, (index + 2) % count);
    const { c1, c2 } = cubicControlPoints(p0, p1, p2, p3);
    path += ` C${formatNumber(c1.x)} ${formatNumber(c1.y)}, ${formatNumber(c2.x)} ${formatNumber(c2.y)}, ${formatNumber(p2.x)} ${formatNumber(p2.y)}`;
  }

  return `${path} Z`;
}

/**
 * Open, smooth path through every point (for waves). Needs at least two
 * points; the first and last points are interpolated exactly.
 */
export function openCatmullRomPath(points: readonly Point[]): string {
  const count = points.length;
  if (count < 2) {
    throw new RangeError("An open spline needs at least 2 points");
  }

  const first = pointAt(points, 0);
  let path = `M${formatNumber(first.x)} ${formatNumber(first.y)}`;

  if (count === 2) {
    const second = pointAt(points, 1);
    return `${path} L${formatNumber(second.x)} ${formatNumber(second.y)}`;
  }

  for (let index = 0; index < count - 1; index += 1) {
    const p0 = pointAt(points, index === 0 ? 0 : index - 1);
    const p1 = pointAt(points, index);
    const p2 = pointAt(points, index + 1);
    const p3 = pointAt(points, index + 2 < count ? index + 2 : count - 1);
    const { c1, c2 } = cubicControlPoints(p0, p1, p2, p3);
    path += ` C${formatNumber(c1.x)} ${formatNumber(c1.y)}, ${formatNumber(c2.x)} ${formatNumber(c2.y)}, ${formatNumber(p2.x)} ${formatNumber(p2.y)}`;
  }

  return path;
}
