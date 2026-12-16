# 主题与标签页

## 主题 Store

`useThemeStore()` 把主题写成 `:root` 上的 CSS 变量，运行时生效，无需重新构建。

| 设置 / 方法                                                | 说明                                                              |
| ---------------------------------------------------------- | ----------------------------------------------------------------- |
| `settings.mode` / `setMode("light" \| "dark" \| "system")` | 明暗模式                                                          |
| `settings.preset` / `applyPreset(id)`                      | 整套预设（配色 + 中性色 + 圆角）                                  |
| `applyPrimary(name)` / `applyNeutral(name)`                | 只换主色 / 中性色                                                 |
| `applyRadius(rem)` / `applyFontSize(px)`                   | 圆角与正文字号                                                    |
| `applySidebar(bg)` / `applyGradients(flag)`                | 侧栏背景与装饰渐变                                                |
| `apply()`                                                  | 手动重新应用当前设置（`settings` 变化时已自动触发，一般无需调用） |
| `toggleMode()` / `reset()`                                 | 切换明暗 / 恢复默认                                               |
| `isDark` / `resolvedMode`                                  | 当前解析结果                                                      |
| `currentPreset` / `isCustomized` / `themedCustomized`      | 展示用派生值                                                      |
| `radiusText(rem)`                                          | 圆角的可读文案（函数）                                            |

预设分两组（`findPreset` 会同时查两者）：

- `PRESETS`（核心 4 套）：`neutral`（默认）、`ocean`、`warm`、`contrast`。
- `GALLERY_PRESETS`（画廊 9 套）：`cobalt`、`sky`、`mint`、`iris`、`crimson`、`coral`、`sunset`、`bubblegum`、`parchment`。

旧 id 会自动迁移：`brand` / `site` / `default` → `neutral`，`mono` → `contrast`，`macos` → `ocean`。

`settings` 结构：`{ mode, preset, primary, neutral, radius, fontSize, sidebar, gradients }`；`applyPreset` 只重置配色与圆角，`fontSize` / `sidebar` / `gradients` 保留。

```ts
const theme = useThemeStore();
theme.applyPreset("ocean");
theme.setMode("dark");
```

设置持久化到 `localStorage`（键带 `storagePrefix`），并跨标签同步。

## 首屏主题

避免深色闪白：在 Vite 插件里注入，或用 `createThemeBootScript` 手动写入 `<head>`。

```ts
ui({ themeBoot: { storagePrefix: "my-app" } });
```

```ts
createThemeBootScript({ storagePrefix: "my-app" });
```

`storagePrefix` 必须与 `createTagTag` / Nuxt `tagtag.storagePrefix` 一致。

## 令牌

- 主题引擎写 `--ui-color-primary-*`、`--ui-color-neutral-*`，联动 `--ui-primary`、`--ui-radius`、`--ui-font-scale`。
- 明暗由 `html.dark` 切换；`system` 模式监听 `prefers-color-scheme`。
- 组件只消费语义令牌：`bg-default`、`bg-elevated`、`bg-muted`、`text-highlighted`、`text-muted`、`text-dimmed`、`border-default`、`text-primary`。
- 不要在组件里写死色值；Nuxt UI 配色在 `@layer theme`，未分层变量天然优先。

## 标签页 Store

`useTagTabsStore()` 按作用域（`admin` / `portal`）维护有序标签：

| 方法                                       | 说明                                                 |
| ------------------------------------------ | ---------------------------------------------------- |
| `add(scope, tab)`                          | 按路径去重，已存在时更新标题 / 图标                  |
| `remove(scope, path, currentPath)`         | 关闭，返回需要跳转的路径或 `null`                    |
| `closeOthers` / `closeLeft` / `closeRight` | 批量关闭，签名均为 `(scope, path, currentPath)`      |
| `closeAll(scope)`                          | 只保留固定标签，返回其路径                           |
| `reorder(scope, from, to)`                 | 拖拽重排，索引 0（固定标签）不参与                   |
| `tabsOf(scope)` / `barVisibleOf(scope)`    | 当前标签列表 / 标签条是否可见                        |
| `setBarVisible(scope, value)`              | 切换标签条可见性（持久化）                           |
| `affixOf(scope)` / `tabsByScope`           | 读取固定标签 / 原始按作用域列表                      |
| `restore()`                                | SSR 水合后补回本地会话标签（仅客户端挂载后调用一次） |

- 固定标签（不可关闭）每个作用域只有一条 `TagTab`：`createTagTag({ affix: { admin: { path, title, icon } } })` 或 `registerAffix(scope, tab)` 注入；核心兜底为 `{ path: "/", title: "首页" }`。
- `scope` 为 `"admin"` / `"portal"`，两套标签列表互不影响。
- 标签按作用域持久化到本地存储（键含 `storagePrefix`），布局在路由变化时调用 `add()`。
