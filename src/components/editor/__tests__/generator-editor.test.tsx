// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { GeneratorEditor } from "@/components/editor/generator-editor";
import { expectValidSvg, findXmlProblems } from "@/engine/__tests__/helpers";
import { GENERATOR_IDS, STYLE_IDS, generateSvg, type GeneratorId } from "@/engine";
import { DEFAULT_CONFIGS, createDefaultConfig } from "@/lib/editor/config";
import { useEditorStore } from "@/store/editor-store";

beforeEach(() => {
  useEditorStore.getState().resetAll();
});

afterEach(() => {
  cleanup();
});

function previewElement(): HTMLElement {
  return screen.getByTestId("generator-preview");
}

function previewSvg(): SVGSVGElement {
  const svg = previewElement().querySelector("svg");
  expect(svg).not.toBeNull();
  return svg as SVGSVGElement;
}

function outputCode(): string {
  return screen.getByTestId("svg-output").textContent ?? "";
}

function storedConfig<K extends GeneratorId>(id: K) {
  return useEditorStore.getState().configs[id];
}

describe("GeneratorEditor live preview", () => {
  it.each(GENERATOR_IDS)("%s renders a valid SVG preview and matching code output", (id) => {
    render(<GeneratorEditor id={id} />);

    const config = storedConfig(id);
    const expected = generateSvg(id, config);
    const code = outputCode();

    expect(code).toBe(expected.svg);
    expect(findXmlProblems(code)).toEqual([]);
    expectValidSvg(code, config.width, config.height);

    const svg = previewSvg();
    expect(svg).toHaveAttribute("xmlns", "http://www.w3.org/2000/svg");
    expect(svg).toHaveAttribute("width", String(config.width));
    expect(svg).toHaveAttribute("height", String(config.height));
    expect(svg).toHaveAttribute("viewBox", `0 0 ${config.width} ${config.height}`);
    expect(svg).toHaveAttribute("role", "img");
    expect(svg.querySelector("title")?.textContent).toContain(
      id.charAt(0).toUpperCase() + id.slice(1),
    );
    expect(screen.getByRole("heading", { name: "Live preview" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Controls" })).toBeInTheDocument();
  });

  it("updates the preview, code and store when the canvas size changes", () => {
    render(<GeneratorEditor id="blob" />);
    const widthInput = screen.getByLabelText("Width");
    const heightInput = screen.getByLabelText("Height");

    fireEvent.change(widthInput, { target: { value: "640" } });
    fireEvent.change(heightInput, { target: { value: "480" } });

    expect(storedConfig("blob").width).toBe(640);
    expect(storedConfig("blob").height).toBe(480);
    expect(previewSvg()).toHaveAttribute("width", "640");
    expect(previewSvg()).toHaveAttribute("height", "480");
    expect(outputCode()).toBe(generateSvg("blob", storedConfig("blob")).svg);

    fireEvent.change(widthInput, { target: { value: "8" } });
    // Intermediate out-of-range values are not committed to the store.
    expect(storedConfig("blob").width).toBe(640);
    expect(previewSvg()).toHaveAttribute("width", "640");

    fireEvent.blur(widthInput);
    // On blur the field clamps to the engine's minimum canvas width.
    expect(storedConfig("blob").width).toBe(16);
    expect(previewSvg()).toHaveAttribute("width", "16");
    expect((widthInput as HTMLInputElement).value).toBe("16");
    expect(findXmlProblems(outputCode())).toEqual([]);
  });

  it("applies canvas presets from the canvas controls", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="blob" />);

    await user.click(screen.getByRole("button", { name: /Social card/ }));
    expect(storedConfig("blob")).toMatchObject({ width: 1200, height: 630 });
    expect(previewSvg()).toHaveAttribute("width", "1200");
    expect(previewSvg()).toHaveAttribute("height", "630");

    await user.click(screen.getByRole("button", { name: /Story/ }));
    expect(storedConfig("blob")).toMatchObject({ width: 1080, height: 1920 });
    expect(previewSvg()).toHaveAttribute("width", "1080");
    expect(previewSvg()).toHaveAttribute("height", "1920");
  });

  it("updates the seed field and re-renders deterministically", () => {
    render(<GeneratorEditor id="blob" />);
    const seedInput = screen.getByLabelText("Seed");
    const before = outputCode();

    fireEvent.change(seedInput, { target: { value: "my-seed" } });
    expect(storedConfig("blob").seed).toBe("my-seed");
    expect(outputCode()).not.toBe(before);
    expect(outputCode()).toBe(generateSvg("blob", storedConfig("blob")).svg);

    // Reverting the seed reproduces the original markup exactly.
    fireEvent.change(seedInput, { target: { value: "svg-studio" } });
    expect(outputCode()).toBe(before);

    // Empty seeds are rejected and the last valid seed is restored on blur.
    fireEvent.change(seedInput, { target: { value: "" } });
    expect(storedConfig("blob").seed).toBe("svg-studio");
    fireEvent.blur(seedInput);
    expect((seedInput as HTMLInputElement).value).toBe("svg-studio");
  });
});

describe("Blob editor controls", () => {
  it("connects colour, complexity and scale controls to the generator", () => {
    render(<GeneratorEditor id="blob" />);
    const before = outputCode();

    fireEvent.change(screen.getByRole("slider", { name: "Complexity" }), {
      target: { value: "11" },
    });
    expect(storedConfig("blob").complexity).toBe(11);
    expect(outputCode()).not.toBe(before);
    expect(outputCode()).toBe(generateSvg("blob", storedConfig("blob")).svg);

    fireEvent.change(screen.getByRole("slider", { name: "Scale" }), {
      target: { value: "0.5" },
    });
    expect(storedConfig("blob").scale).toBe(0.5);

    fireEvent.change(screen.getByLabelText("Colours colour 2"), {
      target: { value: "#00ff00" },
    });
    expect(storedConfig("blob").colors[1]).toBe("#00ff00");
    expect(outputCode()).toContain('stop-color="#00ff00"');

    fireEvent.change(screen.getByRole("spinbutton", { name: "Contrast value" }), {
      target: { value: "0.8" },
    });
    expect(storedConfig("blob").contrast).toBe(0.8);
    expect(outputCode()).toBe(generateSvg("blob", storedConfig("blob")).svg);
  });

  it("adds and removes palette colours within engine limits", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="blob" />);

    expect(screen.getByText("3/4")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add colour" }));
    expect(storedConfig("blob").colors).toHaveLength(4);
    expect(screen.queryByRole("button", { name: "Add colour" })).not.toBeInTheDocument();
    expect(outputCode()).toContain('stop-color="' + storedConfig("blob").colors[3] + '"');

    await user.click(screen.getByRole("button", { name: "Remove colour 4" }));
    expect(storedConfig("blob").colors).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Add colour" })).toBeInTheDocument();

    // A single colour is allowed; removing the last colour is not offered.
    await user.click(screen.getByRole("button", { name: "Remove colour 3" }));
    await user.click(screen.getByRole("button", { name: "Remove colour 2" }));
    expect(storedConfig("blob").colors).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Remove colour 1" })).not.toBeInTheDocument();
    expect(findXmlProblems(outputCode())).toEqual([]);
  });
});

