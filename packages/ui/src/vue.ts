import UApp from "@nuxt/ui/components/App.vue";
import {
  configureTagTag,
  createTagTagRouter,
  useThemeStore,
  type DeepPartial,
  type TagTagConfig,
  type TagTagRouterOptions,
} from "@tagjs/core";
import { createPinia } from "pinia";
import { createApp, defineComponent, h, type App as VueApp, type Component } from "vue";
import { RouterView } from "vue-router";
import { createTagTagUi } from "./vue-plugin.ts";

export { configureTagTag, createTagTagRouter, useTagTagConfig, useThemeStore } from "@tagjs/core";
export type { DeepPartial, TagTagConfig, TagTagRouterOptions } from "@tagjs/core";
export { createTagTagUi } from "./vue-plugin.ts";
export type { TagTagVuePluginOptions } from "./vue-plugin.ts";

/** 内置根组件：`UApp` 提供 Toast / Overlay 上下文，`RouterView` 渲染路由页面。 */
const TagTagRoot = defineComponent({
  name: "TagTagRoot",
  setup: () => () => h(UApp, null, { default: () => h(RouterView) }),
});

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
  /** 是否注册 `v-permission` 指令，默认 `true`。 */
  permission?: boolean;
  /** 自定义根组件；默认 `UApp > RouterView`。 */
  root?: Component;
};

/**
 * 一键创建 TagTag 应用：配置、Pinia、主题 Store、UI 插件与路由一次完成。
 *
 * <p>等价于旧写法 `configureTagTag` + `createApp` + `createPinia` +
 * `app.use(ui)` + `useThemeStore` + `app.use(router)`，但不暴露装配顺序，
 * 避免主题在 Pinia 之前初始化之类的常见错误。
 *
 * @example
 * ```ts
 * import "./styles.css";
 * import { createTagTagApp } from "@tagjs/ui/vue";
 * import { routes } from "./routes";
 *
 * createTagTagApp({ appName: "my-app", demo: true, routes }).mount("#app");
 * ```
 */
export function createTagTagApp(options: TagTagAppOptions = {}): VueApp {
  const {
    routes,
    history,
    loginRouteName,
    homeRouteName,
    adminPrefix,
    permission = true,
    root,
    ...config
  } = options;

  configureTagTag(config);

  const app = createApp(root ?? TagTagRoot);
  const pinia = createPinia();
  app.use(pinia);
  app.use(createTagTagUi({ permission }));
  // 主题 Store 在创建时立即应用一次，配合构建期的 themeBoot 脚本消除首屏闪烁。
  useThemeStore(pinia);

  if (routes) {
    app.use(createTagTagRouter({ routes, history, loginRouteName, homeRouteName, adminPrefix }));
  }

  return app;
}
