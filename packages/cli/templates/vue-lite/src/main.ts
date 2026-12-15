import "./styles.css";
import { createTagTagApp } from "@tagjs/ui/vue";
import { createMockAuthAdapter } from "./auth/mock";
import { routes } from "./router";

createTagTagApp({
  appName: "__TAGTAG_APP_NAME__",
  storagePrefix: "__TAGTAG_APP_PREFIX__",
  adminTitle: "TAGTAG ADMIN",
  adminSubtitle: "企业级管理后台",
  // demo 关闭：登录态由本地 mock 适配器维护，未登录访问后台会跳转 /login。
  demo: false,
  auth: createMockAuthAdapter(),
  loginRouteName: "login",
  homeRouteName: "dashboard",
  routes,
}).mount("#app");
