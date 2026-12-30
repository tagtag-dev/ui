import "./styles.css";
import { useThemeStore } from "@tagjs/core";
import { createTagTagApp } from "@tagjs/ui/vue";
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
    colors: { primary: "#d4af37", neutral: "stone" },
    footer: {
      left: `${SITE.name} ${SITE.version}`,
      right: "基于 Vite+ · Vue 3 · Nuxt UI",
    },
    permission: false,
    router,
  });

  // 站点采用固定品牌主题（Void Carbon），只保留用户的明暗模式偏好。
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

  // 主题 Store 在创建应用时已初始化，等首屏路由解析完再挂载即可。
  await router.isReady();
  app.mount("#app");
}

void bootstrap();
