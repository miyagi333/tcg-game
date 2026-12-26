"use client";

import { Plus, X } from "lucide-react";

import type { GradientStop, GradientType } from "@/engine";
import { pickUnusedColor } from "@/lib/editor/config";
import { useEditorStore } from "@/store/editor-store";

import { ColorField, ControlSection, RangeControl, RangeInput, SegmentedControl } from "./controls";

const TYPE_OPTIONS = [
  { value: "linear", label: "Linear" },
  { value: "radial", label: "Radial" },
] as const satisfies readonly { value: GradientType; label: string }[];

const STOP_MIN = 2;
const STOP_MAX = 8;

function percentOf(stop: GradientStop): number {
  return Math.round(stop.offset * 100);
}

/** Gradient colour stops — shown in the shared Colours position near the top. */
export function GradientColorsControls() {
  const config = useEditorStore((state) => state.configs.gradient);
  const update = useEditorStore((state) => state.updateConfig);

  const updateStop = (index: number, patch: Partial<GradientStop>) => {
    const stops = config.stops.map((stop, stopIndex) =>
      stopIndex === index ? { ...stop, ...patch } : stop,
    );
    update("gradient", { stops });
  };

  const addStop = () => {
    if (config.stops.length >= STOP_MAX) {
      return;
    }

    let gapIndex = 0;
    let largestGap = -1;
    for (let index = 0; index < config.stops.length - 1; index += 1) {
      const current = config.stops[index];
      const next = config.stops[index + 1];
      if (!current || !next) {
        continue;
      }
      const gap = percentOf(next) - percentOf(current);
      if (gap > largestGap) {
        largestGap = gap;
        gapIndex = index;
      }
    }

    const left = config.stops[gapIndex];
    const right = config.stops[gapIndex + 1];
    if (!left || !right) {
      return;
    }

    const leftPercent = percentOf(left);
    const rightPercent = percentOf(right);
    const percent = Math.floor((leftPercent + rightPercent) / 2);
    if (percent <= leftPercent || percent >= rightPercent) {
      return;
    }

    const stops = [
      ...config.stops.slice(0, gapIndex + 1),
      { color: pickUnusedColor(config.stops.map((stop) => stop.color)), offset: percent / 100 },
      ...config.stops.slice(gapIndex + 1),
    ];
    update("gradient", { stops });
  };

  const removeStop = (index: number) => {
    if (config.stops.length <= STOP_MIN) {
      return;
    }
    const remaining = config.stops
      .filter((_, stopIndex) => stopIndex !== index)
      .map((stop) => ({ ...stop }));
    const first = remaining[0];
    const last = remaining[remaining.length - 1];
    if (first) {
      remaining[0] = { ...first, offset: 0 };
    }
    if (last && remaining.length > 1) {
      remaining[remaining.length - 1] = { ...last, offset: 1 };
    }
    update("gradient", { stops: remaining });
  };

  return (
    <ControlSection
      title="Colour stops"
      description="Drag interior stops to move where colours blend."
      action={
        <button
          type="button"
          onClick={addStop}
          disabled={config.stops.length >= STOP_MAX}
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-border bg-background px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
        >
          <Plus className="size-3" aria-hidden="true" />
          Add stop
        </button>
      }
    >
      <ul className="space-y-2">
        {config.stops.map((stop, index) => {
          const isFirst = index === 0;
          const isLast = index === config.stops.length - 1;
          const percent = percentOf(stop);
          const previous = index > 0 ? config.stops[index - 1] : undefined;
          const next = index < config.stops.length - 1 ? config.stops[index + 1] : undefined;
          const minPercent = previous ? percentOf(previous) + 1 : 0;
          const maxPercent = next ? percentOf(next) - 1 : 100;

          return (
            <li key={index} className="rounded-xl border border-border bg-surface/60 p-2.5">
              <div className="flex items-center gap-2">
                <span className="w-11 shrink-0 text-xs font-medium text-muted-foreground">
                  Stop {index + 1}
                </span>
                <ColorField
                  color={stop.color}
                  label={`Stop ${index + 1} colour`}
                  onChange={(color) => updateStop(index, { color })}
                  className="bg-background"
                />
                <div className="ml-auto flex items-center gap-1">
                  <span className="w-9 text-right font-mono text-[11px] text-muted-foreground">
                    {percent}%
                  </span>
                  <button
                    type="button"
                    onClick={() => removeStop(index)}
                    disabled={config.stops.length <= STOP_MIN}
                    aria-label={`Remove stop ${index + 1}`}
                    className="inline-flex size-6 items-center justify-center rounded-full text-subtle-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="mt-2">
                <RangeInput
                  value={percent}
                  min={minPercent}
                  max={maxPercent}
                  step={1}
                  label={`Stop ${index + 1} position`}
                  disabled={isFirst || isLast}
                  onChange={(value) => updateStop(index, { offset: value / 100 })}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </ControlSection>
  );
}

/** Gradient type, linear angle and radial placement. */
export function GradientControls() {
  const config = useEditorStore((state) => state.configs.gradient);
  const update = useEditorStore((state) => state.updateConfig);

  return (
    <ControlSection title="Gradient">
      <SegmentedControl
        label="Gradient type"
        value={config.type}
        options={TYPE_OPTIONS}
        onChange={(type) => update("gradient", { type })}
      />
      {config.type === "linear" ? (
        <RangeControl
          label="Angle"
          value={config.angle}
          min={0}
          max={360}
          step={1}
          decimals={0}
          unit="°"
          onValueChange={(angle) => update("gradient", { angle })}
        />
      ) : null}
    </ControlSection>
  );
}

/** Radial placement controls, grouped under Advanced settings. */
export function GradientAdvancedControls() {
  const config = useEditorStore((state) => state.configs.gradient);
  const update = useEditorStore((state) => state.updateConfig);

  if (config.type !== "radial") {
    return null;
  }

  return (
    <>
      <RangeControl
        label="Centre X"
        value={Math.round(config.cx * 100)}
        min={0}
        max={100}
        step={1}
        decimals={0}
        unit="%"
        onValueChange={(value) => update("gradient", { cx: value / 100 })}
      />
      <RangeControl
        label="Centre Y"
        value={Math.round(config.cy * 100)}
        min={0}
        max={100}
        step={1}
        decimals={0}
        unit="%"
        onValueChange={(value) => update("gradient", { cy: value / 100 })}
      />
      <RangeControl
        label="Radius"
        value={Math.round(config.radius * 100)}
        min={5}
        max={150}
        step={1}
        decimals={0}
        unit="%"
        onValueChange={(value) => update("gradient", { radius: value / 100 })}
      />
    </>
  );
}
