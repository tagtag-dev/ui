# TagTag Framework 组件补齐路线图

> 目标：把 TagTag 从「一套好看的外壳 + 一组零散组件」升级为「对标主流开源后台框架的通用组件体系」。
> 核心约束：**所有组件必须业务无关、可被任何 Vue 3 + Nuxt UI 项目复用**，不做 BPM 专属封装。
>
> 注：§1「现状盘点」为立项时基线，Phase 1 / Phase 2 的完成情况以 §5 的进度说明为准。

## 1. 现状盘点

### 1.1 已有能力

| 层       | 已有                                                                                                                                                             | 说明                                                                                                                                        |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 外壳     | `AppShell` / `AppLauncher` / `ShellNavList` / `ShellSearchPanel` / `ShellUserMenu` / `TabsBar` / `NotificationBell` / `ThemeSettingsButton`                      | 门户与后台双壳共用，完成度高，是本项目最强项                                                                                                |
| 页面骨架 | `PageShell` / `PageHeader` / `PageTabs` / `ToolbarBand` / `DataPanel` / `StatStrip` / `KeyValueGrid`                                                             | 偏「页面拼装」，不是可组合的通用基元                                                                                                        |
| 状态     | `EmptyState` / `LoadingSkeleton` / `StatusDot` / `ConfirmDialog` / `TablePagination`                                                                             | 覆盖空态/加载/确认，但缺少错误态、抽屉、通知                                                                                                |
| 运行时   | 配置 / HTTP / 鉴权 / 菜单 / 标签页 / 主题 / 路由工厂                                                                                                             | Store 与路由完成度高                                                                                                                        |
| 横向     | `@tagjs/pro`（免费开源增强，低代码通用拖拽）/ `@tagjs/cli`（init 三模板：blank / vue / nuxt，example 按需拉取完整示例，交互选择，doctor，自动安装与 git 初始化） | pro 表单设计器、运行态渲染器、流程设计器与流程运行态引擎已落地（支持驳回回退、画布联动与实例持久化；17 个内置表单物料）；cli 已可用并有测试 |

### 1.2 一句话结论

> **底层原语（ReKa UI / Nuxt UI）已经具备，表格 / 表单 / 弹层的高阶封装也已落地**。
> 剩余差距主要是 Pro 增强组件（低代码通用拖拽等）、行业模板与 i18n 全量推广（基础已落地）；单测、E2E、视觉回归与文档站已就位。

## 2. 对标结论（主流开源后台）

对标对象：Ant Design Pro、Arco Design Pro、vue-vben-admin、SoybeanAdmin、Fantastic Admin、Nuxt UI 生态。

