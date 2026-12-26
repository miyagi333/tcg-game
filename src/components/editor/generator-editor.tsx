"use client";

import * as React from "react";
import { Check, Code, Copy, Dices, Download, Eye, ImageDown, RotateCcw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  PATTERN_FAMILY_INFO,
  PATTERN_PALETTES,
  generateSvg,
  getPatternPreset,
  getStyleInfo,
  type CanvasConfig,
  type GeneratorId,
} from "@/engine";
import { downloadBlob, svgToBlob, svgToPngBlob } from "@/lib/editor/export";
import { useEditorStore } from "@/store/editor-store";
import { cn } from "@/lib/utils";

import { BlobAdvancedControls, BlobControls } from "./blob-controls";
import { BackgroundControl, CanvasSizeControl, SeedControl } from "./canvas-controls";
import { AdvancedSection, ColorListControl, ControlSection, PalettePicker } from "./controls";
import {
  GradientAdvancedControls,
  GradientColorsControls,
  GradientControls,
} from "./gradient-controls";
import { PatternAdvancedControls, PatternControls } from "./pattern-controls";
import { StylePicker } from "./style-picker";
import { WaveAdvancedControls, WaveControls } from "./wave-controls";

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

type EditorView = "preview" | "code";

/**
 * Interactive editor mounted on `/generators/[slug]` for generators that have
 * an engine implementation. Configuration lives in Zustand; the preview, code
 * panel and PNG/SVG exports are recomputed from `generateSvg()` whenever it
 * changes.
 */
