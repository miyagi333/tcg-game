// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type * as ExportModule from "@/lib/editor/export";

vi.mock("@/lib/editor/export", async (importOriginal) => {
  const actual = await importOriginal<typeof ExportModule>();
  return {
    ...actual,
    downloadBlob: vi.fn(),
    svgToPngBlob: vi.fn(async () => new Blob(["png"], { type: "image/png" })),
  };
});

import { GeneratorEditor } from "@/components/editor/generator-editor";
import { expectValidSvg, findXmlProblems } from "@/engine/__tests__/helpers";
import {
  PATTERN_FAMILIES,
  PATTERN_FAMILY_INFO,
  generateSvg,
  getPatternPreset,
  patternPresetToConfig,
} from "@/engine";
import { downloadBlob, svgToPngBlob } from "@/lib/editor/export";
import { useEditorStore } from "@/store/editor-store";

beforeEach(() => {
  useEditorStore.getState().resetAll();
  vi.mocked(downloadBlob).mockClear();
  vi.mocked(svgToPngBlob).mockClear();
});

afterEach(() => {
  cleanup();
});

function storedConfig() {
  return useEditorStore.getState().configs.pattern;
}

function outputCode(): string {
  return screen.getByTestId("svg-output").textContent ?? "";
}

function previewSvg(): SVGSVGElement {
  const svg = screen.getByTestId("generator-preview").querySelector("svg");
  expect(svg).not.toBeNull();
  return svg as SVGSVGElement;
}

function headingOrder(): string[] {
  return Array.from(document.querySelectorAll("h3, summary")).map((node) =>
    (node.textContent ?? "").trim(),
  );
}

