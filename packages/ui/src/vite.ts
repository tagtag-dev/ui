import nuxtUi from "@nuxt/ui/vite";
import type { NuxtUIOptions } from "@nuxt/ui/vite";
import { createTagtagResolver } from "./tagtag-resolver.ts";
import { nodeUrl } from "./node-runtime.ts";
import { themeBoot as themeBootPlugin, type ThemeBootOptions } from "./theme-boot.ts";

export { vueScriptFs } from "./vue-fs.ts";
export { createThemeBootScript, themeBoot } from "./theme-boot.ts";
export type { ThemeBootOptions } from "./theme-boot.ts";

/** 同时兼容 `src/vite.ts` 与 `dist/vite.js`：相对路径都指向包内 `src/index.ts`。 */
const indexFile = nodeUrl.fileURLToPath(new URL("../src/index.ts", import.meta.url));

export interface TagTagUIOptions extends NuxtUIOptions {
  /** 是否启用 `Tag*` 自动导入，默认 `true`。 */
  tagtagComponents?: boolean;
  /** `Tag*` 自动导入前缀，默认 `Tag`。 */
  tagtagPrefix?: string;
  /**
   * 顺带注入首屏主题脚本，避免再单独注册 `themeBoot()`。
   *
   * <p>`storagePrefix` 必须与 `configureTagTag` 一致；传 `true` 时使用默认前缀。
   */
  themeBoot?: boolean | ThemeBootOptions;
}

/**
 * 单入口 Vite 插件：组合 Nuxt UI，并让 `Tag*` 组件可自动导入。
 *
 * <p>Nuxt UI 内部已经持有一个 `unplugin-vue-components` 实例，并禁止第二个实例，
 * 因此这里把 `Tag*` 解析器合并进它的 `resolvers`，而不是另起插件。
 * 解析器只认领前缀，不设置全局 `prefix`，不会影响宿主自己的组件目录；
 * 可导入范围严格等于 `@tagtag/ui` 的公开导出，并与显式 import 共用同一模块实例。
 */
export default function ui(options: TagTagUIOptions = {}) {
  const {
    tagtagComponents = true,
    tagtagPrefix = "Tag",
    components,
    themeBoot: themeBootOption,
    ...nuxtOptions
  } = options;

  const nuxtComponents =
    tagtagComponents && components !== false
      ? {
          ...components,
          resolvers: [
            ...(components?.resolvers ?? []),
            createTagtagResolver(indexFile, tagtagPrefix),
          ],
        }
      : components;

  const nuxtPlugins = nuxtUi({
    // TagTag 自带 useThemeStore 统一管理 .dark/.light 与配色。
    // Nuxt UI 默认会安装 color-mode 插件，其内部 useDark() 会按系统偏好持续改写
    // <html> 的 dark class，与主题 Store 争抢控制权，导致刷新后模式丢失、明暗来回跳。
    // 因此默认关闭，宿主如需 Nuxt UI 原生 color mode 可显式传 colorMode: true。
    colorMode: false,
    ...nuxtOptions,
    components: nuxtComponents,
  });

  if (!themeBootOption) return nuxtPlugins;

  const boot = themeBootPlugin(typeof themeBootOption === "object" ? themeBootOption : {});
  return [...(Array.isArray(nuxtPlugins) ? nuxtPlugins : [nuxtPlugins]), boot];
}
