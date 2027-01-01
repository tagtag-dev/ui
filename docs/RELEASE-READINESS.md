# 发布就绪：设计、运行手册与版本沿革

> 目标：把 `@tagjs/*` 从「内部可用」推进到「可稳定对外发布」。本文记录发布门禁的设计与验证证据、日常发布运行手册，以及按版本的沿革摘要。逐版本完整变更说明见 [`docs/release-notes/`](./release-notes/)，版本语义与稳定性承诺见 [`VERSIONING.md`](./VERSIONING.md)。

## 1. 当前状态

- **最新已发布版本：`0.1.9`**（2026-12-31 发布）；**待发布版本：`0.1.10`**（2027-01-01 准备发布）。`@tagjs/core` / `@tagjs/ui` / `@tagjs/pro` / `@tagjs/cli` 四包通过 `fixed` 配置同步升至 `0.1.10`；本地发布门禁全部通过，待由 Release 工作流发布至 npm 并创建 `v0.1.10` tag 与 GitHub Release。
- **本次发布内容**：`DateInput` 年度面板初始年份改为优先取已选周期年份、其次 `min` 年份，修复跨年后面板初始年份与选中周期不一致；统一后台演示页字号层级——菜单管理 / 组织架构管理树列表恢复默认 `md` 尺寸，角色权限矩阵主标签、设置页小节标题、表单预览标题、用户详情安全列表项与用户表格部门列统一为 `text-sm`；同步示例快照。无破坏性变更。
- 发布门禁已全部落地：格式与 lint/类型检查、单测与覆盖率、多应用构建、发布产物校验（publint / arethetypeswrong / tarball）、体积预算、文档覆盖、API 参考与示例快照一致性、E2E 与视觉回归。
- 版本管理已接入 Changesets：四包固定同版本，`pnpm changeset` 记录变更、`pnpm version:packages` 升版并自动同步 CLI 的 `FRAMEWORK_VERSION` 与示例依赖。
- 仓库地址：`https://github.com/tagtag-dev/ui`；npm scope `@tagjs` 与 Secret `NPM_TOKEN` 均已配置。

0.0.8 的实测验收数据（发布快照）：

| 项目       | 结果                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------- |
| 公开组件   | 73 个（`@tagjs/ui` 73 / `@tagjs/pro` 10），`docs:check` 分类 / API / 演示覆盖通过                 |
| 单测       | UI 134 文件 / 1015 例、Core 26 文件 / 223 例、Pro 24 文件 / 218 例、CLI 63 例全部通过             |
| UI 覆盖率  | statements 89.92% / branches 82.64% / functions 89.26% / lines 92.53%（门槛 85 / 80 / 84 / 88）   |
| 体积预算   | 124 个 chunk / 148.8 KB（预算 160 KB），最大 chunk 5.2 KB（预算 7 KB）                            |
| 构建与校验 | `pnpm check` / `pnpm test` / `pnpm build:libs` / `pnpm verify:pack` / `pnpm verify:size` 全部通过 |

0.1.0 的本地门禁实测（2026-12-22）：

| 项目       | 结果                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 公开组件   | 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 10），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过                                        |
| 单测       | UI 160 文件 / 1210 例、Core 26 文件 / 223 例、Pro 25 文件 / 224 例、CLI 63 例全部通过                                               |
| 体积预算   | 156 个 chunk / 189.6 KB（预算 192 KB，余量约 2.4 KB），最大 chunk 6.1 KB（预算 7 KB）                                               |
| 发布产物   | `pnpm build:libs`（10/10，attw / publint 干净）、`pnpm verify:pack`（四包 0.1.0）、`pnpm verify:size`、`pnpm publish:libs:dry` 通过 |
| 构建与校验 | `pnpm check` / `pnpm test` / `pnpm check:examples:build` / CLI 与 Vue / Nuxt / Pro 示例类型检查全部通过                             |

0.1.1 的本地门禁实测（2026-12-22）：

