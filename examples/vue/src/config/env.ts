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

const env = import.meta.env;

export const APP_ENV: AppEnv = {
  apiBase: env.VITE_API_BASE || "/api",
  demo: env.VITE_DEMO !== "false",
  titleSuffix: env.VITE_APP_TITLE_SUFFIX || "TAGTAG ADMIN",
  adminTitle: env.VITE_APP_ADMIN_TITLE || "TAGTAG ADMIN",
  adminSubtitle: env.VITE_APP_ADMIN_SUBTITLE || "企业级管理后台",
  footerLeft: env.VITE_APP_FOOTER_LEFT || "TagTag Admin",
  footerRight: env.VITE_APP_FOOTER_RIGHT || "Vite+ · Vue 3 · Nuxt UI",
  primary: env.VITE_PRIMARY_COLOR || "indigo",
  neutral: env.VITE_NEUTRAL_COLOR || "slate",
};
