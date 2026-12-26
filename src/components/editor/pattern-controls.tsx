"use client";

import type { PatternShape } from "@/engine";
import { useEditorStore } from "@/store/editor-store";

import { ColorListControl, ControlSection, RangeControl, ShapePicker } from "./controls";

const SHAPE_OPTIONS = [
  { value: "circle", label: "Circle" },
  { value: "square", label: "Square" },
  { value: "triangle", label: "Triangle" },
  { value: "diamond", label: "Diamond" },
  { value: "hexagon", label: "Hexagon" },
] as const satisfies readonly { value: PatternShape; label: string }[];

export function PatternControls() {
  const config = useEditorStore((state) => state.configs.pattern);
  const update = useEditorStore((state) => state.updateConfig);

  return (
    <>
      <ColorListControl
        title="Colours"
        colors={config.colors}
        min={1}
        max={6}
        onChange={(colors) => update("pattern", { colors })}
      />
      <ControlSection title="Tile">
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Shape</p>
          <ShapePicker
            value={config.shape}
            options={SHAPE_OPTIONS}
            onChange={(shape) => update("pattern", { shape })}
          />
        </div>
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
          label="Rotation"
          value={config.rotation}
          min={0}
          max={360}
          step={1}
          decimals={0}
          unit="°"
          onValueChange={(rotation) => update("pattern", { rotation })}
        />
      </ControlSection>
    </>
  );
}
