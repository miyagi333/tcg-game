"use client";

import * as React from "react";

import {
  PATTERN_FAMILY_INFO,
  PATTERN_FAMILY_LIST,
  PATTERN_PRESETS,
  generateSvg,
  getPatternPresetsByFamily,
  patternPresetToConfig,
  type PatternShape,
} from "@/engine";
import { useEditorStore } from "@/store/editor-store";
import { cn } from "@/lib/utils";

import { ControlSection, RangeControl, ShapePicker, Switch } from "./controls";

const SHAPE_OPTIONS = [
  { value: "circle", label: "Circle" },
  { value: "square", label: "Square" },
  { value: "triangle", label: "Triangle" },
  { value: "diamond", label: "Diamond" },
  { value: "hexagon", label: "Hexagon" },
] as const satisfies readonly { value: PatternShape; label: string }[];

const THUMBNAIL_WIDTH = 240;
const THUMBNAIL_HEIGHT = 160;

/**
 * Pattern Studio main controls: family, curated presets (with live generated
 * thumbnails), tile shape for the geometric family, and primary parameters.
 */
export function PatternControls() {
  const config = useEditorStore((state) => state.configs.pattern);
  const update = useEditorStore((state) => state.updateConfig);
  const applyPatternPreset = useEditorStore((state) => state.applyPatternPreset);

  const familyInfo = PATTERN_FAMILY_INFO[config.family];

  const familyPresets = React.useMemo(() => {
    return getPatternPresetsByFamily(config.family).map((preset) => ({
      preset,
      svg: generateSvg(
        "pattern",
        patternPresetToConfig(preset, {
          width: THUMBNAIL_WIDTH,
          height: THUMBNAIL_HEIGHT,
          tile: false,
        }),
      ).svg,
    }));
  }, [config.family]);

  function handleFamilyChange(familyId: typeof config.family) {
    if (familyId === config.family && config.preset) {
      return;
    }
    const firstPreset = getPatternPresetsByFamily(familyId)[0];
    if (firstPreset) {
      applyPatternPreset(firstPreset.id);
    } else {
      update("pattern", { family: familyId, preset: undefined });
    }
  }

  return (
    <>
      <ControlSection title="Pattern family" description={familyInfo.description}>
        <div role="group" aria-label="Pattern family" className="grid grid-cols-4 gap-1.5">
          {PATTERN_FAMILY_LIST.map((info) => {
            const selected = info.id === config.family;
            return (
              <button
                key={info.id}
                type="button"
                aria-pressed={selected}
                title={info.description}
                onClick={() => handleFamilyChange(info.id)}
                className={cn(
                  "flex flex-col items-start gap-1.5 rounded-xl border px-2 py-2 text-left transition-[border-color,background-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  selected
                    ? "border-primary/40 bg-primary-soft/70 shadow-xs"
                    : "border-border bg-background hover:border-foreground/20",
                )}
              >
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  {info.swatches.map((swatch, index) => (
                    <span
                      key={index}
                      className="size-2.5 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]"
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                </span>
                <span
                  className={cn(
                    "text-[11px] leading-tight font-medium",
                    selected ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {info.name}
                </span>
              </button>
            );
          })}
        </div>
      </ControlSection>

      <ControlSection
        title="Presets"
        description={familyInfo.tagline}
        action={
          <span className="font-mono text-[11px] text-subtle-foreground">
            {familyPresets.length}/{PATTERN_PRESETS.length}
          </span>
        }
      >
        <div role="group" aria-label="Pattern presets" className="grid grid-cols-3 gap-2">
          {familyPresets.map(({ preset, svg }) => {
            const active = config.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                aria-label={preset.name}
                title={preset.description}
                onClick={() => applyPatternPreset(preset.id)}
                className={cn(
                  "group/preset rounded-xl border p-1 text-left transition-[border-color,box-shadow,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  active
                    ? "border-primary/45 bg-primary-soft/60 shadow-xs"
                    : "border-border bg-background hover:border-foreground/20 hover:bg-surface",
                )}
              >
                <span
                  aria-hidden="true"
                  className="block aspect-[3/2] overflow-hidden rounded-[9px] border border-border/70 bg-checker [&_svg]:block [&_svg]:size-full"
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
                <span
                  className={cn(
                    "mt-1 block truncate px-0.5 pb-0.5 text-[10px] font-medium",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {preset.name}
                </span>
              </button>
            );
          })}
        </div>
      </ControlSection>

      <ControlSection title="Pattern">
        {config.family === "geometric" ? (
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Shape</p>
            <ShapePicker
              value={config.shape}
              options={SHAPE_OPTIONS}
              onChange={(shape) => update("pattern", { shape })}
            />
          </div>
        ) : null}
        <RangeControl
          label="Scale"
          value={config.scale}
          min={0.5}
          max={2}
          step={0.05}
          decimals={2}
          unit="×"
          onValueChange={(scale) => update("pattern", { scale })}
        />
        <RangeControl
          label="Density"
          value={config.density}
          min={0.1}
          max={1}
          step={0.01}
          decimals={2}
          onValueChange={(density) => update("pattern", { density })}
        />
        <RangeControl
          label="Spacing"
          value={config.spacing}
          min={8}
          max={200}
          step={1}
          decimals={0}
          unit="px"
          onValueChange={(spacing) => update("pattern", { spacing })}
        />
      </ControlSection>
    </>
  );
}

/** Less frequent Pattern Studio controls, grouped under Advanced settings. */
export function PatternAdvancedControls() {
  const config = useEditorStore((state) => state.configs.pattern);
  const update = useEditorStore((state) => state.updateConfig);

  return (
    <>
      <RangeControl
        label="Rotation"
        value={config.rotation}
        min={0}
        max={360}
        step={1}
        decimals={0}
        unit="°"
        onValueChange={(rotation) => update("pattern", { rotation })}
      />
      <RangeControl
        label="Complexity"
        value={config.complexity}
        min={1}
        max={10}
        step={1}
        decimals={0}
        onValueChange={(complexity) => update("pattern", { complexity })}
      />
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 py-2.5">
        <div>
          <span id="pattern-tile-label" className="text-sm font-medium text-foreground">
            Seamless tile
          </span>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
            Output one repeating tile instead of the full canvas.
          </p>
        </div>
        <Switch
          checked={config.tile}
          labelledBy="pattern-tile-label"
          onCheckedChange={(tile) => update("pattern", { tile })}
        />
      </div>
    </>
  );
}
