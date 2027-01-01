# @tagjs/ui

## 0.1.11

### Patch Changes

- 修复表单相关公共类型与能力：新增并导出 `FormSubmitEvent`、`FormSubmitHandler`、`FormErrorEvent`、`FormErrorItem`、`FormValidateHandler`，将 `FormDialogProps` / `FormDrawerProps` 的 `onSubmit`、`validate` 以及 `Form` / `FormDialog` / `FormDrawer` / `SchemaForm` 的提交与校验失败事件改为类型化载荷；`FormDialog` 支持并透传 `beforeClose`；`Chart` 的 `click` 事件改为 `ECElementEvent`；同步更新表单测试、演示、文档片段与 API 参考，运行时行为不变。
- Updated dependencies []:
  - @tagjs/core@0.1.11

## 0.1.10

### Patch Changes

- - 日期时间：`DateInput` 年度面板初始展示年份改为优先取已选周期年份、其次 `min` 年份，最后回退当前年份，避免跨年后面板初始年份与选中周期不一致。
  - 演示与管理页：统一后台列表与标题字号层级——菜单管理 / 组织架构管理树列表恢复默认 `md` 尺寸；角色权限矩阵主标签、设置页小节标题、导航项与部门表单预览标题、用户详情安全列表项标题、用户表格部门列统一为 `text-sm` 正文层级，次要说明仍保持 `text-xs`。
- Updated dependencies []:
  - @tagjs/core@0.1.10

## 0.1.9

### Patch Changes

- 修复独立 Vite 项目开发模式下编程式通知（`notifySuccess` 等）点击无反应的问题：`@tagjs/ui/vite` 插件会排除 `@tagjs/ui`、`@tagjs/core`、`@tagjs/pro` 的依赖预构建，避免通知队列等模块级状态同时存在于预构建产物与源码中；同时修正 `themeBoot` 插件类型声明从 `vite` 引入。
- Updated dependencies []:
  - @tagjs/core@0.1.9

## 0.1.8

### Patch Changes

- Vue 3.5 迁移收尾与质量加固：24 个组件 props 迁移为响应式解构、5 处模板引用迁移到 useTemplateRef；修复 Watermark 响应性；补齐 21 个边界分支测试并删除不可达死代码。
- Updated dependencies []:
  - @tagjs/core@0.1.8

## 0.1.7

### Patch Changes

- 组件 API 现代化与历史兼容清理：全量迁移到 Vue 3.5 响应式 props 解构 / useTemplateRef / defineModel，移除现代浏览器 API 存在性守卫，改用 `Object.hasOwn` / `toSorted` / `structuredClone` 等原生 API。

  破坏性变更：删除 `FlowNode.assignee` 旧字段与 v1 流程实例快照迁移（仅支持 `version: 2`）；删除表格筛选条件的字符串 DSL 解析（请传结构化对象）；删除 `DataTableRowReorderEvent` 废弃的 `from` / `to` 字段；删除 `SlideSection` 的 `tone` / `wide` 兼容 props。

  另含依赖升级（vite-plus 1.12.0、vue-tsc 3.4.5、vue-router 5.7.7、shiki 4.8.3 等）、apps/pro 类型检查修复与 13 处 Nuxt UI 类型偏差修正、表单设计器列宽把手与流程画布 UX 优化及设计令牌合规。

- Updated dependencies []:
  - @tagjs/core@0.1.7

## 0.1.6

### Patch Changes

- 主题设置：修复侧栏背景预览缩略图不显示——`sidebarPreview()` 末尾纯色基底改由 `background` 简写写入（`background-image` 不接受色值），并提升渐变缩略图浓度；`ThemeSidebarPanel` 同步改为 `background` 绑定。
- CLI：`tagtag example` 与完整模板初始化生成项目时，将界面顶栏标题与页签后缀（`adminTitle` / `titleSuffix`）以及 `.env.example` 默认值一并改写为项目名，不再残留 `TAGTAG ADMIN`；补充对应单元测试。
- 文档：更新 CLI 完整示例使用指南中的项目说明与命名改写描述。
- Updated dependencies []:
  - @tagjs/core@0.1.6

## 0.1.5

### Patch Changes

