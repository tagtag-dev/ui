# Nuxt 4 接入模块

## 模块注册

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"],
  tagtag: {
    appName: "my-app",
    storagePrefix: "my-app",
    colors: { primary: "indigo", neutral: "slate" },
    config: { apiBase: "/api", titleSuffix: " · MY APP" },
    affix: { admin: { path: "/admin", title: "工作台", icon: "i-lucide-layout-dashboard" } },
  },
  css: ["~/assets/main.css"],
});
```

Nuxt 宿主只用模块：不要再注册 `@tagjs/ui/vite` 或手写主题插件。

## 模块做了什么

- 以 `colorMode: false` 安装 `@nuxt/ui`（含 `@nuxt/icon`、`@nuxt/fonts` 等依赖）。
- 注册 `Tag*` 组件自动导入。
- 自动导入 `@tagjs/core` 的 `useTagTag`、`useTagTagConfig`、`useThemeStore`、`useAuthStore`、`useMenuStore`、`useTagTabsStore` 等。
- 生成运行时插件：`createTagTag({ config, affix, pinia })`、绑定 Pinia、注册 `v-permission`、初始化主题 Store。
- 按 `tagtag.storagePrefix` 注入首屏主题脚本。

## 模块选项

| 选项            | 说明                                             |
| --------------- | ------------------------------------------------ |
| `prefix`        | 自动导入前缀，默认 `Tag`                         |
| `components`    | 是否注册组件自动导入                             |
| `permission`    | 是否注册 `v-permission`                          |
| `autoImports`   | 是否自动导入 core 的 Store 与 composables        |
| `themeBoot`     | 首屏主题脚本开关，默认 `true`                    |
| `storagePrefix` | 存储前缀，必须与业务代码一致                     |
| `appName`       | 应用名                                           |
| `colors`        | 初始主色 / 中性色                                |
| `config`        | 透传 `apiBase`、`titleSuffix`、`demo` 等业务配置 |
| `affix`         | 各外壳固定标签                                   |

## 样式

```css
/* app/assets/main.css */
@import "@tagjs/ui/styles.css";

@source "../app.vue";
@source "../layouts/**/*.vue";
@source "../pages/**/*.vue";
@source "../components/**/*.vue";
```

## 页面与入口

```vue
<!-- app/app.vue -->
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

运行时插件已创建应用上下文，页面直接使用组件与 Store：

```vue
<script setup lang="ts">
const auth = useAuthStore();
const { data } = await useFetch("/api/users");
</script>

<template>
  <TagPageShell title="用户管理" description="统一管理账号与状态。">
    <TagDataTable :columns="columns" :data="data ?? []" />
  </TagPageShell>
</template>
```

## 首屏主题

模块默认按 `tagtag.storagePrefix` 注入脚本；需要自行控制时关闭 `themeBoot` 并手动注入：

```ts
import { createThemeBootScript } from "@tagjs/ui";

useHead({
  script: [{ innerHTML: createThemeBootScript({ storagePrefix: "my-app" }), tagPosition: "head" }],
});
```

## 检查清单

- [ ] 只注册了 `@tagjs/ui/nuxt`，没有叠加 Vite 插件。
- [ ] `tagtag.storagePrefix` 与 `createTagTag` 的 `storagePrefix` 一致。
- [ ] `css` 入口引入 `@tagjs/ui/styles.css` 并 `@source` 覆盖 `app/` 目录。
- [ ] 语言包通过 `UApp :locale` 注入（`@tagjs/ui/locale`）。