| 能力块                   | 主流框架的做法                                                                                                    | TagTag 现状                                                                                                                                                                                 | 差距等级 |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 高级表格                 | ProTable / VbenTable / SoyTable：列配置、排序、筛选、列显隐、密度、行选择、批量操作、树表、可编辑、虚拟滚动、导出 | `DataTable` 已覆盖列配置、排序、显隐、密度、选择、树表、展开、编辑、虚拟滚动、导出、固定列、全屏、服务端联动                                                                                | 低       |
| 表单体系                 | ProForm / VbenForm：schema 驱动、动态字段、校验适配器、远程选项、联动                                             | `Form` / `FormDialog` / `SearchForm` / `SchemaForm` 已落地（schema 驱动、条件显隐、远程选项、radio/slider/tags/rating 等控件），`useForm` 已支持 Standard Schema（zod / valibot / arktype） | 低-中    |
| 查询筛选                 | SearchForm / QueryFilter：折叠、重置、提交、与表格联动                                                            | `SearchForm` 已落地（折叠、重置、提交、响应式栅格；与表格通过事件解耦）                                                                                                                     | 低       |
| 弹层反馈                 | Modal/Drawer/Popconfirm/Toast/Notification/Result 全套                                                            | `Dialog` / `Drawer` / `Popconfirm` / `Alert` / `Result` / `LoadingOverlay` / `ErrorBoundary` 已落地；全局消息由 `MessageProvider` + `message` 提供                                          | 低       |
| 多标签缓存               | `<KeepAlive>` + 路由缓存键 + 刷新当前页                                                                           | 已落地（`meta.keepAlive` + 关标签淘汰 + 滚动恢复 + 刷新重挂）                                                                                                                               | 已具备   |
| 权限指令                 | `v-permission` / `<Can>` / 路由 meta 类型增强                                                                     | 已落地（`usePermission` / `v-permission` / `<Can>` / `meta.permission`、`meta.roles`）                                                                                                      | 已具备   |
| 树 / 组织架构            | Tree：异步加载、勾选、拖拽、搜索                                                                                  | `DataTable` 树表 + 展开行已承接部门 / 角色页，Tree 已补齐搜索、勾选、异步加载与拖拽排序（前/内/后落点、`canDrop` 守卫）                                                                     | 低       |
| 图表                     | 统一 ECharts 封装 + 主题联动 + 自适应                                                                             | `Chart`（`@tagjs/ui/chart`，ECharts 可选 peer、暗色/语义色主题、自适应、懒加载、加载/空/错误态）已落地                                                                                      | 低       |
| 上传                     | Upload：图片/文件/拖拽/粘贴/裁剪/进度                                                                             | `FileUpload`（数量 / 大小约束、统一错误提示）已落地，拖拽、粘贴、上传进度、失败重试与图片 Canvas 裁剪（确认提交 / 取消恢复旧值）均已落地                                                    | 低       |
| 步骤 / 时间线 / 描述列表 | Steps / Timeline / Descriptions（schema 化）                                                                      | `Descriptions` 已 schema 化，`KeyValueGrid` 为其轻量预设；`Steps` / `Timeline` 已落地                                                                                                       | 低       |
| 国际化                   | i18n + 语言切换 + 日期/数字格式化                                                                                 | core `createI18n` + Intl formatters；组件文案统一走 `uiConfig` / `configureUi`，宿主可覆盖语言包                                                                                            | 低       |
| 请求/缓存层              | TanStack Query / useRequest / 拦截器 / 取消 / Mock                                                                | `useRequest`（TTL 缓存、取消、`mutate`）、拦截器链、指数退避重试、`useServerTable` 与 `createMockAdapter`（方法/路径规则、once、延迟、401 与拦截器复用）已落地                              | 低       |
| 布局基元                 | SplitPane / Stack / Grid / Affix / Anchor / Watermark / ScrollArea                                                | `SplitPane` / `Stack` / `Grid` / `Affix` / `Anchor` / `Watermark` / `ScrollArea` / `BackTop` 均已落地                                                                                       | 已具备   |
| 异常页                   | 403 / 404 / 500 / Result                                                                                          | `Result` 覆盖成功/失败/警告/403/404/500/空态；应用内 404 复用                                                                                                                               | 低       |
| 工程化                   | Storybook、单测、E2E、Changesets、CI、组件文档站                                                                  | Vitest UI 132 个文件 / 910 例（分支覆盖 82.0%+）、Playwright E2E（Chromium + WebKit）、macOS 视觉基线 CI、Cloudflare 三站部署、发布包校验；Storybook 未启用                                 | 低-中    |

## 3. 泛用性组件契约（最重要）

> 每个进入 `@tagjs/ui` 的组件，必须逐条通过下面的检查。评审时按此打勾，不达标不进主干。

| 编号 | 契约           | 具体要求                                                                                                         |
| ---- | -------------- | ---------------------------------------------------------------------------------------------------------------- |
| G1   | 零业务耦合     | 不 import 任何 store/API/路由；数据 props 进、事件 out。业务页只在外面拼装。                                     |
| G2   | 受控 + 非受控  | 支持 `v-model` 受控，也支持 `defaultValue/defaultOpen` 非受控；两种模式都能单独工作。                            |
| G3   | 逻辑与视图分离 | 复杂组件拆成 headless composable（`useDataTable`、`useForm`）+ 展示组件，composable 可独立单测。                 |
| G4   | 插槽全覆盖     | 至少提供 `default` + `header/footer/actions`，数据组件再加 `cell/row/empty/loading/error`，不得只靠 props 渲染。 |
| G5   | 泛型与类型完整 | 表格列、表单字段、树节点用 TS 泛型；`defineProps/defineEmits/defineSlots` 全类型导出。                           |
| G6   | 三态显式       | `loading / empty / error` 有默认实现，且都能被插槽或 props 覆盖。                                                |
| G7   | 令牌化         | 只用 `--ui-*` 变量与语义类（`text-muted`、`bg-elevated`），禁止写死颜色；暗色自动适配。                          |
| G8   | 尺寸/变体统一  | `size: sm                                                                                                        | md  | lg`、`variant`、`tone` 命名与 Nuxt UI 对齐，跨组件一致。 |
| G9   | 持久化可注入   | localStorage 键必须由 `storageKey/prefix` 注入，或走统一 storage adapter，组件不自造全局键。                     |
| G10  | i18n-ready     | 组件内不硬编码中文；文案走 props 或 locale；日期/数字/金额走统一 formatter。                                     |
| G11  | 可访问性       | 键盘可达、焦点管理、ARIA 完整；交互原语优先复用 ReKa UI，不手写 dialog/menu 语义。                               |
| G12  | 可覆盖可扩展   | 提供 `ui` class 覆盖点（对齐 Nuxt UI 的 `ui` prop）与事件钩子，使用者不改源码即可定制。                          |
| G13  | 文档与用例     | 每个组件配套 Story/示例 + 至少一条单测；公开 API 遵循 semver。                                                   |

