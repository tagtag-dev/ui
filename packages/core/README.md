# @tagjs/core

TagTag 框架运行时：配置、HTTP 客户端、鉴权 / 菜单 / 标签页 / 主题 / 通知 Store、路由工厂、权限指令、i18n、消息服务与无渲染 composables。与具体 UI 解耦，可单独用于任意 Vue 3 应用；`@tagjs/ui` 的页面壳与业务组件都构建在这一层之上。

`vue`、`vue-router`、`pinia`、`ofetch` 为 peerDependencies，由宿主安装。

## 快速开始

```ts
import { createApp } from "vue";
import { createPinia } from "pinia";
import { createTagTag, createTagTagRouter, permissionPlugin } from "@tagjs/core";

const app = createApp(App);
const pinia = createPinia();

const tagtag = createTagTag({
  config: {
    appName: "my-app",
    adminTitle: "MY ADMIN",
    apiBase: "/api",
    demo: false,
    colors: { primary: "indigo", neutral: "slate" },
  },
  // 可选：自定义鉴权 / 菜单适配器与各外壳固定标签
  // auth: httpAuthAdapter(),
  // menus: { load: () => http("/menus") },
  affix: { admin: { path: "/", title: "首页", icon: "i-lucide-home" } },
  pinia,
});

app.use(pinia);
app.use(tagtag); // provide 上下文并绑定当前 Pinia

const router = createTagTagRouter({
  routes,
  loginRouteName: "login",
  homeRouteName: "home",
  adminPrefix: "/admin",
});

app.use(router);
app.use(permissionPlugin);
app.mount("#app");
```

`createTagTag()` 创建一个独立的应用运行时上下文（配置、HTTP 客户端、拦截器、消息总线、i18n、请求缓存、401 订阅、鉴权 / 菜单适配器与固定标签），`app.use(tagtag)` 会 provide 给组件并绑定 Pinia；Store 通过 `useTagTag()` 取当前应用上下文，多实例 / SSR / 测试互不污染。

`configureTagTag()`、`http`、`message` 等模块级 API 保留为「默认上下文」的兼容门面（共享同一份全局配置）；`useTagTagConfig()` 返回的是这份全局配置，`resetTagTagConfig()` 供测试复位。

## 模块一览

| 能力            | 入口                                                                       | 说明                                                                                                                     |
| --------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 运行时上下文    | `createTagTag` / `useTagTag` / `patchTagTagConfig` / `configureTagTag`     | 独立配置、HTTP、消息、i18n、缓存、401 订阅与适配器；`patchTagTagConfig` 更新当前上下文，`configureTagTag` 兼容默认上下文 |
| HTTP            | `http` / `createHttpClient` / `withRetry` / `createMockAdapter`            | `http(path)` 与 `.get/.post/...` 同一套拦截器、令牌与重试策略；`request` 为兼容别名；Mock 适配器替换命中请求的底层传输   |
| 拦截器          | `addRequestInterceptor` / `addResponseInterceptor` / `addErrorInterceptor` | 返回 `InterceptorHandle` 可卸载；`clearInterceptors()` 全清                                                              |
| 登录态          | `getToken` / `setToken` / `onUnauthorized`                                 | 令牌按上下文存储前缀存取；401 触发订阅集合（上下文 `unauthorized` 支持多订阅）                                           |
| 鉴权 Store      | `useAuthStore` / `createDemoAuthAdapter` / `httpAuthAdapter`               | 登录 / 会话恢复 / 登出 / 资料更新走适配器，默认 `/auth/*`                                                                |
| 菜单 Store      | `useMenuStore` / `TagTagMenuAdapter`                                       | 菜单树、`toNavSections`、`flattenNavItems`、`ensureLoaded()`；演示菜单在 `@tagjs/core/demo`                              |
| 标签页 Store    | `useTagTabsStore` / `registerAffix`                                        | 多标签页状态；固定标签由 `createTagTag({ affix })` 或 `registerAffix` 注入                                               |
| 主题 Store      | `useThemeStore`                                                            | 明暗模式、预设 / 配色 / 圆角、字号、侧栏、跨标签同步                                                                     |
| 通知 Store      | `useNotificationStore`                                                     | 分类、未读数、相对时间                                                                                                   |
| 路由            | `createTagTagRouter` / `routeLoading`                                      | 登录、后台、页面级权限守卫与 `document.title`                                                                            |
| 权限            | `usePermission` / `vPermission` / `permissionPlugin`                       | `any` / `all` 模式、指令、全局插件                                                                                       |
| i18n            | `createI18n` / `useI18n` / `setI18n`                                       | 响应式 `locale`、`t`、`formatNumber` / `formatDate` / `formatCurrency`                                                   |
| 消息            | `message` / `connectMessageDriver`                                         | `success` / `info` / `warning` / `error` / `loading` / `promise`                                                         |
| 持久化          | `createPersistedState` / `readStorage` / `writeStorage` / `removeStorage`  | 带前缀与容错的 localStorage；持久化状态支持校验、跨标签同步与损坏回落                                                    |
| 请求 composable | `useRequest`                                                               | loading、错误、TTL 缓存、取消、`mutate`；竞态由 `createRequestGate` 统一                                                 |
| 表单 composable | `useForm`                                                                  | Standard Schema 校验、脏检查、提交生命周期                                                                               |

