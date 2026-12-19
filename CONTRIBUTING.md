# 贡献指南

感谢你愿意为 TAGTAG UI（`@tagjs/*`）做贡献。无论是缺陷修复、组件改进、文档补充还是脚手架体验优化，都欢迎提交。

## 环境要求

- Node.js ≥ 22.22.3（推荐 24 LTS）
- pnpm 12（版本由根 `packageManager` 固定）
- Git

## 本地开发

```bash
pnpm install
pnpm dev          # Admin 演示（http://localhost:5173）
pnpm dev:docs     # 文档站（http://localhost:5180）
pnpm dev:pro      # Pro 设计器演示（http://localhost:5190）
pnpm dev:nuxt     # Nuxt 4 集成示例
```

仓库使用 pnpm workspace 与 `catalog:` 统一依赖版本；新增依赖优先加到 `pnpm-workspace.yaml` 的 catalog 中，再在各包通过 `catalog:` 引用。

## 提交前检查

```bash
pnpm check         # 格式 + lint + 类型 + 模板/API 漂移
pnpm test          # 全量单元测试
pnpm docs:check    # 公开组件是否登记到文档分类
pnpm verify:size   # 组件库体积预算
```

常用补充命令：

```bash
pnpm --filter @tagjs/ui test:coverage  # 覆盖率门禁
pnpm gen:api                           # 组件源码变更后重新生成 API 文档与数据
pnpm gen:examples                      # 改动 apps/admin、apps/nuxt 或 @tagjs/demo 后同步完整示例
pnpm fmt                               # 自动格式化
```

## 修改约定

- 遵循各包既有代码风格：Vue 3 `<script setup lang="ts">`、TypeScript strict、组合式函数放 `composables/`。
- 组件对外契约（props / emits / slots）变更后，运行 `pnpm gen:api` 更新 `docs/API.md`、`docs/API-PRO.md` 与文档站数据；`pnpm check:api` 会校验漂移。
- 新增或导出公开组件时，同步登记到 `apps/docs/src/config/site.ts` 的组件分类与对应文档页，确保 `pnpm docs:check` 通过。
- 组件文案统一走 `uiConfig`，不要硬编码中文或英文界面文案；新增文案同时补 `zh-CN` 与 `en-US`。
- 涉及样式时优先使用语义令牌（`bg-default`、`text-muted`、`border-default` 等），保持浅色 / 深色与主题色可覆盖。
- 轻量模板改动后检查 `packages/cli/templates/`；完整示例由 `apps/admin`、`apps/nuxt` 与 `@tagjs/demo` 生成，改动这些应用后运行 `pnpm gen:examples`，并确认 `pnpm check:examples` 通过。
- 不要提交 `node_modules`、构建产物、覆盖率报告、`.env` 或任何真实凭证。

## 测试要求

- 修复缺陷时补充可复现的回归测试；新增组件或 composable 时补充单元测试。
- 交互与状态逻辑用 `@vue/test-utils` + happy-dom；SSR 相关的改动请覆盖 `packages/ui/src/__tests__/ssr.test.ts`。
- 可访问性规则使用 `expectNoA11yViolations` 做结构性冒烟，新增交互控件请提供可访问名称与键盘操作。
- 影响页面布局或主题的改动，可运行 `pnpm test:visual` / `pnpm test:e2e` 检查视觉与端到端用例。

## 提交与 Pull Request

1. 从 `main` 切出分支，保持单一主题。
2. 提交信息建议使用 Conventional Commits 风格（如 `fix(ui): ...`、`feat(pro): ...`、`docs: ...`）。
3. 面向用户的库包改动需要附 Changeset：

   ```bash
   pnpm changeset
   ```

   选择受影响的包与版本级别（patch / minor），写清变更说明与是否 **BREAKING**。纯文档、测试或 CI 改动可不附 Changeset。

4. 提交 PR 时填写模板中的变更说明、验证方式与关联 Issue；确认 `pnpm check`、`pnpm test` 与至少相关包的构建通过。
5. 不要直接修改各包 `version` 或 `CHANGELOG.md`，版本由 `pnpm version:packages` 统一提升。
6. 提交前请确保没有跳过 hooks，并处理评审意见后再合并。

## 行为准则

参与本项目即表示同意遵守 [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)。

## 安全问题

请勿在公开 Issue 或 PR 中披露漏洞细节，按 [SECURITY.md](./SECURITY.md) 私密报告。