> 判断标准：**把它复制到一个完全无关的项目（例如纯官网后台）里，能否直接工作？** 不能，就说明耦合了。

## 4. 缺口清单与优先级

优先级：**P0 = 没有它业务页就继续复制粘贴**；P1 = 明显提升效率与一致性；P2 = 生态与锦上添花。

### 4.1 P0 反馈 / 弹层层（`ui/feedback`）

| 组件                        | 对标                         | 泛用性要点                                                                                 |
| --------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| `Message` / `notify()` 服务 | Ant Message、Nuxt `useToast` | 可在组件外调用；类型 success/error/warning/info；自动挂到 `UApp` 的 Toaster；不依赖 store  |
| `Notification` 服务         | Ant Notification             | 带标题/描述/时长/操作；与 `NotificationBell` 共用数据形状                                  |
| `Dialog`（通用）            | Ant Modal                    | 受控/非受控、`loading`、`confirm/cancel` 异步、`beforeClose` 钩子；不写死按钮文案（props） |
| `Drawer`（通用）            | Ant Drawer、VbenDrawer       | side/direction、尺寸、`form` 场景插槽、`#footer` 异步提交                                  |
| `Popconfirm`                | Ant Popconfirm               | 轻量二次确认，替代到处 `UModal`                                                            |
| `Alert` / `Banner`          | Ant Alert                    | tone + 可关闭 + 图标 + 操作插槽（把 app 的 `FlashBanner` 下沉为通用件）                    |
| `Result`                    | Ant Result                   | success/error/warning/403/404/500 + 主次操作；异常页复用                                   |
| `LoadingOverlay` / `Spin`   | Ant Spin                     | 局部遮罩加载，不阻断布局                                                                   |
| `ErrorBoundary`             | Vue `onErrorCaptured`        | 捕获子树异常，展示 `Result`，可上报（Sentry 适配点）                                       |
| `Progress`                  | Ant Progress                 | 线/环、状态色、百分比                                                                      |

### 4.2 P0 表单体系（`ui/form`）

| 组件                                         | 对标                | 泛用性要点                                                                      |
| -------------------------------------------- | ------------------- | ------------------------------------------------------------------------------- |
| `Form` + `FormItem`                          | Ant Form、VbenForm  | 支持「schema 驱动」与「插槽手写」两种用法；label/required/help/error 统一       |
| `useForm`                                    | Vben useVbenForm    | 值/校验/重置/脏检查；校验适配器可插拔（zod / valibot / 自定义）                 |
| `FormDialog` / `FormDrawer`                  | ProForm 弹窗        | 表单 + 弹层 + 提交 loading + 成功回调，消灭每页重复的 `draft/error/open` 三件套 |
| `SearchForm` / `QueryFilter`                 | Ant ProTable 查询区 | 可折叠、重置、提交、字段栅格；与表格通过回调解耦                                |
| `Field` 注册表                               | Nuxt UI + 业务字段  | `type: input                                                                    | select | date | ...` 到具体控件的映射，允许宿主注册自定义字段 |
| `RemoteSelect` / `DictSelect`                | 通用                | options 支持异步 loader、缓存、防抖、回填 label；不绑定具体 API                 |
| `Upload`                                     | Ant Upload          | 图片/文件/拖拽/粘贴/进度/失败重试；上传函数由宿主注入                           |
| `AmountInput` / `NumberRange` / `PhoneInput` | 通用                | 格式化与校验内置，但格式化规则可覆盖                                            |

### 4.3 P0 高级表格（`ui/table`）

