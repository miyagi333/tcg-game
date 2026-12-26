/**
 * Small helpers for emitting valid, readable, standalone SVG markup.
 */
import { hashSeed } from "./random";

export const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

const XML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

/** Escapes text for use in element content and double-quoted attributes. */
export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => XML_ESCAPES[character] ?? character);
}

/**
 * Formats a coordinate compactly: fixed precision, no trailing zeros, never
 * `-0`, and rejects non-finite numbers so broken values never reach the SVG.
 */
export function formatNumber(value: number, precision = 2): string {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Cannot format non-finite number: ${String(value)}`);
  }
  const rounded = Number(value.toFixed(precision));
  return rounded === 0 ? "0" : String(rounded);
}

function indentBlock(block: string, spaces: number): string[] {
  const prefix = " ".repeat(spaces);
  return block.split("\n").map((line) => `${prefix}${line}`);
}

export interface SvgDocumentOptions {
  /** Canvas width in CSS pixels. */
  readonly width: number;
  /** Canvas height in CSS pixels. */
  readonly height: number;
  /** Human-readable title, exposed via `<title>` and `aria-label`. */
  readonly title: string;
  /** Definition blocks (`<linearGradient>`, `<pattern>`, …). */
  readonly defs?: readonly string[];
  /** Element markup rendered inside the root `<svg>`. */
  readonly body: readonly string[];
}

/**
 * Wraps body markup in a complete standalone `<svg>` document with explicit
 * `xmlns`, intrinsic size and matching `viewBox`.
 */
export function renderSvgDocument({
  width,
  height,
  title,
  defs = [],
  body,
}: SvgDocumentOptions): string {
  const lines: string[] = [
    `<svg xmlns="${SVG_NAMESPACE}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-label="${escapeXml(title)}">`,
    `  <title>${escapeXml(title)}</title>`,
  ];

  if (defs.length > 0) {
    lines.push("  <defs>");
    for (const def of defs) {
      lines.push(...indentBlock(def, 4));
    }
    lines.push("  </defs>");
  }

  for (const element of body) {
    lines.push(...indentBlock(element, 2));
  }

  lines.push("</svg>");
  return lines.join("\n");
}

/** Suffix that keeps element ids unique per seed within a shared document. */
export function seedSuffix(seed: string): string {
  return hashSeed(seed).toString(36);
}
