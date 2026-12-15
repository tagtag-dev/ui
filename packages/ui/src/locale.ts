/**
 * 语言包。
 *
 * <p>宿主只需要安装 `@tagjs/ui`。需要切换内置语言时从 `@tagjs/ui/locale`
 * 取 Nuxt UI 的语言包，无需再直接依赖 `@nuxt/ui`；TagTag 自身的组件文案
 * 用同一入口的 `setUiLocale` / `uiLocales` 切换。内置根组件会按同一语言
 * 自动给 `UApp` 注入对应的 Nuxt UI 语言包，宿主无需手动传 `:locale`。
 */
import { en, zh_cn } from "@nuxt/ui/locale";
import { getUiLocale, type UiLocale } from "./config";

export * from "@nuxt/ui/locale";
export { defaultUiLocale, getUiLocale, setUiLocale, uiConfig, uiLocales } from "./config";
export type { UiConfig, UiConfigPatch, UiLocale } from "./config";

/** 把 TagTag 语言标识映射到 Nuxt UI 语言包对象。 */
export function resolveNuxtLocale(locale: UiLocale | "custom" = getUiLocale()) {
  return locale === "en-US" ? en : zh_cn;
}
