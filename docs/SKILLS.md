# Skills

TAGTAG UI 在仓库根目录的 [`skills/`](../skills/) 提供一组可下载的 Skills，把框架的接入、配置与页面开发知识交给 AI 助手。Skills 是纯 Markdown 文件夹，不依赖额外运行时，适用于 WorkBuddy、Claude Code 等支持 `SKILL.md` 的工具。

## 技能列表

| 技能               | 适用场景                                                                              |
| ------------------ | ------------------------------------------------------------------------------------- |
| `tagjs-integrate`  | 在 Vite + Vue 3 或 Nuxt 4 工程中安装 `@tagjs/ui`、注册插件 / 模块、引入样式           |
| `tagjs-app-config` | 配置 `createTagTagApp` / `createTagTag`：应用名、存储前缀、演示模式、鉴权、菜单、路由 |
| `tagjs-ui-usage`   | 用 `AppShell`、`PageShell`、`DataTable`、`useListPage`、表单与权限组件搭建页面        |

## 模块划分

每个技能的 `SKILL.md` 只写概览与模块映射表，具体细节按模块拆分到 `references/`，AI 按任务需要读取对应文件，避免整份文档一次性占用上下文。

### tagjs-integrate（接入）

| 模块         | 文件                            | 覆盖内容                                                                                                           |
| ------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| CLI 脚手架   | `references/cli.md`             | `tagtag init` 的模板 / 参数 / 别名、`tagtag doctor` 自检与 JSON 输出                                               |
| Vite + Vue 3 | `references/vite.md`            | 入口表（`@tagjs/ui/vite`、`/vue`、`/vue-plugin`、`@tagjs/ui`）、`ui()` 选项、`createTagTagApp`、手工装配、样式     |
| Nuxt 4       | `references/nuxt.md`            | 模块选项（`prefix`、`permission`、`themeBoot`、`storagePrefix`、`affix` 等）、`css` 与 `@source`、运行时插件、i18n |
| 排错         | `references/troubleshooting.md` | `U*` 未解析、重复 `@nuxt/ui` 插件、深色闪白、`@latest` 落后、peer 重复、样式不生效、401 循环                       |

### tagjs-app-config（应用配置）

| 模块         | 文件                       | 覆盖内容                                                                                                     |
| ------------ | -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 运行时       | `references/runtime.md`    | `createTagTag` 上下文与选项、`config` 字段、HTTP 客户端、message、i18n、`persisted`、`useRequest`、`useForm` |
| 鉴权与菜单   | `references/auth-menu.md`  | `useAuthStore`、鉴权适配器、`usePermission` / `v-permission` / `Can`、菜单 Store、`createTagTagRouter`       |
| 主题与标签页 | `references/theme-tabs.md` | `useThemeStore`、预设与设计令牌、`createThemeBootScript`、`useTagTabsStore`                                  |

### tagjs-ui-usage（组件用法）

