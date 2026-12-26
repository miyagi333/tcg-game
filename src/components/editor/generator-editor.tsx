"use client";

import * as React from "react";
import { Check, Copy, Dices, Download, RotateCcw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { generateSvg, getStyleInfo, type GeneratorId } from "@/engine";
import { useEditorStore } from "@/store/editor-store";

import { BlobControls } from "./blob-controls";
import { CanvasControls } from "./canvas-controls";
import { GradientControls } from "./gradient-controls";
import { PatternControls } from "./pattern-controls";
import { StylePicker } from "./style-picker";
import { WaveControls } from "./wave-controls";

function safeFileSeed(seed: string): string {
  const cleaned = seed.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned || "seed";
}

function fallbackCopy(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  textarea.remove();
  return copied;
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator.clipboard?.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the legacy path (e.g. non-secure file:// previews).
    }
  }
  return fallbackCopy(text);
}

/**
 * Interactive editor mounted on `/generators/[slug]` for generators that have
 * an engine implementation. Configuration lives in Zustand; the preview and
 * code panel are recomputed from `generateSvg()` whenever it changes.
 */
export function GeneratorEditor({ id }: { id: GeneratorId }) {
  const config = useEditorStore((state) => state.configs[id]);
  const updateConfig = useEditorStore((state) => state.updateConfig);
  const randomize = useEditorStore((state) => state.randomize);
  const reset = useEditorStore((state) => state.reset);

  const [copyState, setCopyState] = React.useState<"idle" | "copied" | "error">("idle");
  const copyTimer = React.useRef<number | null>(null);

  const generated = React.useMemo(() => {
    try {
      return { result: generateSvg(id, config), error: null as string | null };
    } catch (error) {
      return {
        result: null,
        error: error instanceof Error ? error.message : "Unexpected generation error",
      };
    }
  }, [id, config]);

  React.useEffect(
    () => () => {
      if (copyTimer.current !== null) {
        window.clearTimeout(copyTimer.current);
      }
    },
    [],
  );

  const svg = generated.result?.svg ?? "";
  const fileSeed = safeFileSeed(config.seed);
  const fileName = `${id}-${fileSeed}.svg`;

  const handleCopy = async () => {
    if (!svg) {
      return;
    }
    const copied = await copyToClipboard(svg);
    setCopyState(copied ? "copied" : "error");
    if (copyTimer.current !== null) {
      window.clearTimeout(copyTimer.current);
    }
    copyTimer.current = window.setTimeout(() => setCopyState("idle"), 1800);
  };

  const handleDownload = () => {
    if (!svg) {
      return;
    }
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const copyLabel =
    copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy SVG";

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0 space-y-6">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface/70 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2.5">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-purple opacity-50" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-purple" />
              </span>
              <h2 className="text-sm font-semibold tracking-tight">Live preview</h2>
              <span className="hidden font-mono text-[11px] text-subtle-foreground sm:inline">
                {fileName}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" onClick={() => randomize(id)}>
                <Dices />
                Randomize
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => reset(id)}>
                <RotateCcw />
                Reset
              </Button>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <div className="flex h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-border bg-checker p-3 sm:h-[420px] sm:p-5 lg:h-[500px]">
              {generated.result ? (
                <div
                  data-testid="generator-preview"
                  className="flex size-full items-center justify-center [&>svg]:block [&>svg]:h-auto [&>svg]:max-h-full [&>svg]:w-auto [&>svg]:max-w-full [&>svg]:rounded-[2px] [&>svg]:shadow-[0_18px_40px_-20px_rgb(24_16_60/0.35)]"
                  // The engine builds this markup from Zod-validated values and escapes all text.
                  dangerouslySetInnerHTML={{ __html: generated.result.svg }}
                />
              ) : (
                <div role="alert" className="max-w-sm text-center">
                  <p className="text-sm font-medium text-foreground">Could not render preview</p>
                  <p className="mt-1 text-xs text-muted-foreground">{generated.error}</p>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="purple">{getStyleInfo(config.style).name}</Badge>
                <Badge variant="outline" className="font-mono font-normal">
                  {config.width} × {config.height}
                </Badge>
                <Badge variant="neutral" className="max-w-[16rem] truncate font-mono font-normal">
                  seed: {config.seed}
                </Badge>
              </div>
              <span className="text-[11px] text-subtle-foreground">Updates as you edit</span>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">SVG output</CardTitle>
              <CardDescription className="mt-1 font-mono text-xs">{fileName}</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" variant="outline" onClick={handleCopy}>
                {copyState === "copied" ? <Check /> : <Copy />}
                <span aria-live="polite">{copyLabel}</span>
              </Button>
              <Button type="button" size="sm" variant="secondary" onClick={handleDownload}>
                <Download />
                Download
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <pre
              aria-label="Generated SVG markup"
              className="max-h-60 overflow-auto rounded-xl border border-border bg-[#0b0b12] p-4 font-mono text-[11px] leading-relaxed text-white/85"
            >
              <code data-testid="svg-output">{svg}</code>
            </pre>
          </CardContent>
        </Card>
      </div>

      <Card className="lg:sticky lg:top-24">
        <CardHeader className="border-b border-border">
          <CardTitle className="text-base">Controls</CardTitle>
          <CardDescription>
            Tune the generator and the preview updates in real time.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-5">
          <StylePicker generatorId={id} />
          <Separator />
          <CanvasControls config={config} onChange={(patch) => updateConfig(id, patch)} />
          <Separator />
          {id === "blob" ? <BlobControls /> : null}
          {id === "wave" ? <WaveControls /> : null}
          {id === "gradient" ? <GradientControls /> : null}
          {id === "pattern" ? <PatternControls /> : null}
        </CardContent>
      </Card>
    </div>
  );
}
