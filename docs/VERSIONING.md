# 版本与稳定性策略

本文说明 `@tagjs/*` 的版本语义、1.0 准入条件、废弃流程与发布门禁。目标用户是准备把 TagTag 引入生产环境的团队。

## 1. 当前阶段

- 当前版本：`0.1.4`（0.1.4 增强 `@tagjs/pro` BPM 流程设计与运行态能力并收口 Pro 演示站 / 文档页，见 `docs/release-notes/0.1.4/`；0.1.3 收口设计令牌与 Nuxt UI 官方主题覆写，见 `docs/release-notes/0.1.3/`；0.1.2 为 `DataTable` 系统性增强与 Core 菜单页面级缓存，修复日期区间组件窄屏宽度自适应，见 `docs/release-notes/0.1.2/`；0.1.0 补齐通用组件并扩至 99 个；0.1.1 为组件与实例画廊的缺陷、可访问性修复，见 `docs/release-notes/0.1.1/`）。
- `0.x` 期间遵循语义化版本的「意图」，但允许在 **minor** 版本中调整公开 API；每次不兼容变更都会在 `docs/release-notes/<version>/` 与文档站更新日志中标注 **BREAKING**。`0.0.1`–`0.0.8` 处于 0.0.x 早期窗口，公开导出收敛、模板调整、兼容门面移除与 `init -t vue-full|nuxt-full` 移除已按此方式标注；自 `0.1.0` 起新增组件按 minor、缺陷修复按 patch 递增。
- `patch` 只包含缺陷修复、可访问性修复、文档与内部实现调整，不新增破坏性行为。
- 公开 API 的定义：`@tagjs/*` 各入口的显式导出、组件的 props / emits / slots、CSS 设计令牌名称与语义、`@tagjs/ui/vite` 插件选项。

## 2. 1.0 准入条件

达到以下全部条件后才发布 `1.0.0`，并承诺此后的 semver 稳定性：

1. SSR 场景有可运行的冒烟示例（组件级 SSR 用例 + Nuxt 4 集成示例），组件在服务端渲染与 hydration 下无警告与不匹配。
2. 单元测试行覆盖率 ≥ 80%，并在 CI 中设置阈值；关键交互组件有 E2E（至少 Chromium + WebKit）。
3. 公开 API 冻结清单落地，所有废弃项有替代方案；无未解决的 P0 / P1 缺陷。
4. 发布产物校验（`publint`、`arethetypeswrong`、tarball 协议检查）在 CI 与发布流程中强制通过。
5. 文档覆盖全部公开组件，并提供与版本对应的文档快照。
6. 至少两个真实业务项目连续使用一个 minor 周期，无阻断性问题。

## 3. 废弃策略

- 通过 JSDoc `@deprecated` 标注，并在开发模式下输出一次性的 `console.warn`。
- 废弃项至少保留 **两个 minor** 版本；在 `CHANGELOG` 中给出替代写法与迁移片段。
- 仅在下一个 major（或 1.0 前约定的 breaking 窗口）移除废弃 API。

## 4. 发布流程与门禁

1. 变更说明：使用 Changesets（`pnpm changeset` 写入 `.changeset/*.md`，`pnpm version:packages` 提升版本、生成各包 `CHANGELOG.md` 并自动同步 CLI 的 `FRAMEWORK_VERSION`）；四个库包（`core` / `ui` / `pro` / `cli`）通过 `fixed` 配置保持同版本，历史说明归档在 `docs/release-notes/<version>/`。
2. CI 必须通过：`pnpm check`、`pnpm docs:check`、`pnpm test`、`pnpm --filter @tagjs/ui test:coverage`、`pnpm build:libs`、`pnpm build:docs`、`pnpm build:admin`、`pnpm verify:pack`、`pnpm verify:size`、`pnpm test:e2e`。
3. `pnpm verify:pack` 会实际执行 `pnpm pack`，校验 tarball 中：
   - 不含 `workspace:` / `catalog:` 协议残留；
   - `repository` / `homepage` / `bugs` / `author` / `keywords` / `publishConfig` 完整；
   - `publint` 与 `arethetypeswrong` 通过；
   - 声明为 peer 的 `@tagjs/*` 使用 `^` 范围。
4. 发布：`pnpm release` = `build:libs && check && verify:pack && verify:size && publish:libs`，按 `core → ui → pro → cli` 顺序推送 `@tagjs/*` 到 npm 公共仓库；CI 使用 `NPM_TOKEN`（Granular Token，需开启 Bypass 2FA）或 npm Trusted Publishing。Release 工作流在发布成功后会自动创建并推送 `v<version>` annotated tag、用 `docs/release-notes/<version>/README.md` 创建 GitHub Release（已存在则跳过；`dry_run` 时不执行）；发布前会执行 `check`、示例类型检查与全量单测。首发 `0.0.1` 用 `pnpm release:beta` 打 `beta` 标签，验收后再用 `npm dist-tag add` 提升到 `latest`。
5. 发布使用 npm 公共仓库，`publishConfig.access` 固定为 `public`。

## 5. 依赖约定

- `vue`、`vue-router`、`pinia`、`@tagjs/core`、`@nuxt/ui` 是 **peerDependencies**，由宿主提供，避免重复实例。
- `echarts` 是可选 peer，仅在使用 `@tagjs/ui/chart` 时需要。
- `tailwindcss`、`@nuxt/kit` 与 `nuxt` 为可选 peer，仅在 Nuxt 模块或样式 / 打包场景需要，由宿主或 Nuxt 工具链提供；Vite 宿主不再被强制安装。

## 6. 相关文档

- 发布改造执行记录与运行手册：[RELEASE-READINESS.md](./RELEASE-READINESS.md)
