import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  buildChartTheme,
  chartThemeName,
  normalizeChartColor,
  readChartTokens,
  toEchartsTheme,
} from "../components/chart/theme";

describe("buildChartTheme", () => {
  it("按模式补齐默认文本与回退调色板", () => {
    const light = buildChartTheme();
    expect(light.mode).toBe("light");
    expect(light.text).toBe("#0f172a");
    expect(light.background).toBe("#ffffff");
    expect(light.color).toHaveLength(8);

    const dark = buildChartTheme({ mode: "dark" });
    expect(dark.text).toBe("#e2e8f0");
    expect(dark.background).toBe("#1e293b");
  });

  it("非法 mode 回退到亮色", () => {
    const theme = buildChartTheme({ mode: "sepia" as never });
    expect(theme.mode).toBe("light");
    expect(theme.text).toBe("#0f172a");
  });

  it("语义色优先并去重，最多保留 8 个", () => {
    const theme = buildChartTheme({
      primary: "#111111",
      success: "#222222",
      info: "#111111",
      text: "#333333",
    });
    expect(theme.color[0]).toBe("#111111");
    expect(theme.color[1]).toBe("#222222");
    expect(theme.color).toHaveLength(8);
    expect(new Set(theme.color).size).toBe(theme.color.length);
    expect(theme.text).toBe("#333333");
  });

  it("主题色带（series）排在静态兜底之前，且与语义色去重", () => {
    const theme = buildChartTheme({
      primary: "#111111",
      series: ["#111111", "#222222", "#333333"],
    });
    expect(theme.color.slice(0, 3)).toEqual(["#111111", "#222222", "#333333"]);
    expect(theme.color).toHaveLength(8);
    expect(new Set(theme.color).size).toBe(theme.color.length);
  });

  it("允许覆盖背景与边框", () => {
    const theme = buildChartTheme({
      mode: "dark",
      background: "#000",
      border: "#333",
      backgroundMuted: "#111",
    });
    expect(theme.background).toBe("#000");
    expect(theme.border).toBe("#333");
    expect(theme.backgroundMuted).toBe("#111");
  });
});

describe("normalizeChartColor", () => {
  it("十六进制颜色原样返回", () => {
    expect(normalizeChartColor("#6366f1")).toBe("#6366f1");
    expect(normalizeChartColor("#abc")).toBe("#abc");
  });

  it("空值返回 undefined", () => {
    expect(normalizeChartColor(undefined)).toBeUndefined();
    expect(normalizeChartColor("")).toBeUndefined();
    expect(normalizeChartColor("   ")).toBeUndefined();
  });

  it("无 DOM 时原样返回复杂颜色，保持纯函数可用", () => {
    expect(normalizeChartColor("oklch(0.6 0.2 270)")).toBe("oklch(0.6 0.2 270)");
    expect(normalizeChartColor("rgb(79, 57, 246)")).toBe("rgb(79, 57, 246)");
  });
});

describe("chartThemeName", () => {
  it("按明暗模式生成稳定名称", () => {
    expect(chartThemeName(buildChartTheme({ mode: "light" }))).toBe("tagtag-chart-light");
    expect(chartThemeName(buildChartTheme({ mode: "dark" }))).toBe("tagtag-chart-dark");
  });
});

describe("toEchartsTheme", () => {
  it("输出系列调色板、文本与坐标轴样式", () => {
    const theme = buildChartTheme({ mode: "dark", primary: "#0ea5e9" });
    const echartsTheme = toEchartsTheme(theme);
    expect(echartsTheme.color).toBe(theme.color);
    expect(echartsTheme.backgroundColor).toBe("transparent");
    expect(echartsTheme.textStyle).toEqual({ color: theme.text });

    const axis = echartsTheme.categoryAxis as {
      axisLabel: { color: string };
      splitLine: { lineStyle: { color: string } };
    };
    expect(axis.axisLabel.color).toBe(theme.textMuted);
    expect(axis.splitLine.lineStyle.color).toBe(theme.border);

    const tooltip = echartsTheme.tooltip as {
      backgroundColor: string;
      borderColor: string;
      textStyle: { color: string };
    };
    expect(tooltip.backgroundColor).toBe(theme.background);
    expect(tooltip.borderColor).toBe(theme.border);
  });
});

