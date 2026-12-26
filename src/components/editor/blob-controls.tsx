"use client";

import { useEditorStore } from "@/store/editor-store";

import { ColorListControl, ControlSection, RangeControl, Switch } from "./controls";

export function BlobControls() {
  const config = useEditorStore((state) => state.configs.blob);
  const update = useEditorStore((state) => state.updateConfig);

  return (
    <>
      <ColorListControl
        title="Colours"
        colors={config.colors}
        min={1}
        max={4}
        onChange={(colors) => update("blob", { colors })}
      />
      <ControlSection title="Shape">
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
      <ControlSection title="Finish" description="Adds a fine film-grain texture over the artwork.">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface/60 px-3 py-2.5">
          <span id="blob-texture-label" className="text-sm font-medium text-foreground">
            Grain texture
          </span>
          <Switch
            checked={config.texture}
            labelledBy="blob-texture-label"
            onCheckedChange={(texture) => update("blob", { texture })}
          />
        </div>
      </ControlSection>
    </>
  );
}
