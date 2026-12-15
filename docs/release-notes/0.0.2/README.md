# 0.0.2

发布日期：2026-12-15 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/cli` 三包同步发布

本版本围绕「应用实例边界」与装配收敛：把模块级全局配置升级为可独立创建的应用运行时上下文，外壳与列表页的组合式下沉到 `@tagjs/ui`，演示应用抽成 admin / nuxt 共用的 `@tagjs/demo`，并让组件清单与导出契约回到唯一真源。

> **BREAKING**：本版本移除了部分公开导出并调整了默认根组件与存储键。虽然版本号按 `0.0.2` 发布，但升级前请先阅读下方「破坏性变更」与迁移指引。

## 破坏性变更

| 0.0.1 写法                                                        | 0.0.2 迁移方式                                                                                          |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `TAG_AFFIX`（`@tagjs/core`）                                      | 由应用声明 `createTagTag({ affix: { admin, portal } })`，或调用 `registerAffix(scope, tab)`             |
| `DEMO_ADMIN_MENU` / `DEMO_PORTAL_MENU`（`@tagjs/core` 主入口）    | 改从 `@tagjs/core/demo` 子入口导入                                                                      |
| `ADMIN_SIDEBAR_WIDTH_KEY` / `PORTAL_SIDEBAR_WIDTH_KEY` 等侧栏常量 | 移除常量；存储键统一为 `${storagePrefix}:shell:${scope}:sidebar-*`，首次读取自动迁移旧键                |
| 默认根组件 `UApp > RouterView`                                    | 默认根组件改为 `TagTagRoot`（`UApp` + 自动语言包 + `RouterView` + `MessageProvider`）；传 `root` 可覆盖 |
| 手动挂载 `<UApp><RouterView /></UApp>`                            | 需一并挂载 `<MessageProvider />`，否则 `message` 命令的 toast 不会展示                                  |
| `@tagjs/ui` 普通依赖 `tailwindcss` / `@nuxt/kit`                  | 改为可选 `peerDependencies`：Nuxt 入口与样式入口按需由宿主或 Nuxt 提供，Vite 宿主不再被强制安装         |

其余 `configureTagTag()`、`http`、`message`、`onUnauthorized()`、`useTagTagConfig()` 等模块级 API 保留为「默认上下文」兼容门面，行为不变。

## 新增

- `@tagjs/core` 新增 `createTagTag()` 应用运行时上下文：独立持有配置、HTTP 客户端、拦截器、消息总线、i18n、请求缓存、401 订阅集合、鉴权 / 菜单适配器与各外壳固定标签；`install` 时 provide 给组件并绑定 Pinia，多实例 / SSR / 测试互不污染。
- 新增 `createHttpClient()`：`http(path)` 与 `http.get/post/...` 共用拦截器、令牌注入与重试策略（默认仅幂等方法指数退避重试，401 支持多订阅）；`request()` 保留为兼容别名。
- 新增 `createPersistedState()`（校验、跨标签同步、损坏回落）与 `createRequestGate()`（序号 + `AbortController` 竞态闸门，`useRequest`、`useServerTable`、`useListPage` 共用）。
- 新增 `patchTagTagConfig()`：把配置补丁合并进当前生效的应用上下文（运行期更新品牌文案 / 页脚 / 标题后缀）。
- 新增鉴权适配器 `createDemoAuthAdapter()` / `httpAuthAdapter()`（默认 `/auth/*` 协议）与菜单适配器 `TagTagMenuAdapter`（`useMenuStore().ensureLoaded()`）。
- 新增 `@tagjs/core/demo` 子入口承载演示菜单数据。
- `@tagjs/ui` 新增 `useShellLayout()`（门户 / 后台共用的导航分组、激活判定、启动器、标签登记、用户菜单、搜索分组与侧栏键管理）与 `useListPage()`（服务端表格 + 筛选草稿 / 已应用 + URL 同步 + 首屏取数 + 详情 / 删除选择一体化）。
- `@tagjs/ui` 新增内置根组件 `TagTagRoot`；`@tagjs/ui/vue` 新增 `createTagTagApp()`，一次装配应用上下文、Pinia、主题 Store、UI 插件与路由，并支持注入自定义 `router`、返回 `pinia` / `router`。
- `@tagjs/cli` 重写为 `blank` / `vue` / `nuxt` 三模板，支持当前目录、嵌套目录与 `@scope/name` 初始化；`doctor` 支持指定目录与 JSON 输出，新增入口文件、Node 引擎与 `@tagjs/*` 实际安装版本检查。

## 改进

- 外壳装配统一：`apps/admin` / `apps/nuxt` 布局与 `packages/demo` 的 `AdminShell` / `PortalShell` 共用 `useShellLayout`，侧栏存储键统一并自动迁移旧键。
- 持久化统一走 `createPersistedState`（主题、标签页、门户版式、门户收藏与已读公告），品牌配置改走 `readStorage` / `writeStorage`。
- `setUiLocale` 同时切换 `@tagjs/ui` 文案与 `@tagjs/core` 的 i18n 语言；内置根组件自动映射 Nuxt UI 语言包。
- 组件与公开导出由 `packages/ui/src/components-manifest.ts` 单一真源声明，`pnpm gen:ui-entries` 生成根入口与 8 个子入口；`Tag*` 自动导入解析器与 `@tagjs/ui/nuxt` 直接读取清单，不再正则解析源码。
- 新增私有工作区包 `@tagjs/demo` 承载演示页面、画廊、portal 组件、stores、品牌与外壳；`apps/nuxt` 页面改为薄包装，删除约 5000 行重复代码。
- Nuxt 模块以 `createTagTag` 创建并安装应用上下文；`theme-boot` 默认前缀与 core 对齐为 `tagtag`。
- 请求竞态与类型细节清理：`Chart` 的 ECharts 扩展模块类型、`DataTableToolbar` 测试挂载类型修复。

## 修复

- 品牌设置运行期不生效：设置页修改标题 / 副标题 / 页脚后立即反映到外壳，并在刷新后保留（`patchTagTagConfig()` + 上下文配置读取）。
- Nuxt 模块生成插件补回 `configureTagTag(runtimeConfig)`，自动导入的 `useTagTagConfig()` 与上下文读到同一份配置。
- CLI 的 Nuxt 模板根组件补齐 `zh_cn` 语言包与 `MessageProvider`，生成的布局可使用 `useTagTagConfig()` 读取配置。

## 文档

- `ARCHITECTURE.md`、`docs/UI-INTEGRATION.md`、`docs/BUILD-AND-BOOTSTRAP.md` 与各包 README 同步到应用上下文、适配器、`@tagjs/demo` 与新组合式；`docs/UI-INTEGRATION.md` 新增「列表页一体化（useListPage）」说明。
- 文档站同步 Vue / Nuxt 接入示例、架构与主题页、国际化根组件示例，新增更新日志页与 Cloudflare Workers 部署文档。
- `docs/release-notes/0.0.2/` 归档本版本变更说明。

## 发布校验

- `pnpm check`（0 errors）、`pnpm test`（`@tagjs/core` 87 / `@tagjs/ui` 668 / `@tagjs/cli` 30）、`pnpm --filter @tagjs/ui test:coverage`、`pnpm docs:check` 通过。
- `pnpm build:libs`、`pnpm build:admin`、`pnpm build:docs`、Nuxt 示例构建与 `nuxt typecheck` 通过。
- `pnpm verify:pack`（publint / arethetypeswrong / tarball 校验）、`pnpm verify:size`、`pnpm install --frozen-lockfile` 通过。
- `pnpm test:e2e` 的 Chromium 套件 15/15 通过。
- 三包 tarball：`@tagjs/core@0.0.2`、`@tagjs/ui@0.0.2`（`peerDependencies["@tagjs/core"] = "^0.0.2"`）、`@tagjs/cli@0.0.2`。