| 项目       | 结果                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 公开组件   | 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 10），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过                                        |
| 单测       | `pnpm test` 4/4 包全部通过（UI / Core / Pro / CLI）                                                                                 |
| 体积预算   | 156 个 chunk / 190.1 KB（预算 192 KB），最大 chunk 6.1 KB（预算 7 KB）                                                              |
| 发布产物   | `pnpm build:libs`（10/10，attw / publint 干净）、`pnpm verify:pack`（四包 0.1.1）、`pnpm verify:size`、`pnpm publish:libs:dry` 通过 |
| 构建与校验 | `pnpm check` / `pnpm test` / `pnpm check:examples:build` 全部通过                                                                   |

0.1.2 的本地门禁实测（2026-12-25）：

| 项目       | 结果                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 公开组件   | 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 10），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过，文档代码片段编译 5 文件 / 75 片段通过 |
| 单测       | `pnpm test` 4/4 包全部通过（UI / Core / Pro / CLI）                                                                                 |
| 体积预算   | 156 个 chunk / 199.1 KB（预算 204 KB），最大 chunk 12.1 KB（`DataTable.vue.js`，预算 13 KB）                                        |
| 发布产物   | `pnpm build:libs`（10/10，attw / publint 干净）、`pnpm verify:pack`（四包 0.1.2）、`pnpm verify:size`、`pnpm publish:libs:dry` 通过 |
| 构建与校验 | `pnpm check`（含 `check:snippets`）通过                                                                                             |

0.1.3 的本地门禁实测（2026-12-28）：

| 项目       | 结果                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 公开组件   | 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 10），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过，文档代码片段编译 5 文件 / 75 片段通过 |
| 单测       | `pnpm test` 4/4 包全部通过（UI 167 文件 / 1396 项；Core / Pro / CLI 通过）                                                          |
| 体积预算   | 157 个 chunk / 196.1 KB（预算 204 KB），最大 chunk 9.7 KB（`DataTable.vue.js`，预算 13 KB）                                         |
| 发布产物   | `pnpm build:libs`（10/10，attw / publint 干净）、`pnpm verify:pack`（四包 0.1.3）、`pnpm verify:size` 通过                          |
| 构建与校验 | `pnpm check`（含 `check:tokens` / `check:changelog` / `check:snippets`）通过                                                        |

0.1.10 的本地门禁实测（2027-01-01）：

| 项目       | 结果                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 公开组件   | 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 15），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过，文档代码片段编译 5 文件 / 75 片段通过 |
| 单测       | `pnpm test` 4/4 包全部通过（UI 168 文件 / 1395 例、Core 237 例、Pro 40 文件 / 354 例、CLI 69 例）                                   |
| 体积预算   | `pnpm verify:size` 通过：157 个 chunk / 194.9 KB（预算 204 KB），最大 chunk 9.7 KB（`DataTable.vue.js`，预算 13 KB）                |
| 发布产物   | `pnpm build:libs`（10/10，attw / publint 干净）、`pnpm verify:pack`（四包 0.1.10）、`pnpm verify:size` 通过                         |
| 构建与校验 | `pnpm exec vp check --fix` 与 `pnpm check` 全部通过（0 错误 0 告警，含 `check:changelog` 最新 0.1.10）                              |

0.1.9 的本地门禁实测（2026-12-31）：

| 项目       | 结果                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 公开组件   | 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 15），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过，文档代码片段编译 5 文件 / 75 片段通过 |
| 单测       | `pnpm test` 4/4 包全部通过（UI 168 文件 / 1395 例、Core 237 例、Pro 40 文件 / 354 例、CLI 69 例）                                   |
| 体积预算   | `pnpm verify:size` 通过：157 个 chunk / 194.9 KB（预算 204 KB），最大 chunk 9.7 KB（`DataTable.vue.js`，预算 13 KB）                |
| 发布产物   | `pnpm build:libs`（10/10，attw / publint 干净）、`pnpm verify:pack`（四包 0.1.9）、`pnpm verify:size` 通过                          |
| 构建与校验 | `pnpm exec vp check --fix` 与 `pnpm check` 全部通过（0 错误 0 告警，含 `check:changelog` 最新 0.1.9）                               |

