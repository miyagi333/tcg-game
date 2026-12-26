"use client";

import { useEditorStore } from "@/store/editor-store";

import { ControlSection, RangeControl } from "./controls";

/** Primary Wave parameters — colours live in the shared top section. */
export function WaveControls() {
  const config = useEditorStore((state) => state.configs.wave);
  const update = useEditorStore((state) => state.updateConfig);

  return (
    <ControlSection title="Wave">
      <RangeControl
        label="Layers"
        value={config.layers}
        min={1}
        max={6}
        step={1}
        decimals={0}
        onValueChange={(layers) => update("wave", { layers })}
      />
      <RangeControl
        label="Amplitude"
        value={config.amplitude}
        min={0}
        max={400}
        step={1}
        decimals={0}
        unit="px"
        onValueChange={(amplitude) => update("wave", { amplitude })}
      />
      <p className="text-[11px] leading-relaxed text-subtle-foreground">
        Layers cycle through the palette. Very large amplitudes are capped to fit the canvas.
      </p>
    </ControlSection>
  );
}

/** Secondary Wave controls. */
export function WaveAdvancedControls() {
  const config = useEditorStore((state) => state.configs.wave);
  const update = useEditorStore((state) => state.updateConfig);

  return (
    <RangeControl
      label="Frequency"
      value={config.frequency}
      min={0.25}
      max={12}
      step={0.25}
      decimals={2}
      unit="×"
      onValueChange={(frequency) => update("wave", { frequency })}
    />
  );
}
