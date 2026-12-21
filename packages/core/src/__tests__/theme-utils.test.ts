import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  PALETTES,
  createPaletteFromSeed,
  isBlackPrimary,
  isLightPalette,
  resolvePalette,
  swatchColors,
  swatchGradient,
} from "../theme/palettes";
import {
  DEFAULT_FONT_SIZE,
  DEFAULT_SIDEBAR,
  applySidebarBg,
  isValidRadius,
  normalizeFontSize,
  normalizeRadius,
  normalizeSidebar,
  resolveDark,
} from "../theme/options";
import {
  DEFAULT_PRESET_ID,
  FALLBACK_PRESET,
  GALLERY_PRESETS,
  PRESETS,
  findPreset,
} from "../theme/presets";

beforeEach(() => {
  vi.stubGlobal("document", { documentElement: { dataset: {} } });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("色板工具", () => {
  it("标准色板与预设色板按名称解析", () => {
    expect(resolvePalette("red")).toBe(PALETTES.red);
    expect(resolvePalette("neutral")).toBeDefined();
    expect(resolvePalette(undefined)).toBeUndefined();
    expect(resolvePalette("")).toBeUndefined();
    expect(resolvePalette("not-a-color")).toBeUndefined();
  });

  it("由十六进制或 oklch seed 生成 11 档色板并缓存", () => {
    const hex = createPaletteFromSeed("#3366cc");
    expect(Object.keys(hex)).toHaveLength(11);
    expect(hex[500]).toMatch(/^oklch\(/);
    expect(createPaletteFromSeed("#3366cc")).toBe(hex);

    const oklch = createPaletteFromSeed("oklch(60% 0.2 250)");
    expect(Object.keys(oklch)).toHaveLength(11);
    expect(resolvePalette("oklch(60% 0.2 250)")).toBe(oklch);
    expect(resolvePalette("#3366cc")).toBe(hex);
  });

  it("非法 seed 回落到内置 indigo 色板", () => {
    const fallback = createPaletteFromSeed("not-a-color");
    expect(fallback).toEqual(PALETTES.indigo);
    expect(fallback).not.toBe(PALETTES.indigo);

    const malformedOklch = createPaletteFromSeed("oklch(. . .)");
    expect(malformedOklch).toEqual(PALETTES.indigo);
    expect(Object.values(malformedOklch).some((color) => color.includes("NaN"))).toBe(false);
  });

  it("黑色主色与浅色系判定", () => {
    expect(isBlackPrimary("black")).toBe(true);
    expect(isBlackPrimary("red")).toBe(false);
    expect(isLightPalette("yellow")).toBe(true);
    expect(isLightPalette("lime")).toBe(true);
    expect(isLightPalette("amber")).toBe(true);
    expect(isLightPalette("red")).toBe(false);
    expect(isLightPalette(undefined)).toBe(false);
  });

  it("色点与渐变取色", () => {
    expect(swatchColors("black")).toEqual({
      light: "#3f3f46",
      mid: "#000000",
      dark: "#000000",
    });
    expect(swatchColors("red")).toEqual({
      light: PALETTES.red[400],
      mid: PALETTES.red[500],
      dark: PALETTES.red[600],
    });
    expect(swatchColors("unknown")).toEqual({
      light: undefined,
      mid: undefined,
      dark: undefined,
    });
    expect(swatchGradient("red")).toBe(
      `linear-gradient(135deg, ${PALETTES.red[400]}, ${PALETTES.red[600]})`,
    );
    expect(swatchGradient("black")).toContain("#3f3f46");
    const unknownGradient = swatchGradient("unknown");
    expect(unknownGradient).not.toContain("undefined");
    expect(unknownGradient).toMatch(/^linear-gradient\(135deg, #/);
  });
});

describe("主题选项", () => {
  it("圆角校验与历史值吸附", () => {
    expect(isValidRadius(0)).toBe(true);
    expect(isValidRadius(0.375)).toBe(true);
    expect(isValidRadius(0.3)).toBe(false);
    expect(normalizeRadius(null)).toBe(0.375);
    expect(normalizeRadius("")).toBe(0.375);
    expect(normalizeRadius("abc")).toBe(0.375);
    expect(normalizeRadius(0.26)).toBe(0.25);
    expect(normalizeRadius(0.48)).toBe(0.5);
    expect(normalizeRadius(999)).toBe(0.5);
  });

  it("侧栏背景与字号规范化", () => {
    expect(normalizeSidebar("forest")).toBe("forest");
    expect(normalizeSidebar("bogus")).toBe(DEFAULT_SIDEBAR);
    expect(normalizeSidebar(null)).toBe(DEFAULT_SIDEBAR);

    expect(normalizeFontSize(null)).toBe(DEFAULT_FONT_SIZE);
    expect(normalizeFontSize("15")).toBe(15);
    expect(normalizeFontSize(12)).toBe(13);
    expect(normalizeFontSize(17)).toBe(16);
    expect(normalizeFontSize("x")).toBe(DEFAULT_FONT_SIZE);
    expect(normalizeFontSize(14.6)).toBe(15);
  });

  it("外观模式解析", () => {
    expect(resolveDark("dark", false)).toBe(true);
    expect(resolveDark("light", true)).toBe(false);
    expect(resolveDark("system", true)).toBe(true);
    expect(resolveDark("system", false)).toBe(false);
  });

  it("applySidebarBg 切换 html dataset", () => {
    const root = document.documentElement as unknown as { dataset: Record<string, string> };
    applySidebarBg("forest");
    expect(root.dataset.sidebarBg).toBe("forest");
    applySidebarBg("none");
    expect("sidebarBg" in root.dataset).toBe(false);
  });
});

describe("主题预设", () => {
  it("按 id 查找预设并暴露默认值", () => {
    expect(findPreset("neutral")).toBe(FALLBACK_PRESET);
    expect(findPreset("ocean")?.id).toBe("ocean");
    expect(findPreset("missing")).toBeUndefined();
    expect(findPreset(null)).toBeUndefined();
    expect(DEFAULT_PRESET_ID).toBe("neutral");
    expect(PRESETS.length).toBeGreaterThan(0);
    expect(GALLERY_PRESETS.length).toBeGreaterThan(0);
  });
});