## HTTP 与重试

`http` 是默认上下文的 HTTP 客户端：直接调用 `http(path, options)` 或 `http.get/post/...` 都经过同一套拦截器、令牌注入与重试策略；默认只对幂等方法（GET / HEAD / OPTIONS）按指数退避重试，POST 等非幂等方法不会自动重试。

```ts
import { http, createHttpClient, addResponseInterceptor } from "@tagjs/core";

const users = await http<User[]>("/users");

// 单次请求覆盖重试策略：数字为次数，或传部分策略 / false 关闭
const detail = await http.get<User>("/users/1", {
  retryPolicy: 3,
  onRetry: (error, attempt, delay) => console.warn(`第 ${attempt} 次重试，${delay}ms 后`),
});

// 独立客户端（多租户 / 测试）：baseURL、令牌、拦截器与 401 处理都收进实例
const client = createHttpClient({
  baseURL: () => "/api",
  getToken: () => token,
  onUnauthorized: () => logout(),
});

const stop = addResponseInterceptor((ctx) => {
  // ctx: { path, method, status, data, options }
  if (ctx.status === 204) ctx.data = null;
});
stop(); // 卸载
```

请求阶段自动注入 `apiBase` 与 `Authorization: Bearer <token>`；响应 401 会清空令牌并触发 401 订阅。`createTagTag()` 上下文的 `unauthorized` 是订阅集合，支持多个处理器；模块级 `onUnauthorized(handler)` 保留单个处理器的兼容语义。

## Mock 适配器

`createMockAdapter(rules, options)` 按「方法 + 路径」匹配请求并替换底层传输；命中的请求仍会经过令牌注入、请求 / 响应 / 错误拦截器、401 处理与重试策略，未命中的请求默认透传真实网络（`onUnhandled: "error"` 可改为直接报错）。

```ts
import { createMockAdapter, mockResponse, createTagTag } from "@tagjs/core";

const mock = createMockAdapter(
  [
    { method: "GET", path: "/users", handler: () => [{ id: 1, name: "林可" }] },
    { method: "GET", path: /^\/orders\/\d+$/, once: true, handler: () => ({ id: 7 }) },
    {
      method: "POST",
      path: "/users",
      status: 201,
      handler: ({ body }) => ({ id: 2, ...(body as object) }),
    },
    {
      method: "GET",
      path: "/slow",
      delay: 200,
      handler: () => mockResponse({ ok: true }, { headers: { "x-source": "mock" } }),
    },
  ],
  { onUnhandled: "passthrough" },
);

const tagtag = createTagTag({ mock });
const users = await tagtag.http.get<{ id: number; name: string }[]>("/users", {
  params: { page: 1 },
});
```

- 规则字段：`method`（字符串 / 数组 / `*`）、`path`（精确 / `*` 后缀通配 / 正则 / 断言函数）、`handler`、`status`、`headers`、`delay`、`once`。
- `MockRequestContext`：`path`、`method`、`params`（路径 query 与 `options.params` / `options.query` 合并）、`body`（原始对象）、`headers`（含已注入的令牌）、`options`、`signal`。
- 非 2xx 状态会产生与 ofetch 一致的 `FetchError`（`response.status`、`data`）并被错误拦截器观测；`401` 会触发令牌清理与 `onUnauthorized`。
- `add(rule)` 返回移除函数，`clear()` 清空规则，`rules` 读取当前规则副本；`delay` 与 handler 的异步过程都尊重 `AbortSignal`。

