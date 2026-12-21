# 运行时上下文与基础能力

## createTagTag

创建一个独立的应用上下文：配置、HTTP 客户端、拦截器、消息总线、i18n、请求缓存、401 订阅、鉴权 / 菜单适配器与固定标签。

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
  // auth: httpAuthAdapter(),
  // menus: { load: () => tagtag.http("/menus") },
  affix: { admin: { path: "/", title: "首页", icon: "i-lucide-home" } },
  pinia,
});

app.use(pinia);
app.use(tagtag);
app.use(
  createTagTagRouter({
    routes,
    loginRouteName: "login",
    homeRouteName: "home",
    adminPrefix: "/admin",
  }),
);
app.use(permissionPlugin);
app.mount("#app");
```

`app.use(tagtag)` 会 provide 上下文并绑定 Pinia；Store 通过 `useTagTag()` 取当前上下文，组件外可显式传 Pinia（`useTagTag(pinia)`）。每个实例拥有独立配置、HTTP、消息与 401 订阅，没有跨实例的模块级全局门面。

`createTagTag` 选项：`config`（`DeepPartial<TagTagConfig>`）、`pinia`、`auth`、`menus`、`affix`、`i18n`、`retry`。

## HTTP 与拦截器

- `tagtag.http(path)` 与 `.get/.post/...` 走该上下文的拦截器、令牌注入与重试。
- 默认只对幂等方法（GET / HEAD / OPTIONS）指数退避重试。
- 单次覆盖：`retryPolicy: 3`、`onRetry(error, attempt, delay)`。
- 独立客户端：`createHttpClient({ baseURL, getToken, clearToken, onUnauthorized, retry })`；`baseURL` 必须是 `() => string`（惰性读取）。
- 令牌：`tagtag.getToken()` / `tagtag.setToken(token)`；`tagtag.unauthorized` 是 401 订阅集合。
- 拦截器：`tagtag.interceptors.request/response/error.use(handler)` 返回可 `eject()` 的句柄，`clear()` 一次性清空。
- 401 自动清空令牌并触发 `tagtag.unauthorized` 订阅集合。

```ts
const detail = await tagtag.http.get<User>("/users/1", {
  retryPolicy: 3,
  onRetry: (error, attempt, delay) => console.warn(attempt, delay),
});

tagtag.setToken("abc"); // 登录适配器内部已处理，一般无需手动调用
tagtag.unauthorized.add(() => router.replace({ name: "login" }));
```

## 通知

`useNotificationStore()` 维护通知列表与未读数，供 `NotificationBell` 消费：

```ts
const notifications = useNotificationStore();
notifications.items; // NotificationItem[]
notifications.unreadCount; // 未读数（computed）
notifications.unreadByCategory; // { system, message, task, alert }
notifications.add({ title: "部署完成", description: "v0.0.4 已上线", category: "task" });
notifications.markRead(id); // markUnread / markAllRead / remove / clear / clearRead
notifications.addMany(list); // upsert / setItems 用于服务端全量同步
```

工具函数：`countUnread(items)`、`sortNotifications(items)`、`formatRelativeTime(ts)`。

## 消息与 i18n

```ts
import { createI18n, createTagTag, setI18n } from "@tagjs/core";

const { messages } = createTagTag();

messages.success("已保存");
messages.error("保存失败", { description: "请检查网络" });
messages.promise(save(), { loading: "提交中", success: "已完成", error: "提交失败" });

setI18n(createI18n({ locale: "zh-CN", messages: { "zh-CN": { "app.title": "我的应用" } } }));
```

`messages` 是上下文内置的命令总线，只维护状态，展示由宿主通过 `messages.connectDriver(driver)` 接入；`@tagjs/ui` 的 `MessageProvider` 会自动连接当前上下文。i18n 未注入时回落到内置 zh-CN。

## 请求与表单

```ts
const { data, loading, error, run, refresh, mutate, cancel } = useRequest(
  (params: { page: number }, { signal }) =>
    tagtag.http<UserPage>("/users", { query: params, signal }),
  {
    immediate: true,
    defaultParams: { page: 1 },
    cacheKey: (p) => `users:${p.page}`,
    cacheTime: 30_000,
  },
);
```

- `cacheTime: 0`（默认）不缓存；`refresh()` 跳过缓存；`cancel()` 中止且不把 abort 当错误。
- 其他选项：`initialData`、`keepDataOnError`（默认 `true`，失败保留旧数据）、`onSuccess` / `onError` / `onFinally`。

```ts
const form = useForm({
  initial: { name: "", email: "" },
  schema: z.object({ name: z.string().min(1), email: z.email() }),
  onSubmit: async (state) => save(state),
  resetOnSubmit: true,
});
```

`schema` 接收任意 Standard Schema（zod / valibot / arktype），`toValidator` 可直接传给 `Form`；也可用 `validator(state)` 追加自定义校验（返回 `{ name, message }[]`）。

`useForm` 返回：`state`、`errors`、`errorMap`、`submitting`、`isDirty`、`validate()`、`toValidator`、`handleSubmit()`、`reset()`、`setValues(patch)`、`setErrors()`、`clearErrors()`；`initial` 可传函数延迟生成。

`useRequest` 返回：`data`、`error`、`loading`、`params`、`run(params?)`、`refresh()`、`mutate(value)`、`cancel()`。

### Mock 适配器

```ts
import { createMockAdapter, mockResponse, createTagTag } from "@tagjs/core";

const mock = createMockAdapter([
  { method: "GET", path: "/users", handler: () => [{ id: 1 }] },
  { method: "GET", path: "/orders/*", once: true, handler: () => ({ total: 3 }) },
  {
    method: "POST",
    path: "/users",
    status: 201,
    handler: ({ body }) => ({ id: 2, ...(body as object) }),
  },
  { method: "GET", path: "/slow", delay: 100, handler: () => mockResponse({ ok: true }) },
]);
const tagtag = createTagTag({ mock });
```

- `path` 支持精确字符串、`*` 后缀通配、正则、断言函数；`method` 省略 / `*` 匹配任意方法。
- 命中请求仍经过令牌注入、拦截器、错误归一化、401 处理与重试；`mockResponse(data, { status, headers, delay })` 可动态覆盖。
- 未命中默认透传真实网络；`createMockAdapter(rules, { onUnhandled: "error" })` 改为直接报错。
- `add(rule)` 返回移除函数；`clear()` 清空；`once` 命中后自动移除；延迟期间 `AbortSignal` 可取消。

## 页面标题

动态页面（详情 / 设计器）用 `usePageTitle` 把实体名写入浏览器标题与标签页，而不是退化成父级导航名：

```ts
usePageTitle(() => user.value?.name);
```

布局侧用 `usePageTitleOverride()` 读取当前覆盖值。

## 持久化与竞态

- `createPersistedState({ key, defaultValue, parse, serialize, syncTabs })`：返回 `{ key, state, persist(), reload(raw?), dispose() }`。
  - `key` 可传函数（依赖 `storagePrefix` 时惰性解析）；`defaultValue` 是工厂函数。
  - `parse` 抛错时回落默认值；`serialize` 返回 `null` 跳过写入。
  - `syncTabs: true` 订阅其它标签页的 `storage` 事件；`dispose()` 解除监听。
- `loadPersisted(options)`：只读一次，不订阅。
- `createRequestGate()`：序号 + 取消令牌，只保留最后一次异步请求（`useServerTable` / `useRequest` 内部共用）。
- `storageKey(prefix, ...parts)`：统一的存储键拼接。
