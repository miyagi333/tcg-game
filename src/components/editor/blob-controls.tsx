"use client";

import { useEditorStore } from "@/store/editor-store";

import { ControlSection, RangeControl, Switch } from "./controls";

/** Primary Blob parameters — colours live in the shared top section. */
export function BlobControls() {
  const config = useEditorStore((state) => state.configs.blob);
  const update = useEditorStore((state) => state.updateConfig);

  return (
    <ControlSection title="Blob shape">
      <RangeControl
        label="Complexity"
        value={config.complexity}
        min={3}
        max={16}
        step={1}
        decimals={0}
        unit="pts"
        onValueChange={(complexity) => update("blob", { complexity })}
      />
      <RangeControl
        label="Contrast"
        value={config.contrast}
        min={0}
        max={1}
        step={0.01}
        decimals={2}
        onValueChange={(contrast) => update("blob", { contrast })}
      />
      <RangeControl
        label="Scale"
        value={config.scale}
        min={0.2}
        max={1}
        step={0.01}
        decimals={2}
        onValueChange={(scale) => update("blob", { scale })}
      />
    </ControlSection>
  );
}

/** Less frequent Blob finishing options, grouped under Advanced settings. */
export function BlobAdvancedControls() {
  const config = useEditorStore((state) => state.configs.blob);
  const update = useEditorStore((state) => state.updateConfig);

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 py-2.5">
      <div>
        <span id="blob-texture-label" className="text-sm font-medium text-foreground">
          Grain texture
        </span>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
          Adds a fine film-grain fill over the artwork.
        </p>
      </div>
      <Switch
        checked={config.texture}
        labelledBy="blob-texture-label"
        onCheckedChange={(texture) => update("blob", { texture })}
      />
    </div>
  );
}
