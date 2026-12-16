# 架构说明

## 1. 分层

```
┌────────────────────────────────────────────┐
│ apps/admin · apps/nuxt · apps/docs          │
│   门户 / 后台页面 · Nuxt 集成示例 · 文档站    │
├────────────────────────────────────────────┤
│ @tagjs/ui   AppShell · 通用组件 · 令牌       │
├────────────────────────────────────────────┤
│ @tagjs/core 配置 · HTTP · 鉴权 · 菜单 ·      │
│              标签页 · 主题 · 路由工厂          │
└────────────────────────────────────────────┘
        ▲
   @tagjs/pro
```

依赖方向单向向下：页面依赖 UI 与 Core，UI 依赖 Core，Core 不依赖任何上层。Pro 作为可选的横向增强，不改变开源部分的 API。

## 2. 跨包消费与构建

每个库包同时提供 `development` 与 `import` 条件导出：开发期直接消费 `src`，构建产物消费 `dist`。

```json
{
  "exports": {
    ".": {
      "development": "./src/index.ts",
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  }
}
```

`@tagjs/ui` 依赖 `@nuxt/ui`，宿主只需要安装 `@tagjs/ui`。四个接入入口：

- `@tagjs/ui/vite`：包装 `@nuxt/ui/vite`，把 `Tag*` 解析器合并进 Nuxt UI 自带的组件自动导入实例，可选注入首屏主题脚本。
- `@tagjs/ui/vue-plugin`：再导出 `@nuxt/ui/vue-plugin`，安装图标与路由集成并默认注册 `v-permission`（颜色模式默认关闭，由主题 Store 接管）。
- `@tagjs/ui/nuxt`：Nuxt 4.1+ 官方模块，声明 `@nuxt/ui` 为模块依赖、注册 `Tag*`、生成运行时插件与首屏脚本。
- `@tagjs/ui`：单一样式入口（`exports["."].style` + 顶层 `style` 指向 `src/styles/entry.css`），内含 `tailwindcss`、`@nuxt/ui` 与组件库令牌；`@tagjs/ui/styles.css` 保留为显式子路径。

样式入口只需 `@import "@tagjs/ui";`，再 `@source` 应用自身源码；组件库类名由入口内的
`@source` 自行扫描。库产物在构建期把 `U*` 解析为 `@nuxt/ui/components/*.vue` 的显式导入，避免
生产环境回退为 `resolveComponent`。完整接入说明见 [`docs/UI-INTEGRATION.md`](./docs/UI-INTEGRATION.md)。

## 3. 运行时配置

`createTagTag()` 创建一个应用级运行时上下文（配置、HTTP 客户端、拦截器、消息总线、i18n、请求缓存、401 订阅、鉴权 / 菜单适配器与固定标签），`install(app)` 会把上下文 provide 给组件、并绑定到对应的 Pinia 实例；Pinia Store 通过 `useTagTag()` 取当前应用上下文，多实例 / SSR / 测试互不污染。`configureTagTag()`、`http`、`message` 等模块级 API 保留为「默认上下文」的兼容门面。

Nuxt 侧无需手写：`tagtag.appName`、`storagePrefix`、`colors`、`config` 与 `affix` 会在模块生成的运行时插件中组装为 `createTagTag({ config, affix, pinia })` 并安装。

## 4. 鉴权与路由

- `useAuthStore`：用户、角色、权限、`canAccessAdmin`、`hasPermission/hasRole`；登录 / 会话 / 登出协议由鉴权适配器提供（`createDemoAuthAdapter`、`httpAuthAdapter`，可在 `createTagTag({ auth })` 替换）。
- `useMenuStore`：菜单树与导航分组，支持 `ensureLoaded()` 从 `createTagTag({ menus })` 的适配器拉取，演示菜单迁至 `@tagjs/core/demo` 子入口。
- `createTagTagRouter()`：`createWebHistory` + 全局守卫。
  - 公共路由（`meta.public`）直接放行；
  - 非演示模式校验 token，调用 `ensureUser()`；
  - 管理区校验 `canAccessAdmin`；
  - `meta.permission` 逐条校验；
  - `afterEach` 写入页面标题，`routeLoading` 驱动顶栏进度。
- HTTP 层 401 统一触发 `onUnauthorized()`，清态并回登录页。

## 5. 外壳（AppShell）

`AppShell` 是可折叠侧栏 + 顶栏 + 标签页的容器，自身不关心数据来源，通过 props 接收。门户与后台共同的外壳装配（导航分组、激活判定、启动器、标签登记、用户菜单、搜索分组、侧栏存储键与历史键迁移）收敛在 `@tagjs/ui` 的 `useShellLayout()`，布局只声明差异（面包屑、面板快捷入口、顶部导航版式）；侧栏键统一为 `${storagePrefix}:shell:${scope}:sidebar-*`。

`AppShell` 通过 props 接收：

