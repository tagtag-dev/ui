import { DEFAULT_RADIUS } from "./presets";
import type { ThemeMode } from "./palettes";

/* ===================== 圆角 ===================== */

/** 圆角档位：0 / 4 / 6 / 8px，主流后台常用区间。 */
export const RADIUS_OPTIONS = [
  { label: "直角", value: 0 },
  { label: "紧凑", value: 0.25 },
  { label: "默认", value: 0.375 },
  { label: "柔和", value: 0.5 },
] as const;

export function isValidRadius(value: number): boolean {
  return RADIUS_OPTIONS.some((o) => o.value === value);
}

/** 读取持久化圆角：旧档位就近吸附，非法值回落预设默认。 */
export function normalizeRadius(raw: unknown): number {
  if (raw === null || raw === undefined || raw === "") return DEFAULT_RADIUS;
  const value = Number(raw);
  if (!Number.isFinite(value)) return DEFAULT_RADIUS;
  return RADIUS_OPTIONS.reduce<number>(
    (best, option) =>
      Math.abs(option.value - value) < Math.abs(best - value) ? option.value : best,
    RADIUS_OPTIONS[0].value,
  );
}

/* ===================== 侧栏背景 ===================== */

export type SidebarBg = "none" | "forest" | "dawn" | "sea" | "night";

/**
 * 侧栏背景预设的**唯一数据源**：色值、透明度与亮暗覆盖都在这里。
 * `applySidebarBg` 把它们写成 html 上的 `--sb-*` 变量（main.css 只负责版式合成），
 * 主题面板缩略图也用同一份数据生成预览，不再在 CSS 与 TS 各写一套色值。
 */
interface SidebarPreset {
  glow: string;
  line: string;
  /** 亮色透明度基准（%），缺省走 CSS 兜底值 7% / 4%。 */
  glowALight?: number;
  lineALight?: number;
  /** 暗色透明度覆盖（%），缺省 10% / 8%。 */
  glowADark?: number;
  lineADark?: number;
  /** 暗色专用色值覆盖。 */
  darkLine?: string;
}

export const SIDEBAR_PRESETS: Record<Exclude<SidebarBg, "none">, SidebarPreset> = {
  forest: { glow: "#10b981", line: "#064e3b" },
  dawn: {
    glow: "#f472b6",
    line: "#fb923c",
    glowALight: 5,
    glowADark: 8,
    darkLine: "#9d174d",
    lineADark: 6,
  },
  sea: { glow: "#06b6d4", line: "#0e7490" },
  night: { glow: "#6366f1", line: "#312e81", glowADark: 12, darkLine: "#1e1b4b", lineADark: 10 },
};

const SIDEBAR_VAR_KEYS = [
  "--sb-glow",
  "--sb-line",
  "--sb-line-dark",
  "--sb-glow-a-light",
  "--sb-glow-a-dark",
  "--sb-line-a-light",
  "--sb-line-a-dark",
] as const;

/** 预设对应的 html 内联变量表（空预设返回空对象）。 */
export function sidebarVars(value: SidebarBg): Record<string, string> {
  if (value === "none") return {};
  const preset = SIDEBAR_PRESETS[value];
  if (!preset) return {};
  return {
    "--sb-glow": preset.glow,
    "--sb-line": preset.line,
    "--sb-line-dark": preset.darkLine ?? preset.line,
    "--sb-glow-a-light": `${preset.glowALight ?? 7}%`,
    "--sb-glow-a-dark": `${preset.glowADark ?? 10}%`,
    "--sb-line-a-light": `${preset.lineALight ?? 4}%`,
    "--sb-line-a-dark": `${preset.lineADark ?? 8}%`,
  };
}

/**
 * 主题面板缩略图（供 `background` 简写使用）：沿用 main.css 的双层几何，
 * 但刻意放大浓度——真实侧栏 4% / 7% 的薄染缩到 48px 色块里肉眼不可辨。
 * 末尾纯色基底须通过 `background` 简写写入（`background-image` 不接受色值）。
 */
export function sidebarPreview(value: SidebarBg): string | null {
  if (value === "none") return null;
  const vars = sidebarVars(value);
  const glow = vars["--sb-glow"];
  const line = vars["--sb-line"];
  if (!glow || !line) return null;
  return (
    `radial-gradient(130% 95% at 0% 0%, color-mix(in oklab, ${glow} 68%, transparent), color-mix(in oklab, ${glow} 18%, transparent) 85%), ` +
    `linear-gradient(180deg, color-mix(in oklab, ${line} 38%, transparent), color-mix(in oklab, ${glow} 26%, transparent)), #f8fafc`
  );
}

