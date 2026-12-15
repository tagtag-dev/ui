import type { DeepPartial, TagTagConfig } from "@tagjs/core";
import type { AppEnv } from "./env";

/** 应用名：同时用于运行时配置与 Nuxt 模块配置，避免两边漂移。 */
export const APP_NAME = "__TAGTAG_APP_NAME__";

/** 本地存储前缀：运行时 Store 与构建期首屏脚本共用，避免硬编码漂移。 */
export const APP_STORAGE_PREFIX = "__TAGTAG_APP_PREFIX__";

/**
 * 业务配置补丁：基础项（appName、storagePrefix、colors）由 `nuxt.config` 的
 * `tagtag` 统一声明，这里只负责 apiBase、标题、演示模式等业务字段。
 */
export function resolveAppConfig(env: AppEnv): DeepPartial<TagTagConfig> {
  return {
    titleSuffix: env.titleSuffix,
    adminTitle: env.adminTitle,
    adminSubtitle: env.adminSubtitle,
    apiBase: env.apiBase,
    demo: env.demo,
    footer: {
      left: env.footerLeft,
      right: env.footerRight,
    },
  };
}
