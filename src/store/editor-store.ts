"use client";

import { create } from "zustand";

import type { GeneratorId, StyleId } from "@/engine";
import {
  applyPatternPreset,
  applyStylePreset,
  createDefaultConfig,
  parseGeneratorConfig,
  randomizeConfig,
  resetPatternConfig,
  type GeneratorConfigMap,
} from "@/lib/editor/config";

/**
 * Editor configuration store.
 *
 * Each generator owns an independent slice. Updates are merged and validated
 * through the generator's Zod schema before they are committed, so the live
 * preview can pass stored configs straight to `generateSvg()`.
 */
type EditorState = {
  configs: GeneratorConfigMap;
  updateConfig: <K extends GeneratorId>(id: K, patch: Partial<GeneratorConfigMap[K]>) => void;
  setStyle: (id: GeneratorId, style: StyleId) => void;
  applyPatternPreset: (presetId: string) => void;
  randomize: (id: GeneratorId) => void;
  reset: (id: GeneratorId) => void;
  resetAll: () => void;
};

function initialConfigs(): GeneratorConfigMap {
  return {
    blob: createDefaultConfig("blob"),
    wave: createDefaultConfig("wave"),
    gradient: createDefaultConfig("gradient"),
    pattern: createDefaultConfig("pattern"),
  };
}

export const useEditorStore = create<EditorState>()((set) => ({
  configs: initialConfigs(),
  updateConfig: (id, patch) =>
    set((state) => {
      const next = parseGeneratorConfig(id, {
        ...state.configs[id],
        ...patch,
      });
      if (!next) {
        return state;
      }
      return {
        configs: {
          ...state.configs,
          [id]: next,
        } as GeneratorConfigMap,
      };
    }),
  setStyle: (id, style) =>
    set((state) => {
      const next = applyStylePreset(id, style, state.configs[id]);
      if (!next) {
        return state;
      }
      return {
        configs: {
          ...state.configs,
          [id]: next,
        } as GeneratorConfigMap,
      };
    }),
  applyPatternPreset: (presetId) =>
    set((state) => {
      const next = applyPatternPreset(state.configs.pattern, presetId);
      if (!next) {
        return state;
      }
      return {
        configs: {
          ...state.configs,
          pattern: next,
        } as GeneratorConfigMap,
      };
    }),
  randomize: (id) =>
    set((state) => ({
      configs: {
        ...state.configs,
        [id]: randomizeConfig(id, state.configs[id]),
      } as GeneratorConfigMap,
    })),
  reset: (id) =>
    set((state) => ({
      configs: {
        ...state.configs,
        [id]:
          id === "pattern"
            ? resetPatternConfig(state.configs.pattern)
            : createDefaultConfig(id, state.configs[id].style),
      } as GeneratorConfigMap,
    })),
  resetAll: () => set({ configs: initialConfigs() }),
}));
