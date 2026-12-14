import { getToken, useAuthStore } from "@tagtag/core";

/**
 * 登录守卫：后台路由要求已认证，登录页对已持有令牌的访问者直接放行到看板。
 *
 * <p>演示模式下插件已注入登录态，因此首个请求即可进入后台；接入真实后端后，
 * 令牌缺失会带 `redirect` 跳转登录页。
 */
export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === "/login") {
    if (getToken()) return navigateTo("/admin/dashboard");
    return;
  }

  if (!to.path.startsWith("/admin")) return;

  const auth = useAuthStore();
  await auth.ensureUser();
  if (!auth.isAuthenticated) {
    return navigateTo({ path: "/login", query: { redirect: to.fullPath } });
  }
});