- 文档站：完善首页 Open Source 模块，详情区与操作按钮移到右侧，终端预览支持移动端折行、复制状态与逐包源码链接；统一首页标题比例与焦点样式。
- Pro 演示站：整体迁移至 Imperial Gold 黑金工程视觉，自托管 Geist 字体，统一设计令牌、细线直角、终端与代码块配色，并适配亮暗主题与窄屏。
- Core：修复首页自身权限或角色不满足时反复跳转首页的导航死循环，改为取消本次导航。
- CLI：轻量 Vue / Nuxt 后台模板补全菜单驱动侧栏、页面级权限守卫与按钮权限、共享 Pinia 演示数据、菜单表单校验与说明文档；Vue 模板新增 `vue-tsc` 类型检查、Rolldown 运行库分包与 Nuxt Vite 8 兼容处理；doctor 增加 `vue-tsc` 检查。
- Updated dependencies []:
  - @tagjs/core@0.1.5

## 0.1.4

### Patch Changes

- Updated dependencies []:
  - @tagjs/core@0.1.4

## 0.1.3

### Patch Changes

- 设计令牌与 Nuxt UI 主题规范收口：新增 `theme-overrides.ts`，通过官方 `ui` 配置覆写 Button 对比度（solid hover `/90`、soft/subtle 收敛到 `/10`、link 实色下划线）与 29 个交互组件的焦点环（实色 `outline-<role>` + 2px、清默认 ring），Vite/Nuxt 双端注入且宿主配置后写优先；新增 `docs/DESIGN-TOKENS.md`。排版补齐 display xs–2xl 与 `text-5xl`–`9xl` 缩放，新增 `shadow-well`、`--z-*` 语义层级与 `focus-inset`；品牌暗色面板迁移 `primary-*` 固定色阶，清除原生色板、任意 alpha、语义文字透明度与不达标浅底。`DataTable` 拆分为列定义、树形、拖拽、筛选桥接与导出模块；新增 `useRemoteOptions` 统一远程下拉逻辑，`useTablePersistence` 写入防抖；移除 `periodBounds` 等未使用实现，同步文档、示例与测试。
- Updated dependencies []:
  - @tagjs/core@0.1.3

## 0.1.2

### Patch Changes

- DataTable 全面增强：支持多级表头与列树、单元格合并、行点击/高亮/斑马纹、行级勾选与展开、选择全部筛选结果、树形子行异步加载、`expandStrategy` 展开策略、`overlay` 加载态、服务端筛选原子桥接、工具栏刷新与全部展开/收起、列顺序拖拽与重置、列宽/列顺序持久化、导出范围与自定义导出钩子、合计范围与自定义合计插槽、行拖拽 `canDrop` 守卫；表头筛选升级为结构化文本/数字区间/日期区间/单选/多选并支持 `filterChange` 事件。同步修复日期区间输入在窄屏下的自适应宽度（`DateRangeInput` / `DateTimeRangeInput`），补齐 `useServerTable` 查询去重与批量防抖、页面缓存菜单配置与标签查询参数保持、`FileUpload` 插槽转发、`Chart` / `SplitPane` / `AuthLayout` / `TabsBar` 等边界与测试、文档片段与应用体积门禁；更新 API 文档、类型契约、i18n 文案与示例。
- Updated dependencies []:
  - @tagjs/core@0.1.2

## 0.1.1

### Patch Changes

- 修复组件与实例画廊细节：Calendar 宽度自适应、Breadcrumb 移动端不截断、DateInput / FileUpload 可访问名称补齐，扩大紧凑图标按钮点击热区，并同步打磨 6 个组件画廊与示例。
- Updated dependencies []:
  - @tagjs/core@0.1.1

## 0.1.0

### Patch Changes

- 补齐常用缺失组件：表单类新增 `DateInput`、`DateRangeInput`、`DateTimeInput`、`TimeInput`、`FormDrawer`、`TreeSelect`、`Transfer`、`PinInput`、`Cascader`、`ColorInput`、`PasswordInput`；数据类新增 `Kanban`，`DataTable` 筛选列支持 `date` / `dateRange`；设计系统新增 `Pagination`、`Segmented`；布局新增 `Center`、`AspectRatio`；反馈新增 `Notification`（`notify` / `notifySuccess` 等编程式通知，`TagTagRoot` 默认挂载宿主）与通用 `CommandPalette`。同步更新类型契约、中英文 locale、manifest 与子入口导出、API 文档、文档站演示、技能文档与单元测试，并将 `demo` 部门表单、角色权限矩阵、登录页与系统设置接入 `TreeSelect` / `Transfer` / `PasswordInput` / `ColorInput` / `Notification`。

  日期筛选与表格增强：`DateInput` / `DateRangeInput` 支持 `granularity`（日 / 月 / 季 / 年），新增 `MonthPicker`、`YearPicker`、`DateTimeRangeInput`；新增 `AutoComplete`（本地 / 远程建议、防抖与竞态丢弃）、`CountdownButton`（异步 `beforeSend`、倒计时与重置）、`ContextMenu`、`TreeTransfer`（树形穿梭、父子联动与搜索）与 `VirtualSelect`（虚拟滚动大数据下拉）。`DataTable` 新增合计行（列级 `summary` / `summaryLabel`）、列宽拖拽（`columnResize` / `resizable` / `v-model:column-sizing`）、行拖拽排序（`rowDraggable` / `row-reorder`）与无依赖 xlsx 导出（`exportFormat="xlsx"`）。

