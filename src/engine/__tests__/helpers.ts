import { expect } from "vitest";

/**
 * Lightweight XML well-formedness check tailored to the markup the engine
 * emits. Catches unclosed elements, mismatched closing tags and stray angle
 * brackets without pulling in a full XML parser.
 */
export function findXmlProblems(markup: string): string[] {
  const problems: string[] = [];
  const tagPattern = /<\/?([A-Za-z][\w:-]*)(?:\s[^<>]*?)?\/?>/g;
  const stack: string[] = [];
  let match: RegExpExecArray | null;
  let lastIndex = 0;

  while ((match = tagPattern.exec(markup)) !== null) {
    const between = markup.slice(lastIndex, match.index);
    if (between.includes("<") || between.includes(">")) {
      problems.push(`Stray angle bracket in text: ${between.trim().slice(0, 40)}`);
    }
    lastIndex = tagPattern.lastIndex;

    const full = match[0];
    const name = match[1];
    if (!name) {
      continue;
    }

    if (full.startsWith("</")) {
      const open = stack.pop();
      if (open !== name) {
        problems.push(`Mismatched </${name}> (expected </${open ?? "nothing"}>)`);
      }
    } else if (!full.endsWith("/>")) {
      stack.push(name);
    }
  }

  const tail = markup.slice(lastIndex);
  if (tail.includes("<") || tail.includes(">")) {
    problems.push(`Stray angle bracket after final tag: ${tail.trim().slice(0, 40)}`);
  }
  if (stack.length > 0) {
    problems.push(`Unclosed elements: ${stack.join(", ")}`);
  }

  return problems;
}

/**
 * Asserts `svg` is a complete standalone SVG document for the given canvas,
 * is well-formed XML, and carries no leaked invalid numbers.
 */
export function expectValidSvg(svg: string, width: number, height: number): void {
  expect(svg.startsWith("<svg ")).toBe(true);
  expect(svg.endsWith("</svg>")).toBe(true);
  expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svg).toContain(`width="${width}"`);
  expect(svg).toContain(`height="${height}"`);
  expect(svg).toContain(`viewBox="0 0 ${width} ${height}"`);
  expect(svg).toContain('role="img"');
  expect(svg).not.toMatch(/NaN|undefined|Infinity|\[object/);
  expect(findXmlProblems(svg)).toEqual([]);
}

/** Extracts every numeric literal from a path `d` attribute. */
export function pathNumbers(svg: string): number[] {
  const matches = svg.match(/d="([^"]+)"/g) ?? [];
  return matches.flatMap((attribute) => (attribute.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number));
}

/** Every coordinate pair (anchors and Bézier controls) across all paths. */
export function pathPoints(svg: string): { x: number; y: number }[] {
  const numbers = pathNumbers(svg);
  const points: { x: number; y: number }[] = [];
  for (let index = 0; index + 1 < numbers.length; index += 2) {
    points.push({ x: numbers[index] ?? Number.NaN, y: numbers[index + 1] ?? Number.NaN });
  }
  return points;
}
