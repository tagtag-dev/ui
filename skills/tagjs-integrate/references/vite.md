# Vite + Vue 3 接入模块

## 入口一览

| 入口                   | 作用                                                                     |
| ---------------------- | ------------------------------------------------------------------------ |
| `@tagjs/ui/vite`       | `ui()`：组合 `@nuxt/ui/vite`、注册 `Tag*` 自动导入、可选注入首屏主题脚本 |
| `@tagjs/ui/vue`        | `createTagTagApp()`：配置 + Pinia + 主题 Store + UI 插件 + 路由一次装配  |
| `@tagjs/ui/vue-plugin` | 运行时插件：安装 Nuxt UI 运行时与 `v-permission`，用于手工装配           |
| `@tagjs/ui`            | 组件、类型、工具函数；显式 import 与自动导入都指向这里                   |

按分组拆分的子入口（与 `components-manifest.ts` 的 `groups` 对应，适合只想引入某一组组件时使用）：

| 子入口                                      | 内容                                                 |
| ------------------------------------------- | ---------------------------------------------------- |
| `@tagjs/ui/shell` / `/design`               | 外壳组件 / 页面设计块（`PageShell`、`DataTable` 等） |
| `@tagjs/ui/form` / `/data` / `/feedback`    | 表单、数据展示、反馈组件                             |
| `@tagjs/ui/layout` / `/nav` / `/permission` | 布局、导航、权限                                     |
| `@tagjs/ui/chart`                           | ECharts 适配器（可选依赖 `echarts`）                 |
| `@tagjs/ui/locale`                          | 组件内置语言包                                       |
| `@tagjs/ui/styles.css` / `/tokens.css`      | 完整样式入口 / 仅令牌                                |

## 依赖

```bash
pnpm add @tagjs/ui @nuxt/ui tailwindcss vue vue-router pinia @tagjs/core
```

`@nuxt/ui`、`vue`、`vue-router`、`pinia`、`@tagjs/core` 是 peer，由宿主提供；`tailwindcss` 显式安装可避免版本分叉。

## Vite 插件

```ts
// vite.config.ts
import vue from "@vitejs/plugin-vue";
import ui from "@tagjs/ui/vite";

export default defineConfig({
  plugins: [vue(), ui({ themeBoot: { storagePrefix: "my-app" } })],
});
```

| 选项               | 类型                          | 默认                           | 说明                                                        |
| ------------------ | ----------------------------- | ------------------------------ | ----------------------------------------------------------- |
| `tagtagComponents` | `boolean`                     | `true`                         | 是否注册 `Tag*` 自动导入                                    |
| `tagtagPrefix`     | `string`                      | `"Tag"`                        | 自动导入前缀                                                |
| `themeBoot`        | `boolean \| ThemeBootOptions` | 不注入                         | 注入首屏主题脚本，`storagePrefix` 需与应用一致              |
| `scanPackages`     | `string[]`                    | `["@tagjs/ui", "@tagjs/core"]` | 放行 node_modules 内源码扫描（0.0.4+）                      |
| 其余字段           | `NuxtUIOptions`               | —                              | 透传给 `@nuxt/ui/vite`，如 `ui.colors`、`icon.clientBundle` |

需要跨文件解析 `defineProps` 类型时：

```ts
import ui, { vueScriptFs } from "@tagjs/ui/vite";

plugins: [vue({ script: { fs: vueScriptFs } }), ui()];
```

## 一键创建应用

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

需要自定义 router、挂载前鉴权或错误处理时：

```ts
const router = createAppRouter();
const app = createTagTagApp({ appName: "my-app", router });
await router.isReady();
app.mount("#app");
```

返回值是标准 `VueApp`，额外挂载 `pinia`、`router` 与 `tagtag`（当前运行时上下文）。`@tagjs/ui/vue` 同时 re-export `createTagTag`、`useTagTag`、`useThemeStore`、`createTagTagRouter`。

## 手工装配

```ts
import { createApp } from "vue";
import { createPinia } from "pinia";
import { createTagTag } from "@tagjs/core";
import { TagTagRoot } from "@tagjs/ui/vue";
import ui from "@tagjs/ui/vue-plugin";

const pinia = createPinia();
const tagtag = createTagTag({ config: { appName: "my-app", storagePrefix: "my-app" }, pinia });

createApp(TagTagRoot).use(pinia).use(tagtag).use(ui).mount("#app");
```

关闭权限指令：`app.use(createTagTagUi({ permission: false }))`。

## 样式入口

```css
/* src/styles.css */
@import "@tagjs/ui";
@source "./**/*.{vue,ts}";
```

- `@tagjs/ui` 与 `@tagjs/ui/styles.css` 指向同一入口（含 `tailwindcss`、`@nuxt/ui`、令牌）。
- 已有 Tailwind 管线时可用 `@tagjs/ui/tokens.css` 只引入令牌。
- 不要删除发布包里的 `src`：`exports.development` 与 `Tag*` 解析都依赖它。

## 检查清单

- [ ] 只有一份 `ui()`，没有额外的 `@nuxt/ui/vite`。
- [ ] `themeBoot.storagePrefix` 与 `createTagTagApp` 一致。
- [ ] 页面能用 `<TagPageShell />` 或 `import { PageShell } from "@tagjs/ui"`。
- [ ] 深浅色切换无首屏闪白。
