/**
 * Nuxt 示例的运行期配置。
 *
 * <p>原 admin 应用通过 `import.meta.env` 注入；Nuxt 示例保持零配置，
 * 直接给出与 admin 一致的默认值，演示模式恒开启。
 */
export interface AppEnv {
  apiBase: string;
  demo: boolean;
  titleSuffix: string;
  adminTitle: string;
  adminSubtitle: string;
  footerLeft: string;
  footerRight: string;
  primary: string;
  neutral: string;
}

export const APP_ENV: AppEnv = {
  apiBase: "/api",
  demo: true,
  titleSuffix: "TAGTAG ADMIN",
  adminTitle: "TAGTAG ADMIN",
  adminSubtitle: "企业级管理后台",
  footerLeft: "TagTag Admin",
  footerRight: "Nuxt 4 · Vue 3 · Nuxt UI",
  primary: "indigo",
  neutral: "slate",
};
