import { readStorage, writeStorage } from "../storage";

/**
 * 首屏主题缓存：把运行时生成的主题 CSS 与首屏相关的标量（字号倍率、侧栏背景）
 * 存进 localStorage，供 `@tagjs/ui` 的首屏脚本在样式表就绪前直接注入，
 * 避免自定义品牌色 / 中性色在第一帧先闪一次默认靛蓝再跳变。
 *
 * <p>键后缀必须与 `packages/ui/src/theme-boot.ts` 内联脚本里的键保持一致（有测试守护）。
 */
export const THEME_BOOT_CACHE_SUFFIX = ":theme-boot";

/** 缓存载荷上限：主题 CSS 实际约 3–5KB，20KB 足够且防止异常数据撑爆首屏。 */
const MAX_CSS_LENGTH = 20_000;

export interface ThemeBootCache {
  /** `buildThemeCss` 的产物。 */
  css: string;
  /** 字号倍率（--ui-font-scale）。 */
  fontScale: number;
  /** 间距基数倍率（--ui-density）。 */
  density?: number;
  /** 字体族（sans 不挂属性，serif / mono 写 data-font）。 */
  fontFamily?: "sans" | "serif" | "mono";
  /** 侧栏背景预设名。 */
  sidebar?: string;
  /** 侧栏背景预设需要写到 html 上的 `--sb-*` 变量。 */
  vars?: Record<string, string>;
}

export function themeBootCacheKey(storagePrefix: string): string {
  return `${storagePrefix}${THEME_BOOT_CACHE_SUFFIX}`;
}

/** 写入首屏缓存：SSR / 隐私模式静默降级。 */
export function writeThemeBootCache(storagePrefix: string, cache: ThemeBootCache): void {
  writeStorage(themeBootCacheKey(storagePrefix), JSON.stringify(cache));
}

/** 读取并校验首屏缓存；非法内容一律返回 null，由首屏脚本回落运行时主题。 */
export function readThemeBootCache(storagePrefix: string): ThemeBootCache | null {
  const raw = readStorage(themeBootCacheKey(storagePrefix));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ThemeBootCache> | null;
    if (!parsed || typeof parsed.css !== "string") return null;
    // 只接受纯净的 CSS 文本：禁止 `<` 防止 style 标签逃逸，长度设上限。
    if (parsed.css.includes("<") || parsed.css.length > MAX_CSS_LENGTH) return null;
    const fontScale = Number(parsed.fontScale);
    if (!Number.isFinite(fontScale) || fontScale <= 0) return null;
    const density = Number(parsed.density);
    const fontFamily =
      parsed.fontFamily === "serif" || parsed.fontFamily === "mono"
        ? parsed.fontFamily
        : parsed.fontFamily === "sans"
          ? "sans"
          : undefined;
    const vars: Record<string, string> = {};
    if (parsed.vars && typeof parsed.vars === "object") {
      for (const [key, value] of Object.entries(parsed.vars)) {
        if (/^--sb-[a-z-]+$/.test(key) && typeof value === "string") vars[key] = value;
      }
    }
    return {
      css: parsed.css,
      fontScale,
      ...(Number.isFinite(density) && density > 0 ? { density } : {}),
      ...(fontFamily ? { fontFamily } : {}),
      sidebar: typeof parsed.sidebar === "string" ? parsed.sidebar : undefined,
      vars,
    };
  } catch {
    return null;
  }
}
