import { createApp } from "vue";
import { createPinia } from "pinia";
import ui from "@tagtag/ui/vue-plugin";
import { configureTagTag, onUnauthorized, useThemeStore } from "@tagtag/core";
import App from "@/App.vue";
import { resolveAppConfig } from "@/config/app";
import { loadBrandOverrides } from "@/config/brand";
import { APP_ENV } from "@/config/env";
import { createAppRouter } from "@/router";
import { installErrorHandlers } from "./errors";
import { resetSession, seedMenus } from "./session";

export async function bootstrap(): Promise<void> {
  configureTagTag(resolveAppConfig(APP_ENV));
  loadBrandOverrides();

  const pinia = createPinia();
  const router = createAppRouter();
  const app = createApp(App);

  app.use(pinia);
  app.use(router);
  // ui 默认已包含 @nuxt/ui 运行时与 v-permission，无需重复注册。
  app.use(ui);

  installErrorHandlers(app, router);

  useThemeStore(pinia);
  seedMenus(pinia);
  onUnauthorized(() => resetSession(pinia, router));

  await router.isReady();
  app.mount("#app");
}