| 模块       | 文件                         | 覆盖内容                                                                                                                                                                                                                                                      |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 端到端配方 | `references/recipes.md`      | 路由 → 取数 → 列表页 → 详情 / 新增 / 删除 → 权限 → 自检                                                                                                                                                                                                       |
| 页面骨架   | `references/page-design.md`  | `PageShell`、`PageHeader`、`PageTabs`、`ToolbarBand`、`StatStrip`、`DataPanel`、`EmptyState`、`Descriptions` 等                                                                                                                                               |
| 数据表格   | `references/data-table.md`   | `DataTable`（列筛选、合计行、列宽 / 行拖拽、csv / xlsx 导出）、`TablePagination`、`Pagination`、`Segmented`、`useListPage`、`useServerTable`、`useSearchState`                                                                                                |
| 表单       | `references/form.md`         | `Form`、`FormItem`、`FormDialog`、`FormDrawer`、`SearchForm`、`SchemaForm`、`Cropper`、日期时间输入、`TreeSelect` / `TreeTransfer` / `Transfer` / `Cascader` / `AutoComplete` / `VirtualSelect`、`ColorInput`、`PasswordInput`、`PinInput`、`CountdownButton` |
| 反馈       | `references/feedback.md`     | `Alert`、`Dialog`、`Drawer`、`ConfirmDialog`、`Popconfirm`、`Result`、`Notification`、`ContextMenu`、`message`                                                                                                                                                |
| 数据展示   | `references/data-display.md` | `Tree`、`List`、`VirtualList`、`Kanban`、`Calendar`、`Image`、`ImagePreview`、`AvatarGroup`、`DiffViewer`、`Timeline`、`Steps`、`Statistic`、`CountTo`、`Progress`、`JsonViewer`、`QrCode`、`Chart`                                                           |
| 外壳导航   | `references/shell-layout.md` | `AppShell`、`AppLauncher`、`ShellUserMenu`、`NotificationBell`、`CommandPalette`、`useShellLayout`                                                                                                                                                            |
| 布局基础块 | `references/layout-nav.md`   | `Stack`、`Grid`、`Center`、`AspectRatio`、`SplitPane`、`ScrollArea`、`Affix`、`Anchor`、`BackTop`、`Watermark`、`AuthLayout`、`Breadcrumb`、`NavMenu`                                                                                                         |
| 权限       | `references/permission.md`   | `Can`、`v-permission`、`usePermission`                                                                                                                                                                                                                        |

## 安装

### Skills CLI

```bash
# 交互式选择技能
npx skills add tagtag-dev/ui

# 指定技能与 agent
npx skills add tagtag-dev/ui --skill tagjs-ui-usage -a claude-code

# 安装到用户级，所有项目可用
npx skills add tagtag-dev/ui -g
```

交互式运行时会列出 `skills/` 下的三个技能供选择；也可以直接用 `--skill` 指定其中一个。安装后用 `npx skills list` 查看，`npx skills update` 更新；CLI 的更多用法见 [skills.sh](https://skills.sh)。

### WorkBuddy

也可以手动复制：技能目录放到工具约定的 skills 路径，文件夹名保持与技能 `name` 一致。

```bash
# 用户级：所有项目可用
mkdir -p ~/.workbuddy/skills
cp -R skills/tagjs-integrate ~/.workbuddy/skills/

# 项目级：随仓库共享
mkdir -p .workbuddy/skills
cp -R skills/tagjs-ui-usage .workbuddy/skills/
```

### Claude Code

```bash
mkdir -p ~/.claude/skills
cp -R skills/tagjs-app-config ~/.claude/skills/
```

### 直接从 GitHub 下载

```bash
npx degit tagtag-dev/ui/skills/tagjs-integrate ~/.workbuddy/skills/tagjs-integrate
npx degit tagtag-dev/ui/skills/tagjs-app-config ~/.workbuddy/skills/tagjs-app-config
npx degit tagtag-dev/ui/skills/tagjs-ui-usage ~/.workbuddy/skills/tagjs-ui-usage
```

安装后开启新会话，技能会在匹配任务时自动触发；也可以显式指定，例如「用 tagjs-ui-usage 帮我写一个用户列表页」。

## 结构

```
skills/
├── README.md
└── <skill-name>/
    ├── SKILL.md            # 必需：YAML frontmatter（name、description）+ 概览与模块映射
    ├── references/         # 按模块拆分的详细资料，按需加载
    │   └── <module>.md
    ├── scripts/            # 可选：可执行脚本
    └── assets/             # 可选：输出用模板与资源
```

新增或调整技能时：

1. 在 `skills/` 下创建与技能同名的文件夹；
2. `SKILL.md` 只保留概览、模块映射表与固定原则，`description` 同时写清「做什么」与「什么时候用」；
3. 每个模块一个 `references/<module>.md`，内容聚焦该模块的 API 与示例，并在 `SKILL.md` 的模块表里登记；
4. 在本文件的模块划分与 `skills/README.md` 中同步补充说明。
