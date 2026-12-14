# @tagtag/core

TagTag 框架运行时：配置、HTTP、鉴权、菜单、标签页、主题、权限、i18n 与路由工厂。与具体 UI 解耦，可单独用于任意 Vue 3 应用。

## 使用

```ts
import { configureTagTag, createTagTagRouter, permissionPlugin } from "@tagtag/core";

configureTagTag({
  appName: "my-app",
  apiBase: "/api",
  colors: { primary: "indigo", neutral: "slate" },
});

const router = createTagTagRouter({
  homeRouteName: "home",
  loginRouteName: "login",
  adminPrefix: "/admin",
  routes: [],
});

app.use(permissionPlugin);
app.use(router);
```

`vue`、`vue-router`、`pinia`、`ofetch` 为 peerDependencies，由宿主提供。
