# TAGTAG UI × Nuxt 集成示例

真实 Nuxt 应用中的完整集成示例，包含两套页面：

- **管理后台**（`/admin/*`）：把 `apps/admin` 的后台功能原样迁移到 Nuxt 文件路由，
  使用 `@tagtag/core` 的 Pinia Store、`@tagtag/ui` 的 `AppShell` 与业务组件，
  覆盖登录、看板、用户、角色、组织、菜单、设置、插件与组件画廊。
- **SSR 集成演示**（`/integration`）：最小页面，用于单独验证服务端渲染输出。

首屏由 Nitro 输出完整 HTML，样式、图标与组件结构不依赖客户端 JavaScript。

## 为什么是 Nuxt 4 而不是 Nuxt 3

`@tagtag/ui/nuxt` 以 `@nuxt/ui` v4 为模块依赖，而 `@nuxt/ui` v4 要求
**Nuxt >= 4.1.0**。本模块声明了同样的兼容范围，Nuxt 3 不在受支持范围内。

## 启动

```bash
pnpm install
pnpm --filter @tagtag/nuxt-example dev      # 开发服务器
pnpm --filter @tagtag/nuxt-example build    # 生产构建
pnpm --filter @tagtag/nuxt-example start    # node .output/server/index.mjs
```

构建后验证 SSR 与后台：

```bash
pnpm --filter @tagtag/nuxt-example start &

curl -s http://127.0.0.1:3000/ | grep "数据看板"           # 根路径 302 → /admin/dashboard
curl -s http://127.0.0.1:3000/admin/dashboard | grep "系统管理员"
curl -s http://127.0.0.1:3000/admin/users | grep "用户管理"
curl -s http://127.0.0.1:3000/integration | grep "SSR 渲染快照"
```

登录页为 `/login`。演示模式默认账号为 `admin / admin123`，也可直接点「演示账号快速进入」。
登出后返回登录页；演示模式不会访问真实后端。

## 目录结构

```text
apps/nuxt/
├─ nuxt.config.ts          # @pinia/nuxt + @tagtag/ui/nuxt（安装 @nuxt/ui、Tag* 自动导入、首屏脚本）
├─ app/
│  ├─ app.vue              # UApp + NuxtLayout + MessageProvider
│  ├─ assets/main.css      # Tailwind + Nuxt UI + @tagtag/ui/tokens.css
│  ├─ plugins/tagtag.ts    # 业务配置补丁 / 演示菜单 / ensureUser
│  ├─ middleware/auth.global.ts
│  ├─ layouts/admin.vue    # AppShell 后台外壳
│  ├─ config/              # 应用配置与品牌覆盖（迁移自 admin）
│  ├─ composables/         # useDetail / useFlash / usePagedList / useTreeSelection
│  ├─ components/          # FlashBanner + 组件画廊
│  └─ pages/
│     ├─ index.vue         # → /admin/dashboard
│     ├─ login.vue
│     ├─ integration.vue   # 原 SSR 演示
│     └─ admin.vue         # 嵌套路由父级，指定 admin 布局
│        └─ admin/
│           ├─ index.vue   # → /admin/dashboard
│           ├─ dashboard.vue  profile.vue  users.vue  roles.vue
│           ├─ departments.vue  menus.vue  settings.vue  plugins.vue
│           └─ components/[category].vue
└─ error.vue               # 404
```

## 接入要点

1. 注册模块。`@tagtag/ui/nuxt` 会以 `colorMode: false` 安装 `@nuxt/ui`，并注册
   `Tag*` 自动导入、运行时插件与首屏主题脚本；后台 Store 依赖 Pinia，所以保留
   `@pinia/nuxt`：

   ```ts
   export default defineNuxtConfig({
     modules: ["@pinia/nuxt", "@tagtag/ui/nuxt"],
     tagtag: {
       appName: APP_NAME,
       storagePrefix: APP_STORAGE_PREFIX,
       colors: { primary: APP_ENV.primary, neutral: APP_ENV.neutral },
       // 业务字段一次声明，运行时插件不再重复 configureTagTag
       config: resolveAppConfig(APP_ENV),
     },
     css: ["~/assets/main.css"],
   });
   ```

   不需要再添加 `@nuxt/ui` 或手动配置 `build.transpile`。

2. `assets/main.css` 复用 Nuxt UI 的 Tailwind 入口，再叠加组件库令牌，避免重复引入 Tailwind：

   ```css
   @import "tailwindcss";
   @import "@nuxt/ui";
   @import "@tagtag/ui/tokens.css";
   @source "../layouts/**/*.vue";
   @source "../pages/**/*.vue";
   ```

3. 业务插件只补应用自身装配：配置、`v-permission`、主题 Store 与首屏脚本
   已由模块完成，这里不再重复注册：

   ```ts
   export default defineNuxtPlugin(async (nuxtApp) => {
     useMenuStore(nuxtApp.$pinia).setTrees(cloneMenuTree(DEMO_ADMIN_MENU), []);
     await useAuthStore(nuxtApp.$pinia).ensureUser();
   });
   ```

4. 路由守卫与布局：`middleware/auth.global.ts` 负责登录校验；`layouts/admin.vue`
   渲染 `AppShell`，`pages/admin.vue` 用 `definePageMeta({ layout: "admin" })`
   让整棵 `/admin` 子树共用后台外壳。

5. `Tag*` 由模块注册为全局自动导入，页面模板直接使用即可；需要显式导入时也指向
   同一个包入口：

   ```vue
   <TagPageShell title="用户管理">
     <TagStatStrip :items="items" />
   </TagPageShell>
   ```

   ```ts
   import { PageShell, StatStrip, DataPanel } from "@tagtag/ui";
   ```

6. 根节点用 `<UApp>` 包裹并注入中文 locale；`ssr: true` 与 Nitro node-server
   均为默认生产形态。
