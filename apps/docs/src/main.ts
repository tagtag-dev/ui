import "./styles.css";
import { createApp } from "vue";
import { createPinia } from "pinia";
import ui from "@tagtag/ui/vue-plugin";
import { configureTagTag, useThemeStore } from "@tagtag/core";
import App from "@/App.vue";
import { createAppRouter } from "@/router";
import { APP_STORAGE_PREFIX, SITE } from "@/config/site";

async function bootstrap(): Promise<void> {
  configureTagTag({
    appName: "tagtag-docs",
    storagePrefix: APP_STORAGE_PREFIX,
    titleSuffix: SITE.title,
    adminTitle: SITE.name,
    adminSubtitle: "官网与组件文档",
    colors: { primary: "indigo", neutral: "slate" },
    footer: {
      left: `${SITE.name} ${SITE.version}`,
      right: "基于 Vite+ · Vue 3 · Nuxt UI",
    },
  });

  const pinia = createPinia();
  const router = createAppRouter();
  const app = createApp(App);

  app.use(pinia);
  app.use(router);
  app.use(ui);

  // 主题 Store 必须在挂载前创建，首屏脚本才能与运行时状态对齐。
  useThemeStore(pinia);

  await router.isReady();
  app.mount("#app");
}

void bootstrap();
