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
        component: () => import("@tagjs/demo/pages/auth/Login.vue"),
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
            component: () => import("@tagjs/demo/pages/portal/Home.vue"),
            meta: { title: "工作台", keepAlive: true },
          },
          {
            path: "tasks",
            name: "portal-tasks",
            component: () => import("@tagjs/demo/pages/portal/Tasks.vue"),
            meta: { title: "任务中心", keepAlive: true },
          },
          {
            path: "tasks/:id",
            name: "portal-task-detail",
            component: () => import("@tagjs/demo/pages/portal/TaskDetail.vue"),
            meta: { title: "待办详情" },
          },
          {
            path: "apps",
            name: "portal-apps",
            component: () => import("@tagjs/demo/pages/portal/Apps.vue"),
            meta: { title: "应用中心", keepAlive: true },
          },
          {
            path: "apps/:id",
            name: "portal-app-detail",
            component: () => import("@tagjs/demo/pages/portal/AppDetail.vue"),
            meta: { title: "应用详情" },
          },
          {
            path: "instances",
            name: "portal-instances",
            component: () => import("@tagjs/demo/pages/portal/Instances.vue"),
            meta: { title: "我的申请", keepAlive: true },
          },
          {
            path: "instances/:id",
            name: "portal-instance-detail",
            component: () => import("@tagjs/demo/pages/portal/InstanceDetail.vue"),
            meta: { title: "申请详情" },
          },
          {
            path: "announcements",
            name: "portal-notices",
            component: () => import("@tagjs/demo/pages/portal/Notices.vue"),
            meta: { title: "公告", keepAlive: true },
          },
          {
            path: "announcements/:id",
            name: "portal-notice-detail",
            component: () => import("@tagjs/demo/pages/portal/NoticeDetail.vue"),
            meta: { title: "公告详情" },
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
            component: () => import("@tagjs/demo/pages/admin/Dashboard.vue"),
            meta: { title: "数据看板", keepAlive: true },
          },
          {
            path: "profile",
            name: "profile",
            component: () => import("@tagjs/demo/pages/admin/Profile.vue"),
            meta: { title: "个人资料", keepAlive: true },
          },
          {
            path: "users",
            name: "users",
            component: () => import("@tagjs/demo/pages/admin/Users.vue"),
            meta: { title: "用户管理", keepAlive: true },
          },
          {
            path: "users/new",
            name: "user-create",
            component: () => import("@tagjs/demo/pages/admin/UserForm.vue"),
            meta: { title: "新增用户" },
          },
          {
            path: "users/:id",
            name: "user-detail",
            component: () => import("@tagjs/demo/pages/admin/UserDetail.vue"),
            meta: { title: "用户详情" },
          },
          {
            path: "users/:id/edit",
            name: "user-edit",
            component: () => import("@tagjs/demo/pages/admin/UserForm.vue"),
            meta: { title: "编辑用户" },
          },
          {
            path: "roles",
            name: "roles",
            component: () => import("@tagjs/demo/pages/admin/Roles.vue"),
            meta: { title: "角色权限", keepAlive: true },
          },
          {
            path: "roles/new",
            name: "role-create",
            component: () => import("@tagjs/demo/pages/admin/RoleForm.vue"),
            meta: { title: "新建角色" },
          },
          {
            path: "roles/:key/edit",
            name: "role-edit",
            component: () => import("@tagjs/demo/pages/admin/RoleForm.vue"),
            meta: { title: "编辑角色" },
          },
          {
            path: "departments",
            name: "departments",
            component: () => import("@tagjs/demo/pages/admin/Departments.vue"),
            meta: { title: "组织架构", keepAlive: true },
          },
          {
            path: "departments/new",
            name: "department-create",
            component: () => import("@tagjs/demo/pages/admin/DepartmentForm.vue"),
            meta: { title: "新增部门" },
          },
          {
            path: "departments/:id/edit",
            name: "department-edit",
            component: () => import("@tagjs/demo/pages/admin/DepartmentForm.vue"),
            meta: { title: "编辑部门" },
          },
          {
            path: "components",
            redirect: "/admin/components/design-system",
          },
          {
            path: "components/:category",
            name: "components",
            component: () => import("@tagjs/demo/pages/admin/Components.vue"),
            meta: { title: "组件", keepAlive: true },
          },
          {
            path: "menus",
            name: "menus",
            component: () => import("@tagjs/demo/pages/admin/Menus.vue"),
            meta: { title: "菜单管理", keepAlive: true },
          },
          {
            path: "menus/new",
            name: "menu-create",
            component: () => import("@tagjs/demo/pages/admin/MenuForm.vue"),
            meta: { title: "新增菜单" },
          },
          {
            path: "menus/:id/edit",
            name: "menu-edit",
            component: () => import("@tagjs/demo/pages/admin/MenuForm.vue"),
            meta: { title: "编辑菜单" },
          },
          {
            path: "settings",
            name: "settings",
            component: () => import("@tagjs/demo/pages/admin/Settings.vue"),
            meta: { title: "系统设置", keepAlive: true },
          },
        ],
      },
      { path: "/", redirect: "/admin/dashboard" },
      {
        path: "/:pathMatch(.*)*",
        name: "not-found",
        component: () => import("@tagjs/demo/pages/NotFound.vue"),
        meta: { title: "页面不存在", public: true },
      },
    ],
  });
}