0.1.8 的本地门禁实测（2026-12-31）：

| 项目       | 结果                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 公开组件   | 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 15），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过，文档代码片段编译 5 文件 / 75 片段通过 |
| 单测       | `pnpm test` 4/4 包全部通过（UI 167 文件 / 1389 例、Core 237 例、Pro 40 文件 / 354 例、CLI 69 例）                                   |
| 覆盖率     | Pro statements 99.14 / branches 97.22 / functions 99.33 / lines 99.62，四项全部越过门禁                                             |
| 发布产物   | `pnpm verify:pack`（四包 0.1.8）、`pnpm verify:size` 通过                                                                           |
| 构建与校验 | `pnpm exec vp check --fix` 与 `pnpm check` 全部通过（0 错误 0 告警）                                                                |

0.1.7 的本地门禁实测（2026-12-30）：

| 项目       | 结果                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 公开组件   | 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 15），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过，文档代码片段编译 5 文件 / 75 片段通过 |
| 单测       | `pnpm test` 4/4 包全部通过（UI 167 文件 / 1389 例、Core 237 例、Pro 40 文件 / 333 例、CLI 69 例）                                   |
| 体积预算   | 157 个 chunk / 194.9 KB（预算 204 KB），最大 chunk 9.7 KB（`DataTable.vue.js`，预算 13 KB）                                         |
| 发布产物   | `pnpm build:libs`（10/10，attw / publint 干净）、`pnpm verify:pack`（四包 0.1.7）、`pnpm verify:size` 通过                          |
| 构建与校验 | `pnpm exec vp check --fix` 与 `pnpm check` 全部通过（0 错误 0 告警，含 `check:tokens` / `check:changelog` / `check:snippets`）      |
| 类型检查   | `pnpm typecheck` 4/4 包通过（core / ui / pro / apps/pro）                                                                           |

0.1.6 的本地门禁实测（2026-12-30）：

| 项目       | 结果                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 公开组件   | 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 15），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过，文档代码片段编译 5 文件 / 75 片段通过 |
| 单测       | `pnpm test` 4/4 包全部通过（CLI 69 项，含 Vue / Nuxt 生成项目标题改写断言）                                                         |
| 体积预算   | 157 个 chunk / 196.1 KB（预算 204 KB），最大 chunk 9.7 KB（`DataTable.vue.js`，预算 13 KB）                                         |
| 发布产物   | `pnpm build:libs`（10/10，attw / publint 干净）、`pnpm verify:pack`（四包 0.1.6）、`pnpm verify:size` 通过                          |
| 构建与校验 | `pnpm exec vp check --fix` 与 `pnpm check` 全部通过（0 错误 0 告警，含 `check:tokens` / `check:changelog` / `check:snippets`）      |

0.1.5 的本地门禁实测（2026-12-30）：

| 项目       | 结果                                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 公开组件   | 99 个（`@tagjs/ui` 99 / `@tagjs/pro` 15），`docs:check` 分类 / API / 演示 / 发版文档覆盖通过                                   |
| 单测       | `pnpm test` 4/4 包全部通过（CLI 69 项，新增菜单导航与校验测试）                                                                |
| 体积预算   | 157 个 chunk / 196.1 KB（预算 204 KB），最大 chunk 9.7 KB（`DataTable.vue.js`，预算 13 KB）                                    |
| 发布产物   | `pnpm build:libs`（10/10，attw / publint 干净）、`pnpm verify:pack`（四包 0.1.5）、`pnpm verify:size` 通过                     |
| 构建与校验 | `pnpm exec vp check --fix` 与 `pnpm check` 全部通过（0 错误 0 告警，含 `check:tokens` / `check:changelog` / `check:snippets`） |

## 2. 发布门禁设计（P0 / P1 完成明细）

以下 6 项 P0 与 8 项 P1 均已落地并通过验证，是发布稳定性的基础。

