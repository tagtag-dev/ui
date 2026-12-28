/**
 * 图表主题：把 Nuxt UI / TagTag 的语义令牌转换成 ECharts 主题对象。
 *
 * <p>与具体图表类型无关，纯函数可在无 DOM 环境单测；`readChartTokens`
 * 只在浏览器里读取 CSS 变量，并在需要时通过探针元素解析 `var(...)` 链路。
 */

export type ChartMode = "light" | "dark";

/** 可从宿主覆盖的主题令牌。 */
export interface ChartThemeTokens {
  primary?: string;
  secondary?: string;
  success?: string;
  info?: string;
  warning?: string;
  error?: string;
  neutral?: string;
  /** 主题提供的系列色带（对应 Nuxt UI 的 `--ui-chart-*`，会随后续预设 / 主色变化）。 */
  series?: string[];
  text?: string;
  textMuted?: string;
  border?: string;
  background?: string;
  backgroundMuted?: string;
}

export interface ChartThemeInput extends ChartThemeTokens {
  mode?: ChartMode;
}

export interface ChartTheme {
  mode: ChartMode;
  /** 系列默认调色板。 */
  color: string[];
  text: string;
  textMuted: string;
  border: string;
  background: string;
  backgroundMuted: string;
}

/** 仅当主题既没有语义色也没有 `--ui-chart-*` 色带时的兜底（无 DOM / 未接入主题）。 */
const FALLBACK_PALETTE = [
  "#6366f1",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
];

const MODE_TOKENS: Record<ChartMode, Omit<ChartTheme, "mode" | "color">> = {
  light: {
    text: "#0f172a",
    textMuted: "#64748b",
    border: "#e2e8f0",
    background: "#ffffff",
    backgroundMuted: "#f8fafc",
  },
  dark: {
    text: "#e2e8f0",
    textMuted: "#94a3b8",
    border: "#334155",
    background: "#1e293b",
    backgroundMuted: "#0f172a",
  },
};

const HEX_COLOR_RE = /^#[0-9a-f]{3,8}$/i;

let colorCanvas: HTMLCanvasElement | null = null;

/**
 * 把任意 CSS 颜色归一化为 ECharts 可解析的 `rgb()`/`rgba()`。
 *
 * <p>Nuxt UI / Tailwind v4 的令牌多为 `oklch(...)`，ECharts 的悬停强调色
 * 会重新解析调色板颜色做提亮；解析失败时柱体会被画成透明。这里用 1×1
 * 画布把 `oklch` / `lab` / `color()` 等转换为 sRGB 再交给 ECharts。
 * 注意必须输出逗号分隔的 `rgb(r, g, b)`：zrender 解析时会先删除所有空格，
 * 再按逗号切分，`rgb(r g b)` 这类 CSS Color 4 写法会被误判为单参数而失败。
 * 无 DOM 环境原样返回，保持纯函数测试可用。
 */
export function normalizeChartColor(value: string | undefined): string | undefined {
  const text = value?.trim();
  if (!text) return undefined;
  if (HEX_COLOR_RE.test(text)) return text;
  if (typeof document === "undefined") return text;
  try {
    colorCanvas ??= document.createElement("canvas");
    colorCanvas.width = 1;
    colorCanvas.height = 1;
    // 该画布只做「写入 1px → 读取像素」的颜色归一化，显式声明频繁回读以消除浏览器告警。
    const ctx = colorCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return text;
    const sentinel = "#010203";
    ctx.fillStyle = sentinel;
    ctx.fillStyle = text;
    if (ctx.fillStyle === sentinel && text.toLowerCase() !== sentinel) return undefined;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    if (!a) return undefined;
    return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
  } catch {
    return text;
  }
}

/** 合并语义色与回退调色板，去重后最多保留 8 个颜色。 */
export function buildChartTheme(input: ChartThemeInput = {}): ChartTheme {
  const mode: ChartMode = input.mode === "dark" ? "dark" : "light";
  const tokens = MODE_TOKENS[mode];
  const semantic = [
    input.primary,
    input.success,
    input.info,
    input.warning,
    input.error,
    input.secondary,
    input.neutral,
  ]
    .map(normalizeChartColor)
    .filter((value): value is string => Boolean(value));
  const series = (input.series ?? [])
    .map(normalizeChartColor)
    .filter((value): value is string => Boolean(value));
  // 优先级：调用方覆盖的语义色 → 主题色带（--ui-chart-*）→ 静态兜底。
  const color = [...new Set([...semantic, ...series, ...FALLBACK_PALETTE])].slice(0, 8);
  return {
    mode,
    color,
    text: normalizeChartColor(input.text) ?? tokens.text,
    textMuted: normalizeChartColor(input.textMuted) ?? tokens.textMuted,
    border: normalizeChartColor(input.border) ?? tokens.border,
    background: normalizeChartColor(input.background) ?? tokens.background,
    backgroundMuted: normalizeChartColor(input.backgroundMuted) ?? tokens.backgroundMuted,
  };
}

