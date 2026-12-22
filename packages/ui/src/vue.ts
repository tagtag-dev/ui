import {
  createTagTag,
  createTagTagRouter,
  useThemeStore,
  type DeepPartial,
  type TagTagAuthAdapter,
  type TagTagConfig,
  type TagTagContext,
  type TagTagMenuAdapter,
  type TagTagRouterOptions,
  type TagTab,
  type TagTabScope,
} from "@tagjs/core";
import { createPinia, type Pinia } from "pinia";
import { createApp, type App as VueApp, type Component } from "vue";
import type { Router } from "vue-router";
import TagTagRoot from "./components/TagTagRoot.vue";
import { setUiLocale, type UiLocale } from "./config";
import { createTagTagUi } from "./vue-plugin.ts";

export {
  createTagTag,
  createTagTagRouter,
  patchTagTagConfig,
  useTagTag,
  useThemeStore,
} from "@tagjs/core";
export type {
  DeepPartial,
  TagTagAuthAdapter,
  TagTagConfig,
  TagTagContext,
  TagTagMenuAdapter,
  TagTagRouterOptions,
  TagTab,
  TagTabScope,
} from "@tagjs/core";
export { TagTagRoot };
export { createTagTagUi } from "./vue-plugin.ts";
export type { TagTagVuePluginOptions } from "./vue-plugin.ts";

/** `createTagTagApp` 的返回值：标准 VueApp，额外挂上装配好的 `pinia` 与 `router`。 */
export type TagTagApp = VueApp & {
  /** 本次创建的 Pinia 实例；`createTagTagApp` 已在挂载前创建主题 Store。 */
  pinia: Pinia;
  /** 本次创建的运行时上下文（配置、HTTP、消息、401 订阅等）。 */
  tagtag: TagTagContext;
  /** 装配的路由实例；未传 `routes` / `router` 时为 `undefined`。 */
  router?: Router;
};

export type TagTagAppOptions = DeepPartial<TagTagConfig> & {
  /** 路由表；不传则不安装路由（纯组件预览 / 单页演示）。 */
  routes?: TagTagRouterOptions["routes"];
  /** 路由模式，默认 history。 */
  history?: TagTagRouterOptions["history"];
  /** 登录页路由名，透传给 `createTagTagRouter`。 */
  loginRouteName?: string;
  /** 首页路由名，透传给 `createTagTagRouter`。 */
  homeRouteName?: string;
  /** 后台路径前缀，透传给 `createTagTagRouter`。 */
  adminPrefix?: string;
  /**
   * 自行创建的路由实例（需要自定义 `scrollBehavior`、额外守卫时使用）。
   *
   * <p>传入后忽略 `routes` / `history` 等路由选项，直接 `app.use(router)`。
   */
  router?: Router;
  /** 是否注册 `v-permission` 指令，默认 `true`。 */
  permission?: boolean;
  /** 内置组件文案语言（同时映射 Nuxt UI 语言包）；默认 `zh-CN`。 */
  locale?: UiLocale;
  /** 鉴权适配器；缺省按 `demo` 开关选择演示 / HTTP 适配器。 */
  auth?: TagTagAuthAdapter;
  /** 菜单来源适配器；提供后 `useMenuStore().ensureLoaded()` 可拉取菜单树。 */
  menus?: TagTagMenuAdapter;
  /** 各外壳的固定标签（不可关闭的锚点页）；应用层显式声明，核心不内置。 */
  affix?: Partial<Record<TagTabScope, TagTab>>;
  /** 自定义根组件；默认 `TagTagRoot`（UApp > 页面 + MessageProvider + Notification）。 */
  root?: Component;
};

/**
 * 一键创建 TagTag 应用：配置、Pinia、主题 Store、UI 插件与路由一次完成。
 *
 * <p>等价于 `createApp` + `createPinia` + `createTagTag` + `app.use(ui)` +
 * `useThemeStore` + `app.use(router)`，但不暴露装配顺序，避免主题在 Pinia
 * 之前初始化之类的常见错误。需要在挂载前做额外装配（鉴权、错误处理、
 * `router.isReady()`）时，从返回值上取 `pinia`、`tagtag` 与 `router`。
 *
 * @example
 * ```ts
 * import "./styles.css";
 * import { createTagTagApp } from "@tagjs/ui/vue";
 * import { routes } from "./routes";
 *
 * createTagTagApp({ appName: "my-app", demo: true, routes }).mount("#app");
 * ```
 *
 * @example 自定义路由与挂载前装配
 * ```ts
 * const app = createTagTagApp({ appName: "my-app", router: createAppRouter() });
 * await app.router?.isReady();
 * app.mount("#app");
 * ```
 */
export function createTagTagApp(options: TagTagAppOptions = {}): TagTagApp {
  const {
    routes,
    history,
    loginRouteName,
    homeRouteName,
    adminPrefix,
    router: customRouter,
    permission = true,
    locale,
    auth,
    menus,
    affix,
    root,
    ...config
  } = options;

  if (locale) setUiLocale(locale);

  const app = createApp(root ?? TagTagRoot) as TagTagApp;
  const pinia = createPinia();
  app.use(pinia);
  // 应用级上下文：配置 / HTTP / 消息 / 缓存 / 适配器与固定标签都绑定到本次 pinia。
  const tagtag = createTagTag({ config, pinia, auth, menus, affix });
  app.use(tagtag);
  app.use(createTagTagUi({ permission }));
  // 主题 Store 在创建时立即应用一次，配合构建期的 themeBoot 脚本消除首屏闪烁。
  useThemeStore(pinia);

  const router =
    customRouter ??
    (routes
      ? createTagTagRouter({ routes, history, loginRouteName, homeRouteName, adminPrefix })
      : undefined);
  if (router) app.use(router);

  app.pinia = pinia;
  app.tagtag = tagtag;
  app.router = router;
  return app;
}
