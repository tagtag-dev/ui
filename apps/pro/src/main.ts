import "./styles.css";
import { useThemeStore } from "@tagjs/core";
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
    colors: { primary: "#d4af37", neutral: "stone" },
    footer: {
      left: "TAGTAG PRO · MIT",
      right: "基于 Vite+ · Vue 3 · Nuxt UI",
    },
    permission: false,
    router,
  });

  // 站点采用固定品牌主题（Imperial Gold），只保留用户的明暗模式偏好。
  // 清理旧主题面板可能留下的圆角、字号、密度、字体族与预设残留，并同步首屏缓存。
  const theme = useThemeStore(app.pinia);
  theme.settings.preset = "neutral";
  theme.applyPrimary("#d4af37");
  theme.applyNeutral("stone");
  theme.applyRadius(0.375);
  theme.applyFontSize(14);
  theme.applyDensity("default");
  theme.applyFontFamily("sans");
  theme.applyGradients(false);

  await router.isReady();
  app.mount("#app");

  const rootEl = document.documentElement;
  const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const syncThemeColor = (): void => {
    if (themeColorMeta) {
      themeColorMeta.content = rootEl.classList.contains("dark") ? "#121210" : "#ffffff";
    }
  };
  new MutationObserver(syncThemeColor).observe(rootEl, {
    attributes: true,
    attributeFilter: ["class"],
  });
  syncThemeColor();
}

void bootstrap();
