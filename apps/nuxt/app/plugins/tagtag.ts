import { cloneMenuTree, useAuthStore, useMenuStore, useTagTag, useTagTabsStore } from "@tagjs/core";
import { DEMO_ADMIN_MENU, DEMO_PORTAL_MENU } from "@tagjs/core/demo";
import { loadBrandOverrides } from "@tagjs/demo/config/brand";
import { APP_ENV } from "~/config/env";

/**
 * 业务运行时装配。
 *
 * <p>应用上下文（`createTagTag`）、`v-permission`、主题 Store 与首屏脚本由
 * `@tagjs/ui/nuxt` 统一完成，业务配置已写入 `nuxt.config` 的 `tagtag.config`。
 * 这里只负责品牌覆盖、演示菜单、登录态、标签页恢复与 401 处理。
 */
export default defineNuxtPlugin(async (nuxtApp) => {
  const pinia = nuxtApp.$pinia;
  const tagtag = useTagTag(pinia);

  // 品牌覆盖在应用挂载后写入当前上下文（此时模块生成的上下文已安装并绑定 Pinia）。
  if (import.meta.client) {
    nuxtApp.hook("app:mounted", () => {
      loadBrandOverrides({
        adminTitle: APP_ENV.adminTitle,
        adminSubtitle: APP_ENV.adminSubtitle,
        titleSuffix: APP_ENV.titleSuffix,
        footerLeft: APP_ENV.footerLeft,
        footerRight: APP_ENV.footerRight,
      });
    });
  }

  const menu = useMenuStore(pinia);
  if (APP_ENV.demo) {
    menu.setTrees(cloneMenuTree(DEMO_ADMIN_MENU), cloneMenuTree(DEMO_PORTAL_MENU));
  }

  const auth = useAuthStore(pinia);
  if (APP_ENV.demo) await auth.ensureUser();

  // SSR 水合会覆盖本地会话标签：首屏 suspense 解析后补回快照，避免刷新丢失已打开的标签。
  if (import.meta.client) {
    const tabs = useTagTabsStore(pinia);
    let restored = false;
    nuxtApp.hook("app:suspense:resolve", () => {
      if (restored) return;
      restored = true;
      tabs.restore();
    });
  }

  tagtag.unauthorized.add(() => {
    auth.reset();
    useTagTabsStore(pinia).reset();
    if (APP_ENV.demo) {
      menu.setTrees(cloneMenuTree(DEMO_ADMIN_MENU), cloneMenuTree(DEMO_PORTAL_MENU));
    } else {
      menu.reset();
    }
    if (import.meta.client) void navigateTo("/login");
  });
});