| #    | 改造项                            | 落地内容                                                                                                                                                                                                              | 验证证据                                                                   |
| ---- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| P0-1 | 缺 npm 发布元数据                 | `ui` / `core` / `pro` / `cli` 补齐 `author`、`homepage`、`repository`（含 `directory`）、`bugs`、`keywords`、`publishConfig.access=public`                                                                            | tarball 内 `package.json` 字段完整；脚本逐字段断言                         |
| P0-2 | `@nuxt/ui` 放在 dependencies      | 改为 `peerDependencies`（`catalog:` → 发布时 `^4.13.2`），同时加入 `devDependencies` 供本地构建；`tailwindcss` 为可选 peer                                                                                            | 发布清单显示 `peerDependencies["@nuxt/ui"]="^4.13.2"`；docs/admin 构建通过 |
| P0-3 | `@tagjs/core` peer 被压成精确版本 | `ui` / `pro` 的 peer 从 `workspace:*` 改为 `workspace:^`                                                                                                                                                              | 发布清单显示 peer 使用 `^` 范围                                            |
| P0-4 | CI 未校验发布产物                 | 新增 `scripts/verify-packages.mjs` 与 `pnpm verify:pack`；CI 增加 `Pack` job；`release` 脚本串联 `build:libs && check && verify:pack && verify:size && publish:libs`；根依赖加入 `publint` 与 `@arethetypeswrong/cli` | 本地 `verify:pack` 4/4 通过；CI 配置已接入                                 |
| P0-5 | apps 未在 CI 构建                 | CI `Build` job 同时构建 `@tagjs/docs`、`@tagjs/admin` 与 `@tagjs/nuxt-example`                                                                                                                                        | 本地等价命令均构建成功                                                     |
| P0-6 | 0.x 无稳定性承诺                  | 新增 `VERSIONING.md`（semver 语义、1.0 准入、废弃策略、发布门禁、依赖约定），根 README 增加「版本与稳定性」入口；版本说明归档至 `docs/release-notes/`                                                                 | 文档已生成并纳入格式化检查                                                 |

P1 完成情况：覆盖率阈值、SSR 冒烟与 Nuxt 4 集成（静态 SPA）、E2E（Chromium / WebKit / Pixel 7）、文档覆盖门禁、包元数据、体积预算、API 表自动生成与版本化文档均已落地；语言包独立为按需加载，UI / Pro 构建启用 minify。视觉回归由 `playwright.config.ts` + `.github/workflows/visual.yml` 承担。

## 3. 发布前人工前置（必须）

1. **npm scope（已完成）**：npm 组织已创建，发布 scope 为 `@tagjs`（维护者账号不在文档中记录）；`@tagtag` 与 `@tagtag-dev` 已被他人占用。
2. **仓库 Secret**：`NPM_TOKEN`（Granular Access Token，对 `@tagjs` 有读写权限，需开启 Bypass 2FA）；也可迁移 npm Trusted Publishing（OIDC）后移除该变量。
3. **公开地址**：repository `https://github.com/tagtag-dev/ui`（子目录 `packages/*`）、homepage `https://ui.tagtag.cn`、bugs `https://github.com/tagtag-dev/ui/issues`。地址变更时改各包 `package.json` 后重跑 `pnpm verify:pack`。

## 4. 发布运行手册

```bash
# 1) 记录变更
pnpm changeset                    # 写入 .changeset/*.md，选择受影响的包与 bump 类型

# 2) 本地门禁（发版前先执行 vp check --fix 自动修复格式与 lint）
pnpm exec vp check --fix
pnpm check                        # 格式 / lint / 类型 / 示例快照 / 模板版本 / API / 文档覆盖
pnpm test
pnpm build:libs
pnpm verify:pack
pnpm verify:size

# 3) 升版并提交版本 PR（CI 由 changesets/action 维护版本 PR，维护者合并）
pnpm version:packages             # changeset version + 同步 FRAMEWORK_VERSION + 重建 examples

# 4) 发布（合并版本 PR 后，由 Release 工作流执行）
#    顺序固定 core → ui → pro → cli；workspace:^ 发布时重写为真实范围版本
#    Release 工作流发布成功后自动创建 v<version> tag 与 GitHub Release
```

