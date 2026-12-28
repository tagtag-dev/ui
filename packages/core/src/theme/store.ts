import { computed, onScopeDispose, ref, watch } from "vue";
import { defineStore, skipHydrate } from "pinia";
import type { TagTagConfig } from "../config";
import { createPersistedState, storageKey } from "../persisted";
import { useTagTag } from "../runtime";
import { resolvePalette, type ThemeMode } from "./palettes";
import { findPreset, FALLBACK_PRESET } from "./presets";
import {
  BASE_BODY_FONT_SIZE,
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
  sidebarVars,
  type Density,
  type FontFamily,
  type SidebarBg,
} from "./options";
import { applyTheme, buildThemeCss, installInlineGuard, type ThemeState } from "./engine";
import { writeThemeBootCache } from "./boot-cache";

/* ===================== 持久化 ===================== */

export interface ThemeSettings {
  mode: ThemeMode;
  preset: string;
  primary: string;
  neutral: string;
  radius: number;
  /** 正文基准字号（px）。 */
  fontSize: number;
  /** 界面密度：缩放间距基数 --spacing。 */
  density: Density;
  /** 全局字体族：sans / serif / mono。 */
  fontFamily: FontFamily;
  sidebar: SidebarBg;
  /** 是否启用装饰性渐变（氛围光 / 侧栏 / 顶栏 / 导航选中）。 */
  gradients: boolean;
}

function defaultSettings(config: TagTagConfig): ThemeSettings {
  const preset = FALLBACK_PRESET;
  return {
    mode: "system",
    preset: preset.id,
    primary: resolvePalette(config.colors.primary) ? config.colors.primary : preset.colors.primary,
    neutral: resolvePalette(config.colors.neutral) ? config.colors.neutral : preset.colors.neutral,
    radius: preset.radius,
    fontSize: DEFAULT_FONT_SIZE,
    density: DEFAULT_DENSITY,
    fontFamily: DEFAULT_FONT_FAMILY,
    sidebar: DEFAULT_SIDEBAR,
    gradients: true,
  };
}

/** 解析持久化 JSON：非法值回落默认设置。 */
type StoredThemeSettings = Partial<ThemeSettings>;

function normalizeStored(
  parsed: StoredThemeSettings | null | undefined,
  base: ThemeSettings,
): ThemeSettings {
  if (!parsed) return base;
  const preset = findPreset(parsed.preset) ?? FALLBACK_PRESET;
  return {
    mode:
      parsed.mode === "light" || parsed.mode === "dark" || parsed.mode === "system"
        ? parsed.mode
        : base.mode,
    preset: preset.id,
    primary: typeof parsed.primary === "string" ? parsed.primary : base.primary,
    neutral: typeof parsed.neutral === "string" ? parsed.neutral : base.neutral,
    radius: normalizeRadius(parsed.radius),
    fontSize: normalizeFontSize(parsed.fontSize),
    density: normalizeDensity(parsed.density),
    fontFamily: normalizeFontFamily(parsed.fontFamily),
    sidebar: normalizeSidebar(parsed.sidebar),
    gradients: parsed.gradients !== false,
  };
}

/** 状态与预设不一致（微调过）—— 面板据此显示「自定义」徽标。 */
export function isThemeCustomized(state: ThemeState): boolean {
  const preset = findPreset(state.preset) ?? FALLBACK_PRESET;
  return (
    state.primary !== preset.colors.primary ||
    state.neutral !== preset.colors.neutral ||
    state.radius !== preset.radius
  );
}

function stateForPreset(id: string): ThemeState {
  const preset = findPreset(id) ?? FALLBACK_PRESET;
  return {
    preset: preset.id,
    primary: preset.colors.primary,
    neutral: preset.colors.neutral,
    radius: preset.radius,
  };
}

/**
 * 全局主题：明暗模式、预设、主色、中性色、圆角、字号、密度、字体族、侧栏背景。
 * 通过覆盖 Nuxt UI 的 CSS 变量即时生效，无需重新构建。
 */