describe("Wave editor controls", () => {
  it("updates layers, amplitude and frequency live", () => {
    render(<GeneratorEditor id="wave" />);
    const preview = previewElement();
    expect(preview.querySelectorAll("path")).toHaveLength(3);

    fireEvent.change(screen.getByRole("slider", { name: "Layers" }), {
      target: { value: "5" },
    });
    expect(storedConfig("wave").layers).toBe(5);
    expect(preview.querySelectorAll("path")).toHaveLength(5);
    expect(outputCode()).toBe(generateSvg("wave", storedConfig("wave")).svg);

    const before = outputCode();
    fireEvent.change(screen.getByRole("slider", { name: "Amplitude" }), {
      target: { value: "140" },
    });
    expect(storedConfig("wave").amplitude).toBe(140);
    expect(outputCode()).not.toBe(before);

    fireEvent.change(screen.getByRole("slider", { name: "Frequency" }), {
      target: { value: "3.5" },
    });
    expect(storedConfig("wave").frequency).toBe(3.5);
    expect(outputCode()).toBe(generateSvg("wave", storedConfig("wave")).svg);
  });

  it("toggles and edits the background colour", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="wave" />);
    const backgroundSwitch = screen.getByRole("switch", { name: "Background" });
    expect(backgroundSwitch).toHaveAttribute("aria-checked", "true");
    expect(previewElement().querySelector("rect")).not.toBeNull();

    await user.click(backgroundSwitch);
    expect(backgroundSwitch).toHaveAttribute("aria-checked", "false");
    expect(storedConfig("wave").background).toBeUndefined();
    expect(previewElement().querySelector("rect")).toBeNull();
    expect(findXmlProblems(outputCode())).toEqual([]);

    await user.click(backgroundSwitch);
    expect(storedConfig("wave").background).toBe("#f4f6ff");
    expect(previewElement().querySelector("rect")).toHaveAttribute("fill", "#f4f6ff");

    fireEvent.change(screen.getByLabelText("Background colour"), {
      target: { value: "#101020" },
    });
    expect(storedConfig("wave").background).toBe("#101020");
    expect(previewElement().querySelector("rect")).toHaveAttribute("fill", "#101020");
  });
});

