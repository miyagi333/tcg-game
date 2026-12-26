import { beforeEach, describe, expect, it } from "vitest";

import { getStylePreset } from "@/engine";
import {
  DEFAULT_CONFIGS,
  DEFAULT_STYLE,
  applyStylePreset,
  createDefaultConfig,
} from "@/lib/editor/config";
import { useEditorStore } from "@/store/editor-store";

beforeEach(() => {
  useEditorStore.getState().resetAll();
});

describe("editor store", () => {
  it("starts with independent default configurations", () => {
    const { configs } = useEditorStore.getState();
    expect(configs.blob).toEqual(DEFAULT_CONFIGS.blob);
    expect(configs.wave).toEqual(DEFAULT_CONFIGS.wave);
    expect(configs.gradient).toEqual(DEFAULT_CONFIGS.gradient);
    expect(configs.pattern).toEqual(DEFAULT_CONFIGS.pattern);

    // Mutating one slice must not touch another.
    const blobColors = configs.blob.colors;
    useEditorStore.getState().updateConfig("wave", { colors: ["#000000"] });
    expect(useEditorStore.getState().configs.blob.colors).toBe(blobColors);
    expect(useEditorStore.getState().configs.wave.colors).toEqual(["#000000"]);
  });

  it("merges valid patches and ignores invalid ones", () => {
    const store = useEditorStore.getState();
    store.updateConfig("blob", { complexity: 10, scale: 0.5 });
    expect(useEditorStore.getState().configs.blob.complexity).toBe(10);
    expect(useEditorStore.getState().configs.blob.scale).toBe(0.5);

    const snapshot = useEditorStore.getState().configs;
    store.updateConfig("blob", { complexity: 99 });
    store.updateConfig("blob", { width: 8 });
    store.updateConfig("blob", { colors: [] });
    expect(useEditorStore.getState().configs).toBe(snapshot);
    expect(useEditorStore.getState().configs.blob.complexity).toBe(10);
  });

  it("validates gradient stops through the engine schema", () => {
    const gradient = createDefaultConfig("gradient");
    const store = useEditorStore.getState();

    store.updateConfig("gradient", {
      stops: [
        { color: "#7c3aed", offset: 0 },
        { color: "#2f6bff", offset: 0.4 },
        { color: "#ff6b57", offset: 1 },
      ],
    });
    expect(useEditorStore.getState().configs.gradient.stops).toHaveLength(3);

    const snapshot = useEditorStore.getState().configs;
    store.updateConfig("gradient", {
      stops: [
        { color: "#7c3aed", offset: 0.5 },
        { color: "#2f6bff", offset: 0.5 },
      ],
    });
    expect(useEditorStore.getState().configs).toBe(snapshot);
    expect(gradient.stops).toHaveLength(3);
  });

  it("resets a single generator without affecting others", () => {
    const store = useEditorStore.getState();
    store.updateConfig("blob", { width: 640 });
    store.updateConfig("wave", { amplitude: 42 });
    store.reset("blob");

    expect(useEditorStore.getState().configs.blob).toEqual(DEFAULT_CONFIGS.blob);
    expect(useEditorStore.getState().configs.wave.amplitude).toBe(42);
  });

  it("randomize updates the target slice only", () => {
    const before = useEditorStore.getState().configs;
    useEditorStore.getState().randomize("pattern");

    const after = useEditorStore.getState().configs;
    expect(after.pattern.seed).not.toBe(before.pattern.seed);
    expect(after.blob).toEqual(before.blob);
    expect(after.wave).toEqual(before.wave);
    expect(after.gradient).toEqual(before.gradient);
  });

  it("resetAll restores every default", () => {
    const store = useEditorStore.getState();
    store.updateConfig("blob", { complexity: 12 });
    store.updateConfig("wave", { layers: 6 });
    store.updateConfig("gradient", { angle: 90 });
    store.updateConfig("pattern", { shape: "hexagon" });
    store.setStyle("blob", "luxury");
    store.randomize("blob");
    store.resetAll();

    expect(useEditorStore.getState().configs).toEqual(DEFAULT_CONFIGS);
    expect(useEditorStore.getState().configs.blob.style).toBe(DEFAULT_STYLE);
  });

  it("setStyle applies the curated preset without touching canvas or seed", () => {
    const store = useEditorStore.getState();
    store.updateConfig("blob", { width: 640, height: 480 });
    const before = useEditorStore.getState().configs;

    store.setStyle("blob", "futuristic");
    const after = useEditorStore.getState().configs;

    expect(after.blob).toEqual({
      ...getStylePreset("blob", "futuristic"),
      width: 640,
      height: 480,
      seed: before.blob.seed,
    });
    expect(after.wave).toBe(before.wave);
    expect(after.gradient).toBe(before.gradient);
    expect(after.pattern).toBe(before.pattern);
  });

  it("reset restores the selected style's defaults, not the initial one", () => {
    const store = useEditorStore.getState();
    store.setStyle("wave", "retro");
    store.updateConfig("wave", { amplitude: 12, layers: 2 });

    store.reset("wave");
    expect(useEditorStore.getState().configs.wave).toEqual(createDefaultConfig("wave", "retro"));

    store.setStyle("wave", "luxury");
    store.reset("wave");
    expect(useEditorStore.getState().configs.wave.style).toBe("luxury");
  });

  it("randomize preserves the selected style and stays valid", () => {
    const store = useEditorStore.getState();
    for (const style of ["minimal", "organic", "retro"] as const) {
      store.setStyle("pattern", style);
      const before = useEditorStore.getState().configs.pattern;
      store.randomize("pattern");
      const after = useEditorStore.getState().configs.pattern;
      expect(after.style).toBe(style);
      expect(after.width).toBe(before.width);
      expect(after.height).toBe(before.height);
      expect(after.seed).not.toBe(before.seed);
    }
  });

  it("applies style presets through the same helper the store uses", () => {
    const current = createDefaultConfig("gradient");
    const next = applyStylePreset("gradient", "organic", current);
    expect(next?.style).toBe("organic");
    expect(next?.seed).toBe(current.seed);
  });
});