describe("readChartTokens", () => {
  it("无 DOM 时返回空对象", () => {
    expect(readChartTokens(null)).toEqual({});
  });
});

describe("normalizeChartColor · DOM", () => {
  const originalGetContext = HTMLCanvasElement.prototype.getContext.bind(
    HTMLCanvasElement.prototype,
  );
  let current = "";
  let data: number[] = [10, 20, 30, 255];
  let context: unknown;

  beforeEach(() => {
    current = "";
    data = [10, 20, 30, 255];
    context = {
      get fillStyle() {
        return current;
      },
      set fillStyle(value: string) {
        if (value !== "bogus") current = value;
      },
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      getImageData: () => ({ data }),
    };
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => context,
    ) as unknown as (typeof HTMLCanvasElement.prototype)["getContext"];
  });

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  it("把复杂颜色归一为逗号分隔的 rgb", () => {
    expect(normalizeChartColor("oklch(0.6 0.2 270)")).toBe("rgb(10, 20, 30)");
  });

  it("半透明颜色输出 rgba", () => {
    data = [1, 2, 3, 128];
    expect(normalizeChartColor("color(display-p3 1 0 0)")).toBe("rgba(1, 2, 3, 0.502)");
  });

  it("完全透明的颜色返回 undefined", () => {
    data = [1, 2, 3, 0];
    expect(normalizeChartColor("lab(50 20 30)")).toBeUndefined();
  });

  it("浏览器无法解析的颜色返回 undefined", () => {
    expect(normalizeChartColor("bogus")).toBeUndefined();
  });

  it("拿不到 2d 上下文时原样返回", () => {
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => null,
    ) as unknown as (typeof HTMLCanvasElement.prototype)["getContext"];
    expect(normalizeChartColor("oklch(0.6 0.2 270)")).toBe("oklch(0.6 0.2 270)");
  });
});

describe("readChartTokens · DOM", () => {
  const originalGetComputedStyle = globalThis.getComputedStyle;

  afterEach(() => {
    globalThis.getComputedStyle = originalGetComputedStyle;
  });

  function setupTokens(values: Record<string, string>) {
    const styleMap = new Map(Object.entries(values));
    const probe = document.createElement("div");
    Object.defineProperty(probe, "style", {
      configurable: true,
      value: {
        getPropertyValue: (name: string) => styleMap.get(name) ?? "",
        setProperty: (name: string, value: string) => styleMap.set(name, value),
        removeProperty: (name: string) => styleMap.delete(name),
      },
    });
    globalThis.getComputedStyle = (() => ({
      color: "rgb(1, 2, 3)",
      getPropertyValue: (name: string) => styleMap.get(name) ?? "",
    })) as unknown as typeof globalThis.getComputedStyle;
    return probe;
  }

  it("解析 var() 链并读取语义令牌", () => {
    const probe = setupTokens({
      "--ui-primary": "var(--brand)",
      "--ui-text": "rgb(15, 23, 42)",
    });

    const tokens = readChartTokens(probe);

    expect(tokens.primary).toBe("rgb(1, 2, 3)");
    expect(tokens.text).toBe("rgb(15, 23, 42)");
    expect(tokens.secondary).toBeUndefined();
  });

  it("首选变量为空时回退到第二候选", () => {
    const probe = setupTokens({ "--ui-color-primary-500": "#123456" });

    expect(readChartTokens(probe).primary).toBe("#123456");
  });

  it("缺少 getComputedStyle 时返回空对象", () => {
    globalThis.getComputedStyle = undefined as unknown as typeof globalThis.getComputedStyle;

    expect(readChartTokens(document.body)).toEqual({});
  });
});