| 能力              | 对标              | 泛用性要点                                                   |
| ----------------- | ----------------- | ------------------------------------------------------------ |
| `DataTable` 基础  | Ant Table、UTable | columns schema + `#cell` 插槽；受控排序/筛选/分页            |
| 工具栏与列设置    | ProTable          | 列显隐、密度、全屏、刷新、导出；配置可持久化（键由外部注入） |
| 行选择 + 批量操作 | ProTable          | `rowSelection` 受控，批量操作插槽                            |
| 三态与错误重试    | 通用              | `loading/empty/error` 默认实现 + 插槽                        |
| 树表 / 展开行     | ProTable          | `children` 或 `expandable`，与树组件共享展开逻辑             |
| 可编辑单元格      | ProTable          | 行内编辑受控，校验回调外置                                   |
| 虚拟滚动          | vxe-table         | 大数据量可选启用，不改列 API                                 |
| 导出              | ProTable          | CSV/Excel 适配器注入，组件不直接依赖 xlsx                    |

> `TablePagination` 保留，但从「表格专用」提升为通用 `Pagination`（表格、列表、卡片都能用）。

### 4.4 P0 工程能力（不是组件，但主流都有）

| 能力             | 说明                                                                                                     |
| ---------------- | -------------------------------------------------------------------------------------------------------- |
| 多标签 KeepAlive | 路由 `meta.keepAlive` + `include` 缓存键 + 「刷新当前页」+ 最大缓存数；与 `useTagTabsStore` 打通         |
| 权限             | `usePermission()` + `<Can>` + `v-permission` 指令 + `RouteMeta` 类型增强，模板不再手写 `v-if`            |
| i18n             | 接入 `@nuxt/ui/locale` 与自建 messages；`useLocale`、`t()`、日期/数字/货币 formatter；组件文案外置       |
| 请求层增强       | 拦截器、错误归一化、取消/去重、重试、401 刷新队列、Mock 适配器                                           |
| 数据缓存         | `useRequest`（或接 TanStack Query）：loading/error/refresh/轮询/依赖刷新                                 |
| 通知中心         | `useNotificationStore` 接 `NotificationBell`，替代组件内置假数据                                         |
| 测试基建         | vitest + @vue/test-utils + happy-dom；composable 与组件各一组基线测试                                    |
| 发布工程         | Changesets、GitHub Actions（check/build/test/publish）、npm provenance、组件文档站（VitePress/Histoire） |

### 4.5 P1 数据展示（`ui/data`）

`Tree`（异步/勾选/拖拽/搜索）、`Descriptions`（schema 化，替代静态 `KeyValueGrid`）、`Timeline`、`Steps`、`List`/`VirtualList`、`Statistic`/`CountTo`、`Chart`（ECharts 适配器 + 主题联动）、`JsonViewer`、`QrCode`、`Image`/`ImagePreview`/`AvatarGroup`、`Calendar`、`Kanban`（P2）。

### 4.6 P1 布局与导航（`ui/layout`、`ui/nav`）

`SplitPane`（复用现有 `useResizablePanel`）、`Stack`/`Grid`/`Center`/`AspectRatio` 响应式基元、`ScrollArea`、`Watermark`、`Affix`/`BackTop`、`Breadcrumb`（通用件，外壳不再内联）、`Steps`、`Anchor`、`CommandPalette`（从外壳解耦）、`NavMenu`（从 `ShellNavList` 抽出通用垂直/折叠菜单）、`AuthLayout`（登录/注册/找回/OTP 通用壳）。

### 4.7 P2 生态

以下方向经评估明确不作为目标、不再排期：富文本 / 代码编辑器、Map 适配、Pro 行业模板、主题市场；`Cropper`、`DiffViewer`、`Tour` 已落地。

## 5. 分阶段路线图

### Phase 1 · 基座（建议 2–3 周，P0）

