---
name: tagjs-app-config
description: Configure a TAGTAG UI application with createTagTagApp or createTagTag. Use when setting appName, storagePrefix, demo mode, apiBase, auth or menu adapters, routes, affix tabs, locale, permissions, or Nuxt tagtag module options.
---

# 应用配置

`createTagTag()` 创建应用级运行时上下文；`createTagTagApp()` 在其上完成 Pinia、主题、UI 插件与路由装配。Store 通过 `useTagTag()` 取当前上下文，多实例 / SSR / 测试互不污染。

| 模块                                       | 参考                       |
| ------------------------------------------ | -------------------------- |
| 运行时上下文、HTTP、消息、i18n、请求与表单 | `references/runtime.md`    |
| 鉴权、权限、菜单、路由守卫                 | `references/auth-menu.md`  |
| 主题 Store、标签页、持久化                 | `references/theme-tabs.md` |

## 何时使用

- 配置应用级字段：`appName`、`storagePrefix`、`demo`、`apiBase`、`titleSuffix`。
- 接入鉴权 / 菜单适配器，调整登录页、首页与后台前缀，声明固定标签。
- 调整主题预设、标签页行为，或排查多实例 / SSR 下的上下文串扰。

## createTagTagApp 常用选项

| 字段                                               | 说明                                              |
| -------------------------------------------------- | ------------------------------------------------- |
| `appName` / `storagePrefix`                        | 应用名与本地存储前缀（三处需一致）                |
| `demo`                                             | 演示模式；`false` 时走真实 `/auth/*`              |
| `apiBase`                                          | 接口前缀                                          |
| `routes` / `router`                                | 路由表或自定义 router；传 `router` 时忽略路由简写 |
| `homeRouteName` / `loginRouteName` / `adminPrefix` | 首页、登录页与管理区前缀                          |
| `colors`                                           | 初始主色 / 中性色                                 |
| `auth` / `menus`                                   | 鉴权与菜单适配器                                  |
| `affix`                                            | 各外壳不可关闭的固定标签                          |
| `locale`                                           | 内置组件文案与 core i18n                          |
| `permission`                                       | `false` 关闭 `v-permission`                       |
| `root`                                             | 自定义根组件，默认 `TagTagRoot`                   |

```ts
const app = createTagTagApp({
  appName: "my-app",
  storagePrefix: "my-app",
  colors: { primary: "indigo", neutral: "slate" },
  demo: false,
  apiBase: "/api",
  homeRouteName: "home",
  routes,
});
await app.router?.isReady();
app.mount("#app");
```

## Nuxt

```ts
export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"],
  tagtag: {
    appName: "my-app",
    storagePrefix: "my-app",
    colors: { primary: "indigo", neutral: "slate" },
    config: { apiBase: "/api", titleSuffix: " · MY APP" },
    affix: { admin: { path: "/admin", title: "首页", icon: "i-lucide-home" } },
  },
});
```

## 注意

- `storagePrefix` 在 `createTagTagApp` / `themeBoot` / Nuxt `tagtag.storagePrefix` 三处保持一致。
- 关闭演示模式后需提供 `/auth/login`、`/auth/me`、`/auth/logout`，或自定义 `auth` 适配器。
- 每个 `createTagTag()` 上下文独立持有配置、HTTP、消息与 401 订阅；组件内用 `useTagTag()`，组件外用 `useTagTag(pinia)` 或直接持有上下文引用。

## 相关技能

- 还没接入项目：先用 `tagjs-integrate`。
- 页面怎么写（列表 / 表单 / 外壳）：用 `tagjs-ui-usage`。
