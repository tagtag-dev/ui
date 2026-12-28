import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  PALETTES,
  STATUS_PALETTES,
  contrastOnTint,
  contrastRatio,
  createPaletteFromSeed,
  isBlackPrimary,
  isLightPalette,
  relativeLuminance,
  resolvePalette,
  resolveContrastShade,
  swatchColors,
  swatchGradient,
} from "../theme/palettes";
import {
  DEFAULT_DENSITY,
  DEFAULT_FONT_FAMILY,
  DEFAULT_FONT_SIZE,
  DEFAULT_SIDEBAR,
  applySidebarBg,
  densityScale,
  isValidRadius,
  normalizeDensity,
  normalizeFontFamily,
  normalizeFontSize,
  normalizeRadius,
  normalizeSidebar,
  resolveDark,
} from "../theme/options";
import {
  THEME_BOOT_CACHE_SUFFIX,
  readThemeBootCache,
  themeBootCacheKey,
  writeThemeBootCache,
} from "../theme/boot-cache";
import {
  BASE_TOKENS,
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

  it("密度与字体族规范化", () => {
    expect(normalizeDensity("compact")).toBe("compact");
    expect(normalizeDensity("comfortable")).toBe("comfortable");
    expect(normalizeDensity("bogus")).toBe(DEFAULT_DENSITY);
    expect(normalizeDensity(null)).toBe(DEFAULT_DENSITY);
    expect(densityScale("compact")).toBe(0.9);
    expect(densityScale("default")).toBe(1);
    expect(densityScale("comfortable")).toBe(1.1);

    expect(normalizeFontFamily("serif")).toBe("serif");
    expect(normalizeFontFamily("mono")).toBe("mono");
    expect(normalizeFontFamily("sans")).toBe("sans");
    expect(normalizeFontFamily("bogus")).toBe(DEFAULT_FONT_FAMILY);
    expect(normalizeFontFamily(undefined)).toBe(DEFAULT_FONT_FAMILY);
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

describe("对比度自动选档", () => {
  it("亮暗两端相对亮度与对比度", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#ffffff")).toBeCloseTo(1, 5);
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(relativeLuminance(PALETTES.red[500])).toBeGreaterThan(0);
    expect(relativeLuminance("color-mix(in oklab, red, blue)")).toBeNull();
  });

  it("浅色系与彩度较高的浅色主色都自动选到达标档", () => {
    expect(resolveContrastShade(PALETTES.indigo, "light")).toBe(600);
    for (const name of ["yellow", "lime", "amber", "fuchsia", "pink", "rose", "red"]) {
      const shade = resolveContrastShade(PALETTES[name], "light");
      expect(shade).toBeGreaterThanOrEqual(600);
      const value = PALETTES[name][shade];
      expect(contrastRatio(value, "#fafafa")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(value, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("10% 浅底按 sRGB alpha 合成，修正线性插值高估", () => {
    // orange-700 叠白底后实际只有约 4.4:1，线性亮度近似会虚高到 4.5 以上
    expect(contrastOnTint(PALETTES.orange[700], "#ffffff")).toBeLessThan(4.5);
    expect(contrastOnTint(PALETTES.orange[800], "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrastOnTint("#000000", "not-a-color")).toBe(0);
  });

  it("按所有预设最严表面选档：页面 / 卡片文字与 10% 浅底都达标", () => {
    const surfaces = (mode: "light" | "dark"): string[] => {
      const set = new Set<string>();
      for (const key of ["--ui-bg", "--ui-bg-elevated"] as const) {
        set.add(BASE_TOKENS[mode][key]);
        for (const preset of [...PRESETS, ...GALLERY_PRESETS]) {
          const value = preset.tokens?.[mode]?.[key];
          if (value) set.add(value);
        }
      }
      return [...set];
    };
    for (const [name, palette] of Object.entries(PALETTES)) {
      const light = resolveContrastShade(palette, "light");
      for (const surface of surfaces("light")) {
        expect(
          contrastRatio(palette[light], surface),
          `${name} 亮色 ${light} 在 ${surface}`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastOnTint(palette[light], surface),
          `${name} 亮色 ${light} 浅底在 ${surface}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
      const dark = resolveContrastShade(palette, "dark");
      for (const surface of surfaces("dark")) {
        expect(
          contrastRatio(palette[dark], surface),
          `${name} 暗色 ${dark} 在 ${surface}`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastOnTint(palette[dark], surface),
          `${name} 暗色 ${dark} 浅底在 ${surface}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
    // 表面假设必须覆盖预设里更苛刻的页面与提升层
    expect(surfaces("light")).toContain("#f5f5f7");
    expect(surfaces("dark")).toContain("#242426");
  });

  it("暗色档位对深色底与深色前景都达标", () => {
    for (const [name, palette] of Object.entries(PALETTES)) {
      const shade = resolveContrastShade(palette, "dark");
      expect(contrastRatio(palette[shade], "#09090b"), name).toBeGreaterThanOrEqual(4.5);
    }
    // ocean 提升层 #242426 比纯黑底更亮，indigo 400 在其上不足 4.5
    expect(resolveContrastShade(PALETTES.indigo, "dark")).toBe(300);
  });

  it("自定义品牌色 seed 同样走对比度判定", () => {
    const palette = createPaletteFromSeed("#ffe066");
    const shade = resolveContrastShade(palette, "light");
    expect(contrastRatio(palette[shade], "#fafafa")).toBeGreaterThanOrEqual(4.5);
  });

  it("状态色与主色共用选档，亮暗两端均达标", () => {
    for (const [role, name] of Object.entries(STATUS_PALETTES)) {
      const palette = resolvePalette(name)!;
      const light = resolveContrastShade(palette, "light");
      expect(contrastRatio(palette[light], "#fafafa"), `${role} light`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(palette[light], "#ffffff"), `${role} white`).toBeGreaterThanOrEqual(4.5);
      const dark = resolveContrastShade(palette, "dark");
      expect(contrastRatio(palette[dark], "#09090b"), `${role} dark`).toBeGreaterThanOrEqual(4.5);
    }
    // red-600 的同色浅底不足 4.5，必须落到 700；orange / 浅色相落到 800
    expect(resolveContrastShade(PALETTES.red, "light")).toBe(700);
    expect(resolveContrastShade(PALETTES.orange, "light")).toBe(800);
    expect(resolveContrastShade(PALETTES.yellow, "light")).toBe(800);
    expect(resolveContrastShade(PALETTES.indigo, "light")).toBe(600);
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

describe("首屏主题缓存", () => {
  it("写入后可读回，键后缀与首屏脚本一致", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });
    try {
      expect(THEME_BOOT_CACHE_SUFFIX).toBe(":theme-boot");
      expect(themeBootCacheKey("acme")).toBe("acme:theme-boot");
      writeThemeBootCache("acme", {
        css: ":root{--ui-primary:var(--ui-color-primary-700)}",
        fontScale: 1.1,
        density: 0.9,
        fontFamily: "serif",
        sidebar: "forest",
        vars: { "--sb-glow": "#10b981" },
      });
      const cache = readThemeBootCache("acme");
      expect(cache?.fontScale).toBe(1.1);
      expect(cache?.density).toBe(0.9);
      expect(cache?.fontFamily).toBe("serif");
      expect(cache?.sidebar).toBe("forest");
      expect(cache?.vars).toEqual({ "--sb-glow": "#10b981" });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("非法缓存（含标签 / 超长 / 坏 JSON）一律丢弃", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });
    try {
      store.set("acme:theme-boot", "{bad");
      expect(readThemeBootCache("acme")).toBeNull();
      store.set(
        "acme:theme-boot",
        JSON.stringify({ css: "</style><script>", fontScale: 1, vars: { bad: "x" } }),
      );
      expect(readThemeBootCache("acme")).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