/** 每个明暗模式对应一个稳定的主题名，便于 `registerTheme` 去重。 */
export function chartThemeName(theme: ChartTheme): string {
  return `tagtag-chart-${theme.mode}`;
}

function axisTheme(theme: ChartTheme): Record<string, unknown> {
  return {
    axisLine: { lineStyle: { color: theme.border } },
    axisTick: { lineStyle: { color: theme.border } },
    axisLabel: { color: theme.textMuted },
    splitLine: { lineStyle: { color: theme.border } },
  };
}

/** 转换为 ECharts `registerTheme` 接受的主题对象。 */
export function toEchartsTheme(theme: ChartTheme): Record<string, unknown> {
  return {
    color: theme.color,
    backgroundColor: "transparent",
    textStyle: { color: theme.text },
    title: {
      textStyle: { color: theme.text },
      subtextStyle: { color: theme.textMuted },
    },
    legend: { textStyle: { color: theme.textMuted } },
    tooltip: {
      backgroundColor: theme.background,
      borderColor: theme.border,
      textStyle: { color: theme.text },
    },
    categoryAxis: axisTheme(theme),
    valueAxis: axisTheme(theme),
    timeAxis: axisTheme(theme),
    logAxis: axisTheme(theme),
  };
}

/**
 * 解析 `var(...)` 颜色：通过探针元素的实际 `color` 计算值拿到最终颜色。
 * 非常量值（如 `oklch(...)`）原样返回，交给浏览器渲染。
 */
function resolveCssColor(value: string, probe: HTMLElement): string | undefined {
  const text = value.trim();
  if (!text) return undefined;
  if (!text.includes("var(")) return text;
  const previous = probe.style.getPropertyValue("color");
  probe.style.setProperty("color", text);
  const resolved = getComputedStyle(probe).color.trim();
  if (previous) probe.style.setProperty("color", previous);
  else probe.style.removeProperty("color");
  return resolved || undefined;
}

/** 从容器继承的 CSS 变量里读取主题令牌；无 DOM 时返回空对象。 */
export function readChartTokens(el: HTMLElement | null): ChartThemeTokens {
  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    typeof getComputedStyle !== "function"
  ) {
    return {};
  }
  const probe = el ?? document.documentElement;
  const style = getComputedStyle(probe);
  const read = (...names: string[]): string | undefined => {
    for (const name of names) {
      const value = resolveCssColor(style.getPropertyValue(name), probe);
      if (value) return value;
    }
    return undefined;
  };
  // Nuxt UI 的 --ui-chart-1..6 本身就是主题派生的系列色（chart-1 跟主色走），
  // 直接取用后图表在换预设 / 主色时不会停留在固定靛青配色。
  const series: string[] = [];
  for (let index = 1; index <= 8; index += 1) {
    const value = read(`--ui-chart-${index}`);
    if (value) series.push(value);
  }
  return {
    primary: read("--ui-primary", "--ui-color-primary-500"),
    secondary: read("--ui-secondary", "--ui-color-secondary-500"),
    success: read("--ui-success", "--ui-color-success-500"),
    info: read("--ui-info", "--ui-color-info-500"),
    warning: read("--ui-warning", "--ui-color-warning-500"),
    error: read("--ui-error", "--ui-color-error-500"),
    neutral: read("--ui-color-neutral-500"),
    ...(series.length ? { series } : {}),
    text: read("--ui-text", "--ui-color-neutral-700", "--ui-color-neutral-200"),
    textMuted: read("--ui-text-muted", "--ui-color-neutral-500"),
    border: read("--ui-border", "--ui-color-neutral-200", "--ui-color-neutral-700"),
    background: read("--ui-bg-elevated", "--ui-color-neutral-50", "--ui-color-neutral-800"),
    backgroundMuted: read("--ui-bg-muted", "--ui-color-neutral-100", "--ui-color-neutral-900"),
  };
}
