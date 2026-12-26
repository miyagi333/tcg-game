/**
 * Browser-side export helpers: file downloads plus SVG → PNG rasterisation.
 *
 * Everything runs locally in the browser via `Blob`, `URL`, `<canvas>` and
 * `<img>` — no network requests or server rendering are involved.
 */

export function svgToBlob(svg: string): Blob {
  return new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function loadSvgImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not rasterise the generated SVG"));
    image.src = src;
  });
}

/**
 * Rasterises a standalone SVG document to a transparent PNG at the requested
 * pixel size. Rejects when the browser cannot decode the SVG or encode PNG.
 */
export async function svgToPngBlob(svg: string, width: number, height: number): Promise<Blob> {
  if (typeof document === "undefined") {
    throw new Error("PNG export requires a browser environment");
  }
  const svgBlob = svgToBlob(svg);
  const canUseObjectUrl = typeof URL.createObjectURL === "function";
  const url = canUseObjectUrl
    ? URL.createObjectURL(svgBlob)
    : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  try {
    const image = await loadSvgImage(url);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Canvas 2D rendering is not available");
    }
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/png");
    });
    if (!png) {
      throw new Error("The browser could not encode the PNG");
    }
    return png;
  } finally {
    if (canUseObjectUrl && url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  }
}