- `pnpm release` = `build:libs && check && verify:pack && verify:size && publish:libs`，一次性完成门禁与正式发布；`release:beta` 走 `beta` 标签，验收后再用 `npm dist-tag add` 提升到 `latest`。
- 首发 `0.0.1` 曾使用 beta 标签，自 `0.0.2` 起直接发布 `latest`。
- 发布后若个别包未在 npm 上生效，可用 Release 工作流的 `only` 输入（`core` / `ui` / `pro` / `cli`）单独重发该包，其余包不会重复发布。
- `pnpm release` 只推送当前版本、不自动改号；版本号与 npm 上已有版本相同时 `pnpm publish` 返回 `no new packages`。升版统一走 Changesets。
- 发布后自动校验见 §6。

## 5. 验收快照（0.1.3 发布产物）

- `@tagjs/ui` tarball：`peerDependencies` = `@nuxt/ui ^4.13.3`、`@tagjs/core ^0.1.3`、`echarts ^6.1.0`、`nuxt ^4.1.0`、`pinia ^4.1.1`、`tailwindcss ^4.3.5`、`vue ^3.5.48`、`vue-router ^5.7.6`；可选 peer 为 `nuxt`、`@nuxt/kit ^4.7.1`、`tailwindcss`、`echarts`。
- `@tagjs/ui` dependencies：`@internationalized/date ^3.12.4`、`uqr ^0.1.3`。
- `@tagjs/core` tarball：`peerDependencies` = `ofetch ^1.5.1`、`pinia ^4.1.1`、`vue ^3.5.48`、`vue-router ^5.7.6`；保留 `./demo` 子入口。
- `@tagjs/pro` tarball：仅暴露 `./designer`、`./flow` 子入口，不再包含根入口与历史许可证工具。
- `@tagjs/cli` tarball：仅含 `bin/`、`src/`、`templates/vue-lite`、`templates/nuxt-lite`，依赖仅 `giget`。
- 所有包 tarball 中不含 `workspace:` / `catalog:` 协议残留，`publishConfig.access = "public"`，声明为 peer 的 `@tagjs/*` 使用 `^` 范围。

## 6. 发布后自动校验

- `scripts/verify-release.mjs`（`pnpm verify:release`）：按包版本轮询 npm registry，校验四包 `dist-tags.latest` 与目标版本一致并确认 tarball 可访问；支持 `--version` 与 `NPM_REGISTRY` / `RELEASE_VERIFY_TIMEOUT_MS` 覆盖。
- `.github/workflows/post-release.yml`：监听真实发布打出的 `v*` tag（另支持手动 `workflow_dispatch`），依次执行 npm registry 校验、GitHub Release 校验，以及 `pnpm dlx @tagjs/cli@<version> example vue app` 冒烟（断言项目名重写、`@tagjs/ui` 版本匹配、无 `workspace:` / `catalog:` / `@tagjs/demo` 残留）。触发条件为 tag push 而非 `workflow_run`，避免 `dry_run` 完成后误触发。

## 7. 版本沿革

完整变更说明见各版本归档；下表仅列关键节点。

