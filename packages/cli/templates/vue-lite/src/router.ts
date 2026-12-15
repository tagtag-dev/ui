import type { RouteRecordRaw } from "vue-router";
import AdminLayout from "./layouts/AdminLayout.vue";

export const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    name: "login",
    component: () => import("./pages/LoginPage.vue"),
    meta: { title: "登录", public: true },
  },
  {
    path: "/",
    component: AdminLayout,
    children: [
      {
        path: "",
        name: "dashboard",
        component: () => import("./pages/DashboardPage.vue"),
        meta: { title: "概览", keepAlive: true },
      },
      {
        path: "users",
        name: "users",
        component: () => import("./pages/UsersPage.vue"),
        meta: { title: "用户管理" },
      },
      {
        path: "departments",
        name: "departments",
        component: () => import("./pages/DepartmentsPage.vue"),
        meta: { title: "部门管理" },
      },
      {
        path: "menus",
        name: "menus",
        component: () => import("./pages/MenusPage.vue"),
        meta: { title: "菜单管理" },
      },
      {
        path: "settings",
        name: "settings",
        component: () => import("./pages/SettingsPage.vue"),
        meta: { title: "系统设置" },
      },
    ],
  },
];
