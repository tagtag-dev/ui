# 0.1.6

发布日期：2026-12-30 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本是 0.1.5 之后的 patch 版本：修复主题设置侧栏背景预览缩略图的显示问题，并补齐 CLI 生成项目的标题命名改写。无破坏性变更与数据迁移。

## 主题设置

- **侧栏背景预览修复**：`sidebarPreview()` 末尾的纯色基底此前拼进 `backgroundImage`，浏览器会丢弃整条非法声明，导致主题面板里的背景色块发白、渐变不可见。现改为 `background` 简写，`ThemeSidebarPanel` 同步改用 `background` 绑定。
- **缩略图可读性**：沿用双层渐变几何，但提高预览浓度（辉光 68% / 18%，线条 38% / 26%，基底 `#f8fafc`），在 48px 色块中能清楚区分四种侧栏背景预设。

## CLI

- **生成项目标题跟随项目名**：`tagtag example` 与完整模板初始化现在会同步改写 `config/env.ts` 中的 `adminTitle` / `titleSuffix`，以及 `.env.example` 的 `VITE_APP_ADMIN_TITLE` / `VITE_APP_TITLE_SUFFIX` 默认值，生成后不再残留 `TAGTAG ADMIN`。
- **测试与文档**：补充 CLI 单测覆盖 Vue 与 Nuxt 两条生成路径；更新 `docs/cli-admin-template-guide.md` 的项目说明与命名改写描述。

## 发布校验

- `pnpm exec vp check --fix`（0 错误）
- `pnpm check`（格式 / lint / 类型 / 令牌 / 示例快照 / 模板版本 / API / 文档覆盖 / 文档片段 / Changelog）
- `pnpm test`、`pnpm build:libs`、`pnpm verify:pack`、`pnpm verify:size`
- 发版前无需数据库或环境变量迁移；本版本为 `0.x` patch，未包含 **BREAKING** 变更。
