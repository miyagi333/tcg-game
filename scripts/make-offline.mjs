#!/usr/bin/env node
/**
 * Build a copy of the Next.js static export (`out/`) that also works when
 * opened directly via `file://` (double-clicking index.html).
 *
 * `out/` is left untouched so it stays deployment-ready: it references
 * root-absolute `/_next/...` URLs and hydrates correctly over HTTP. This
 * script copies it to `offline/` and rewrites those URLs to paths relative to
 * each HTML file's directory, which is what a browser needs on `file://`.
 *
 * Run via `pnpm export:offline` (which runs `next build` first).
 */
import { cp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";

const outDir = join(process.cwd(), "out");
const offlineDir = join(process.cwd(), "offline");

/** @param {string} dir */
async function collectHtml(dir) {
  /** @type {string[]} */
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectHtml(path)));
    } else if (entry.name.endsWith(".html")) {
      files.push(path);
    }
  }
  return files;
}

const ATTR = /(href|src|content)="(\/[^"]*)"/g;

/**
 * @param {string} html
 * @param {number} depth
 */
function relativize(html, depth) {
  const prefix = "../".repeat(depth);

  return html.replace(ATTR, (match, attr, value) => {
    if (value.startsWith("/_next/") || value.startsWith("/icon.svg")) {
      return `${attr}="${prefix}${value.slice(1)}"`;
    }
    if (value.startsWith("/opengraph-image")) {
      return `${attr}="${prefix}opengraph-image.png"`;
    }
    if (value === "/") {
      return `${attr}="${prefix}index.html"`;
    }
    if (value.endsWith("/") && !value.startsWith("//")) {
      return `${attr}="${prefix}${value.slice(1)}index.html"`;
    }
    return match;
  });
}

await rm(offlineDir, { recursive: true, force: true });
await cp(outDir, offlineDir, { recursive: true });

const htmlFiles = await collectHtml(offlineDir);

for (const file of htmlFiles) {
  const depth = relative(offlineDir, file).split(/[\\/]/).length - 1;
  const original = await readFile(file, "utf8");
  await writeFile(file, relativize(original, depth), "utf8");
}

console.log(`Relativized ${htmlFiles.length} HTML files into offline/`);
