import "./styles.css";
import { createTagTagApp } from "@tagjs/ui/vue";
import App from "@/App.vue";
import { createAppRouter } from "@/router";
import { APP_STORAGE_PREFIX, SITE } from "@/config/site";

async function bootstrap(): Promise<void> {
  // 官网没有登录与权限概念：关闭 v-permission，路由也自建（带滚动与标题逻辑）。
  const router = createAppRouter();
  const app = createTagTagApp({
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
    permission: false,
    router,
    root: App,
  });

  // 主题 Store 在创建应用时已初始化，等首屏路由解析完再挂载即可。
  await router.isReady();
  app.mount("#app");
}

void bootstrap();
