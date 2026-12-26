"use client";

import { STYLES, type GeneratorId } from "@/engine";
import { useEditorStore } from "@/store/editor-store";
import { cn } from "@/lib/utils";

import { ControlSection } from "./controls";

/**
 * Art-direction picker: six curated styles, each with a full preset for every
 * generator. Switching preserves the current canvas size and seed.
 */
export function StylePicker({ generatorId }: { generatorId: GeneratorId }) {
  const style = useEditorStore((state) => state.configs[generatorId].style);
  const setStyle = useEditorStore((state) => state.setStyle);
  const active = STYLES.find((item) => item.id === style) ?? STYLES[0]!;

  return (
    <ControlSection
      title="Style"
      description={active.tagline}
      action={
        <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          {active.name}
        </span>
      }
    >
      <div role="group" aria-label="Style" className="grid grid-cols-3 gap-1.5">
        {STYLES.map((item) => {
          const selected = item.id === style;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              title={item.description}
              onClick={() => setStyle(generatorId, item.id)}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-xl border px-2.5 py-2 text-left transition-[border-color,background-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                selected
                  ? "border-primary/40 bg-primary-soft/70 shadow-xs"
                  : "border-border bg-background hover:border-foreground/20",
              )}
            >
              <span className="flex items-center gap-0.5" aria-hidden="true">
                {item.swatches.map((swatch, index) => (
                  <span
                    key={index}
                    className="size-3 rounded-full ring-1 ring-black/10"
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </span>
              <span
                className={cn(
                  "text-xs font-medium",
                  selected ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {item.name}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-[11px] leading-relaxed text-subtle-foreground">{active.description}</p>
    </ControlSection>
  );
}