> 实施进度（2026-12-10）：`Message`、`Dialog`、`Drawer`、`Popconfirm`、`Alert`、`ConfirmDialog`、`Result`、`LoadingOverlay`、`ErrorBoundary`、`Form`、`FormItem`、`FormDialog`、`SearchForm`、`DataTable`（schema 列 + 工具栏 + 三态 + 行选择 + 分页 + 列显隐 + 密度 + CSV 导出 + 排序 + 固定列 + 全屏 + 本地持久化 + 树表 + 展开行 + 单元格内联编辑 + 虚拟滚动）、`Breadcrumb`、`SplitPane`、`useForm`（Standard Schema / zod 兼容，无渲染状态 + 校验 + 脏检查 + 提交生命周期）、权限体系（`v-permission` / `<Can>` / `usePermission` / 路由 `meta.permission`、`meta.roles` 类型增强）与多标签 KeepAlive（路由 `meta.keepAlive` + `KeepAlive :include` 与 `useTagTabsStore` 打通、关标签即淘汰缓存、切回恢复滚动位置、刷新当前页重挂实例）已落地，全部按 `tagtag-ui-wrapper` 规范（`resolveUi` + `ui` / `class`）封装；`ShellDesktopSidebarHeader` 的内联面包屑已换成通用 `Breadcrumb`；`UsersPage`、`RolesPage`、`DepartmentsPage` 均已统一为「SearchForm 查询 + DataTable 列表 + FormDialog 编辑 + ConfirmDialog 删除」页面模板（部门页用树表、角色页用展开行，无手写 `<table>`）；`UsersPage` 已打通「新增表单弹窗 → 二次确认 → toast」闭环，应用内 8 处裸 `UModal` 已迁移到 `Dialog`；`pnpm check`、`@tagjs/ui` 构建与 `@tagjs/admin` 生产构建均通过，WebKit 实测 KeepAlive 缓存/滚动/关标签淘汰、树表展开与空详情行收敛、展开行内容、虚拟滚动可视区渲染与滚动换窗、单元格编辑提交/取消、部门/角色新增编辑删除闭环与筛选均符合预期。测试基建已落地：`vp test`（Vitest 5）跑通 `packages/core` 的权限判定与 `useForm`（14 例）、`packages/ui` 的 `resolveUi`（5 例），共 19 例全绿；根脚本 `pnpm test` 递归各包。Phase 1 收官。

交付：

1. `Message/Notification` 服务、`Dialog`、`Drawer`、`Popconfirm`、`Alert`、`Result`、`LoadingOverlay`、`ErrorBoundary`。
2. `Form` + `FormItem` + `useForm`（zod 适配器）、`FormDialog`、`SearchForm`、`Field` 注册表。
3. `DataTable` v1（schema 列 + 工具栏 + 行选择 + 三态 + 分页）。
4. `SplitPane`、通用 `Pagination`、`Breadcrumb`。
5. 多标签 KeepAlive + `usePermission` / `v-permission` / `<Can>`。
6. 测试基建（Vitest 5，`vp test`）：权限判定、`useForm`、`resolveUi`、组件配置、CSV 导出、表单字段、展示组件、声明式表单条件/校验、布局间距、请求缓存、通知中心与相对时间、请求重试与退避、拦截器管理、描述列表类名映射、i18n 纯函数与 Intl 格式化、服务端表格控制器、手机号纯函数与字典注册表共 141 例；组件级 Story 与 DOM 单测列入 Phase 2。

验收：

- 用户/角色/部门三个页面改为「DataTable + FormDialog」，页面代码量下降 ≥40%，无手写 `<table>` 与手写 `draft/error`。
- 任一组件可脱离 admin 应用，在空白 Vite 项目中渲染。

### Phase 2 · 生产力（建议 3–4 周，P0 收尾 + P1）