| 版本   | 日期       | 关键变更                                                                                                                                                                                                           | 归档                                                     |
| ------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| 0.1.10 | 2027-01-01 | 修复 `DateInput` 年度面板跨年后初始年份与选中周期不一致（优先已选周期年份、其次 `min`）；统一后台树列表、列表主标签、设置小节标题与表单预览字号层级；同步示例快照。无破坏性变更                                    | [release-notes/0.1.10](./release-notes/0.1.10/README.md) |
| 0.1.9  | 2026-12-31 | 修复独立 Vite 项目开发模式下编程式通知无反应（`@tagjs/ui/vite` 自动排除 `@tagjs/*` 预构建，消除模块级状态双实例）；修正 `themeBoot` 类型声明依赖 `vite`；补充 `ui()` 组合测试。无破坏性变更                        | [release-notes/0.1.9](./release-notes/0.1.9/README.md)   |
| 0.1.8  | 2026-12-31 | Vue 3.5 迁移收尾（24 组件补迁移解构 props / useTemplateRef，修复同名遮蔽）；Watermark 响应性缺陷修复；补齐 21 个边界测试、清理死代码；CI 体积门禁 2% 容差带。无破坏性变更                                          | [release-notes/0.1.8](./release-notes/0.1.8/README.md)   |
| 0.1.7  | 2026-12-30 | 组件迁移 Vue 3.5 响应式 props 解构 / `useTemplateRef` / `defineModel`，移除旧浏览器降级；删除 Flow 旧字段与 v1 快照、筛选字符串 DSL 等历史兼容代码（含破坏性变更）；修复 `apps/pro` 类型检查；设计器 UX 与令牌合规 | [release-notes/0.1.7](./release-notes/0.1.7/README.md)   |
| 0.1.6  | 2026-12-30 | 修复主题设置侧栏背景预览缩略图不显示并提高渐变浓度；CLI 生成项目同步改写 `adminTitle` / `titleSuffix` 与 `.env.example` 默认值，不再残留 `TAGTAG ADMIN`；更新 CLI 使用指南与单测                                   | [release-notes/0.1.6](./release-notes/0.1.6/README.md)   |
| 0.1.5  | 2026-12-30 | 文档站 Open Source 模块收口；Pro 演示站迁移 Imperial Gold 黑金工程视觉与 Geist 字体；Core 修复首页权限路由死循环；CLI 轻量模板菜单侧栏、页面 / 按钮权限、共享 Pinia 状态、`vue-tsc` 与构建分包                     | [release-notes/0.1.5](./release-notes/0.1.5/README.md)   |
| 0.1.4  | 2026-12-30 | Pro BPM：并行分支 / 汇聚、或签 / 会签 / 依次审批、待办认领 / 转办 / 委派 / 加签 / 撤回 / 超时 / 抄送已读、定义版本与 v2 快照、节点表单绑定与字段权限、移动端触摸适配；Pro 演示站 macOS 风格；文档页扩容            | [release-notes/0.1.4](./release-notes/0.1.4/README.md)   |
| 0.1.3  | 2026-12-28 | 设计令牌与 Nuxt UI 主题规范收口（语义色对比度自动选档、密度 / 字体族 / 高对比度、首屏缓存、官方 `ui` 配置覆写 29 个交互组件焦点环）；DataTable / 远程下拉拆分；令牌与 Changelog 门禁                               | [release-notes/0.1.3](./release-notes/0.1.3/README.md)   |
| 0.1.2  | 2026-12-25 | DataTable 系统性增强（多级表头、单元格合并、树形异步加载与重试、结构化筛选、选择全部筛选结果、持久化与导出范围、拖拽守卫）；Core 菜单页面级缓存；日期区间窄屏宽度自适应；文档片段与宿主应用体积门禁                | [release-notes/0.1.2](./release-notes/0.1.2/README.md)   |
| 0.1.1  | 2026-12-22 | 组件与实例画廊细节修复：Calendar 宽度自适应、Breadcrumb 移动端不截断、DateInput / FileUpload 可访问名称、紧凑按钮热区；6 个画廊统一打磨                                                                            | [release-notes/0.1.1](./release-notes/0.1.1/README.md)   |
| 0.1.0  | 2026-12-22 | 通用组件补齐至 99 个（日期时间 / 树形 / 穿梭 / 级联 / 虚拟下拉 / 看板 / 通知 / 命令面板等）；DataTable 合计行、列宽拖拽、行拖拽排序与 xlsx 导出                                                                    | [release-notes/0.1.0](./release-notes/0.1.0/README.md)   |
| 0.0.8  | 2026-12-21 | 完整示例去 demo 中间层并按业务域分组；CLI 模板命名统一；示例构建冒烟、视觉基线刷新与发布流程增强                                                                                                                   | [release-notes/0.0.8](./release-notes/0.0.8/README.md)   |
| 0.0.7  | 2026-12-21 | 移除全局兼容门面与 Pro 许可证遗留，统一运行时上下文；Core / UI / Pro 边界输入与浏览器 API 加固；依赖安全、Node 22 矩阵与发布校验                                                                                   | [release-notes/0.0.7](./release-notes/0.0.7/README.md)   |
| 0.0.6  | 2026-12-19 | P2 组件收口（`Tour` / `DiffViewer` / `Cropper` 等）；CLI 收敛为三轻量模板并新增 `tagtag example` 拉完整示例；后台 / 门户新增编辑详情改为独立路由页                                                                 | [release-notes/0.0.6](./release-notes/0.0.6/README.md)   |
| 0.0.5  | —          | 四包发布，`@tagjs/pro` 首次公开；`version:packages` 自动同步 `FRAMEWORK_VERSION`                                                                                                                                   | [release-notes/0.0.5](./release-notes/0.0.5/README.md)   |
| 0.0.4  | —          | 工程优化：Pro 开源、Changesets 接入、API 表自动生成、大组件拆分、体积与门禁加固                                                                                                                                    | [release-notes/0.0.4](./release-notes/0.0.4/README.md)   |
| 0.0.3  | —          | CLI 五模板与跨平台修复                                                                                                                                                                                             | [release-notes/0.0.3](./release-notes/0.0.3/README.md)   |
| 0.0.2  | —          | 公开 API 破坏性调整（BREAKING）                                                                                                                                                                                    | [release-notes/0.0.2](./release-notes/0.0.2/README.md)   |
| 0.0.1  | —          | 首发（beta 标签验收后提升为 latest）                                                                                                                                                                               | [release-notes/0.0.1](./release-notes/0.0.1/)            |

