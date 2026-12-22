# 外壳与导航

## AppShell

可折叠侧栏 + 顶栏 + 标签页的容器，自身不关心数据来源，全部通过 props 注入。布局由路由决定，页面只渲染内容。

**必填**：`scroll`、`brand`、`nav`、`tabsScope`、`pageTitle`、`launcher`、`user`、`search`。

| Prop                                      | 说明                                                                                |
| ----------------------------------------- | ----------------------------------------------------------------------------------- |
| `scroll`                                  | `contained`（整屏固定、内容区独立滚动，后台）/ `document`（文档流、窗口滚动，门户） |
| `brand`                                   | 品牌区（标题 / 副标题 / 跳转）                                                      |
| `nav`                                     | 导航分组与激活判定                                                                  |
| `tabsScope`                               | 标签页作用域（`admin` / `portal`）                                                  |
| `pageTitle`                               | 当前页面标题（通常取 `useShellLayout().pageTitle`）                                 |
| `launcher` / `user` / `search`            | 应用启动器、用户菜单、全局搜索分组                                                  |
| `sidebar`                                 | 宽度 / 折叠态持久化 key 与范围；不传则不渲染侧栏                                    |
| `showSidebar`                             | 默认 `true`，与 `sidebar` 同时为真才渲染                                            |
| `breadcrumb` / `backTarget` / `crossLink` | 面包屑、返回目标、跨壳入口                                                          |
| `topNav`                                  | 顶部二级导航配置                                                                    |
| `glow`                                    | 氛围光晕：`always`（默认）/ `unless-flush`                                          |
| `contentMaxWidth` / `footer`              | 内容区最大宽度（默认 `false`）、页脚左右文案（默认框架署名）                        |

- 侧栏尺寸与持久化键接受 `MaybeRefOrGetter`，运行期切换即时生效。
- 侧栏键统一为 `${storagePrefix}:shell:${scope}:sidebar-*`。
- 插槽：`default`（外部路由出口，如 `<NuxtPage>`）、`mobile-brand`、`drawer-brand`、`drawer-extras`、`header-actions`、`header-user`。

## useShellLayout

收敛门户与后台共用的外壳装配：导航分组、激活判定、启动器、标签登记、用户菜单、搜索分组、侧栏存储键与历史键迁移。布局只声明差异。

```ts
const shell = useShellLayout({
  scope: "admin",
  home: "/admin",
  variant: "admin",
  sidebarPosition: "inline", // portal 用 fixed
  crossLink: { label: "前往门户", to: "/" },
  decorateSections: (sections) => sections,
});
```

返回：`sections`、`flatItems`、`isActive(to)`、`activeItem`、`activeApp`、`pageTitle`、`brand`、`nav`、`sidebar`、`launcher`、`launcherApps`、`crossLink`、`user`、`buildSearchGroups(actions?)`、`search(placeholder, actions?)`、`handleLogout()`、`toggleTheme()`，以及 `config` / `theme` / `auth` / `menu` / `route` / `router`。

`pageTitle` 的优先级：`usePageTitle` 覆盖 → 菜单标题 → 路由 `meta.title` → 激活导航项。

## 外壳组件

| 组件                                     | 用途                                             |
| ---------------------------------------- | ------------------------------------------------ |
| `AppLauncher`                            | 应用启动器面板                                   |
| `ShellUserMenu`                          | 用户菜单 / 账户面板，见下                        |
| `NotificationBell`                       | 通知铃铛与未读数（配合 `useNotificationStore`）  |
| `ShellNavList` / `ShellNavItems`         | 侧栏导航                                         |
| `ShellSearchButton` / `ShellSearchPanel` | 全局搜索入口与面板                               |
| `CommandPalette`                         | 独立命令面板（DashboardSearch 封装，不依赖外壳） |
| `TabsBar`                                | 标签页条                                         |
| `BrandMark` / `BrandTile` / `UserAvatar` | 品牌与头像                                       |
| `ThemeSettingsButton`                    | 主题面板入口                                     |
| `RouteTransition`                        | 内置路由过渡（默认插槽注入页面时不渲染）         |

## ShellUserMenu

| 属性                               | 默认                        | 说明                       |
| ---------------------------------- | --------------------------- | -------------------------- |
| `name` / `role`                    | —                           | 必填                       |
| `username` / `email`               | —                           | 头像散列与副标题           |
| `items`                            | —                           | 下拉菜单项                 |
| `variant`                          | `"menu"`                    | `menu` / `panel`           |
| `panelItems` / `logout` / `footer` | `[]` / — / `""`             | 面板快捷入口与底部         |
| `compact` / `side` / `collapsed`   | `false` / `"top"` / `false` | 顶栏紧凑、弹出方向、折叠态 |

```ts
interface ShellUserPanelItem {
  key?: string;
  label: string;
  description?: string;
  icon?: string;
  to?: string;
  onSelect?: () => void;
  disabled?: boolean;
}
```

面板只负责呈现与关闭，主题切换、退出登录等动作由宿主通过 `onSelect` 注入。

## CommandPalette

与外壳解耦的通用命令面板，直接封装 `UDashboardSearch`：

| 属性                    | 默认                     | 说明                                              |
| ----------------------- | ------------------------ | ------------------------------------------------- |
| `v-model:open`          | `false`                  | 面板开关                                          |
| `v-model:search-term`   | `""`                     | 搜索词                                            |
| `groups`                | —                        | 必填，`CommandPaletteGroup<CommandPaletteItem>[]` |
| `title` / `description` | —                        | 面板标题与说明                                    |
| `placeholder`           | `uiConfig.common.search` | 输入框占位                                        |
| `shortcut`              | `"meta_k"`               | 打开面板快捷键                                    |
| `size`                  | `"md"`                   | sm / md / lg                                      |
| `loading`               | `false`                  | 加载态                                            |
| `closeOnSelect`         | `true`                   | 选中末级项后自动关闭                              |

事件 `select(item)`：选中末级项时抛出，宿主原有的 `item.onSelect` 仍会先执行。`CommandPaletteGroup` / `CommandPaletteItem` 类型可从 `@tagjs/ui` 或 `@tagjs/ui/shell` 导入。

## 参考实现

`packages/demo/src/shells/` 下的 `AdminShell` / `PortalShell` 展示两种产品形态的装配差异。
