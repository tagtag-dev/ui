import { createTagTagRouter } from "@tagjs/core";
import type { Router } from "vue-router";
import AdminShell from "@tagjs/demo/shells/AdminShell.vue";
import PortalShell from "@tagjs/demo/shells/PortalShell.vue";

/**
 * 路由分三层：登录 / 门户与后台外壳 + 页面 / 兜底 404。
 * 页面不自行包裹布局，布局只由路由决定。
 *
 * <p>`meta.keepAlive` 标记的页面会被多标签 KeepAlive 缓存：切走再切回
 * 保留表单、筛选、滚动等状态；关闭标签时缓存与滚动记忆一并清理。
 */
export function createAppRouter(): Router {
  return createTagTagRouter({
    homeRouteName: "portal-home",
    loginRouteName: "login",
    adminPrefix: "/admin",
    routes: [
      {
        path: "/login",
        name: "login",
        component: () => import("@tagjs/demo/pages/LoginPage.vue"),
        props: { appVersion: __APP_VERSION__ },
        meta: { title: "登录", public: true },
      },
      {
        path: "/portal",
        component: PortalShell,
        children: [
          {
            path: "",
            name: "portal-home",
            component: () => import("@tagjs/demo/pages/PortalHomePage.vue"),
            meta: { title: "工作台", keepAlive: true },
          },
          {
            path: "tasks",
            name: "portal-tasks",
            component: () => import("@tagjs/demo/pages/PortalTasksPage.vue"),
            meta: { title: "任务中心", keepAlive: true },
          },
          {
            path: "apps",
            name: "portal-apps",
            component: () => import("@tagjs/demo/pages/PortalAppsPage.vue"),
            meta: { title: "应用中心", keepAlive: true },
          },
          {
            path: "instances",
            name: "portal-instances",
            component: () => import("@tagjs/demo/pages/PortalInstancesPage.vue"),
            meta: { title: "我的申请", keepAlive: true },
          },
          {
            path: "announcements",
            name: "portal-notices",
            component: () => import("@tagjs/demo/pages/PortalNoticesPage.vue"),
            meta: { title: "公告", keepAlive: true },
          },
        ],
      },
      {
        path: "/admin",
        component: AdminShell,
        redirect: "/admin/dashboard",
        children: [
          {
            path: "dashboard",
            name: "dashboard",
            component: () => import("@tagjs/demo/pages/DashboardPage.vue"),
            meta: { title: "数据看板", keepAlive: true },
          },
          {
            path: "profile",
            name: "profile",
            component: () => import("@tagjs/demo/pages/ProfilePage.vue"),
            meta: { title: "个人资料", keepAlive: true },
          },
          {
            path: "users",
            name: "users",
            component: () => import("@tagjs/demo/pages/UsersPage.vue"),
            meta: { title: "用户管理", keepAlive: true },
          },
          {
            path: "roles",
            name: "roles",
            component: () => import("@tagjs/demo/pages/RolesPage.vue"),
            meta: { title: "角色权限", keepAlive: true },
          },
          {
            path: "departments",
            name: "departments",
            component: () => import("@tagjs/demo/pages/DepartmentsPage.vue"),
            meta: { title: "组织架构", keepAlive: true },
          },
          {
            path: "components",
            redirect: "/admin/components/design-system",
          },
          {
            path: "components/:category",
            name: "components",
            component: () => import("@tagjs/demo/pages/ComponentsPage.vue"),
            meta: { title: "组件", keepAlive: true },
          },
          {
            path: "menus",
            name: "menus",
            component: () => import("@tagjs/demo/pages/MenusPage.vue"),
            meta: { title: "菜单管理", keepAlive: true },
          },
          {
            path: "settings",
            name: "settings",
            component: () => import("@tagjs/demo/pages/SettingsPage.vue"),
            meta: { title: "系统设置", keepAlive: true },
          },
        ],
      },
      { path: "/", redirect: "/admin/dashboard" },
      {
        path: "/:pathMatch(.*)*",
        name: "not-found",
        component: () => import("@tagjs/demo/pages/NotFoundPage.vue"),
        meta: { title: "页面不存在", public: true },
      },
    ],
  });
}