export const SIDEBAR_OPTIONS: { value: SidebarBg; label: string; preview: string | null }[] = [
  { value: "none", label: "无", preview: null },
  { value: "forest", label: "林间", preview: sidebarPreview("forest") },
  { value: "dawn", label: "晨雾", preview: sidebarPreview("dawn") },
  { value: "sea", label: "静海", preview: sidebarPreview("sea") },
  { value: "night", label: "星河", preview: sidebarPreview("night") },
];

export const DEFAULT_SIDEBAR: SidebarBg = "none";

/** 校验持久化取值，非法值一律回落纯色。 */
export function normalizeSidebar(raw: unknown): SidebarBg {
  return SIDEBAR_OPTIONS.find((o) => o.value === raw)?.value ?? DEFAULT_SIDEBAR;
}

/**
 * 应用侧栏背景：切换 `<html data-sidebar-bg>` 并写入颜色变量。
 * 几何与合成规则在 main.css，色值唯一来源是 `SIDEBAR_PRESETS`。
 */
export function applySidebarBg(value: SidebarBg): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const style = root.style;
  for (const key of SIDEBAR_VAR_KEYS) style?.removeProperty?.(key);
  if (value === "none") {
    delete root.dataset.sidebarBg;
    return;
  }
  root.dataset.sidebarBg = value;
  for (const [key, val] of Object.entries(sidebarVars(value))) {
    style?.setProperty?.(key, val);
  }
}

/* ===================== 字号 ===================== */

/**
 * CSS 基准正文：倍率 = 所选档位 / 本值。字号偏好只缩放 `--text-*` token，
 * 布局用的 rem（间距 / 宽高 / 圆角）保持 16px 基准不参与缩放。
 */
export const BASE_BODY_FONT_SIZE = 14;

/** 默认字号（也是「标准」档）：与 CSS 基准同源，避免两处常量各自漂移。 */
export const DEFAULT_FONT_SIZE = BASE_BODY_FONT_SIZE;

/** 正文档位：13–16px，覆盖紧凑与舒适阅读区间。 */
export const FONT_SIZE_OPTIONS: { label: string; value: number }[] = [
  { label: "紧凑", value: 13 },
  { label: "标准", value: 14 },
  { label: "舒适", value: 15 },
  { label: "较大", value: 16 },
];

/** 旧档位就近吸附到 13–16px。 */
export function normalizeFontSize(raw: unknown): number {
  if (raw === null || raw === undefined || raw === "") return DEFAULT_FONT_SIZE;
  const value = Number(raw);
  if (!Number.isFinite(value)) return DEFAULT_FONT_SIZE;
  const clamped = Math.min(Math.max(value, 13), 16);
  return Math.round(clamped);
}

/* ===================== 密度与字体 ===================== */

export type Density = "compact" | "default" | "comfortable";

/** 密度档位：缩放 Tailwind 间距基数（--spacing），不动字号与圆角。 */
export const DENSITY_OPTIONS: { label: string; value: Density; scale: number }[] = [
  { label: "紧凑", value: "compact", scale: 0.9 },
  { label: "默认", value: "default", scale: 1 },
  { label: "宽松", value: "comfortable", scale: 1.1 },
];

export const DEFAULT_DENSITY: Density = "default";

export function densityScale(value: Density): number {
  return DENSITY_OPTIONS.find((option) => option.value === value)?.scale ?? 1;
}

export function normalizeDensity(raw: unknown): Density {
  return DENSITY_OPTIONS.find((option) => option.value === raw)?.value ?? DEFAULT_DENSITY;
}

export type FontFamily = "sans" | "serif" | "mono";

export const FONT_FAMILY_OPTIONS: { label: string; value: FontFamily }[] = [
  { label: "无衬线", value: "sans" },
  { label: "衬线", value: "serif" },
  { label: "等宽", value: "mono" },
];

export const DEFAULT_FONT_FAMILY: FontFamily = "sans";

export function normalizeFontFamily(raw: unknown): FontFamily {
  return FONT_FAMILY_OPTIONS.find((option) => option.value === raw)?.value ?? DEFAULT_FONT_FAMILY;
}

export const MODE_OPTIONS: { value: ThemeMode; label: string; icon: string }[] = [
  { value: "light", label: "亮色", icon: "i-lucide-sun" },
  { value: "dark", label: "暗色", icon: "i-lucide-moon" },
  { value: "system", label: "跟随系统", icon: "i-lucide-monitor" },
];

/**
 * 由外观模式与系统偏好解析最终明暗。
 *
 * <p>纯函数，主题 Store 与首屏防闪烁脚本共用同一套判定，避免两处逻辑漂移。
 * 注意：`@tagjs/ui` 的 `createThemeBootScript` 内联了等价表达式（构建期脚本
 * 不能依赖运行时模块），改动此处语义时需同步更新并跑 `themeBoot` 测试。
 */
export function resolveDark(mode: ThemeMode, prefersDark: boolean): boolean {
  return mode === "dark" || (mode === "system" && prefersDark);
}
