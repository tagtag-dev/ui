# TAGTAG UI Skills

面向 TAGTAG UI 使用者的 Skills：把接入、配置与页面开发的领域知识交给 AI 助手，安装后即可在对话中直接调用。

## 包含的技能

| 技能               | 用途                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------- |
| `tagjs-integrate`  | 安装依赖、注册 Vite 插件 / Nuxt 模块、引入样式入口，排查 `U*` 未解析等问题                           |
| `tagjs-app-config` | `createTagTagApp` / `createTagTag` 配置：应用名、存储前缀、演示模式、鉴权与菜单、路由、Nuxt `tagtag` |
| `tagjs-ui-usage`   | 用 `AppShell`、`PageShell`、`DataTable`、`useListPage`、表单与权限组件搭建后台 / 门户页面            |

## 模块结构

每个技能的 `SKILL.md` 只保留概览与模块映射，细节按模块拆分到 `references/`，由 AI 按需读取，避免一次性灌入整份文档。

### tagjs-integrate —— 接入

| 模块         | 文件                            | 内容                                                           |
| ------------ | ------------------------------- | -------------------------------------------------------------- |
| CLI          | `references/cli.md`             | `tagtag init` 模板 / 参数、`tagtag doctor` 自检                |
| Vite + Vue 3 | `references/vite.md`            | 插件入口、`ui()` 选项、`createTagTagApp`、手工装配、样式       |
| Nuxt 4       | `references/nuxt.md`            | 官方模块、模块选项、`css` / `@source`、运行时插件、i18n        |
| 排错         | `references/troubleshooting.md` | `U*` 未解析、重复插件、深色闪白、版本延迟、peer 重复、401 循环 |

### tagjs-app-config —— 应用配置

| 模块         | 文件                       | 内容                                                                                          |
| ------------ | -------------------------- | --------------------------------------------------------------------------------------------- |
| 运行时       | `references/runtime.md`    | `createTagTag` 上下文、`config` 字段、HTTP、message、i18n、持久化、`useRequest` / `useForm`   |
| 鉴权与菜单   | `references/auth-menu.md`  | `useAuthStore`、鉴权适配器、`usePermission`、`v-permission`、菜单 Store、`createTagTagRouter` |
| 主题与标签页 | `references/theme-tabs.md` | `useThemeStore`、预设与令牌、主题启动脚本、`useTagTabsStore`                                  |

### tagjs-ui-usage —— 组件用法

| 模块       | 文件                         | 内容                                                                                                                                                                                                                                                          |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 端到端配方 | `references/recipes.md`      | 路由 → 取数 → 列表页 → 详情 / 新增 / 删除 → 权限 → 自检                                                                                                                                                                                                       |
| 页面骨架   | `references/page-design.md`  | `PageShell`、`PageHeader`、`PageTabs`、`ToolbarBand`、`DataPanel`、`StatStrip`、`EmptyState`、`Descriptions`                                                                                                                                                  |
| 数据表格   | `references/data-table.md`   | `DataTable`（合计行 / 列宽 / 行排序 / xlsx 导出）、`TablePagination`、`Pagination`、`Segmented`、`useListPage`、`useServerTable`、`useSearchState`                                                                                                            |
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

也可以手动复制：技能是包含 `SKILL.md` 的文件夹，放到工具的 skills 目录即可。

```bash
# 用户级：所有项目可用
mkdir -p ~/.workbuddy/skills
cp -R skills/tagjs-integrate ~/.workbuddy/skills/

# 项目级：仅当前仓库可用
mkdir -p .workbuddy/skills
cp -R skills/tagjs-app-config ~/.workbuddy/skills/
```

### Claude Code

```bash
mkdir -p ~/.claude/skills
cp -R skills/tagjs-ui-usage ~/.claude/skills/
```

### 直接从 GitHub 下载

```bash
npx degit tagtag-dev/ui/skills/tagjs-integrate ~/.workbuddy/skills/tagjs-integrate
npx degit tagtag-dev/ui/skills/tagjs-app-config ~/.workbuddy/skills/tagjs-app-config
npx degit tagtag-dev/ui/skills/tagjs-ui-usage ~/.workbuddy/skills/tagjs-ui-usage
```

安装后开启新会话，技能会在匹配任务时自动触发；也可以直接说「用 tagjs-ui-usage 帮我写一个用户列表页」。

## 目录约定

```
skills/
├── README.md
└── <skill-name>/
    ├── SKILL.md            # 必需：YAML frontmatter + 概览与模块映射
    ├── references/         # 按模块拆分的详细文档（按需加载）
    │   └── <module>.md
    ├── scripts/            # 可选：可执行脚本
    └── assets/             # 可选：输出用模板 / 资源
```

新增技能时保持 `name` 与文件夹同名，`description` 写清「做什么 + 什么时候用」，长篇细节放进 `references/` 并在 `SKILL.md` 的模块表里登记。

完整说明见 [docs/SKILLS.md](../docs/SKILLS.md)。
