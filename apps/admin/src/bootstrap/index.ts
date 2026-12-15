import { onUnauthorized } from "@tagjs/core";
import { createTagTagApp } from "@tagjs/ui/vue";
import { resolveAppConfig } from "@/config/app";
import { loadBrandOverrides } from "@tagjs/demo/config/brand";
import { APP_ENV } from "@/config/env";
import { createAppRouter } from "@/router";
import { installErrorHandlers } from "./errors";
import { resetSession, seedMenus } from "./session";

/**
 * 应用启动：`createTagTagApp` 负责配置、Pinia、主题、UI 插件与路由安装，
 * 这里只补业务装配（错误处理、演示菜单、401 跳转）与挂载时机。
 */
export async function bootstrap(): Promise<void> {
  const router = createAppRouter();
  const app = createTagTagApp({
    ...resolveAppConfig(APP_ENV),
    // 后台使用自有路由（门户 + 后台外壳），直接注入而不走 routes 简写。
    router,
    // 各外壳固定标签由应用层声明，核心不内置具体页面信息。
    affix: {
      admin: { path: "/admin/dashboard", title: "数据看板", icon: "i-lucide-layout-dashboard" },
      portal: { path: "/portal", title: "工作台", icon: "i-lucide-layout-dashboard" },
    },
  });

  // 品牌覆盖在应用上下文创建后应用：默认值来自 APP_ENV，本地覆盖合并进当前上下文配置。
  loadBrandOverrides({
    adminTitle: APP_ENV.adminTitle,
    adminSubtitle: APP_ENV.adminSubtitle,
    titleSuffix: APP_ENV.titleSuffix,
    footerLeft: APP_ENV.footerLeft,
    footerRight: APP_ENV.footerRight,
  });

  installErrorHandlers(app, router);
  seedMenus(app.pinia);
  onUnauthorized(() => resetSession(app.pinia, router));

  await router.isReady();
  app.mount("#app");
}
