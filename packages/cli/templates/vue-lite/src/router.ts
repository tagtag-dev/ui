import type { RouteRecordRaw } from "vue-router";
import AdminLayout from "./layouts/AdminLayout.vue";

export const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    name: "login",
    component: () => import("./pages/Login.vue"),
    meta: { title: "登录", public: true },
  },
  {
    path: "/",
    component: AdminLayout,
    children: [
      {
        path: "",
        name: "dashboard",
        component: () => import("./pages/Dashboard.vue"),
        meta: { title: "概览", keepAlive: true },
      },
      {
        path: "users",
        name: "users",
        component: () => import("./pages/Users.vue"),
        meta: { title: "用户管理", permission: "user:view" },
      },
      {
        path: "departments",
        name: "departments",
        component: () => import("./pages/Departments.vue"),
        meta: { title: "部门管理", permission: "dept:view" },
      },
      {
        path: "menus",
        name: "menus",
        component: () => import("./pages/Menus.vue"),
        meta: { title: "菜单管理", permission: "menu:view" },
      },
      {
        path: "settings",
        name: "settings",
        component: () => import("./pages/Settings.vue"),
        meta: { title: "系统设置", permission: "settings:view" },
      },
    ],
  },
];
