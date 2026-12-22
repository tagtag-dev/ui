# 0.0.8

发布日期：2026-12-21 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本聚焦 CLI 完整示例的目录结构收口：去掉生成项目里的 `demo` 中间层，统一页面命名与业务分组，并补齐示例构建冒烟与发布流程。

## 改进

- **完整示例去 `demo` 中间层**：`tagtag example vue|nuxt` 生成的项目按业务目录拍平——Vue 落到 `src/{pages,layouts,stores,components,composables,data,config}`，Nuxt 落到 `app/{views,layouts,shells,stores,components,composables,data,config}`，`app/pages` 保留文件路由薄包装。
- **页面命名与分组**：页面去掉冗余的 `Page` 后缀，按 `auth` / `portal` / `admin` 分域；本地导入同步改写为 `@/` 与 `~/` 别名，生成期禁止残留 demo 路径并校验全部本地导入可解析。
- **`init` 模板命名统一**：轻量模板页面统一为 `Home` / `Login` / `Dashboard` / `Users` / `Departments` / `Menus` / `Settings`。
- **后台分包细化**：`apps/admin` 构建细分 `vue` / `reka` / `nuxt` / `ui` / `vendor` 分组，消除 >1000 kB 的 chunk 警告。

## 工程

- **示例构建冒烟**：新增 `check:examples:build`，在 CI 中用本地依赖实际构建 `examples/vue` 与 `examples/nuxt`，防止生成结果无法构建。
- **测试稳定性**：`MessageProvider` 测试由固定等待改为轮询断言，消除 Node 22 慢 runner 下的时序抖动；重新生成 3 张过期的视觉回归基线。
- **发布流程**：Release 工作流支持按包重发与同步 npm dist-tag，补齐 Post-release 冒烟与版本一致性校验。

## 发布校验

- `pnpm check`（格式 / lint / 类型 / 示例快照 / 模板版本 / API / 文档覆盖）通过。
- CLI 测试 63 例、UI / Core / Pro 单测与覆盖率门禁通过；`pnpm test:visual` 通过。
- `pnpm build:libs`、`pnpm verify:pack`、`pnpm verify:size`、`pnpm check:examples:build` 全部通过。
- 发布后 `pnpm dlx @tagjs/cli@0.0.8 example vue app` 冒烟通过，四包 `latest` 与 `beta` dist-tag 均指向 `0.0.8`。
