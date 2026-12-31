# 0.1.9

发布日期：2026-12-31 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本是缺陷修复版本，聚焦独立 Vite 项目的开发模式兼容性。**无破坏性变更、无 API 变更**，升级即用。

## 缺陷修复

- **编程式通知在 dev 下无反应**：独立安装 `@tagjs/ui` 的 Vite 项目开发模式下，调用 `notifySuccess` / `notifyInfo` / `notifyWarning` / `notifyError` 后界面不出现通知卡片。根因是 Vite 依赖预构建把 `.ts` 入口（含 `notification.ts` 的模块级通知队列）打包进 `.vite/deps`，而模板中的 `.vue` 文件被外部化为源码加载，同一状态模块因此出现两份实例：编程式调用写入预构建产物内的队列，`Notification` 宿主读取源码里的另一份，通知永远不会渲染；生产构建共享 chunk，不受影响。`@tagjs/ui/vite` 插件现自动注入 `optimizeDeps.exclude`（`@tagjs/ui`、`@tagjs/core`、`@tagjs/pro`），排除预构建后所有入口与 `.vue` 共享同一源码模块图，行为与生产构建一致；`message`、配置等模块级状态同样受益。
- **类型声明依赖**：`themeBoot` 插件的 `Plugin` 类型改为从 `vite` 引入，不再让发布的类型声明引用未声明的 `vite-plus`；`ui()` 返回值显式标注 `Plugin[]`。

## 开发体验

- **零配置且不覆盖宿主配置**：`optimizeDeps.exclude` 在 Vite 配置合并中按数组拼接，宿主已有的排除项会保留；排除插件通过 `apply: "serve"` 仅作用于开发服务器，不影响生产构建。
- **测试补齐**：新增 `ui()` 组合测试，覆盖插件顺序、`optimizeDeps.exclude` 注入、宿主 `colorMode` / `components` / 主题 / `themeBoot` 配置合并以及 `scanPackages` 去重。

## 发布校验

- `pnpm exec vp check --fix`（0 错误）
- `pnpm check`（格式 / lint / 类型 / 令牌 / 示例快照 / 模板版本 / API / 文档覆盖 / 文档片段 / Changelog）
- `pnpm test`（UI 168 文件 / 1395 例、Core 237 例、Pro 40 文件 / 354 例、CLI 69 例）
- `pnpm build:libs`、`pnpm verify:pack`（四包 0.1.9）、`pnpm verify:size`
- 升级无需任何迁移；修复仅涉及 `@tagjs/ui` 的 Vite 开发模式接入与类型声明。