describe("Gradient editor controls", () => {
  it("switches between linear and radial gradients with geometry controls", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="gradient" />);

    expect(previewElement().querySelector("linearGradient")).not.toBeNull();
    expect(screen.getByRole("slider", { name: "Angle" })).toBeInTheDocument();

    fireEvent.change(screen.getByRole("slider", { name: "Angle" }), {
      target: { value: "45" },
    });
    expect(storedConfig("gradient").angle).toBe(45);
    expect(outputCode()).toBe(generateSvg("gradient", storedConfig("gradient")).svg);

    await user.click(screen.getByRole("button", { name: "Radial" }));
    expect(storedConfig("gradient").type).toBe("radial");
    expect(previewElement().querySelector("radialGradient")).not.toBeNull();
    expect(previewElement().querySelector("linearGradient")).toBeNull();
    expect(screen.queryByRole("slider", { name: "Angle" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("slider", { name: "Centre X" }), {
      target: { value: "20" },
    });
    expect(storedConfig("gradient").cx).toBe(0.2);
    const radial = previewElement().querySelector("radialGradient");
    expect(radial).toHaveAttribute("cx", String(0.2 * storedConfig("gradient").width));

    fireEvent.change(screen.getByRole("slider", { name: "Radius" }), {
      target: { value: "120" },
    });
    expect(storedConfig("gradient").radius).toBe(1.2);

    await user.click(screen.getByRole("button", { name: "Linear" }));
    expect(storedConfig("gradient").type).toBe("linear");
    expect(previewElement().querySelector("linearGradient")).not.toBeNull();
  });

  it("adds, edits and removes colour stops while keeping offsets valid", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="gradient" />);
    expect(storedConfig("gradient").stops).toHaveLength(3);

    await user.click(screen.getByRole("button", { name: "Add stop" }));
    let stops = storedConfig("gradient").stops;
    expect(stops).toHaveLength(4);
    expect(previewElement().querySelectorAll("stop")).toHaveLength(4);
    expect(findXmlProblems(outputCode())).toEqual([]);

    // New stop is inserted at the midpoint of the widest gap: 0% .. 55% -> 27%.
    expect(stops.map((stop) => Math.round(stop.offset * 100))).toEqual([0, 27, 55, 100]);
    for (let index = 1; index < stops.length; index += 1) {
      expect(stops[index]!.offset).toBeGreaterThan(stops[index - 1]!.offset);
    }

    // Interior stop positions are bounded by their neighbours.
    const stopTwo = screen.getByRole("slider", { name: "Stop 2 position" });
    expect(stopTwo).toHaveAttribute("min", "1");
    expect(stopTwo).toHaveAttribute("max", "54");
    fireEvent.change(stopTwo, { target: { value: "30" } });
    expect(storedConfig("gradient").stops[1]?.offset).toBe(0.3);
    expect(previewElement().querySelectorAll("stop")[1]).toHaveAttribute("offset", "30%");

    const stopThree = screen.getByRole("slider", { name: "Stop 3 position" });
    expect(stopThree).toHaveAttribute("min", "31");
    expect(stopThree).toHaveAttribute("max", "99");
    fireEvent.change(stopThree, { target: { value: "60" } });
    expect(storedConfig("gradient").stops[2]?.offset).toBe(0.6);
    expect(previewElement().querySelectorAll("stop")[2]).toHaveAttribute("offset", "60%");

    // Endpoints are locked and cannot be dragged.
    expect(screen.getByRole("slider", { name: "Stop 1 position" })).toBeDisabled();
    expect(screen.getByRole("slider", { name: `Stop ${stops.length} position` })).toBeDisabled();
    expect(findXmlProblems(outputCode())).toEqual([]);

    fireEvent.change(screen.getByLabelText("Stop 2 colour"), {
      target: { value: "#123456" },
    });
    expect(storedConfig("gradient").stops[1]?.color).toBe("#123456");
    expect(outputCode()).toContain('stop-color="#123456"');

    await user.click(screen.getByRole("button", { name: "Remove stop 1" }));
    stops = storedConfig("gradient").stops;
    expect(stops).toHaveLength(3);
    expect(stops.map((stop) => Math.round(stop.offset * 100))).toEqual([0, 60, 100]);
    expect(findXmlProblems(outputCode())).toEqual([]);

    // Stops can be added up to the engine maximum of 8.
    for (let count = stops.length; count < 8; count += 1) {
      await user.click(screen.getByRole("button", { name: "Add stop" }));
    }
    expect(storedConfig("gradient").stops).toHaveLength(8);
    expect(screen.getByRole("button", { name: "Add stop" })).toBeDisabled();
    expect(findXmlProblems(outputCode())).toEqual([]);
    for (let index = 1; index < storedConfig("gradient").stops.length; index += 1) {
      expect(storedConfig("gradient").stops[index]!.offset).toBeGreaterThan(
        storedConfig("gradient").stops[index - 1]!.offset,
      );
    }
    const expected = generateSvg("gradient", storedConfig("gradient"));
    expect(outputCode()).toBe(expected.svg);
    expectValidSvg(expected.svg, 1200, 800);
  });
});

