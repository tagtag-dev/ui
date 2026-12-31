import nuxtUi from "@nuxt/ui/vite";
import type { NuxtUIOptions } from "@nuxt/ui/vite";
import type { Plugin } from "vite";
import { createTagtagResolver } from "./tagtag-resolver.ts";
import { themeBoot as themeBootPlugin, type ThemeBootOptions } from "./theme-boot.ts";
import { mergeUiTheme, TAGTAG_UI_THEME } from "./theme-overrides.ts";
import { tagtagOptimizeDeps } from "./vite-optimize-deps.ts";

export { vueScriptFs } from "./vue-fs.ts";
export { createThemeBootScript, themeBoot } from "./theme-boot.ts";
export type { ThemeBootOptions } from "./theme-boot.ts";

export interface TagTagUIOptions extends NuxtUIOptions {
  /** 是否启用 `Tag*` 自动导入，默认 `true`。 */
  tagtagComponents?: boolean;
  /** `Tag*` 自动导入前缀，默认 `Tag`。 */
  tagtagPrefix?: string;
  /**
   * 顺带注入首屏主题脚本，避免再单独注册 `themeBoot()`。
   *
   * <p>`storagePrefix` 必须与 `createTagTagApp` / `createTagTag` 一致；传 `true` 时使用默认前缀。
   */
  themeBoot?: boolean | ThemeBootOptions;
}

/**
 * 单入口 Vite 插件：组合 Nuxt UI，并让 `Tag*` 组件可自动导入。
 *
 * <p>Nuxt UI 内部已经持有一个 `unplugin-vue-components` 实例，并禁止第二个实例，
 * 因此这里把 `Tag*` 解析器合并进它的 `resolvers`，而不是另起插件。
 * 解析器只认领前缀，不设置全局 `prefix`，不会影响宿主自己的组件目录；
 * 可导入范围严格等于 `@tagjs/ui` 的公开导出，并与显式 import 共用同一模块实例。
 */
export default function ui(options: TagTagUIOptions = {}): Plugin[] {
  const {
    tagtagComponents = true,
    tagtagPrefix = "Tag",
    components,
    themeBoot: themeBootOption,
    scanPackages,
    ...nuxtOptions
  } = options;

  const nuxtComponents =
    tagtagComponents && components !== false
      ? {
          ...components,
          resolvers: [...(components?.resolvers ?? []), createTagtagResolver(tagtagPrefix)],
        }
      : components;

  const nuxtPlugins = nuxtUi({
    // TagTag 自带 useThemeStore 统一管理 .dark/.light 与配色。
    // Nuxt UI 默认会安装 color-mode 插件，其内部 useDark() 会按系统偏好持续改写
    // <html> 的 dark class，与主题 Store 争抢控制权，导致刷新后模式丢失、明暗来回跳。
    // 因此默认关闭，宿主如需 Nuxt UI 原生 color mode 可显式传 colorMode: true。
    colorMode: false,
    ...nuxtOptions,
    // 默认主题覆写走 Nuxt UI 官方 ui 配置；宿主传入的同名字段在后者，优先保留。
    ui: mergeUiTheme(TAGTAG_UI_THEME, nuxtOptions.ui),
    // @tagjs/ui 的组件源码模板里直接使用 U*（依赖 Nuxt UI 自动导入）。独立项目通过
    // `development` 条件消费到 node_modules 内的 src 时，Nuxt UI 默认会把 node_modules
    // 排除在自动导入之外，导致 U* 无法解析、整块页面内容缺失。列入 scanPackages 后
    // 这些源码会参与扫描，行为与 workspace 内消费源码一致。
    scanPackages: [...new Set(["@tagjs/ui", "@tagjs/core", ...(scanPackages ?? [])])],
    components: nuxtComponents,
  });

  const depPlugin = tagtagOptimizeDeps();
  const plugins = Array.isArray(nuxtPlugins) ? nuxtPlugins : [nuxtPlugins];

  if (!themeBootOption) return [depPlugin, ...plugins];

  const boot = themeBootPlugin(typeof themeBootOption === "object" ? themeBootOption : {});
  return [depPlugin, ...plugins, boot];
}
