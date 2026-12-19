import type { DeepPartial, TagTagConfig } from "@tagjs/core";
import type { AppEnv } from "./env";

/** 本地存储前缀：运行时 Store 与构建期首屏脚本共用，避免硬编码漂移。 */
export const APP_STORAGE_PREFIX = "tagtag-example-vue";

export function resolveAppConfig(env: AppEnv): DeepPartial<TagTagConfig> {
  return {
    appName: "tagtag-example-vue",
    storagePrefix: APP_STORAGE_PREFIX,
    titleSuffix: env.titleSuffix,
    adminTitle: env.adminTitle,
    adminSubtitle: env.adminSubtitle,
    apiBase: env.apiBase,
    demo: env.demo,
    colors: {
      primary: env.primary,
      neutral: env.neutral,
    },
    footer: {
      left: env.footerLeft,
      right: env.footerRight,
    },
  };
}
