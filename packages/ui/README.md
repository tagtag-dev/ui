# @tagtag/ui

TagTag 企业级 Vue 3 组件库：AppShell 外壳、导航、标签栏、启动器、数据表格、表单与设计令牌。基于 Nuxt UI v4 封装；`@nuxt/ui`、`vue`、`vue-router`、`pinia`、`@tagtag/core` 为 peer 依赖。

## 快速接入

```bash
pnpm add @tagtag/ui @nuxt/ui tailwindcss vue vue-router pinia @tagtag/core
```

```ts
// vite.config.ts
import vue from "@vitejs/plugin-vue";
import ui from "@tagtag/ui/vite";

export default {
  plugins: [vue(), ui()],
};
```

```ts
// src/main.ts
import { createApp } from "vue";
import { createPinia } from "pinia";
import { configureTagTag } from "@tagtag/core";
import ui from "@tagtag/ui/vue-plugin";
import App from "./App.vue";

// 与 themeBoot.storagePrefix 保持一致
configureTagTag({ appName: "my-app", storagePrefix: "my-app" });

createApp(App).use(createPinia()).use(ui).mount("#app");
```

`@tagtag/ui/vue-plugin` 安装 Nuxt UI 的运行时集成，并默认注册 `v-permission`；需要关闭时用 `createTagTagUi({ permission: false })`。

```css
/* src/styles.css */
@import "@tagtag/ui";
@source "./**/*.{vue,ts}";
```

首屏防闪烁可以合并进同一个 Vite 插件，无需再单独注册 `themeBoot()`：

```ts
ui({ themeBoot: { storagePrefix: "my-app" } });
```

纯 CSS / 非 Tailwind 工具链也可以写显式的 `@import "@tagtag/ui/styles.css"`，两者指向同一个入口。

> 发布包同时包含 `src`：`exports.development` 条件与 `Tag*` 自动导入解析需要它，请勿在 CDN 裁剪或私有镜像流程中删除。

需要跨文件解析 `defineProps` 类型时，再从 `@tagtag/ui/vite` 引入 `vueScriptFs`，写成 `vue({ script: { fs: vueScriptFs } })`。

安装后可以同时使用 Nuxt UI 的 `U*` 和 TagTag 的 `Tag*`（或显式 `import { PageShell } from "@tagtag/ui"`）。语言包从 `@tagtag/ui/locale` 获取。

## Nuxt 4

Nuxt 使用官方模块，不需要 Vite 插件与运行时插件：

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@tagtag/ui/nuxt"],
  tagtag: {
    appName: "my-app",
    storagePrefix: "my-app",
    colors: { primary: "indigo", neutral: "slate" },
  },
  css: ["~/assets/main.css"],
});
```

```css
/* app/assets/main.css */
@import "tailwindcss";
@import "@nuxt/ui";
@import "@tagtag/ui/tokens.css";

@source "../app.vue";
@source "../layouts/**/*.vue";
@source "../pages/**/*.vue";
@source "../components/**/*.vue";
```

模块会以 `colorMode: false` 安装 `@nuxt/ui`（其 `@nuxt/icon`、`@nuxt/fonts` 等依赖由 Nuxt 一并安装），注册 `Tag*` 自动导入，生成运行时插件（`configureTagTag` + `v-permission` + 主题 Store），并按 `tagtag.storagePrefix` 注入首屏主题脚本。选项：`prefix`、`components`、`permission`、`themeBoot`、`storagePrefix`、`appName`、`colors`、`config`（透传 `apiBase`、`titleSuffix`、`demo` 等业务配置）。

完整说明见仓库 `docs/UI-INTEGRATION.md`。
