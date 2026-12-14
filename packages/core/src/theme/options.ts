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

/** 门户 / 后台侧栏宽度（px）：拖拽把手与外观面板滑块共用同一键。 */
export const PORTAL_SIDEBAR_WIDTH_KEY = "tagtag-portal-sidebar-width";
export const PORTAL_SIDEBAR_MIN_WIDTH = 200;
export const PORTAL_SIDEBAR_MAX_WIDTH = 380;
export const DEFAULT_PORTAL_SIDEBAR_WIDTH = 240;

export const ADMIN_SIDEBAR_WIDTH_KEY = "tagtag-admin-sidebar-width";
export const ADMIN_SIDEBAR_MIN_WIDTH = 200;
export const ADMIN_SIDEBAR_MAX_WIDTH = 380;
export const DEFAULT_ADMIN_SIDEBAR_WIDTH = 240;

export type SidebarBg = "none" | "forest" | "dawn" | "sea" | "night";

export const SIDEBAR_OPTIONS: { value: SidebarBg; label: string; preview: string | null }[] = [
  { value: "none", label: "无", preview: null },
  {
    value: "forest",
    label: "林间",
    preview: "linear-gradient(160deg, #f4faf6, #e3f1e8 62%, #fafafa)",
  },
  {
    value: "dawn",
    label: "晨雾",
    preview: "linear-gradient(160deg, #fdf6f3, #f8e8e4 62%, #fafafa)",
  },
  {
    value: "sea",
    label: "静海",
    preview: "linear-gradient(160deg, #f2f9fb, #dcedf2 62%, #fafafa)",
  },
  {
    value: "night",
    label: "星河",
    preview: "linear-gradient(160deg, #f4f5fb, #e5e7f5 62%, #fafafa)",
  },
];

export const DEFAULT_SIDEBAR: SidebarBg = "none";

/** 校验持久化取值，非法值一律回落纯色。 */
export function normalizeSidebar(raw: unknown): SidebarBg {
  return SIDEBAR_OPTIONS.find((o) => o.value === raw)?.value ?? DEFAULT_SIDEBAR;
}

/** 应用侧栏背景：仅切换 `<html data-sidebar-bg>`，样式全在 CSS 里。 */
export function applySidebarBg(value: SidebarBg): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (value === "none") delete root.dataset.sidebarBg;
  else root.dataset.sidebarBg = value;
}

/* ===================== 字号 ===================== */

/** 正文基准字号（也是「标准」档）。 */
export const DEFAULT_FONT_SIZE = 14;

/**
 * CSS 基准正文：倍率 = 所选档位 / 本值。字号偏好只缩放 `--text-*` token，
 * 布局用的 rem（间距 / 宽高 / 圆角）保持 16px 基准不参与缩放。
 */
export const BASE_BODY_FONT_SIZE = 14;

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

export const MODE_OPTIONS: { value: ThemeMode; label: string; icon: string }[] = [
  { value: "light", label: "亮色", icon: "i-lucide-sun" },
  { value: "dark", label: "暗色", icon: "i-lucide-moon" },
  { value: "system", label: "跟随系统", icon: "i-lucide-monitor" },
];

/**
 * 由外观模式与系统偏好解析最终明暗。
 *
 * <p>纯函数，主题 Store 与首屏防闪烁脚本共用同一套判定，避免两处逻辑漂移。
 * 注意：`@tagtag/ui` 的 `createThemeBootScript` 内联了等价表达式（构建期脚本
 * 不能依赖运行时模块），改动此处语义时需同步更新并跑 `themeBoot` 测试。
 */
export function resolveDark(mode: ThemeMode, prefersDark: boolean): boolean {
  return mode === "dark" || (mode === "system" && prefersDark);
}
