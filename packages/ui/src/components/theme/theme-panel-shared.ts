/**
 * 主题设置三个页签共用的纯展示助手：色板样式、选中态、推荐预设判据。
 * 只做样式计算，不持有状态，供 `ThemeAppearancePanel` / `ThemeInterfacePanel` /
 * `ThemeSidebarPanel` 复用。
 */
import { isLightPalette, swatchColors, swatchGradient } from "@tagjs/core";

/** 色板圆点渐变。 */
export function dotStyle(name: string): Record<string, string> {
  return { background: swatchGradient(name) };
}

/** 色板纯色（色块用，避免小尺寸渐变显脏）。 */
export function flatColor(name: string): Record<string, string> {
  const { mid, dark } = swatchColors(name);
  return { backgroundColor: mid ?? dark ?? "#6366f1" };
}

/** 预设徽标：主色三段渐变 + 图标，比单色圆点更能「一眼看出这套主题」。 */
export function presetSwatchStyle(preset: { colors: { primary: string } }): Record<string, string> {
  return {
    background: swatchGradient(preset.colors.primary),
    color: isLightPalette(preset.colors.primary) ? "#3f3f46" : "#ffffff",
  };
}

/** 浅色系主色用深色勾选图标，保证对比度。 */
export function checkClassFor(name: string): string {
  return isLightPalette(name) ? "text-neutral-950/70" : "text-neutral-50";
}

/** 选中态统一：分段控件（模式 / 圆角 / 字号）。 */
export function segClass(active: boolean): string {
  return active
    ? "bg-primary text-inverted shadow-sm"
    : "text-muted hover:bg-elevated hover:text-default";
}

/** 选中态统一：卡片 / 色块（中性色 / 侧栏背景）。 */
export function tileClass(active: boolean): string {
  return active
    ? "border-primary/50 bg-primary/10 text-primary ring-1 ring-primary/20"
    : "border-default text-default hover:border-primary/25 hover:bg-elevated/60";
}

/** 推荐预设置顶并打标，其余保留在后。 */
const RECOMMENDED_PRESET_IDS = ["neutral", "ocean"];
export const isRecommended = (id: string): boolean => RECOMMENDED_PRESET_IDS.includes(id);
