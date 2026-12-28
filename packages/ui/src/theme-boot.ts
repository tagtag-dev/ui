import type { Plugin } from "vite-plus";

/**
 * 主题持久化键后缀，与 `@tagjs/core` 的 `useThemeStore` 保持一致。
 * 首屏脚本与运行时 Store 必须读写同一个 key，否则优先级的模式会分叉。
 */
const THEME_STORAGE_SUFFIX = ":theme";
/** 首屏主题缓存键后缀：必须与 `@tagjs/core` 的 THEME_BOOT_CACHE_SUFFIX 一致。 */
const THEME_BOOT_CACHE_SUFFIX = ":theme-boot";

/** 默认存储前缀，仅在宿主未显式传入时兜底。 */
const DEFAULT_STORAGE_PREFIX = "tagtag";

export interface ThemeBootOptions {
  /**
   * 与 `TagTagConfig.storagePrefix` 相同，例如 `tagtag-admin`。
   * 默认 `tagtag`（与 `@tagjs/core` 的 `TagTagConfig` 兜底值一致）；宿主应显式传入自身配置。
   */
  storagePrefix?: string;
}

/**
 * 生成首屏防闪烁脚本（不含 `<script>` 标签）。
 *
 * <p>在样式与运行时 Store 就绪前，先按持久化设置与系统偏好给 `<html>` 打上
 * `dark` / `light`、`no-gradients`，并写入 `data-theme-boot` 让基础层用近黑
 * 背景兜底，避免深色模式首帧闪白或明暗跳变。Store `apply()` 后会移除该属性。
 *
 * <p>若 Store 写入了首屏主题缓存（`<prefix>:theme-boot`），脚本会把它保存的
 * 主题 CSS 注入 `<style id="tagtag-theme">`，并恢复字号倍率、界面密度、字体族与侧栏背景变量，
 * 使自定义品牌色 / 中性色在第一帧就是最终配色，而不是默认靛蓝。
 *
 * <p>判定逻辑等价于 `@tagjs/core` 的 `resolveDark(mode, prefersDark)`：
 * 显式暗色恒为暗，显式亮色恒为亮，`system` 跟随 `prefers-color-scheme`。
 * 构建期脚本无法 import 运行时模块，故此处内联同一表达式，并由 `themeBoot`
 * 测试与 `resolveDark` 的真值表对齐。
 */
export function createThemeBootScript(options: ThemeBootOptions = {}): string {
  const prefix = options.storagePrefix ?? DEFAULT_STORAGE_PREFIX;
  const storageKey = `${prefix}${THEME_STORAGE_SUFFIX}`;
  // 键后缀与 @tagjs/core 的 THEME_BOOT_CACHE_SUFFIX 对齐（有 themeBoot 测试守护）。
  const bootKey = `${prefix}${THEME_BOOT_CACHE_SUFFIX}`;
  return [
    "(function(){try{",
    `var key=${JSON.stringify(storageKey)};`,
    `var bootKey=${JSON.stringify(bootKey)};`,
    "var raw=localStorage.getItem(key);",
    'var mode="system";var gradients=true;',
    "if(raw){try{var parsed=JSON.parse(raw);",
    "if(parsed){",
    'if(parsed.mode==="light"||parsed.mode==="dark"||parsed.mode==="system")mode=parsed.mode;',
    "if(parsed.gradients===false)gradients=false;",
    "}}catch(e){}}",
    'var prefers=!!(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);',
    'var dark=mode==="dark"||(mode==="system"&&prefers);',
    "var root=document.documentElement;",
    'root.classList.toggle("dark",dark);',
    'root.classList.toggle("light",!dark);',
    'root.classList.toggle("no-gradients",!gradients);',
    'root.setAttribute("data-theme-boot",dark?"dark":"light");',
    // 首屏主题缓存：在样式表加载前后都可直接注入已生成的主题 CSS，
    // 避免自定义品牌色 / 中性色在第一帧先闪默认主题再跳变。
    "try{var rawBoot=localStorage.getItem(bootKey);var cache=rawBoot?JSON.parse(rawBoot):null;",
    'if(cache&&typeof cache.css==="string"&&cache.css.length<=20000&&cache.css.indexOf("<")<0){',
    'var styleEl=document.createElement("style");styleEl.id="tagtag-theme";styleEl.textContent=cache.css;',
    "(document.head||document.documentElement).appendChild(styleEl);",
    'var scale=Number(cache.fontScale);if(isFinite(scale)&&scale>0&&root.style){root.style.setProperty("--ui-font-scale",String(scale));}',
    'var density=Number(cache.density);if(isFinite(density)&&density>0&&root.style){root.style.setProperty("--ui-density",String(density));}',
    'if(cache.fontFamily==="serif"||cache.fontFamily==="mono"){root.setAttribute("data-font",cache.fontFamily);}',
    'if(typeof cache.sidebar==="string"&&/^(forest|dawn|sea|night)$/.test(cache.sidebar)){root.setAttribute("data-sidebar-bg",cache.sidebar);}',
    'if(cache.vars&&typeof cache.vars==="object"&&root.style){for(var k in cache.vars){',
    'if(/^--sb-[a-z-]+$/.test(k)&&typeof cache.vars[k]==="string")root.style.setProperty(k,cache.vars[k]);}}',
    "}}catch(e2){}}catch(e){}})();",
  ].join("");
}

/**
 * Vite 插件：把首屏防闪烁脚本注入 `index.html` 的 `<head>` 最前面。
 *
 * <p>使用 `transformIndexHtml` 在构建与 dev 期间注入，源码 `index.html`
 * 保持干净，无需手写内联脚本。
 */
export function themeBoot(options: ThemeBootOptions = {}): Plugin {
  const script = createThemeBootScript(options);
  return {
    name: "tagtag:theme-boot",
    transformIndexHtml() {
      return [{ tag: "script", children: script, injectTo: "head-prepend" }];
    },
  };
}
