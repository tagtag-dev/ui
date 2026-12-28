/**
 * 主题设置面板的文案映射。
 *
 * <p>`@tagjs/core` 的选项定义只负责取值与预览，不感知语言；UI 层按 value
 * 映射到 `uiConfig.theme`，未覆盖的项回退到 core 自带标签，保证向后兼容。
 */
import type { Density, FontFamily, SidebarBg, ThemeMode } from "@tagjs/core";
import { PALETTE_LABELS } from "@tagjs/core";
import { uiConfig } from "../../config";

export function paletteLabel(name: string): string {
  const labels = uiConfig.theme.appearance.palette as Record<string, string>;
  return labels[name] ?? PALETTE_LABELS[name] ?? name;
}

export function presetSubtitle(id: string, fallback: string): string {
  const presets = uiConfig.theme.appearance.presets as Record<
    string,
    { subtitle: string; description: string }
  >;
  return presets[id]?.subtitle ?? fallback;
}

export function presetDescription(id: string, fallback: string): string {
  const presets = uiConfig.theme.appearance.presets as Record<
    string,
    { subtitle: string; description: string }
  >;
  return presets[id]?.description ?? fallback;
}

export function modeLabel(mode: ThemeMode): string {
  const labels = uiConfig.theme.interface;
  if (mode === "light") return labels.modeLight;
  if (mode === "dark") return labels.modeDark;
  return labels.modeSystem;
}

export function radiusLabel(value: number): string {
  const labels = uiConfig.theme.interface;
  if (value === 0) return labels.radiusSharp;
  if (value === 0.25) return labels.radiusTight;
  if (value === 0.375) return labels.radiusDefault;
  if (value === 0.5) return labels.radiusSoft;
  return String(value);
}

export function radiusText(value: number): string {
  const labels = uiConfig.theme.interface;
  if (value === 0) return labels.radiusSharp;
  return labels.radiusValue.replace("{value}", String(value));
}

export function fontSizeLabel(value: number): string {
  const labels = uiConfig.theme.interface;
  if (value === 13) return labels.fontSizeCompact;
  if (value === 14) return labels.fontSizeStandard;
  if (value === 15) return labels.fontSizeComfortable;
  if (value === 16) return labels.fontSizeLarge;
  return `${value}px`;
}

export function densityLabel(value: Density): string {
  const labels = uiConfig.theme.interface;
  if (value === "compact") return labels.densityCompact;
  if (value === "comfortable") return labels.densityComfortable;
  return labels.densityDefault;
}

export function fontFamilyLabel(value: FontFamily): string {
  const labels = uiConfig.theme.interface;
  if (value === "serif") return labels.fontSerif;
  if (value === "mono") return labels.fontMono;
  return labels.fontSans;
}

export function sidebarLabel(value: SidebarBg): string {
  const labels = uiConfig.theme.sidebar;
  if (value === "none") return labels.optionNone;
  if (value === "forest") return labels.optionForest;
  if (value === "dawn") return labels.optionDawn;
  if (value === "sea") return labels.optionSea;
  return labels.optionNight;
}
