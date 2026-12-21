import { useTagTag } from "@tagjs/core";

/**
 * 登录守卫：后台页面要求存在令牌，登录页对已登录访问者直接放行到看板。
 *
 * <p>这里只读令牌，不在这里拉取用户资料——适配器在 `app/app.vue` 里挂载，
 * 页面拿到 Store 后才恢复会话，避免首屏请求用错适配器。
 */
export default defineNuxtRouteMiddleware((to) => {
  const token = useTagTag(useNuxtApp().$pinia).getToken();

  if (to.path === "/login") {
    if (token) return navigateTo("/");
    return;
  }

  if (!token) {
    return navigateTo({ path: "/login", query: { redirect: to.fullPath } });
  }
});