补充：`0.0.7` 收口了 `0.0.6` 之后在 `main` 上的缺陷修复（会话并发与登出竞态、消息总线异常逃逸、请求缓存生命周期、部门成环与数据一致性、CI dry-run 误触发等），并移除历史兼容门面与 Pro 许可证遗留。

## 8. 后续计划（暂缓）

当前项目主要由单人维护、直推 `main` 风险可控，以下措施暂不启用，待出现协作者或发布频率上升后再开启：

- **`main` 分支保护 / Ruleset**：触发条件为新增长期协作者或外部 PR 增多；届时启用禁止强推、要求 PR 合并、必需检查 `Check` / `Test` / `Build` / `Pack` / `E2E`，可配合短生命周期分支与 `CODEOWNERS`。注意组织策略目前禁止 GitHub Actions 创建 PR，版本 PR 仍需手动创建或先调整策略。
- **npm Trusted Publishing（OIDC）**：将 `release.yml` 从 `NPM_TOKEN` 迁移到 Trusted Publishing，移除长期 token，仅保留 `id-token: write` 与 provenance。
- **合并策略与保护细节**：按协作规模再评估 squash / rebase 线性历史、签名提交与合并队列，个人维护阶段不引入额外流程成本。

## 9. 安全与运行时加固

- **依赖安全**：`pnpm-workspace.yaml` 配置安全覆盖修复传递依赖漏洞；新增根脚本 `audit` 与 `.github/workflows/audit.yml`（每周一及 lockfile / workspace / package 变更的 PR 时执行，按 high 级别阻断）。
- **Node 最低版本门禁**：CI `Check` / `Test` 采用 Node 22 / 24 双版本矩阵，验证 `engines.node >=22.22.3` 承诺；其余任务保持 Node 24。
- **文档站 SEO**：新增路由级描述与 canonical / OG / Twitter 元信息、`sitemap.xml`（19 条 URL）与 `noindex` 404；`build:docs` 包含 sitemap 生成步骤。
- **静态部署响应头**：三个应用 `public/_headers` 增加安全头与指纹资源一年 immutable 缓存；示例快照同步重建。