describe("Pattern editor controls", () => {
  it("switches shapes and updates spacing, density and rotation live", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="pattern" />);
    const preview = previewElement();
    expect(preview.querySelectorAll("circle")).toHaveLength(4);

    await user.click(screen.getByRole("button", { name: "Hexagon" }));
    expect(storedConfig("pattern").shape).toBe("hexagon");
    expect(preview.querySelectorAll("circle")).toHaveLength(0);
    expect(preview.querySelectorAll("polygon")).toHaveLength(4);

    fireEvent.change(screen.getByRole("slider", { name: "Spacing" }), {
      target: { value: "32" },
    });
    expect(storedConfig("pattern").spacing).toBe(32);
    expect(preview.querySelector("pattern")).toHaveAttribute("width", "64");
    expect(preview.querySelector("pattern")).toHaveAttribute("height", "64");

    fireEvent.change(screen.getByRole("slider", { name: "Rotation" }), {
      target: { value: "30" },
    });
    expect(storedConfig("pattern").rotation).toBe(30);
    expect(outputCode()).toContain("rotate(30");

    fireEvent.change(screen.getByRole("slider", { name: "Density" }), {
      target: { value: "0.9" },
    });
    expect(storedConfig("pattern").density).toBe(0.9);
    expect(outputCode()).toBe(generateSvg("pattern", storedConfig("pattern")).svg);
    expect(findXmlProblems(outputCode())).toEqual([]);
  });

  it("edits colours and enforces the palette limits", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="pattern" />);

    fireEvent.change(screen.getByLabelText("Colours colour 1"), {
      target: { value: "#abcdef" },
    });
    expect(storedConfig("pattern").colors[0]).toBe("#abcdef");
    expect(outputCode()).toBe(generateSvg("pattern", storedConfig("pattern")).svg);

    await user.click(screen.getByRole("button", { name: "Remove colour 3" }));
    await user.click(screen.getByRole("button", { name: "Remove colour 2" }));
    expect(storedConfig("pattern").colors).toEqual(["#abcdef"]);
    // With a single colour every tile uses it, so the fill must appear.
    expect(outputCode()).toContain('fill="#abcdef"');

    for (let count = 1; count < 6; count += 1) {
      await user.click(screen.getByRole("button", { name: "Add colour" }));
    }
    expect(storedConfig("pattern").colors).toHaveLength(6);
    expect(screen.queryByRole("button", { name: "Add colour" })).not.toBeInTheDocument();
    expect(findXmlProblems(outputCode())).toEqual([]);
  });
});

