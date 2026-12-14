# TAGTAG UI × Nuxt 集成示例

真实 Nuxt 应用中的完整集成示例，包含两套页面：

- **管理后台**（`/admin/*`）：把 `apps/admin` 的后台功能原样迁移到 Nuxt 文件路由，
  使用 `@tagtag/core` 的 Pinia Store、`@tagtag/ui` 的 `AppShell` 与业务组件，
  覆盖登录、看板、用户、角色、组织、菜单、设置、插件与组件画廊。
- **集成演示**（`/integration`）：最小页面，用于验证 Nuxt 集成是否正常挂载。

构建产物是纯静态文件（`ssr: false` + `nitro.preset: "static"`），输出到
`.output/public`，可托管在任意静态站点 / CDN / 对象存储，不需要 Node 运行时。
首屏由浏览器执行 JavaScript 后渲染，深层链接依赖宿主的 SPA 回退（`index.html` / `200.html`）。

## 为什么是 Nuxt 4 而不是 Nuxt 3

`@tagtag/ui/nuxt` 以 `@nuxt/ui` v4 为模块依赖，而 `@nuxt/ui` v4 要求
**Nuxt >= 4.1.0**。本模块声明了同样的兼容范围，Nuxt 3 不在受支持范围内。

## 启动

```bash
pnpm install
pnpm --filter @tagtag/nuxt-example dev      # 开发服务器
pnpm --filter @tagtag/nuxt-example build    # 生成静态产物 .output/public
pnpm --filter @tagtag/nuxt-example preview  # 本地预览静态产物
```

构建后验证静态产物与后台：

```bash
ls .output/public                            # index.html / 200.html / 404.html / _nuxt
npx serve .output/public                     # 或任意静态服务器
```

登录页为 `/login`。演示模式默认账号为 `admin / admin123`，也可直接点「演示账号快速进入」。
登出后返回登录页；演示模式不会访问真实后端。

## 部署到 Cloudflare Pages

在 Pages 里连接本仓库（根目录填仓库根，不要填 `apps/nuxt`，否则 pnpm workspace 装不全）：

| 配置项       | 值                                                                |
| ------------ | ----------------------------------------------------------------- |
| 构建命令     | `pnpm run build:libs && pnpm --filter @tagtag/nuxt-example build` |
| 构建输出目录 | `apps/nuxt/.output/public`                                        |
| 环境变量     | `NODE_VERSION=22.22.3`                                            |

`public/_redirects` 会随构建复制到产物根目录，提供 SPA 深链回退。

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
│     ├─ integration.vue   # 集成演示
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

6. 根节点用 `<UApp>` 包裹并注入中文 locale；生产形态是纯静态 SPA
   （`ssr: false` + `nitro.preset: "static"`）。部署时用 `public/_redirects`
   把未命中的路径重写到 `index.html`（本仓库该文件已包含 `/* /index.html 200`）。
