/**
 * 语言包。
 *
 * <p>宿主只需要安装 `@tagtag/ui`。需要切换内置语言时从 `@tagtag/ui/locale`
 * 取 Nuxt UI 的语言包，无需再直接依赖 `@nuxt/ui`；TagTag 自身的组件文案
 * 用同一入口的 `setUiLocale` / `uiLocales` 切换。
 */
export * from "@nuxt/ui/locale";
export { defaultUiLocale, getUiLocale, setUiLocale, uiConfig, uiLocales } from "./config";
export type { UiConfig, UiConfigPatch, UiLocale } from "./config";