export function GeneratorEditor({ id }: { id: GeneratorId }) {
  const config = useEditorStore((state) => state.configs[id]);
  const updateConfig = useEditorStore((state) => state.updateConfig);
  const randomize = useEditorStore((state) => state.randomize);
  const reset = useEditorStore((state) => state.reset);

  const [view, setView] = React.useState<EditorView>("preview");
  const [copyState, setCopyState] = React.useState<"idle" | "copied" | "error">("idle");
  const [pngState, setPngState] = React.useState<"idle" | "exporting" | "error">("idle");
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
  const outputWidth = generated.result?.width ?? config.width;
  const outputHeight = generated.result?.height ?? config.height;
  const fileSeed = safeFileSeed(config.seed);
  const fileName = `${id}-${fileSeed}.svg`;

  const hasColors = "colors" in config;
  const familyInfo = "family" in config ? PATTERN_FAMILY_INFO[config.family] : null;
  const patternPreset =
    id === "pattern" && "preset" in config && config.preset
      ? getPatternPreset(config.preset)
      : undefined;
  const hasAdvanced = id !== "gradient" || ("type" in config && config.type === "radial");

  const patchConfig = (patch: Partial<CanvasConfig>) => {
    updateConfig(id, patch as Parameters<typeof updateConfig>[1]);
  };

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

  const handleDownloadSvg = () => {
    if (!svg) {
      return;
    }
    downloadBlob(svgToBlob(svg), fileName);
  };

  const handleDownloadPng = async () => {
    if (!svg || pngState === "exporting") {
      return;
    }
    setPngState("exporting");
    try {
      const png = await svgToPngBlob(svg, outputWidth, outputHeight);
      downloadBlob(png, `${id}-${fileSeed}.png`);
      setPngState("idle");
    } catch {
      setPngState("error");
    }
  };

  const copyLabel =
    copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy SVG";

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_356px] xl:grid-cols-[minmax(0,1fr)_384px]">
      <div className="min-w-0">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface/70 px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="relative flex size-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-purple opacity-50" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-purple" />
              </span>
              <h2 className="text-sm font-semibold tracking-tight">Live preview</h2>
              <span className="hidden truncate font-mono text-[11px] text-subtle-foreground sm:inline">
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

          <div className="p-3 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="Editor view"
                className="inline-flex rounded-full border border-border bg-surface p-1"
              >
                <button
                  type="button"
                  role="tab"
                  id={`editor-tab-preview-${id}`}
                  aria-controls={`editor-panel-preview-${id}`}
                  aria-selected={view === "preview"}
                  onClick={() => setView("preview")}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                    view === "preview"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Eye className="size-3.5" aria-hidden="true" />
                  Preview
                </button>
                <button
                  type="button"
                  role="tab"
                  id={`editor-tab-code-${id}`}
                  aria-controls={`editor-panel-code-${id}`}
                  aria-selected={view === "code"}
                  onClick={() => setView("code")}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                    view === "code"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Code className="size-3.5" aria-hidden="true" />
                  Code
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" size="sm" variant="outline" onClick={handleCopy}>
                  {copyState === "copied" ? <Check /> : <Copy />}
                  <span aria-live="polite">{copyLabel}</span>
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={handleDownloadSvg}>
                  <Download />
                  Download SVG
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={handleDownloadPng}
                  disabled={pngState === "exporting"}
                >
                  <ImageDown />
                  {pngState === "exporting" ? "Exporting PNG…" : "Download PNG"}
                </Button>
              </div>
            </div>

            <div
              id={`editor-panel-preview-${id}`}
              role="tabpanel"
              aria-labelledby={`editor-tab-preview-${id}`}
              hidden={view !== "preview"}
            >
              <div className="flex h-[320px] items-center justify-center overflow-hidden rounded-2xl border border-border bg-checker p-3 sm:h-[440px] sm:p-5 lg:h-[540px] xl:h-[600px]">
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
                  {familyInfo ? <Badge variant="blue">{familyInfo.name} family</Badge> : null}
                  {patternPreset ? (
                    <Badge variant="neutral">Preset · {patternPreset.name}</Badge>
                  ) : null}
                  <Badge variant="outline" className="font-mono font-normal">
                    {outputWidth} × {outputHeight}
                  </Badge>
                  <Badge variant="neutral" className="max-w-[16rem] truncate font-mono font-normal">
                    seed: {config.seed}
                  </Badge>
                </div>
                <span className="text-[11px] text-subtle-foreground">
                  {id === "pattern" && "tile" in config && config.tile
                    ? "Seamless tile output"
                    : "Updates as you edit"}
                </span>
              </div>
            </div>

            <div
              id={`editor-panel-code-${id}`}
              role="tabpanel"
              aria-labelledby={`editor-tab-code-${id}`}
              hidden={view !== "code"}
            >
              <pre
                aria-label="Generated SVG markup"
                className="max-h-[440px] overflow-auto rounded-2xl border border-border bg-[#0b0b12] p-4 font-mono text-[11px] leading-relaxed text-white/85"
              >
                <code data-testid="svg-output">{svg}</code>
              </pre>
              <p className="mt-2 text-[11px] text-subtle-foreground">
                {fileName} · {outputWidth} × {outputHeight} · copy or download above.
              </p>
            </div>

            {pngState === "error" ? (
              <p role="alert" className="mt-2 text-xs text-destructive">
                PNG export failed. Try again, or download the SVG and convert it locally.
              </p>
            ) : null}
          </div>
        </Card>
      </div>

      <Card className="min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
        <CardHeader className="border-b border-border">
          <CardTitle className="text-base">Controls</CardTitle>
          <CardDescription>
            Tune the generator and the preview updates in real time.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 pt-5">
          <StylePicker generatorId={id} />
          <Separator />

          {hasColors ? (
            <>
              <ColorListControl
                title="Colours"
                colors={config.colors}
                min={1}
                max={id === "blob" ? 4 : 6}
                onChange={(colors) => updateConfig(id, { colors } as never)}
              />
              {id === "pattern" ? (
                <ControlSection
                  title="Palettes"
                  description="Curated colour combinations — pick one, then fine-tune above."
                >
                  <PalettePicker
                    palettes={PATTERN_PALETTES}
                    activeColors={config.colors}
                    onSelect={(colors) => updateConfig("pattern", { colors })}
                  />
                </ControlSection>
              ) : null}
              <Separator />
            </>
          ) : null}

          {id === "gradient" ? (
            <>
              <GradientColorsControls />
              <Separator />
            </>
          ) : null}

          <BackgroundControl config={config} onChange={patchConfig} />
          <Separator />

          <CanvasSizeControl config={config} onChange={patchConfig} />
          <Separator />

          {id === "blob" ? <BlobControls /> : null}
          {id === "wave" ? <WaveControls /> : null}
          {id === "gradient" ? <GradientControls /> : null}
          {id === "pattern" ? <PatternControls /> : null}

          {hasAdvanced ? (
            <>
              <Separator />
              <AdvancedSection>
                {id === "blob" ? <BlobAdvancedControls /> : null}
                {id === "wave" ? <WaveAdvancedControls /> : null}
                {id === "gradient" ? <GradientAdvancedControls /> : null}
                {id === "pattern" ? <PatternAdvancedControls /> : null}
              </AdvancedSection>
            </>
          ) : null}

          <Separator />
          <SeedControl config={config} onChange={patchConfig} />
        </CardContent>
      </Card>
    </div>
  );
}
