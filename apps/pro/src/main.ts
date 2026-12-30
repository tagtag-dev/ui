import "./styles.css";
import { createTagTagApp } from "@tagjs/ui/vue";
import { createAppRouter } from "@/router";

async function bootstrap(): Promise<void> {
  const router = createAppRouter();
  const app = createTagTagApp({
    appName: "tagtag-pro",
    storagePrefix: "tagtag-pro",
    titleSuffix: "TAGTAG PRO",
    adminTitle: "TAGTAG PRO",
    adminSubtitle: "低代码表单与流程设计器",
    colors: { primary: "blue", neutral: "slate" },
    footer: {
      left: "TAGTAG PRO · MIT",
      right: "基于 Vite+ · Vue 3 · Nuxt UI",
    },
    permission: false,
    router,
  });

  await router.isReady();
  app.mount("#app");

  const rootEl = document.documentElement;
  const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const syncThemeColor = (): void => {
    if (themeColorMeta) {
      themeColorMeta.content = rootEl.classList.contains("dark") ? "#1c1c1e" : "#f5f5f7";
    }
  };
  new MutationObserver(syncThemeColor).observe(rootEl, {
    attributes: true,
    attributeFilter: ["class"],
  });
  syncThemeColor();
}

void bootstrap();
