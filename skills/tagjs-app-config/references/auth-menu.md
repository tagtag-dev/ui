# 鉴权、权限、菜单与路由

## 鉴权 Store

`useAuthStore()` 维护会话状态，协议细节交给适配器（演示模式内置，远端默认 `/auth/*`）。

| 状态 / 方法                              | 说明                                                  |
| ---------------------------------------- | ----------------------------------------------------- |
| `user` / `roles` / `permissions`         | 当前用户、角色、权限                                  |
| `loading` / `ready`                      | 请求中 / 会话已恢复                                   |
| `isAuthenticated`                        | 是否已登录                                            |
| `canAccessAdmin`                         | 角色含 `ADMIN` / `SUPER_ADMIN` 或权限含 `*`           |
| `displayName` / `roleLabel` / `initials` | 展示用派生值                                          |
| `login(credentials)`                     | 登录并写入会话                                        |
| `ensureUser()`                           | 刷新后恢复登录态，已登录时幂等                        |
| `hasPermission(code)` / `hasRole(role)`  | 单项判断                                              |
| `updateProfile(patch)`                   | 更新 `displayName` / `email` / `phone` / `department` |
| `logout()` / `reset()`                   | 退出登录 / 清空状态                                   |

## 适配器

- `createDemoAuthAdapter(user?)`：任意账号 / 密码均可登录，固定返回管理员会话（默认用户 `admin`，角色 `ADMIN`、权限 `*`）。
- `httpAuthAdapter()`：调用 `/auth/login`、`/auth/me`、`/auth/logout`。
- 自定义实现 `TagTagAuthAdapter`，在 `createTagTag({ auth })` 或 `createTagTagApp({ auth })` 注入。

菜单适配器：

```ts
createTagTag({
  menus: { load: () => http("/menus") }, // { admin: MenuNode[], portal?: MenuNode[] }
});
```

## 权限判断

```ts
const { can } = usePermission();
const canEdit = can(["user:update", "user:create"], "all"); // any | all
```

```vue
<button v-permission="'user:create'">新建</button>
<Can permission="user:export" mode="all">
  <UButton label="导出" />
  <template #fallback>无导出权限</template>
</Can>
```

- `v-permission`：不满足时 `display:none`，元素仍在 DOM。
- `Can`：不满足时不渲染，无自有节点。
- 逻辑里也可用 `useAuthStore().hasPermission(...)` / `hasRole(...)`（精确匹配；`*` 代表全部权限，无其他通配）。

## 菜单 Store

`useMenuStore()` 维护后台 / 门户两棵树：

| 成员                                 | 说明                                                                        |
| ------------------------------------ | --------------------------------------------------------------------------- |
| `adminTree` / `portalTree`           | 原始菜单树 `MenuNode[]`                                                     |
| `adminSections` / `portalSections`   | 转成外壳导航分组 `TagTagNavSection[]`                                       |
| `adminKeepAlive` / `portalKeepAlive` | 菜单路径 → 页面缓存配置 `Map<string, boolean>`                              |
| `setTrees(admin, portal)`            | 直接注入菜单树（演示或登录后接口），同时置 `loaded`                         |
| `loaded`                             | 是否已加载；未注册 `menus` 适配器时 `ensureLoaded()` 直接返回且保持 `false` |
| `ensureLoaded()`                     | 从上下文 `menus` 适配器加载，幂等（`loaded` / 进行中去重）                  |
| `findByPath(path)`                   | 在后台 / 门户两棵树中查找节点                                               |
| `reset()`                            | 清空两棵树与 `loaded`（登出时调用）                                         |

`MenuNode`：`{ id, type: "DIRECTORY" | "MENU", title, icon?, path?, description?, permission?, keepAlive?, children? }`。`icon` 可省略 `i-lucide-` 前缀，导航分组会自动补齐；`permission` 有值时按当前权限过滤；`keepAlive` 控制菜单页面的多标签缓存（未配置时沿用路由 `meta.keepAlive`），`applyMenuKeepAlive(router, nodes)` 可把配置同步到 Vue 路由 `meta.keepAlive` 与 Nuxt 的 `meta.keepalive`。工具函数 `toNavSections`、`flattenNavItems` 可用于自定义导航。

## 路由守卫

`createTagTagRouter({ routes, history, loginRouteName, homeRouteName, adminPrefix })`：

- 默认值：`history: "web"`、`loginRouteName: "login"`、`homeRouteName: "portal"`、`adminPrefix: "/admin"`。
- `meta.public` 直接放行；
- 非演示模式校验 token 并 `ensureUser()`；
- 管理区校验 `canAccessAdmin`；
- `meta.permission` 逐条校验；
- `afterEach` 写页面标题，`routeLoading` 驱动顶栏进度；
- HTTP 401 统一清空令牌并触发上下文的 `unauthorized` 订阅集合，清态回登录页。

```ts
{ path: "/users", name: "users", component: () => import("./pages/Users.vue"),
  meta: { title: "用户管理", permission: "user:read" } }
```
