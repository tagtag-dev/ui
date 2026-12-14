import {
  DEMO_ADMIN_MENU,
  cloneMenuTree,
  onUnauthorized,
  useAuthStore,
  useMenuStore,
  useTagTabsStore,
} from "@tagtag/core";
import { loadBrandOverrides } from "~/config/brand";
import { APP_ENV } from "~/config/env";

/**
 * 业务运行时装配。
 *
 * <p>`configureTagTag`、`v-permission`、主题 Store 与首屏脚本由 `@tagtag/ui/nuxt`
 * 统一完成，业务配置已写入 `nuxt.config` 的 `tagtag.config`。这里只负责演示菜单、
 * 登录态、标签页恢复与 401 处理。
 */
export default defineNuxtPlugin(async (nuxtApp) => {
  const pinia = nuxtApp.$pinia;

  if (import.meta.client) loadBrandOverrides();

  const menu = useMenuStore(pinia);
  if (APP_ENV.demo) menu.setTrees(cloneMenuTree(DEMO_ADMIN_MENU), []);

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

  onUnauthorized(() => {
    auth.reset();
    useTagTabsStore(pinia).reset();
    if (APP_ENV.demo) menu.setTrees(cloneMenuTree(DEMO_ADMIN_MENU), []);
    else menu.reset();
    if (import.meta.client) void navigateTo("/login");
  });
});
