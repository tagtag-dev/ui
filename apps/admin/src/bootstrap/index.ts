import { onUnauthorized } from "@tagjs/core";
import { createTagTagApp } from "@tagjs/ui/vue";
import App from "@/App.vue";
import { resolveAppConfig } from "@/config/app";
import { loadBrandOverrides } from "@/config/brand";
import { APP_ENV } from "@/config/env";
import { createAppRouter } from "@/router";
import { installErrorHandlers } from "./errors";
import { resetSession, seedMenus } from "./session";

/**
 * 应用启动：`createTagTagApp` 负责配置、Pinia、主题、UI 插件与路由安装，
 * 这里只补业务装配（错误处理、演示菜单、401 跳转）与挂载时机。
 */
export async function bootstrap(): Promise<void> {
  loadBrandOverrides();

  const router = createAppRouter();
  const app = createTagTagApp({
    ...resolveAppConfig(APP_ENV),
    // 后台使用自有路由（门户 + 后台外壳），直接注入而不走 routes 简写。
    router,
    root: App,
  });

  installErrorHandlers(app, router);
  seedMenus(app.pinia);
  onUnauthorized(() => resetSession(app.pinia, router));

  await router.isReady();
  app.mount("#app");
}