1. `DataTable` v2 已落地（列设置 / 密度 / 全屏 / 导出 / 树表 / 展开 / 可编辑 / 虚拟滚动 / 固定列 / 持久化 / 列筛选（文本、下拉、数字区间，可随 `storageKey` 持久化）/ 服务端联动）。服务端联动由 `useServerTable`（`@tagjs/ui`）承载：统一分页 / 页大小 / 排序 / `filters` 查询态，`applyFilters` 提交条件并自动回第一页，变化时调用注入的 `fetcher(query, { signal })` 取数，内置 loading、错误归一化、请求竞态丢弃与 `AbortController` 取消，`reload` / `reset` / `resetFilters` 可配 `immediate`；返回的 `page` / `sorting` 等直接 `v-model` 到 `DataTable`。同时 `DataTable` 的可排序列改为可点击表头（`aria-sort` 正确的按钮 + 上下箭头），使服务端排序真正可用。`UsersPage` 已改为服务端模式（模拟异步接口：筛选 / 排序 / 分页在 `fetcher` 内完成，增删改后 `reload`），WebKit 实测关键词「前端」→ 2 行 / 共 2 条并回到第 1 页、第 2 页 3 行、表头排序升/降序切换均触发重新取数。查询表单侧新增 `useSearchState`（`draft` / `applied` / `dirty` / `submit` / `reset` / `apply`）：表单绑定草稿，提交时才把归一化后的条件写为已应用条件并可回调 `applyFilters`，`dirty` 可用于未应用修改提示，初始条件做深拷贝避免外部共享。可选 `query` 适配器（`read` / `write`）把条件同步到 URL：初始化按初始值类型水合，提交 / 重置写回并省略默认值，`apply` / `fromQuery` 静默更新避免回环，`toQuery` 可手动序列化；`UsersPage` 已接入 `vue-router` 查询。
2. `Form` v2 字段包已落地：`AmountInput`（千分位 / 精度 / 区间收敛）、`NumberRangeInput`、`RemoteSelect`（异步 loader + 防抖 + 竞态丢弃 + `ignore-filter`）、`FileUpload`（`maxSize` / `maxFiles` / `accept` 约束、统一错误提示、拖拽粘贴、`upload` 进度上报与失败重试）、`SchemaForm`（声明式字段 + `visible` / `disabled` 条件联动 + 字段级异步 `validate` + 内置控件与 `#field-*` 自定义插槽）、`PhoneInput`（国家码前缀、纯数字收敛、失焦 3-4-4 分组，`digitsOnly` / `normalizePhone` / `isChinaMobile` / `formatChinaPhone` 纯函数单独导出）与 `DictSelect`（`dict` 支持选项数组或 `registerDict` 注册名，语义色圆点，未注册按空选项降级；`registerDicts` / `getDict` / `resolveDict` 等无业务耦合）。`SchemaForm` 已注册 `phone` / `dict` 控件并由字段 `dict` 声明式驱动；`UsersPage` 新增用户表单已接入手机号 + 字典部门/角色（手机号非法时内联报错并阻断提交，合法创建后列表回显 3-4-4 分组与字典角色，WebKit 实测通过）。
3. 展示组件包首批已落地：`Tree`（`UTree`）、`Timeline`（`UTimeline`）、`Steps`（`UStepper`）、`Statistic` + `CountTo`（`requestAnimationFrame` 缓动、尊重 reduced-motion、自定义千分位）、`Descriptions`（标题 / `#extra` 操作区、响应式列数、`span` 跨列、`bordered` 描边表格、`item.key` 具名插槽 + `#value` 兜底，类名走纯函数映射便于单测），且 `PortalAppsPage` 详情弹窗已改用 `Descriptions bordered`（WebKit 桌面 2 列 + 说明跨 2 列 / 移动单列实测）。`Chart` 已落地于 `@tagjs/ui/chart` 子入口：`echarts` 为可选 peer（仅挂载时动态导入，主入口零依赖），主题由 `theme.ts` 把 Nuxt UI 语义令牌转换为 ECharts 主题并跟随 `html.dark`，支持自适应、可视区懒加载、加载 / 空 / 错误重试与 `ready` / `click` / `finished` / `error` 事件，`DataGallery` 已接入柱线混合示例。
4. 布局基元已落地：`Stack`（flex 方向/间距/对齐/换行/`as`）、`Grid`（响应式列数 + 间距 + 对齐，字面量类名防 PurgeCSS 漏产）、`SplitPane`、`ScrollArea`、`BackTop`、`Watermark`、`Affix`（顶部/底部吸附、占位高度、窗口与局部滚动容器、`change` 事件）、`AuthLayout`（split / centered）、`NavMenu`（`UNavigationMenu` 薄封装，横向/纵向/折叠 + 插槽转发），且 `LoginPage` 已迁移到 `AuthLayout` 并 WebKit 桌面/移动双断点实测，`UsersPage` / `DepartmentsPage` 顶部统计区已收敛为 `Grid` + `Stack`（桌面 3 列 / 移动 1 列实测无溢出）；`CommandPalette` 由 `ShellSearchPanel`（`UDashboardSearch`）承载。
5. 请求层与通知中心已落地：`useRequest`（TTL 缓存 + 容量淘汰、取消 / 过期请求丢弃、`mutate`、`refresh` 绕过缓存、`immediate`）；请求重试层（`request()` 对幂等方法按指数退避重试超时/限流/5xx，`http` 保持 `retry:0` 保护 POST，`retryPolicy`/`onRetry` 可配，`AbortSignal` 取消即停）；统一拦截器（`addRequestInterceptor`/`addResponseInterceptor`/`addErrorInterceptor` + 泛型 `InterceptorManager`，请求中间件可改 `headers`，响应/网络错误可观测，返回句柄可 `eject`，`clearInterceptors` 清空）；Mock 适配器 `createMockAdapter`（方法/通配符/正则/函数路径匹配、`once`、延迟、`mockResponse` 自定义状态与响应头，透传或严格模式，沿用令牌注入 / 拦截器 / 重试 / 401 处理，可通过 `createTagTag({ mock })` 注入上下文）；`useNotificationStore`（列表 + 未读/分类统计 + 读/删/清空/`upsert`/`setItems`）与 `formatRelativeTime`；`NotificationBell` 已接入该 store（多壳实例共享未读、全部已读联动、按 `category` 分类页签过滤 + 每类未读角标，`categoryLabels` 可覆盖文案）；待补业务服务接入。
6. i18n 基础已落地：`@tagjs/core` 提供 `createI18n` / `useI18n` / `setI18n`（内置 `zh-CN` + `en-US` 文案、缺失键回退、`{name}` 插值、`mergeMessages`、可用语言枚举）、纯函数 `interpolate`、`formatNumber` / `formatDate` / `formatCurrency`（Intl，异常回退字符串）；未注入时默认中文兜底、组件无需担心未初始化。`NotificationBell` 已采用 `t()`（标题 / 全部已读 / 空态 / 角标 / 分类页签），`categoryLabels` 仍可覆盖；WebKit 实测默认中文下铃铛 `aria-label="站内消息，2 条未读"`、弹层页签 `全部 2 / 系统 1 / 任务 1` 正常。组件文案已全量外置（`schema` / `fileUpload` / `request` / `shell` 等分区），`SchemaFieldControl` 的时/分选择列抽为 `SchemaTimeColumns` 复用；宿主可用 `configureUi` 局部覆盖或 `setUiLocale` 整体切换，文档站 `I18nPage` 提供语言切换示例。

