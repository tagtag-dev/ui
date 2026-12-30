import { shallowRef } from "vue";
import {
  createRouter,
  createWebHashHistory,
  createWebHistory,
  type RouteRecordRaw,
  type Router,
} from "vue-router";
import { useAuthStore } from "./auth";
import { useTagTag } from "./runtime";

declare module "vue-router" {
  interface RouteMeta {
    title?: string;
    /** 免登录页面（登录页、404 等）。 */
    public?: boolean;
    /** 页面级权限码：数组表示需全部具备。 */
    permission?: string | string[];
    /** 页面级角色：数组表示任一角色即可。 */
    roles?: string[];
    /** 关闭标签页时是否保留页面缓存（供多标签 KeepAlive 使用）。 */
    keepAlive?: boolean;
  }
}

export interface TagTagRouterOptions {
  routes: RouteRecordRaw[];
  /** 路由模式，默认 history。 */
  history?: "web" | "hash";
  loginRouteName?: string;
  homeRouteName?: string;
  /** 后台路径前缀，默认 /admin。 */
  adminPrefix?: string;
}

/**
 * 给懒加载的页面组件写上「路由名」作为组件名。
 *
 * <p>多标签 KeepAlive 通过 `<KeepAlive :include>` 按组件名做缓存淘汰，
 * 而 SFC 默认只带文件名（`__name`）。这里统一把组件名对齐到路由名，
 * 使「标签路径 → 路由名 → 组件名」三者一一对应，淘汰逻辑无需感知文件名。
 */
function tagLazyComponent(loader: () => Promise<unknown>, name: string): () => Promise<unknown> {
  return async () => {
    const loaded = await loader();
    const component = (loaded as { default?: unknown })?.default ?? loaded;
    if (component && (typeof component === "object" || typeof component === "function")) {
      (component as { name?: string }).name = name;
    }
    return loaded;
  };
}

/** 递归为所有带名字的懒加载路由组件打标（就地改写）。 */
function decorateRoutes(routes: RouteRecordRaw[]): RouteRecordRaw[] {
  for (const route of routes) {
    const name = route.name;
    if (typeof name === "string" && "component" in route && typeof route.component === "function") {
      route.component = tagLazyComponent(
        route.component as () => Promise<unknown>,
        name,
      ) as typeof route.component;
    }
    if ("children" in route && Array.isArray(route.children)) {
      decorateRoutes(route.children);
    }
  }
  return routes;
}

/** 全局路由加载态：供顶部进度条读取。 */
export const routeLoading = shallowRef(false);

/**
 * 创建带统一导航守卫的 Router。
 *
 * <p>守卫职责：登录校验、后台权限校验、页面级 `meta.permission` 校验、
 * 以及 `document.title` 维护。业务只需提供 `routes` 与登录 / 首页路由名。
 */
export function createTagTagRouter(options: TagTagRouterOptions): Router {
  const loginRouteName = options.loginRouteName ?? "login";
  const homeRouteName = options.homeRouteName ?? "portal";
  const adminPrefix = options.adminPrefix ?? "/admin";

  const router = createRouter({
    history: options.history === "hash" ? createWebHashHistory() : createWebHistory(),
    routes: decorateRoutes(options.routes),
  });

  router.beforeEach(async (to) => {
    routeLoading.value = true;
    // 每次导航动态解析当前应用上下文，多实例 / 多租户各自读取自己的配置与令牌。
    const context = useTagTag();
    const config = context.config;

    // 无权限回退首页时，若目标本身已是首页则取消本次导航，避免「跳回首页 → 仍无权限 → 再跳首页」死循环。
    const denyToHome = () => (to.name === homeRouteName ? false : { name: homeRouteName });

    if (to.meta.public) {
      if (to.name === loginRouteName && context.getToken()) return { name: homeRouteName };
      return true;
    }

    if (!config.demo && !context.getToken()) {
      return { name: loginRouteName, query: { redirect: to.fullPath } };
    }

    const auth = useAuthStore();
    await auth.ensureUser();
    if (!auth.isAuthenticated) {
      return { name: loginRouteName, query: { redirect: to.fullPath } };
    }

    if (to.path.startsWith(adminPrefix) && !auth.canAccessAdmin) {
      return denyToHome();
    }

    const requiredPermission = to.meta.permission;
    if (requiredPermission) {
      const codes = Array.isArray(requiredPermission) ? requiredPermission : [requiredPermission];
      if (!codes.every((code) => auth.hasPermission(code))) {
        return denyToHome();
      }
    }

    const requiredRoles = to.meta.roles;
    if (requiredRoles?.length && !requiredRoles.some((role) => auth.hasRole(role))) {
      return denyToHome();
    }

    return true;
  });

  router.afterEach((to) => {
    routeLoading.value = false;
    const { config } = useTagTag();
    if (typeof document === "undefined") return;
    const title = typeof to.meta.title === "string" ? to.meta.title : "";
    document.title = title
      ? `${title}${config.titleSuffix ? ` · ${config.titleSuffix}` : ""}`
      : config.titleSuffix;
  });

  router.onError(() => {
    routeLoading.value = false;
  });

  return router;
}
