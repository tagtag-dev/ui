# TAGTAG UI × Nuxt 集成示例

真实 Nuxt 应用中的完整集成示例，包含三套页面：

- **管理后台**（`/admin/*`）：与 `apps/admin` 共用 `@tagjs/demo` 的页面与外壳（基于
  `@tagjs/core` Store 与 `@tagjs/ui` 组件），Nuxt 侧只保留文件路由与薄包装，
  覆盖登录、看板、用户、角色、组织、菜单、设置与组件画廊。菜单新增 / 编辑页内置
  图标选择器，支持分组浏览、搜索与自定义 `i-lucide-*` 图标名。
- **门户工作台**（`/portal/*`）：共用 `PortalShell` 与门户页面，覆盖工作台、任务中心、
  应用中心、我的申请与公告，并与后台互相跳转。
- **集成演示**（`/integration`）：最小页面，用于验证 Nuxt 集成是否正常挂载。

构建产物是纯静态文件（`ssr: false` + `nitro.preset: "static"`），输出到
`.output/public`，可托管在任意静态站点 / CDN / 对象存储，不需要 Node 运行时。
首屏由浏览器执行 JavaScript 后渲染，深层链接依赖宿主的 SPA 回退（`index.html` / `200.html`）。

## 为什么是 Nuxt 4 而不是 Nuxt 3

`@tagjs/ui/nuxt` 以 `@nuxt/ui` v4 为模块依赖，而 `@nuxt/ui` v4 要求
**Nuxt >= 4.1.0**。本模块声明了同样的兼容范围，Nuxt 3 不在受支持范围内。

## 启动

```bash
pnpm install
pnpm --filter @tagjs/nuxt-example dev      # 开发服务器
pnpm --filter @tagjs/nuxt-example build    # 生成静态产物 .output/public
pnpm --filter @tagjs/nuxt-example preview  # 本地预览静态产物
```

构建后验证静态产物与后台：

```bash
ls .output/public                            # index.html / 200.html / 404.html / _nuxt
npx serve .output/public                     # 或任意静态服务器
```

登录页为 `/login`。演示模式默认账号为 `admin / admin123`，也可直接点「演示账号快速进入」。
登出后返回登录页；演示模式不会访问真实后端。

## 部署到 Cloudflare

新版控制台按「Worker + 静态资源」部署（旧的 Pages 项目同样可用）。连接本仓库时根目录填仓库根，不要填 `apps/nuxt`，否则 pnpm workspace 装不全：

| 配置项       | 值                                                               |
| ------------ | ---------------------------------------------------------------- |
| 构建命令     | `pnpm run build:libs && pnpm --filter @tagjs/nuxt-example build` |
| 部署命令     | `npx wrangler deploy -c apps/nuxt/wrangler.jsonc`                |
| 构建输出目录 | `apps/nuxt/.output/public`                                       |
| 环境变量     | `NODE_VERSION=22.22.3`                                           |

SPA 深链回退由 `apps/nuxt/wrangler.jsonc` 的 `assets.not_found_handling: "single-page-application"` 提供，仓库不再依赖 `public/_redirects`。

## 目录结构

```text
apps/nuxt/
├─ nuxt.config.ts          # @pinia/nuxt + @tagjs/ui/nuxt（@nuxt/ui、Tag* 自动导入、首屏脚本、affix）
│                          # build.transpile: ["@tagjs/demo"]（共享工作区包以源码消费）
├─ app/
│  ├─ app.vue              # UApp(zh_cn) + NuxtLayout + NuxtPage + MessageProvider
│  ├─ assets/main.css      # 一条 @import "@tagjs/ui/styles.css"
│  ├─ plugins/tagtag.ts    # 品牌覆盖 / 演示菜单（@tagjs/core/demo）/ ensureUser / 401
│  ├─ middleware/auth.global.ts
│  ├─ layouts/admin.vue    # 薄包装：AdminShell（@tagjs/demo）包 <slot />
│  ├─ layouts/portal.vue   # 薄包装：PortalShell（@tagjs/demo）包 <slot />
│  ├─ config/              # 应用环境配置（env / app）
│  └─ pages/
│     ├─ index.vue         # → /admin/dashboard
│     ├─ login.vue         # LoginPage（@tagjs/demo），版本号由 runtimeConfig 注入
│     ├─ integration.vue   # 集成演示
│     ├─ admin/            # 每页 definePageMeta({ layout: "admin" }) + @tagjs/demo 页面薄包装
│     │  ├─ index.vue      # → /admin/dashboard
│     │  ├─ dashboard.vue  profile.vue  settings.vue
│     │  ├─ users/         index.vue  new.vue  [id]/index.vue  [id]/edit.vue
│     │  ├─ roles/         index.vue  new.vue  [key]/edit.vue
│     │  ├─ departments/   index.vue  new.vue  [id]/edit.vue
│     │  ├─ menus/         index.vue  new.vue  [id]/edit.vue
│     │  └─ components/[category].vue
│     └─ portal/           # 每页 definePageMeta({ layout: "portal" }) + 门户页面薄包装
│        ├─ index.vue
│        ├─ tasks/         index.vue  [id].vue
│        ├─ apps/          index.vue  [id].vue
│        ├─ instances/     index.vue  [id].vue
│        └─ announcements/ index.vue  [id].vue
└─ error.vue               # 404

新增、编辑与查看详情均为独立路由页面，只有删除确认、邀请成员、发起申请等少量信息交互使用弹框或抽屉。

页面、外壳、画廊、演示数据与状态统一位于工作区包 `packages/demo`（`@tagjs/demo`），
`apps/admin` 与 `apps/nuxt` 共用同一份实现；Nuxt 侧只保留文件路由、薄包装与业务插件。
```

