# @tagjs/ui

TagTag 企业级 Vue 3 组件库：AppShell 外壳、导航、标签栏、启动器、数据表格、表单与设计令牌。基于 Nuxt UI v4 封装；`@nuxt/ui`、`vue`、`vue-router`、`pinia`、`@tagjs/core` 为 peer 依赖。

## 快速接入

新建项目推荐直接用 CLI 生成完整模板（Vue 3 / Nuxt 4 / blank）：

```bash
pnpm dlx @tagjs/cli init my-admin -t vue
```

向已有工程手动接入时：

```bash
pnpm add @tagjs/ui @nuxt/ui tailwindcss vue vue-router pinia @tagjs/core
```

```ts
// vite.config.ts
import vue from "@vitejs/plugin-vue";
import ui from "@tagjs/ui/vite";

export default {
  // themeBoot 注入首屏主题脚本，storagePrefix 与下面的应用配置保持一致
  plugins: [vue(), ui({ themeBoot: { storagePrefix: "my-app" } })],
};
```

```ts
// src/main.ts
import "./styles.css";
import { createTagTagApp } from "@tagjs/ui/vue";
import { routes } from "./routes";

createTagTagApp({
  appName: "my-app",
  storagePrefix: "my-app",
  homeRouteName: "home",
  routes,
}).mount("#app");
```

`createTagTagApp` 一次完成 `configureTagTag`、Pinia、主题 Store、Nuxt UI 运行时与路由；默认根组件是 `UApp > RouterView`。需要自定义根组件传 `root`，关闭权限指令传 `permission: false`。

需要自定义 `scrollBehavior` / 额外守卫时传入现成的 `router`；返回值是标准 VueApp，并额外挂载 `pinia` 与 `router`，方便在挂载前做鉴权、错误处理与 `await app.router.isReady()`：

```ts
const router = createAppRouter();
const app = createTagTagApp({ appName: "my-app", router });
await router.isReady();
app.mount("#app");
```

`@tagjs/ui/vue` 也 re-export `useTagTagConfig`、`useThemeStore`、`createTagTagRouter`。

需要手工装配时使用 `@tagjs/ui/vue-plugin`，它安装 Nuxt UI 的运行时集成并默认注册 `v-permission`；关闭时用 `createTagTagUi({ permission: false })`。

```css
/* src/styles.css */
@import "@tagjs/ui/styles.css";
@source "./**/*.{vue,ts}";
```

首屏防闪烁可以合并进同一个 Vite 插件，无需再单独注册 `themeBoot()`：

```ts
ui({ themeBoot: { storagePrefix: "my-app" } });
```

纯 CSS / 非 Tailwind 工具链也可以写显式的 `@import "@tagjs/ui/styles.css"`，两者指向同一个入口。

> 发布包同时包含 `src`：`exports.development` 条件与 `Tag*` 自动导入解析需要它，请勿在 CDN 裁剪或私有镜像流程中删除。

需要跨文件解析 `defineProps` 类型时，再从 `@tagjs/ui/vite` 引入 `vueScriptFs`，写成 `vue({ script: { fs: vueScriptFs } })`。

安装后可以同时使用 Nuxt UI 的 `U*` 和 TagTag 的 `Tag*`（或显式 `import { PageShell } from "@tagjs/ui"`）。语言包从 `@tagjs/ui/locale` 获取。

## Nuxt 4

Nuxt 使用官方模块，不需要 Vite 插件与运行时插件：

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"],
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
@import "@tagjs/ui/styles.css";

@source "../app.vue";
@source "../layouts/**/*.vue";
@source "../pages/**/*.vue";
@source "../components/**/*.vue";
```

模块会以 `colorMode: false` 安装 `@nuxt/ui`（其 `@nuxt/icon`、`@nuxt/fonts` 等依赖由 Nuxt 一并安装），注册 `Tag*` 自动导入，自动导入 `@tagjs/core` 的 `useTagTagConfig`、`useThemeStore` 等 Store 与 composables，生成运行时插件（`configureTagTag` + `v-permission` + 主题 Store），并按 `tagtag.storagePrefix` 注入首屏主题脚本。选项：`prefix`、`components`、`permission`、`autoImports`、`themeBoot`、`storagePrefix`、`appName`、`colors`、`config`（透传 `apiBase`、`titleSuffix`、`demo` 等业务配置）。

完整说明见仓库 `docs/UI-INTEGRATION.md`。
