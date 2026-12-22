---
name: tagjs-ui-usage
description: Build admin and portal pages with TAGTAG UI components. Use when composing AppShell layouts, PageShell pages, DataTable lists with useListPage or useServerTable, SearchForm filters, FormDialog forms, permission checks, or empty and loading states.
---

# 用 TAGTAG UI 组件搭页面

页面按模块组合，先读对应参考，再写代码。

| 模块             | 参考                         | 主要组件 / 组合式                                                                                                                                                                                                                                             |
| ---------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 端到端页面配方   | `references/recipes.md`      | 路由 → 取数 → 列表页 → 详情 / 新增 / 删除 → 权限 → 自检                                                                                                                                                                                                       |
| 页面骨架与设计块 | `references/page-design.md`  | `PageShell`、`PageHeader`、`PageTabs`、`ToolbarBand`、`DataPanel`、`StatStrip`、`StatusDot`、`EmptyState`、`LoadingSkeleton`、`Descriptions`、`KeyValueGrid`                                                                                                  |
| 数据表格与列表   | `references/data-table.md`   | `DataTable`（合计行 / 列宽 / 行排序 / xlsx）、`TablePagination`、`Pagination`、`Segmented`、`useListPage`、`useServerTable`、`useSearchState`                                                                                                                 |
| 表单             | `references/form.md`         | `Form`、`FormItem`、`FormDialog`、`FormDrawer`、`SearchForm`、`SchemaForm`、`Cropper`、日期时间输入、`TreeSelect` / `TreeTransfer` / `Transfer` / `Cascader` / `AutoComplete` / `VirtualSelect`、`ColorInput`、`PasswordInput`、`PinInput`、`CountdownButton` |
| 反馈与确认       | `references/feedback.md`     | `Alert`、`Dialog`、`Drawer`、`ConfirmDialog`、`Popconfirm`、`Result`、`Notification`、`ContextMenu`、`Tour`、`message`                                                                                                                                        |
| 数据展示         | `references/data-display.md` | `Tree`、`List`、`VirtualList`、`Kanban`、`Calendar`、`Image`、`ImagePreview`、`AvatarGroup`、`DiffViewer`、`Timeline`、`Steps`、`Statistic`、`CountTo`、`Progress`、`JsonViewer`、`QrCode`、`Chart`                                                           |
| 外壳与导航       | `references/shell-layout.md` | `AppShell`、`AppLauncher`、`ShellUserMenu`、`NotificationBell`、`CommandPalette`、`useShellLayout`                                                                                                                                                            |
| 布局与导航基础块 | `references/layout-nav.md`   | `Stack`、`Grid`、`Center`、`AspectRatio`、`SplitPane`、`ScrollArea`、`Affix`、`Anchor`、`BackTop`、`Watermark`、`AuthLayout`、`Breadcrumb`、`NavMenu`                                                                                                         |
| 权限             | `references/permission.md`   | `Can`、`v-permission`、`usePermission`                                                                                                                                                                                                                        |

## 何时使用

- 从零写后台列表页：筛选 + 分页 + 详情抽屉 + 新增 / 删除。
- 组合外壳、页面骨架、表单、反馈、数据展示或权限控制。
- 需要按语义令牌覆写样式，而不是硬编码颜色。

## 固定原则

- 页面骨架：`PageShell` + `ToolbarBand` + `DataPanel` / `DataTable`，不要手写卡片与标题。
- 列表取数：`useListPage`（内部 `useServerTable` + `useSearchState`），服务端分页保持 `paginate=false`。
- 样式：只消费语义令牌（`text-highlighted`、`text-muted`、`bg-default`、`border-default`），禁止硬编码颜色。
- 覆写：槽位用 `ui`，根级微调用 `class`，不要 `:deep` 穿透原语。
- 引入：显式 `import` 或 `Tag*` 自动导入（`<TagPageShell />`）。

## 参考实现

- `packages/demo/src/pages/admin/Users.vue`：列表 + 筛选 + 详情抽屉 + 新增弹窗 + 删除确认的完整用例。
- `packages/demo/src/shells/`：后台 / 门户两种外壳的装配差异。
- `docs/COMPONENT-API.md`：封装组件的属性 / 事件 / 插槽。

## 相关技能

- 还没接入项目：先用 `tagjs-integrate`。
- 需要配置应用、鉴权、菜单、主题：用 `tagjs-app-config`。
