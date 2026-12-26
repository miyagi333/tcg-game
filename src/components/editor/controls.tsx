"use client";

import * as React from "react";
import { ChevronDown, Plus, SlidersHorizontal, X } from "lucide-react";

import { EDITOR_PALETTE, pickUnusedColor } from "@/lib/editor/config";
import { cn } from "@/lib/utils";

/**
 * Shared editor control primitives.
 *
 * Every control is controlled and reports only valid values — numeric fields
 * keep a local draft while typing and clamp on blur, so the store never sees a
 * half-typed configuration.
 */

export const fieldClassName =
  "h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-subtle-foreground hover:border-foreground/20 focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring/20";

export function ControlSection({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xs font-semibold tracking-[0.14em] text-subtle-foreground uppercase">
            {title}
          </h3>
          {description ? (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function formatValue(value: number, decimals: number): string {
  return String(Number(value.toFixed(decimals)));
}

function useNumericDraft({
  value,
  min,
  max,
  decimals,
  onValueChange,
}: {
  value: number;
  min: number;
  max: number;
  decimals: number;
  onValueChange: (value: number) => void;
}) {
  const [draft, setDraft] = React.useState<string | null>(null);

  const apply = (raw: number) => {
    const next = Number(clamp(raw, min, max).toFixed(decimals));
    if (next !== value) {
      onValueChange(next);
    }
  };

  const handleChange = (raw: string) => {
    setDraft(raw);
    if (raw.trim() === "") {
      return;
    }
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= min && parsed <= max) {
      apply(parsed);
    }
  };

  const handleBlur = () => {
    if (draft === null) {
      return;
    }
    const parsed = Number(draft);
    if (draft.trim() !== "" && Number.isFinite(parsed)) {
      apply(parsed);
    }
    setDraft(null);
  };

  return {
    text: draft ?? formatValue(value, decimals),
    handleChange,
    handleBlur,
    clearDraft: () => setDraft(null),
  };
}

export function RangeInput({
  value,
  min,
  max,
  step,
  onChange,
  label,
  id,
  disabled = false,
  className,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  label?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}) {
  const bounded = clamp(value, min, max);
  const progress = max === min ? 0 : ((bounded - min) / (max - min)) * 100;

  return (
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={bounded}
      disabled={disabled}
      aria-label={label}
      onChange={(event) => onChange(Number(event.target.value))}
      className={cn("editor-range", className)}
      style={{ "--range-progress": `${progress}%` } as React.CSSProperties}
    />
  );
}

export function RangeControl({
  label,
  value,
  min,
  max,
  step = 1,
  decimals = 0,
  unit,
  onValueChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  decimals?: number;
  unit?: string;
  onValueChange: (value: number) => void;
}) {
  const controlId = React.useId();
  const input = useNumericDraft({ value, min, max, decimals, onValueChange });

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={controlId} className="text-sm font-medium text-foreground">
          {label}
        </label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            inputMode="decimal"
            value={input.text}
            aria-label={`${label} value`}
            onChange={(event) => input.handleChange(event.target.value)}
            onBlur={input.handleBlur}
            className="h-8 w-16 rounded-lg border border-border bg-background px-2 text-right font-mono text-xs text-foreground shadow-xs transition-[border-color,box-shadow] outline-none hover:border-foreground/20 focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring/20"
          />
          {unit ? (
            <span className="w-4 text-[11px] text-subtle-foreground" aria-hidden="true">
              {unit}
            </span>
          ) : null}
        </div>
      </div>
      <RangeInput
        id={controlId}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(next) => {
          input.clearDraft();
          onValueChange(next);
        }}
      />
    </div>
  );
}

export function NumberField({
  label,
  value,
  min,
  max,
  decimals = 0,
  suffix,
  onValueChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  decimals?: number;
  suffix?: string;
  onValueChange: (value: number) => void;
}) {
  const controlId = React.useId();
  const input = useNumericDraft({ value, min, max, decimals, onValueChange });

  return (
    <div className="space-y-1.5">
      <label htmlFor={controlId} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          id={controlId}
          type="number"
          min={min}
          max={max}
          step={1}
          inputMode="numeric"
          value={input.text}
          onChange={(event) => input.handleChange(event.target.value)}
          onBlur={input.handleBlur}
          className={cn(fieldClassName, "pr-8 font-mono text-xs")}
        />
        {suffix ? (
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-subtle-foreground">
            {suffix}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface p-1"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-9 rounded-lg px-3 text-sm font-medium transition-[background-color,color,box-shadow] duration-150",
              active
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Switch({
  checked,
  onCheckedChange,
  labelledBy,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  labelledBy?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-transparent transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        checked ? "bg-primary" : "bg-surface-strong",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none block size-4 rounded-full bg-background shadow-sm ring-1 ring-black/5 transition-transform duration-150",
          checked ? "translate-x-5.5" : "translate-x-1",
        )}
      />
    </button>
  );
}

/** Normalises any accepted hex colour to the `#rrggbb` form `<input type="color">` needs. */
function toColorInputValue(color: string): string {
  const hex = color.toLowerCase();
  if (hex.length === 4) {
    const red = hex.charAt(1);
    const green = hex.charAt(2);
    const blue = hex.charAt(3);
    return `#${red}${red}${green}${green}${blue}${blue}`;
  }
  if (hex.length === 9) {
    return hex.slice(0, 7);
  }
  return hex;
}

export function ColorField({
  color,
  onChange,
  label,
  className,
}: {
  color: string;
  onChange: (color: string) => void;
  label: string;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "relative inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-background p-1 pr-2.5 shadow-xs transition-[border-color,box-shadow] focus-within:ring-2 focus-within:ring-ring/30 hover:border-foreground/20",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-8 shrink-0 rounded-[10px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]"
        style={{ backgroundColor: color }}
      />
      <span className="font-mono text-[11px] tracking-tight text-muted-foreground uppercase">
        {color}
      </span>
      <input
        type="color"
        value={toColorInputValue(color)}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </label>
  );
}

export function ColorListControl({
  title,
  colors,
  min,
  max,
  onChange,
}: {
  title: string;
  colors: string[];
  min: number;
  max: number;
  onChange: (colors: string[]) => void;
}) {
  return (
    <ControlSection
      title={title}
      action={
        <span className="font-mono text-[11px] text-subtle-foreground">
          {colors.length}/{max}
        </span>
      }
    >
      <div className="flex flex-wrap gap-2">
        {colors.map((color, index) => (
          <div
            key={index}
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface/70 p-1 pr-1.5"
          >
            <ColorField
              color={color}
              label={`${title} colour ${index + 1}`}
              onChange={(next) => {
                const updated = colors.map((item, itemIndex) =>
                  itemIndex === index ? next : item,
                );
                onChange(updated);
              }}
              className="border-transparent bg-transparent shadow-none hover:border-transparent"
            />
            {colors.length > min ? (
              <button
                type="button"
                aria-label={`Remove colour ${index + 1}`}
                onClick={() => onChange(colors.filter((_, itemIndex) => itemIndex !== index))}
                className="inline-flex size-7 items-center justify-center rounded-full text-subtle-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ))}

        {colors.length < max ? (
          <button
            type="button"
            onClick={() => onChange([...colors, pickUnusedColor(colors)])}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-dashed border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Add colour
          </button>
        ) : null}
      </div>
    </ControlSection>
  );
}

const SHAPE_ICONS: Record<string, React.ReactNode> = {
  circle: <circle cx="12" cy="12" r="5.5" fill="currentColor" />,
  square: <rect x="6.5" y="6.5" width="11" height="11" rx="1.2" fill="currentColor" />,
  triangle: <polygon points="12,5.5 19,18 5,18" fill="currentColor" />,
  diamond: <polygon points="12,4.5 19.5,12 12,19.5 4.5,12" fill="currentColor" />,
  hexagon: (
    <polygon points="12,4.5 18.5,8.25 18.5,15.75 12,19.5 5.5,15.75 5.5,8.25" fill="currentColor" />
  ),
};

export function ShapePicker<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label="Pattern shape" className="grid grid-cols-5 gap-1.5">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-label={option.label}
            aria-pressed={active}
            title={option.label}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-xl border px-1 pt-2 pb-1.5 text-[10px] font-medium transition-[border-color,background-color,color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              active
                ? "border-primary/35 bg-primary-soft text-primary"
                : "border-border bg-background text-muted-foreground hover:border-foreground/20 hover:text-foreground",
            )}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" focusable="false">
              {SHAPE_ICONS[option.value]}
            </svg>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function sameColors(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((color, index) => color === b[index]);
}

/** Curated multi-colour palette picker (Pattern Studio). */
export function PalettePicker({
  palettes,
  activeColors,
  onSelect,
}: {
  palettes: readonly {
    readonly id: string;
    readonly name: string;
    readonly colors: readonly string[];
  }[];
  activeColors: readonly string[];
  onSelect: (colors: string[]) => void;
}) {
  return (
    <div role="group" aria-label="Colour palettes" className="grid grid-cols-3 gap-1.5">
      {palettes.map((palette) => {
        const active = sameColors(palette.colors, activeColors);
        return (
          <button
            key={palette.id}
            type="button"
            aria-pressed={active}
            aria-label={palette.name}
            title={palette.name}
            onClick={() => onSelect([...palette.colors])}
            className={cn(
              "flex flex-col items-start gap-1 rounded-xl border px-2 py-1.5 text-left transition-[border-color,background-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              active
                ? "border-primary/35 bg-primary-soft/70 shadow-xs"
                : "border-border bg-background hover:border-foreground/20",
            )}
          >
            <span className="flex w-full items-center gap-0.5" aria-hidden="true">
              {palette.colors.slice(0, 4).map((color, index) => (
                <span
                  key={`${palette.id}-${index}`}
                  className="h-3.5 flex-1 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]"
                  style={{ backgroundColor: color }}
                />
              ))}
            </span>
            <span
              className={cn(
                "w-full truncate text-[10px] font-medium",
                active ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {palette.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Collapsible secondary group, open by default so every control stays reachable. */
export function AdvancedSection({
  title = "Advanced settings",
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <details open className="group rounded-xl border border-border bg-surface/50">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 text-xs font-semibold tracking-[0.14em] text-subtle-foreground uppercase select-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="size-3.5" aria-hidden="true" />
          {title}
        </span>
        <ChevronDown
          className="size-4 transition-transform duration-150 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="space-y-3 border-t border-border/70 px-3 py-3">{children}</div>
    </details>
  );
}

export { EDITOR_PALETTE };