### Patch Changes

- 修复 `Tree` / `TreeSelect` 选中值按节点 key 双向回写（触发区正确回显标签）、点击展开箭头不再误选中或关闭弹层；日期时间组件统一为紧凑的 `YYYY-MM-DD` / `YYYY-MM-DD, HH:mm`（24 小时制），`DateTimeInput` / `DateTimeRangeInput` 弹层支持日历选日期与时 / 分列选时间。
- Updated dependencies []:
  - @tagjs/core@0.1.0

## 0.0.8

### Patch Changes

- Updated dependencies []:
  - @tagjs/core@0.0.8

## 0.0.7

### Patch Changes

- 移除 `@tagjs/ui/vue` 对 `configureTagTag` / `useTagTagConfig` 的再导出，统一使用 `createTagTag` / `patchTagTagConfig` / `useTagTag`；`createTagTagApp()` 返回值新增 `tagtag` 上下文，便于挂载前取用 `http` / `messages`。Nuxt 模块不再注入 `configureTagTag` 兼容层，自动导入由 `useTagTagConfig` 改为 `useTagTag`。**BREAKING**。

- 加固组件边界：尺寸 / 索引 / 分页 / 进度 / 文件数量等数值统一按有限值归一化；`cancelAnimationFrame`、`scrollBy`、`scrollIntoView`、`getComputedStyle`、`clipboard`、选择器查询等浏览器 API 缺失或非法时安全降级；未知 `tone` / `status` / `mode` 回退默认；修复虚拟列表、JSON 循环引用、表格分页与日历非法日期等边界问题。
- Updated dependencies []:
  - @tagjs/core@0.0.7

## 0.0.6

### Patch Changes

- [`22ffe99`](https://github.com/tagtag-dev/ui/commit/22ffe99a42b96c4469a3ce4ba10b0373d2628cc4) Thanks [@openwj](https://github.com/openwj)! - 新增 P2 组件与数据展示增强：`List` / `VirtualList`（视口窗口、`scrollToIndex` / `scrollToTop`、三态与受控选择）、`Calendar`（6×7 网格、禁用日期与范围）、`Image` / `ImagePreview`（加载 / 错误态、灯箱缩放旋转下载）、`AvatarGroup`、`Anchor`（滚动监听、自定义容器与吸顶）、`Affix`、`Tour`（目标高亮、自动翻转方位、遮罩、异步 `beforeNext`、键盘切换）、`DiffViewer`（LCS 逐行差异、统一 / 并排视图）与 `Cropper`（内联裁剪框、拖拽平移、缩放重置、Canvas 导出 data URL / Blob）；`Tree` 支持拖拽排序（前 / 内 / 后落点、`canDrop` 守卫），`FileUpload` 支持图片裁剪（Canvas 导出、取消恢复旧值）；补充 `Mock` 适配器，文档覆盖门禁接入 `pnpm check`。
- Updated dependencies [[`22ffe99`](https://github.com/tagtag-dev/ui/commit/22ffe99a42b96c4469a3ce4ba10b0373d2628cc4)]:
  - @tagjs/core@0.0.6

## 0.0.5

### Patch Changes

- [`746e193`](https://github.com/tagtag-dev/ui/commit/746e193e96987d2160683d1c28635221fed4f952) Thanks [@openwj](https://github.com/openwj)! - 修复 CLI 模板快照漂移、补齐组件文案 i18n 与无障碍覆盖；`@tagjs/pro` 解除私有状态并开源发布（设计器属性面板拆分）；文档首页拆分板块；新增 API 参考自动生成与 Changesets 版本流程；UI / Pro 构建启用 minify，组件体积预算收紧至 132 KB。
- Updated dependencies [[`746e193`](https://github.com/tagtag-dev/ui/commit/746e193e96987d2160683d1c28635221fed4f952)]:
  - @tagjs/core@0.0.5
