import type { Plugin } from "vite-plus";

/**
 * 主题持久化键后缀，与 `@tagjs/core` 的 `useThemeStore` 保持一致。
 * 首屏脚本与运行时 Store 必须读写同一个 key，否则优先级的模式会分叉。
 */
const THEME_STORAGE_SUFFIX = ":theme";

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
 * <p>判定逻辑等价于 `@tagjs/core` 的 `resolveDark(mode, prefersDark)`：
 * 显式暗色恒为暗，显式亮色恒为亮，`system` 跟随 `prefers-color-scheme`。
 * 构建期脚本无法 import 运行时模块，故此处内联同一表达式，并由 `themeBoot`
 * 测试与 `resolveDark` 的真值表对齐。
 */
export function createThemeBootScript(options: ThemeBootOptions = {}): string {
  const storageKey = `${options.storagePrefix ?? DEFAULT_STORAGE_PREFIX}${THEME_STORAGE_SUFFIX}`;
  return [
    "(function(){try{",
    `var key=${JSON.stringify(storageKey)};`,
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
    "}catch(e){}})();",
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