## useRequest

```ts
import { useRequest } from "@tagjs/core";

const { data, loading, error, run, refresh, mutate, cancel } = useRequest(
  (params: { page: number }, { signal }) => http<UserPage>("/users", { query: params, signal }),
  {
    immediate: true,
    defaultParams: { page: 1 },
    cacheKey: (params) => `users:${params.page}`,
    cacheTime: 30_000,
    keepDataOnError: true,
  },
);
```

`cacheTime` 为 `0`（默认）时不缓存；`refresh()` 跳过缓存强制取数；`cancel()` 中止进行中的请求且不把 abort 当错误上报。

## useForm

```ts
import { useForm } from "@tagjs/core";
import { z } from "zod";

const form = useForm({
  initial: { name: "", email: "" },
  schema: z.object({ name: z.string().min(1), email: z.email() }),
  onSubmit: async (state) => save(state),
  resetOnSubmit: true,
});
```

`schema` 接收任意 Standard Schema（zod / valibot / arktype），与 Nuxt UI 的 `UForm` 同一套；`toValidator` 可直接传给 `Form`，`submitting` 绑定按钮，`isDirty` / `errorMap` 用于交互反馈。无 schema 时也能只做状态管理与提交。

## 持久化与请求原语

```ts
import { createPersistedState, createRequestGate, storageKey } from "@tagjs/core";

const persisted = createPersistedState<{ mode: "stack" | "split" }>({
  key: () => storageKey("my-app", "portal-layout"),
  defaultValue: () => ({ mode: "stack" }),
  parse: (raw, fallback) => {
    try {
      const value = JSON.parse(raw) as { mode?: string };
      return value.mode === "stack" || value.mode === "split" ? { mode: value.mode } : fallback();
    } catch {
      return fallback();
    }
  },
  syncTabs: true,
});
persisted.state.value = { mode: "split" };
persisted.persist();

// 只保留最后一次异步请求：新请求或 cancel() 会中止旧请求
const gate = createRequestGate();
const lease = gate.begin();
const result = await fetchList({ signal: lease.signal });
if (gate.isCurrent(lease.id)) apply(result);
```

`createPersistedState` 统一读取、校验、写入、跨标签同步与损坏回落；`createRequestGate` 提供序号 + 取消令牌，`useRequest` 与 `@tagjs/ui` 的 `useServerTable` / `useListPage` 共用这一份竞态闸门。

## 消息与 i18n

```ts
import { message, createI18n, setI18n } from "@tagjs/core";

message.success("已保存");
message.error("保存失败", { description: "请检查网络" });
message.promise(save(), { loading: "提交中", success: "已完成", error: "提交失败" });

setI18n(createI18n({ locale: "zh-CN", messages: { "zh-CN": { "app.title": "我的应用" } } }));
```

`message` 只维护状态，展示由宿主通过 `connectMessageDriver` 接入 UI 层（`@tagjs/ui` 提供默认渲染）。`i18n` 未注入时回落到内置 zh-CN 文案。

## 路由与权限

```ts
const router = createTagTagRouter({
  routes,
  history: "web",
  loginRouteName: "login",
  homeRouteName: "home",
  adminPrefix: "/admin",
});
```

守卫统一处理登录校验、后台权限、页面级 `meta.permission` 与标题维护；懒加载组件会自动以路由名作为组件名，供多标签 `KeepAlive` 精确淘汰。`routeLoading` 供顶部进度条读取。

```vue
<script setup lang="ts">
import { usePermission } from "@tagjs/core";
const { can } = usePermission();
const canEdit = can(["user:update", "user:create"], "all");
</script>

<template>
  <button v-permission="'user:create'">新建</button>
</template>
```

## 相关包

- `@tagjs/ui`：页面壳、业务组件，以及 `useListPage` / `useServerTable` / `useSearchState` / `useShellLayout` 等组合式。
- `@tagjs/cli`：组件与页面脚手架。
- 文档站：<https://ui.tagtag.cn>
