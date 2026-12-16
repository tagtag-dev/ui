# 0.0.4

发布日期：2026-12-16 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/cli` 三包同步发布

本版本聚焦「脚手架生成结果与仓库实例一致」：修复独立项目消费 `@tagjs/ui` 源码时 `U*` 组件不被自动导入、导致整页布局塌陷的问题，补齐抽屉与侧栏的高度与滚动，并把 CLI 模板快照从硬编码清单改为目录自动发现，发布前自动同步。

> 本次为补丁版本，无破坏性变更；但升级后请重新生成或更新依赖，以拿到 `@tagjs/ui` 的 `scanPackages` 修复。

## 修复

- **独立项目整块布局丢失**：生成的 `vue-full` / `nuxt-full` 项目里外壳、侧栏、卡片大面积不渲染，控制台报 `[Vue warn]: Failed to resolve component: UButton / UIcon / UTooltip ...`。根因是独立项目通过 `development` 导出条件消费到 `node_modules/@tagjs/ui/src/**`，而 Nuxt UI 的自动导入插件默认排除 `node_modules`，模板里的 `<U*>` 因此不被扫描。`@tagjs/ui/vite` 的 `ui()` 现在默认把 `@tagjs/ui`、`@tagjs/core` 并入 `scanPackages`，与 workspace 内消费源码的行为一致；仍可通过 `scanPackages` 选项继续追加自定义包。
- 侧栏抽屉导航在内容超长时不收缩、不滚动：`ShellNavList` 的 `drawer` 变体补 `min-h-0`。
- `Drawer` 主体高度塌陷、内容无法滚动：body 容器补 `h-full min-h-0`。

## 改进

- `packages/cli/scripts/sync-templates.mjs` 由约 23 / 28 条硬编码文件清单改为**目录自动发现 + 忽略清单**：新增页面、组件、样式无需再手工登记，减少模板漂移与漏文件。
- `@tagjs/cli` 增加 `prepack`，发布/打包前自动重建 `templates/vue-full`、`templates/nuxt-full` 快照；根仓库新增 `pnpm gen:templates` 便于本地重建。
- 生成项目的 `@tagjs/core` / `@tagjs/ui` 依赖范围由 `FRAMEWORK_VERSION` 统一为 `^0.0.4`（`^0.0.3` 不会解析到 `0.0.4`）。
- 快照仍由 `sync-templates --check` 校验（幂等，重复执行无 diff），纳入 `pnpm --filter @tagjs/cli check`。

## 文档

- 根 `README.md`、`docs/UI-INTEGRATION.md`、`packages/cli/README.md`、`packages/ui/README.md` 与文档站的 CLI / 快速开始页新增提示：pnpm 11+ 默认 `minimumReleaseAge=1440`（1 天），`@latest` 只会解析到发布满 24 小时的最新版，需立即使用新版时请显式指定版本号（文案不写死具体版本）。
- 发布说明归档于 `docs/release-notes/0.0.4/`。

## 发布校验

- `pnpm check`、`pnpm --filter @tagjs/cli check`（含模板快照 `--check`）通过。
- `pnpm test`：`@tagjs/core` 87 / `@tagjs/ui` 668 / `@tagjs/cli` 60 通过。
- `pnpm build:libs`、`pnpm verify:pack`（publint / arethetypeswrong / tarball 校验）、`pnpm verify:size` 通过。
- 修复前后对比（同一份 `vue-full` 生成项目，登录后进入后台仪表盘）：修复前 330 个 DOM 节点 / 439 字符文本、多条 `Failed to resolve component` 警告；修复后 542 个节点 / 713 字符文本，与 `apps/admin` 渲染结果一致，控制台无组件解析警告。
