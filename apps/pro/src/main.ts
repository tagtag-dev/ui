import "./styles.css";
import { createTagTagApp } from "@tagjs/ui/vue";
import { createAppRouter } from "@/router";

async function bootstrap(): Promise<void> {
  const router = createAppRouter();
  const app = createTagTagApp({
    appName: "tagtag-pro",
    storagePrefix: "tagtag-pro",
    titleSuffix: "TagTag Pro",
    adminTitle: "TagTag Pro",
    adminSubtitle: "低代码表单与流程设计器",
    colors: { primary: "indigo", neutral: "slate" },
    footer: {
      left: "TagTag Pro · MIT",
      right: "基于 Vite+ · Vue 3 · Nuxt UI",
    },
    permission: false,
    router,
  });

  await router.isReady();
  app.mount("#app");
}

void bootstrap();