验收：

- 表单、表格、弹层 API 稳定并写进文档；新增一个业务列表页 ≤ 60 行。
- 组件文档站可浏览全部组件与示例。

### Phase 3 · 生态与发布（建议 3–4 周，P1 收尾 + P2）

1. P2 已按需收口：`Cropper`、`Tour`、`DiffViewer` 已落地，`QrCode` 已在 Phase 2 提前落地；富文本 / 代码编辑器、Map 适配不作为目标。
2. Pro 组件包按现有能力维护；行业模板不作为目标。
3. Storybook/Histoire 全量示例、Playwright E2E（外壳 + 表格 + 表单）。
4. Changesets + GitHub Actions + npm 发布 + 组件文档站上线。
5. 性能与暗色 / i18n 保持现状；a11y 全量、键盘专项与 RTL 不作为目标。

> 实施进度（2026-12-11）：`Progress`、`JsonViewer`（`data/json.ts` 拍平行 + 展开 / 复制）、`ScrollArea`、`BackTop`、`Watermark`（`layout/watermark.ts` 生成内联 SVG data URL）、`Chart`（`@tagjs/ui/chart`，ECharts 可选 peer + 主题联动）、`QrCode`（`data/qrcode.ts`，`uqr` 编码 + 自绘 SVG、加载 / 过期 / 错误态与下载）已落地，`DataGallery` / `LayoutNavGallery` 已加入示例；单测新增 `json` / `watermark` / `chartTheme` / `qrcode` 四组，`vp check`、`@tagjs/ui` 与 `@tagjs/admin` 构建均通过。
>
> 实施进度（2026-12-19）：`List` / `VirtualList`（视口窗口、`scrollToIndex` / `scrollToTop`、三态与受控选择）、`Calendar`（6×7 网格、禁用日期与范围）、`Image` / `ImagePreview`（加载 / 错误态、灯箱缩放旋转下载）、`AvatarGroup`、`Anchor`（滚动监听、自定义容器与吸顶）、`Tree` 拖拽排序（前/内/后落点、`canDrop` 守卫、拖拽属性同步）与 `FileUpload` 图片裁剪（Canvas 导出、取消恢复旧值）已落地；`Mock` 适配器与 `Affix` 已完成，路线图 P0/P1 项除已明确跳过的全量 a11y / 键盘 / RTL 外全部收尾，单测 132 文件 / 910 例、分支覆盖 82.0%。P2 已新增 `Tour`（目标高亮、自动翻转方位、遮罩、异步 `beforeNext`、键盘切换）、`DiffViewer`（LCS 逐行差异、统一 / 并排视图、行号与统计）与 `Cropper`（内联裁剪框、拖拽平移、缩放重置、Canvas 导出 data URL / Blob、`actions` 插槽与暴露方法），均带纯函数工具与组件单测。