## 接入要点

1. 注册模块。`@tagjs/ui/nuxt` 会以 `colorMode: false` 安装 `@nuxt/ui`，并注册
   `Tag*` 自动导入、运行时插件与首屏主题脚本；后台 Store 依赖 Pinia，所以保留
   `@pinia/nuxt`：

   ```ts
   export default defineNuxtConfig({
     modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"],
     tagtag: {
       appName: APP_NAME,
       storagePrefix: APP_STORAGE_PREFIX,
       colors: { primary: APP_ENV.primary, neutral: APP_ENV.neutral },
       // 业务字段一次声明，写入 createTagTag 应用上下文
       config: resolveAppConfig(APP_ENV),
       // 各外壳固定标签由应用声明，核心不内置具体页面
       affix: {
         admin: { path: "/admin/dashboard", title: "数据看板", icon: "i-lucide-layout-dashboard" },
         portal: { path: "/portal", title: "工作台", icon: "i-lucide-layout-dashboard" },
       },
     },
     // 共享演示包是源码形式的工作区包，需要 Nuxt 构建器编译其中的 .vue
     build: { transpile: ["@tagjs/demo"] },
     css: ["~/assets/main.css"],
   });
   ```

   不需要再添加 `@nuxt/ui`；`@tagjs/demo` 因以源码消费才需要列入 `build.transpile`。

2. `assets/main.css` 用一条入口引入 Tailwind、Nuxt UI 与组件库令牌，再用 `@source`
   让 Tailwind 扫描自身页面，避免重复引入：

   ```css
   @import "@tagjs/ui/styles.css";

   @source "../layouts/**/*.vue";
   @source "../pages/**/*.vue";
   ```

3. 业务插件只补应用自身装配：运行时上下文（`createTagTag`）、`v-permission`、
   主题 Store 与首屏脚本已由模块完成，这里不再重复注册（实际实现见
   `app/plugins/tagtag.ts`）：

   ```ts
   import { cloneMenuTree, useAuthStore, useMenuStore } from "@tagjs/core";
   import { DEMO_ADMIN_MENU } from "@tagjs/core/demo";

   export default defineNuxtPlugin(async (nuxtApp) => {
     if (APP_ENV.demo) {
       useMenuStore(nuxtApp.$pinia).setTrees(cloneMenuTree(DEMO_ADMIN_MENU), []);
       await useAuthStore(nuxtApp.$pinia).ensureUser();
     }
   });
   ```

4. 路由守卫与布局：`middleware/auth.global.ts` 负责登录校验；`layouts/admin.vue`
   只把页面出口交给 `@tagjs/demo` 的 `AdminShell`，`pages/admin/*.vue` 用
   `definePageMeta({ layout: "admin" })` 让整棵 `/admin` 子树共用后台外壳。

5. `Tag*` 由模块注册为全局自动导入，页面模板直接使用即可；需要显式导入时也指向
   同一个包入口：

   ```vue
   <TagPageShell title="用户管理">
     <TagStatStrip :items="items" />
   </TagPageShell>
   ```

   ```ts
   import { PageShell, StatStrip, DataPanel } from "@tagjs/ui";
   ```

6. 根节点用 `<UApp :locale="zh_cn">` 包裹并挂载一次 `<MessageProvider />`；生产形态是纯静态 SPA
   （`ssr: false` + `nitro.preset: "static"`）。部署时由 `wrangler.jsonc` 的
   `assets.not_found_handling` 把未命中的路径重写到 `index.html`；只有切回旧版 Pages 才需要 `public/_redirects`。