describe("Pattern Studio editor", () => {
  it("opens on the live preview tab and moves the SVG source into a secondary Code tab", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="pattern" />);

    const previewTab = screen.getByRole("tab", { name: "Preview" });
    const codeTab = screen.getByRole("tab", { name: "Code" });
    const previewPanel = document.getElementById("editor-panel-preview-pattern");
    const codePanel = document.getElementById("editor-panel-code-pattern");

    expect(previewTab).toHaveAttribute("aria-selected", "true");
    expect(codeTab).toHaveAttribute("aria-selected", "false");
    expect(previewPanel).not.toHaveAttribute("hidden");
    expect(codePanel).toHaveAttribute("hidden");
    expect(screen.getByTestId("generator-preview")).toBeInTheDocument();
    expect(outputCode()).toBe(generateSvg("pattern", storedConfig()).svg);

    await user.click(codeTab);
    expect(codeTab).toHaveAttribute("aria-selected", "true");
    expect(previewTab).toHaveAttribute("aria-selected", "false");
    expect(codePanel).not.toHaveAttribute("hidden");
    expect(previewPanel).toHaveAttribute("hidden");

    await user.click(previewTab);
    expect(previewPanel).not.toHaveAttribute("hidden");
    expect(codePanel).toHaveAttribute("hidden");
  });

  it("orders the controls from style through seed with colours near the top", () => {
    render(<GeneratorEditor id="pattern" />);
    const headings = headingOrder();

    const required = [
      "Style",
      "Colours",
      "Palettes",
      "Background",
      "Canvas size",
      "Pattern family",
      "Presets",
      "Pattern",
      "Advanced settings",
      "Seed",
    ];
    const positions = required.map((label) => headings.indexOf(label));
    for (const [index, position] of positions.entries()) {
      expect(position, `missing heading ${required[index]}`).toBeGreaterThanOrEqual(0);
      if (index > 0) {
        expect(
          position,
          `${required[index]} should come after ${required[index - 1]}`,
        ).toBeGreaterThan(positions[index - 1]!);
      }
    }
  });

  it("switches families and curated presets while preserving the canvas size", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="pattern" />);

    fireEvent.change(screen.getByLabelText("Width"), { target: { value: "640" } });
    const before = outputCode();

    const familyGroup = screen.getByRole("group", { name: "Pattern family" });
    expect(within(familyGroup).getAllByRole("button")).toHaveLength(PATTERN_FAMILIES.length);

    await user.click(within(familyGroup).getByRole("button", { name: "Memphis" }));
    expect(storedConfig().family).toBe("memphis");
    expect(storedConfig().preset).toBe("confetti-club");
    expect(storedConfig().seed).toBe("confetti-club");
    expect(storedConfig().width).toBe(640);
    expect(within(familyGroup).getByRole("button", { name: "Memphis" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(outputCode()).not.toBe(before);
    expect(outputCode()).toBe(generateSvg("pattern", storedConfig()).svg);
    expect(findXmlProblems(outputCode())).toEqual([]);
    expect(outputCode()).toContain("pattern-memphis-tile-");

    const presetGroup = screen.getByRole("group", { name: "Pattern presets" });
    expect(within(presetGroup).getAllByRole("button")).toHaveLength(3);
    expect(within(presetGroup).getByRole("button", { name: "Confetti Club" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      within(presetGroup).getByRole("button", { name: "Confetti Club" }).querySelectorAll("svg"),
    ).toHaveLength(1);

    await user.click(within(presetGroup).getByRole("button", { name: "Squiggle Pop" }));
    expect(storedConfig().preset).toBe("squiggle-pop");
    expect(storedConfig().seed).toBe("squiggle-pop");
    expect(storedConfig().width).toBe(640);
    expect(within(presetGroup).getByRole("button", { name: "Squiggle Pop" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(outputCode()).toBe(generateSvg("pattern", storedConfig()).svg);
  });

  it("lists every family and renders a valid, distinct preview for each", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="pattern" />);
    const familyGroup = screen.getByRole("group", { name: "Pattern family" });

    for (const family of PATTERN_FAMILIES) {
      const info = PATTERN_FAMILY_INFO[family];
      await user.click(within(familyGroup).getByRole("button", { name: info.name }));
      expect(storedConfig().family).toBe(family);
      expect(storedConfig().preset).toBeDefined();
      const code = outputCode();
      expect(findXmlProblems(code)).toEqual([]);
      expectValidSvg(code, storedConfig().width, storedConfig().height);
      expect(code).toBe(generateSvg("pattern", storedConfig()).svg);
      const presetButtons = within(
        screen.getByRole("group", { name: "Pattern presets" }),
      ).getAllByRole("button");
      expect(presetButtons.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("selects curated palettes, edits individual colours and toggles transparent background", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="pattern" />);

    const paletteGroup = screen.getByRole("group", { name: "Colour palettes" });
    await user.click(within(paletteGroup).getByRole("button", { name: "Neon Circuit" }));
    expect(storedConfig().colors).toEqual(["#22d3ee", "#6366f1", "#d946ef"]);
    expect(within(paletteGroup).getByRole("button", { name: "Neon Circuit" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(outputCode()).toBe(generateSvg("pattern", storedConfig()).svg);

    fireEvent.change(screen.getByLabelText("Colours colour 1"), {
      target: { value: "#abcdef" },
    });
    expect(storedConfig().colors[0]).toBe("#abcdef");
    expect(outputCode()).toBe(generateSvg("pattern", storedConfig()).svg);
    expect(findXmlProblems(outputCode())).toEqual([]);

    const backgroundSwitch = screen.getByRole("switch", { name: "Background" });
    expect(backgroundSwitch).toHaveAttribute("aria-checked", "true");
    const filled = outputCode();
    await user.click(backgroundSwitch);
    expect(storedConfig().background).toBeUndefined();
    expect(backgroundSwitch).toHaveAttribute("aria-checked", "false");
    expect(outputCode()).not.toBe(filled);
    expect(outputCode()).not.toContain('fill="#f4efff"');
    expect(findXmlProblems(outputCode())).toEqual([]);

    await user.click(backgroundSwitch);
    expect(storedConfig().background).toBe("#f4f6ff");
    expect(backgroundSwitch).toHaveAttribute("aria-checked", "true");
    expect(outputCode()).toContain('fill="#f4f6ff"');
  });

  it("randomize keeps the family and reset returns to the selected preset", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="pattern" />);

    const familyGroup = screen.getByRole("group", { name: "Pattern family" });
    await user.click(within(familyGroup).getByRole("button", { name: "Bauhaus" }));
    const presetGroup = screen.getByRole("group", { name: "Pattern presets" });
    await user.click(within(presetGroup).getByRole("button", { name: "Arch Form" }));

    const preset = getPatternPreset("arch-form");
    expect(preset).toBeDefined();
    const presetConfig = patternPresetToConfig(preset!);
    expect(storedConfig()).toEqual(presetConfig);
    const presetOutput = outputCode();

    await user.click(screen.getByRole("button", { name: "Randomize" }));
    const randomized = storedConfig();
    expect(randomized.family).toBe("bauhaus");
    expect(randomized.preset).toBe("arch-form");
    expect(randomized.seed).not.toBe(presetConfig.seed);
    expect(randomized.style).toBe(presetConfig.style);
    expect(randomized.background).toBe(presetConfig.background);
    expect(outputCode()).not.toBe(presetOutput);
    expect(outputCode()).toBe(generateSvg("pattern", randomized).svg);
    expect(findXmlProblems(outputCode())).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(storedConfig()).toEqual(presetConfig);
    expect(outputCode()).toBe(presetOutput);
  });

  it("produces byte-identical output when a seed is re-entered", () => {
    render(<GeneratorEditor id="pattern" />);
    const seedInput = screen.getByLabelText("Seed");
    const initial = outputCode();

    fireEvent.change(seedInput, { target: { value: "repeat-me" } });
    const fixed = outputCode();
    expect(fixed).not.toBe(initial);
    expect(fixed).toBe(generateSvg("pattern", storedConfig()).svg);

    fireEvent.change(seedInput, { target: { value: "other-seed" } });
    expect(outputCode()).not.toBe(fixed);

    fireEvent.change(seedInput, { target: { value: "repeat-me" } });
    expect(outputCode()).toBe(fixed);
  });

  it("switches seamless tile output and edits advanced rotation and complexity", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="pattern" />);

    const tileSwitch = screen.getByRole("switch", { name: "Seamless tile" });
    expect(tileSwitch).toHaveAttribute("aria-checked", "false");
    await user.click(tileSwitch);
    expect(storedConfig().tile).toBe(true);
    expect(tileSwitch).toHaveAttribute("aria-checked", "true");
    // Default vibrant preset: spacing 56 × scale 1 → a 112px square tile.
    expect(previewSvg()).toHaveAttribute("width", "112");
    expect(previewSvg()).toHaveAttribute("height", "112");
    expect(screen.getByText("Seamless tile output")).toBeInTheDocument();
    expect(outputCode()).toBe(generateSvg("pattern", storedConfig()).svg);

    fireEvent.change(screen.getByRole("slider", { name: "Rotation" }), {
      target: { value: "90" },
    });
    expect(storedConfig().rotation).toBe(90);
    fireEvent.change(screen.getByRole("slider", { name: "Complexity" }), {
      target: { value: "8" },
    });
    expect(storedConfig().complexity).toBe(8);
    expect(outputCode()).toBe(generateSvg("pattern", storedConfig()).svg);
    expect(findXmlProblems(outputCode())).toEqual([]);
  });

  it("exports the generated SVG as a PNG through the download helper", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="pattern" />);
    const svg = outputCode();

    await user.click(screen.getByRole("button", { name: "Download PNG" }));

    await waitFor(() => {
      expect(svgToPngBlob).toHaveBeenCalledWith(svg, 1200, 800);
      expect(downloadBlob).toHaveBeenCalledTimes(1);
    });
    const [blob, fileName] = vi.mocked(downloadBlob).mock.calls[0]!;
    expect(blob).toBeInstanceOf(Blob);
    expect(fileName).toBe("pattern-svg-studio.png");
  });
});