export const useThemeStore = defineStore("tagtag-theme", () => {
  const ctx = useTagTag();
  const persisted = createPersistedState<ThemeSettings>({
    key: () => storageKey(ctx.config.storagePrefix, "theme"),
    defaultValue: () => defaultSettings(ctx.config),
    parse: (raw, fallback) => {
      try {
        return normalizeStored(JSON.parse(raw) as StoredThemeSettings, fallback());
      } catch {
        return fallback();
      }
    },
    syncTabs: true,
  });

  const settings = persisted.state;
  const resolvedMode = ref<"light" | "dark">("light");

  function systemPrefersDark(): boolean {
    return (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  }

  const systemDark = ref(systemPrefersDark());

  const isDark = computed(() => resolveDark(settings.value.mode, systemDark.value));

  /** 当前预设（微调后仍指向来源预设）。 */
  const currentPreset = computed(() => findPreset(settings.value.preset));

  /** 主题层是否被改过（配色 / 圆角）—— 决定说明与「自定义」徽标。 */
  const themedCustomized = computed(() =>
    isThemeCustomized({
      preset: settings.value.preset,
      primary: settings.value.primary,
      neutral: settings.value.neutral,
      radius: settings.value.radius,
    }),
  );

  const isCustomized = computed(
    () =>
      themedCustomized.value ||
      settings.value.fontSize !== DEFAULT_FONT_SIZE ||
      settings.value.density !== DEFAULT_DENSITY ||
      settings.value.fontFamily !== DEFAULT_FONT_FAMILY ||
      settings.value.sidebar !== DEFAULT_SIDEBAR ||
      !settings.value.gradients ||
      settings.value.mode !== "system",
  );

  function apply(): void {
    if (typeof document === "undefined") return;
    installInlineGuard();
    const root = document.documentElement;
    const dark = isDark.value;
    resolvedMode.value = dark ? "dark" : "light";
    root.classList.toggle("dark", dark);
    root.classList.toggle("light", !dark);
    root.classList.toggle("no-gradients", !settings.value.gradients);
    const state: ThemeState = {
      preset: settings.value.preset,
      primary: settings.value.primary,
      neutral: settings.value.neutral,
      radius: settings.value.radius,
    };
    const css = buildThemeCss(state);
    applyTheme(state, css);
    // 字号：只写倍率（--text-* token 消费），root font-size 保持 16px —— 布局 rem 不缩放
    const fontScale = settings.value.fontSize / BASE_BODY_FONT_SIZE;
    root.style.setProperty("--ui-font-scale", String(fontScale));
    // 密度：缩放 Tailwind 间距基数，控件高度与留白一起变，字号不变
    const density = densityScale(settings.value.density);
    root.style.setProperty("--ui-density", String(density));
    // 字体族：默认无衬线不挂属性，衬线 / 等宽经 data-font 切换 --ui-font-sans
    if (settings.value.fontFamily === DEFAULT_FONT_FAMILY) {
      if (root.dataset) delete root.dataset.font;
    } else if (root.dataset) {
      root.dataset.font = settings.value.fontFamily;
    }
    applySidebarBg(settings.value.sidebar);
    // 同步首屏缓存：下次加载时由内联脚本直接注入这份 CSS 与标量，避免先闪默认主题。
    writeThemeBootCache(ctx.config.storagePrefix, {
      css,
      fontScale,
      density,
      fontFamily: settings.value.fontFamily,
      sidebar: settings.value.sidebar,
      vars: sidebarVars(settings.value.sidebar),
    });
    // 首屏预置阶段结束：移除兜底背景，交由 --ui-bg 正常接管。
    delete root.dataset.themeBoot;
  }

  /** 一键套用整套预设（配色 + 中性色 + 圆角）。 */
  function applyPreset(id: string): void {
    const next = stateForPreset(id);
    settings.value.preset = next.preset;
    settings.value.primary = next.primary;
    settings.value.neutral = next.neutral;
    settings.value.radius = next.radius;
  }

  /** 微调主色：只换强调色，中性色与圆角沿用当前预设。 */
  function applyPrimary(name: string): void {
    settings.value.primary = name;
  }

  /** 微调中性色。 */
  function applyNeutral(name: string): void {
    settings.value.neutral = name;
  }

  /** 微调圆角：在预设自带的圆角上改，预设标识不变。 */
  function applyRadius(value: number): void {
    if (!isValidRadius(value)) return;
    settings.value.radius = value;
  }

  function applyFontSize(px: number): void {
    settings.value.fontSize = normalizeFontSize(px);
  }

  function applyDensity(value: Density): void {
    settings.value.density = normalizeDensity(value);
  }

  function applyFontFamily(value: FontFamily): void {
    settings.value.fontFamily = normalizeFontFamily(value);
  }

  function applySidebar(value: SidebarBg): void {
    settings.value.sidebar = normalizeSidebar(value);
  }

  /** 开关装饰性渐变（关闭后氛围光、侧栏/顶栏、导航选中改纯色）。 */
  function applyGradients(value: boolean): void {
    settings.value.gradients = Boolean(value);
  }

  function setMode(mode: ThemeMode): void {
    settings.value.mode = mode;
  }

  function toggleMode(): void {
    settings.value.mode = isDark.value ? "light" : "dark";
  }

  /** 恢复默认主题（预设 + 字号 + 侧栏背景 + 外观模式全部还原）。 */
  function reset(): void {
    settings.value = defaultSettings(ctx.config);
  }

  watch(
    [settings, isDark],
    () => {
      apply();
      persisted.persist();
    },
    { deep: true, immediate: true },
  );

  let media: MediaQueryList | undefined;
  const onSystemThemeChange = (event: MediaQueryListEvent): void => {
    systemDark.value = event.matches;
  };
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener?.("change", onSystemThemeChange);
  }
  onScopeDispose(() => {
    media?.removeEventListener?.("change", onSystemThemeChange);
    persisted.dispose();
  });

  /** 圆角的可读文案。 */
  function radiusText(value: number): string {
    return value === 0 ? "直角" : `${value}rem 圆角`;
  }

  return {
    // 主题偏好只存在于浏览器：跳过 SSR 水合，保留客户端初始化时读到的本地设置。
    settings: skipHydrate(settings),
    resolvedMode: skipHydrate(resolvedMode),
    isDark,
    isCustomized,
    themedCustomized,
    currentPreset,
    radiusText,
    apply,
    applyPreset,
    applyPrimary,
    applyNeutral,
    applyRadius,
    applyFontSize,
    applyDensity,
    applyFontFamily,
    applySidebar,
    applyGradients,
    setMode,
    toggleMode,
    reset,
  };
});
