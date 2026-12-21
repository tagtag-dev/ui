import { useAuthStore, useTagTag } from "@tagjs/core";

/**
 * 登录守卫：与 `createTagTagRouter` 的后台守卫保持同一语义。
 *
 * <p>覆盖登录放行、登录态恢复、后台访问角色校验，以及页面级
 * `meta.permission` / `meta.roles` 校验，避免 Nuxt 路由与 Vue 侧行为漂移。
 * 演示模式下插件已注入登录态，因此首个请求即可进入后台；接入真实后端后，
 * 令牌缺失会带 `redirect` 跳转登录页。
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore();
  const tagtag = useTagTag(useNuxtApp().$pinia);

  if (to.path === "/login") {
    if (!tagtag.getToken()) return;
    await auth.ensureUser();
    if (auth.isAuthenticated) {
      return navigateTo(auth.canAccessAdmin ? "/admin/dashboard" : "/portal");
    }
    return;
  }

  if (!to.path.startsWith("/admin") && !to.path.startsWith("/portal")) return;

  await auth.ensureUser();
  if (!auth.isAuthenticated) {
    return navigateTo({ path: "/login", query: { redirect: to.fullPath } });
  }

  if (to.path.startsWith("/admin") && !auth.canAccessAdmin) {
    return navigateTo("/portal");
  }

  const permission = to.meta.permission as string | string[] | undefined;
  if (permission) {
    const codes = Array.isArray(permission) ? permission : [permission];
    if (!codes.every((code) => auth.hasPermission(code))) return navigateTo("/portal");
  }

  const roles = to.meta.roles as string[] | undefined;
  if (roles?.length && !roles.some((role) => auth.hasRole(role))) {
    return navigateTo("/portal");
  }
});