| Prop                             | 说明                             |
| -------------------------------- | -------------------------------- |
| `brand`                          | 品牌区（标题 / 副标题 / 跳转）   |
| `nav`                            | 导航分组与激活判定               |
| `sidebar`                        | 宽度 / 折叠态的持久化 key 与范围 |
| `tabs-scope`                     | 标签页作用域（admin / portal）   |
| `launcher`                       | 应用启动器数据与选择回调         |
| `user` / `search`                | 用户菜单与全局搜索分组           |
| `breadcrumb` / `footer` / `glow` | 面包屑、页脚、氛围光晕           |

布局由路由决定，页面只渲染内容，避免每页重复包裹外壳。

## 6. 双壳：门户与后台

同一个 `AppShell` 承载两种产品形态，差异集中在布局装配层的少量声明；具体的外壳与演示页面位于私有工作区包 `@tagjs/demo`，`apps/admin` 只保留路由 / 启动 / 环境配置，`apps/nuxt` 的页面与布局是对同一批组件的薄包装（不再复制页面代码）。

| 布局           | 菜单来源         | 标签作用域 | 形态                                                      |
| -------------- | ---------------- | ---------- | --------------------------------------------------------- |
| `PortalLayout` | `portalSections` | `portal`   | `split` 侧栏控制台 / `stack` 顶部导航门户，版式偏好持久化 |
| `AdminLayout`  | `adminSections`  | `admin`    | 固定侧栏 + 面包屑，管理区权限守卫                         |

菜单树统一经 `useMenuStore.setTrees(admin, portal)` 注入；接入后端后替换为登录后的菜单接口，布局与页面无需改动。门户与后台通过右上角、启动器与用户菜单互跳。

## 7. 通用组件层

`@tagjs/ui` 除外壳外还导出一层与业务无关的页面组件，Admin 与门户共用，避免每页重写表格、筛选与空态；列表页的取数 / 筛选草稿 / URL 同步 / 首屏取数 / 详情与删除选择由 `useListPage` 组合成一份声明（内部复用 `useServerTable` 与 `useSearchState`，`UsersPage` 已迁移）。组件与公开导出由 `packages/ui/src/components-manifest.ts` 单一真源声明，`pnpm gen:ui-entries` 生成根入口与 `entries/*`；`Tag*` 自动导入解析器与 Nuxt 模块直接读取该清单，不再正则解析源码：

| 组件                       | 用途                                       |
| -------------------------- | ------------------------------------------ |
| `PageShell` / `PageHeader` | 页面标题、说明、动作与页签                 |
| `PageTabs`                 | 下划线页签与角标                           |
| `ToolbarBand`              | 列表页统一的筛选 / 动作 / 刷新横带         |
| `DataPanel`                | 内容面板（表格 / 列表 / 时间线）           |
| `StatStrip`                | 指标条                                     |
| `TablePagination`          | 总数、区间与页码器                         |
| `EmptyState`               | 整页 / 行内空状态                          |
| `LoadingSkeleton`          | stats / table / cards / detail / list 骨架 |
| `KeyValueGrid`             | `Descriptions` 预设：详情字段栅格          |
| `Descriptions`             | schema 化描述列表（label/value/span/mono） |
| `ConfirmDialog`            | 统一二次确认                               |
| `StatusDot`                | 流程 / 任务状态点                          |

## 8. 主题引擎

主题不是构建期常量，而是运行时写入 `:root` 的 CSS 变量：

1. 由色相 / 饱和度生成 11 档 HSL 色板；
2. 写入 `--ui-color-primary-*` 与 `--ui-color-neutral-*`；
3. 联动 `--ui-primary`、`--ui-radius`、`--ui-font-scale`；
4. 切换 `html.dark` 处理明暗；`system` 模式监听 `prefers-color-scheme`；
5. 设置持久化到 `localStorage`（带存储前缀）。

Nuxt UI 的配色声明位于 `@layer theme`，未分层的行内变量天然优先，无需 `!important`。

## 9. 标签页

`useTagTabsStore` 维护每个作用域的有序标签：不可关闭的锚点页、最多 20 条、拖拽重排、持久化与显隐控制。布局在路由变化时 `add()`，标题变化时同步更新。

## 10. Pro 增强层

`@tagjs/pro` 为 MIT 免费开源增强层，不再承担收费或授权职责；当前以低代码通用拖拽设计器（表单设计器 + 运行态渲染器 + 流程设计器 + 流程运行态引擎）为主，作为可选横向能力叠加在 Core / UI 之上，不改变开源部分的 API。流程运行态引擎为纯函数实现，直接消费 `FlowSchemaV1`，实例快照可 JSON 持久化，不绑定后端或数据库。现有 `useLicenseStore` 仅保留为可选的功能开关与信息展示辅助，不作为商业授权校验。

## 11. 构建与发版

- `pnpm build`（`vp run -r build`）：各包 `vp build`（CLI 走 `node --check`）；
- `pnpm check`：`vp check` 统一类型与代码规范；
- 各库包 `files` 仅包含 `dist / src / README`；`exports` 同时提供 `development`（源码）与 `import`（产物）条件，宿主按环境自动选择；`@tagjs/core/demo` 单独承载演示菜单数据。
- 新增 / 调整 `@tagjs/ui` 公开导出：改 `components-manifest.ts` 后执行 `pnpm gen:ui-entries`。
