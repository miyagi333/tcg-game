"use client";

import { useEditorStore } from "@/store/editor-store";

import { ColorListControl, ControlSection, RangeControl } from "./controls";

export function WaveControls() {
  const config = useEditorStore((state) => state.configs.wave);
  const update = useEditorStore((state) => state.updateConfig);

  return (
    <>
      <ColorListControl
        title="Colours"
        colors={config.colors}
        min={1}
        max={6}
        onChange={(colors) => update("wave", { colors })}
      />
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
        <p className="text-[11px] leading-relaxed text-subtle-foreground">
          Layers cycle through the palette. Very large amplitudes are capped to fit the canvas.
        </p>
      </ControlSection>
    </>
  );
}