describe("Randomize, Reset and export actions", () => {
  it.each(GENERATOR_IDS)("%s randomize changes output and reset restores defaults", async (id) => {
    const user = userEvent.setup();
    render(<GeneratorEditor id={id} />);
    const initial = outputCode();

    await user.click(screen.getByRole("button", { name: "Randomize" }));
    const randomized = outputCode();
    const config = storedConfig(id);

    expect(config.seed).not.toBe(DEFAULT_CONFIGS[id].seed);
    expect(randomized).not.toBe(initial);
    expect(randomized).toBe(generateSvg(id, config).svg);
    expect(findXmlProblems(randomized)).toEqual([]);
    expectPreviewMatches(randomized);

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(storedConfig(id)).toEqual(DEFAULT_CONFIGS[id]);
    expect(outputCode()).toBe(initial);
    expect(previewSvg()).toHaveAttribute("width", String(DEFAULT_CONFIGS[id].width));
  });

  it("keeps generator configurations independent when switching pages", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<GeneratorEditor id="blob" />);
    await user.click(screen.getByRole("button", { name: "Add colour" }));
    fireEvent.change(screen.getByLabelText("Width"), { target: { value: "640" } });
    expect(storedConfig("blob").colors).toHaveLength(4);
    expect(storedConfig("blob").width).toBe(640);
    unmount();

    render(<GeneratorEditor id="wave" />);
    expect(storedConfig("wave")).toEqual(DEFAULT_CONFIGS.wave);
    expect(previewSvg()).toHaveAttribute("width", String(DEFAULT_CONFIGS.wave.width));
    expect(screen.getByRole("button", { name: "Randomize" })).toBeEnabled();

    // Blob's edits are still there when returning to its editor.
    cleanup();
    render(<GeneratorEditor id="blob" />);
    expect(storedConfig("blob").width).toBe(640);
    expect(storedConfig("blob").colors).toHaveLength(4);
    expect(previewSvg()).toHaveAttribute("width", "640");
  });

  it("copies the live SVG markup to the clipboard", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="blob" />);
    const code = outputCode();

    await user.click(screen.getByRole("button", { name: "Copy SVG" }));
    expect(await navigator.clipboard.readText()).toBe(code);
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  it("renders a valid SVG after a full edit session on every generator", async () => {
    const user = userEvent.setup();

    for (const id of GENERATOR_IDS) {
      cleanup();
      useEditorStore.getState().resetAll();
      render(<GeneratorEditor id={id} />);

      await user.click(screen.getByRole("button", { name: "Randomize" }));
      fireEvent.change(screen.getByLabelText("Width"), { target: { value: "512" } });
      fireEvent.change(screen.getByLabelText("Height"), { target: { value: "512" } });

      const config = storedConfig(id);
      const code = outputCode();
      expect(config.width).toBe(512);
      expect(config.height).toBe(512);
      expect(code).toBe(generateSvg(id, config).svg);
      expectValidSvg(code, 512, 512);
      expect(previewSvg()).toHaveAttribute("viewBox", "0 0 512 512");
    }
  });
});