> 实施进度（2026-12-22）：补齐常用缺失组件 18 个——表单类新增 `DateInput` / `DateRangeInput` / `DateTimeInput` / `TimeInput` / `FormDrawer` / `TreeSelect` / `Transfer` / `PinInput` / `Cascader` / `ColorInput` / `PasswordInput`，数据类新增 `Kanban` 且 `DataTable` 筛选列支持 `date` / `dateRange`，设计系统新增 `Pagination` / `Segmented`，布局新增 `Center` / `AspectRatio`，反馈新增 `Notification`（`notification.ts` 编程式队列与宿主）与独立通用的 `CommandPalette`；`TagTagRoot` 现同时内置 `MessageProvider` 与 `Notification` 宿主，CLI Nuxt 模板与 Nuxt 示例同步挂载。`demo` 登录页改用 `PasswordInput`、系统设置颜色区改用 `ColorInput` 并通过 `notifySuccess` 反馈保存结果，`TreeSelect` / `Transfer` + `Segmented` 已接入部门表单与角色权限矩阵；四个组件画廊与文档站演示、snippets、技能文档均补齐。新增 18 个单测文件，`@tagjs/ui` 151 文件 / 1140 例全绿。
>
> 实施进度（2026-12-22 续）：`DateInput` / `DateRangeInput` 增加 `granularity`（day / month / quarter / year），新增 `MonthPicker`、`YearPicker`、`DateTimeRangeInput`、`AutoComplete`（本地 / 远程建议、防抖与过期响应丢弃）、`CountdownButton`（异步 `beforeSend`、倒计时与重置）、`ContextMenu`、`TreeTransfer`（树形穿梭、父子联动与搜索）与 `VirtualSelect`（虚拟滚动、远程搜索）；`DataTable` 补齐合计行（列级 `summary` / `summaryLabel`）、列宽拖拽（`columnResize` / `resizable` / `v-model:column-sizing`）、行拖拽排序（`rowDraggable` / `row-reorder`）与无依赖 xlsx 导出（`exportFormat="xlsx"`，纯前端 SpreadsheetML + ZIP store）。同步补齐类型、中英文 locale、manifest、子入口导出、API 文档、文档站演示与 snippets、技能文档、changeset 与单测；`@tagjs/ui` 160 文件 / 1210 例全绿。

## 6. 包结构建议

保持在现有分层内，不新增无谓包：

```
packages/core/src/
  composables/        # useTable / useForm / useRequest / usePermission / useLocale
  services/           # notify / http 增强 / storage adapter
  i18n/               # messages + formatters
packages/ui/src/components/
  feedback/           # Message Dialog Drawer Popconfirm Alert Result LoadingOverlay ErrorBoundary
  form/               # Form FormItem FormDialog SearchForm fields/
  table/              # DataTable columns/ toolbar/ Pagination
  data/               # Tree Descriptions Timeline Steps Statistic Chart ...
  layout/             # SplitPane Stack Grid Watermark ScrollArea
  nav/                # Breadcrumb NavMenu CommandPalette
  shell/              # 现有 AppShell 及子件
```

规则：`core` 只放无渲染逻辑与类型；`ui` 只做展示与组合；`pro` 不得反向依赖业务应用。

## 7. 风险与对策

| 风险                     | 对策                                                                             |
| ------------------------ | -------------------------------------------------------------------------------- |
| 组件越写越像「业务组件」 | 每个 PR 用第 3 节契约逐条评审；组件内出现 store/API 即拒绝                       |
| 与 Nuxt UI 重复造轮子    | 只封装「高阶组合 + 一致性」，底层继续用 ReKa/Nuxt UI；不重写 a11y 原语           |
| API 频繁破坏             | 组件先以 `alpha` 发布，Phase 2 结束冻结 v1；用 Changesets 管版本                 |
| 表格/表单过度设计        | 先做 80% 场景（schema + 插槽），高级能力开关式增量，不追求一次到 ProTable 全功能 |
| 无测试导致回归           | Phase 1 就上 vitest，新组件必须带测试，CI 卡门禁                                 |

## 8. 下一步（可直接开工）

1. 先落 `Message/notify` + `Dialog/Drawer` + `Form/FormDialog` 三件套，改造 UsersPage 验证 API。
2. 再用 `DataTable v1` 改造 Users/Roles/Departments 三页，固化为「页面模板」。
3. 同步补 `<KeepAlive>` 与 `v-permission`，这是与主流框架体感差距最大的两处。
4. 每完成一个组件，补一条 Story + 一条单测 + 契约检查记录。
