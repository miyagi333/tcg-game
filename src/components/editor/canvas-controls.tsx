"use client";

import * as React from "react";

import type { CanvasConfig } from "@/engine";
import { CANVAS_MAX, CANVAS_MIN, CANVAS_PRESETS } from "@/lib/editor/config";
import { cn } from "@/lib/utils";

import { ColorField, ControlSection, NumberField, Switch, fieldClassName } from "./controls";

type CanvasPatch = Partial<CanvasConfig>;

/** Background fill control (order: Colors → Background → Canvas → …). */
export function BackgroundControl({
  config,
  onChange,
}: {
  config: CanvasConfig;
  onChange: (patch: CanvasPatch) => void;
}) {
  const backgroundLabelId = React.useId();
  const background = config.background;

  return (
    <ControlSection title="Background">
      <div className="rounded-xl border border-border bg-surface/60 p-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p id={backgroundLabelId} className="text-sm font-medium text-foreground">
              Background
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
              Off leaves the canvas transparent
            </p>
          </div>
          <Switch
            checked={Boolean(background)}
            labelledBy={backgroundLabelId}
            onCheckedChange={(checked) => onChange({ background: checked ? "#f4f6ff" : undefined })}
          />
        </div>
        {background ? (
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
            <span className="text-xs text-muted-foreground">Fill colour</span>
            <ColorField
              color={background}
              label="Background colour"
              onChange={(color) => onChange({ background: color })}
            />
          </div>
        ) : null}
      </div>
    </ControlSection>
  );
}

/** Canvas dimension presets plus exact width/height inputs. */
export function CanvasSizeControl({
  config,
  onChange,
}: {
  config: CanvasConfig;
  onChange: (patch: CanvasPatch) => void;
}) {
  return (
    <ControlSection title="Canvas size">
      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">Presets</p>
        <div className="grid grid-cols-2 gap-2">
          {CANVAS_PRESETS.map((preset) => {
            const active = preset.width === config.width && preset.height === config.height;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ width: preset.width, height: preset.height })}
                className={cn(
                  "flex flex-col items-start gap-0.5 rounded-xl border px-3 py-2 text-left transition-[border-color,background-color,color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  active
                    ? "border-primary/35 bg-primary-soft text-primary"
                    : "border-border bg-background text-foreground hover:border-foreground/20 hover:bg-surface",
                )}
              >
                <span className="text-xs font-medium">{preset.label}</span>
                <span
                  className={cn(
                    "font-mono text-[10px]",
                    active ? "text-primary/75" : "text-subtle-foreground",
                  )}
                >
                  {preset.width} × {preset.height}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <NumberField
          label="Width"
          value={config.width}
          min={CANVAS_MIN}
          max={CANVAS_MAX}
          suffix="px"
          onValueChange={(width) => onChange({ width })}
        />
        <NumberField
          label="Height"
          value={config.height}
          min={CANVAS_MIN}
          max={CANVAS_MAX}
          suffix="px"
          onValueChange={(height) => onChange({ height })}
        />
      </div>
    </ControlSection>
  );
}

/** Deterministic seed field; placed last in the controls panel. */
export function SeedControl({
  config,
  onChange,
}: {
  config: CanvasConfig;
  onChange: (patch: CanvasPatch) => void;
}) {
  const seedId = React.useId();
  const [seedDraft, setSeedDraft] = React.useState<string | null>(null);

  const handleSeedChange = (raw: string) => {
    setSeedDraft(raw);
    if (raw.trim().length > 0 && raw.length <= 128) {
      onChange({ seed: raw });
    }
  };

  const handleSeedBlur = () => {
    if (seedDraft === null) {
      return;
    }
    const trimmed = seedDraft.trim();
    if (trimmed.length > 0 && trimmed.length <= 128) {
      onChange({ seed: trimmed });
    }
    setSeedDraft(null);
  };

  return (
    <ControlSection title="Seed">
      <div className="space-y-1.5">
        <label htmlFor={seedId} className="sr-only">
          Seed
        </label>
        <input
          id={seedId}
          type="text"
          value={seedDraft ?? config.seed}
          maxLength={128}
          spellCheck={false}
          autoComplete="off"
          placeholder="svg-studio"
          onChange={(event) => handleSeedChange(event.target.value)}
          onBlur={handleSeedBlur}
          className={cn(fieldClassName, "font-mono text-xs")}
        />
        <p className="text-[11px] leading-relaxed text-subtle-foreground">
          The same seed and settings always produce the same SVG.
        </p>
      </div>
    </ControlSection>
  );
}

/** Canvas, seed and background controls shared by every generator. */
export function CanvasControls({
  config,
  onChange,
}: {
  config: CanvasConfig;
  onChange: (patch: CanvasPatch) => void;
}) {
  return (
    <>
      <CanvasSizeControl config={config} onChange={onChange} />
      <BackgroundControl config={config} onChange={onChange} />
      <SeedControl config={config} onChange={onChange} />
    </>
  );
}