/** Confirms the inline preview root mirrors the freshly generated markup. */
function expectPreviewMatches(code: string): void {
  const svg = previewSvg();
  const width = code.match(/<svg[^>]*\bwidth="([^"]+)"/)?.[1];
  const height = code.match(/<svg[^>]*\bheight="([^"]+)"/)?.[1];
  const title = code.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
  expect(svg).toHaveAttribute("width", width);
  expect(svg).toHaveAttribute("height", height);
  expect(svg.querySelector("title")?.textContent).toBe(title);
}

describe("Style presets in the editor", () => {
  it.each(GENERATOR_IDS)(
    "%s style picker lists every style and switches without changing canvas or seed",
    async (id) => {
      const user = userEvent.setup();
      render(<GeneratorEditor id={id} />);

      fireEvent.change(screen.getByLabelText("Width"), { target: { value: "640" } });
      const seed = storedConfig(id).seed;
      const before = outputCode();

      const group = screen.getByRole("group", { name: "Style" });
      const buttons = within(group).getAllByRole("button");
      expect(buttons).toHaveLength(STYLE_IDS.length);
      expect(within(group).getByRole("button", { name: "Vibrant" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );

      await user.click(within(group).getByRole("button", { name: "Luxury" }));
      expect(storedConfig(id).style).toBe("luxury");
      expect(storedConfig(id).width).toBe(640);
      expect(storedConfig(id).seed).toBe(seed);
      expect(within(group).getByRole("button", { name: "Luxury" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      expect(within(group).getByRole("button", { name: "Vibrant" })).toHaveAttribute(
        "aria-pressed",
        "false",
      );
      expect(outputCode()).not.toBe(before);
      expect(outputCode()).toBe(generateSvg(id, storedConfig(id)).svg);
      expectValidSvg(outputCode(), 640, storedConfig(id).height);
    },
  );

  it("randomize preserves the style and reset restores that style's preset", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="blob" />);

    await user.click(screen.getByRole("button", { name: "Retro" }));
    await user.click(screen.getByRole("button", { name: "Randomize" }));
    expect(storedConfig("blob").style).toBe("retro");
    expect(storedConfig("blob").seed).not.toBe("svg-studio");

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(storedConfig("blob")).toEqual(createDefaultConfig("blob", "retro"));
  });

  it("blob grain texture switch toggles the texture treatment", async () => {
    const user = userEvent.setup();
    render(<GeneratorEditor id="blob" />);
    await user.click(screen.getByRole("button", { name: "Minimal" }));

    const textureSwitch = screen.getByRole("switch", { name: "Grain texture" });
    expect(textureSwitch).toHaveAttribute("aria-checked", "false");
    expect(outputCode()).not.toContain("feTurbulence");

    await user.click(textureSwitch);
    expect(storedConfig("blob").texture).toBe(true);
    expect(textureSwitch).toHaveAttribute("aria-checked", "true");
    expect(outputCode()).toContain("feTurbulence");
    expect(outputCode()).toBe(generateSvg("blob", storedConfig("blob")).svg);
    expect(findXmlProblems(outputCode())).toEqual([]);
  });
});
