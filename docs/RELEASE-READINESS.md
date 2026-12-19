# 发布就绪改造方案与执行记录

> 目标：把 `@tagjs/*` 从「内部可用」推进到「可对外发 beta」。本文记录 6 项 P0 的落地方式、验证证据与发布运行手册。

## 1. 结论

6 项 P0 已全部完成并通过本地验证：

- `pnpm check`：510 个文件格式通过，447 个文件 lint / 类型检查 0 errors（18 个 `unbound-method` warning）。
- `pnpm test`：3 个库包全部通过（`@tagjs/core` 87、`@tagjs/ui` 668、`@tagjs/cli` 30），`@tagjs/ui` 覆盖率门禁通过。
- `pnpm build:libs`、`@tagjs/docs`、`@tagjs/admin` 与 `@tagjs/nuxt-example` 构建通过。
- `pnpm verify:pack`：3 个发布包全部通过 publint、arethetypeswrong 与 tarball 协议校验。
- `pnpm verify:size`：入口、单 chunk 与组件合计均在预算内。
- `pnpm docs:check`：62 个公开组件全部登记到文档分类。
- `pnpm test:e2e`：`tests/e2e` 共 15 个用例，按 Chromium / WebKit / Pixel 7 三套 project 各跑一遍；本地 Chromium + 移动端 30/30 通过（WebKit 需先 `playwright install webkit`，CI 已覆盖）。

P1 已完成覆盖率阈值、SSR 冒烟、Nuxt 集成示例、E2E、文档覆盖门禁、包元数据、体积预算与 API 表自动生成；剩余按版本快照的文档。

npm scope `@tagjs` 已注册，发布权限与仓库 Secret `NPM_TOKEN` 均已配置，`@tagjs/{core,ui,cli}` 的 `0.0.1`、`0.0.2` 已发布到 npm，三包当前版本为 `0.0.3`，变更说明已归档在 `docs/release-notes/0.0.3/`。剩余动作是提交并推送本轮改动后，触发 Release 工作流同步发布 `0.0.3`（见 §4）。仓库地址已确定为 `https://github.com/tagtag-dev/ui`。

## 2. P0 完成明细

| #   | P0 问题                           | 落地改动                                                                                                                                                                                                     | 验证证据                                                                   |
| --- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| 1   | 缺 npm 发布元数据                 | `ui` / `core` / `cli` 补齐 `author`、`homepage`、`repository`（含 `directory`）、`bugs`、`keywords`、`publishConfig.access=public`                                                                           | tarball 内 `package.json` 字段完整；脚本逐字段断言                         |
| 2   | `@nuxt/ui` 放在 dependencies      | 改为 `peerDependencies`（`catalog:` → 发布时 `^4.13.2`），同时加入 `devDependencies` 供本地构建；`tailwindcss` 保留为普通依赖                                                                                | 发布清单显示 `peerDependencies["@nuxt/ui"]="^4.13.2"`；docs/admin 构建通过 |
| 3   | `@tagjs/core` peer 被压成精确版本 | `ui` / `pro` 的 peer 从 `workspace:*` 改为 `workspace:^`                                                                                                                                                     | 发布清单显示 `"@tagjs/core": "^0.0.1"`                                     |
| 4   | CI 未校验发布产物                 | 新增 `scripts/verify-packages.mjs` 与 `pnpm verify:pack`；CI 增加 `Pack` job；`release` 脚本改为 `build:libs && verify:pack && verify:size && publish:libs`；根依赖加入 `publint` 与 `@arethetypeswrong/cli` | 本地 `verify:pack` 3/3 通过；CI 配置已接入                                 |
| 5   | apps 未在 CI 构建                 | CI `Build` job 同时构建 `@tagjs/docs`、`@tagjs/admin` 与 `@tagjs/nuxt-example`                                                                                                                               | 本地等价命令均构建成功                                                     |
| 6   | 0.x 无稳定性承诺                  | 新增 `docs/VERSIONING.md`（semver 语义、1.0 准入、废弃策略、发布门禁、依赖约定），根 README 增加「版本与稳定性」入口；版本说明归档至 `docs/release-notes/`                                                   | 文档已生成并纳入格式化检查                                                 |

## 3. 发布前人工前置（必须）

1. **注册 npm scope（已完成）**：npm 组织已创建，发布 scope 为 `@tagjs`（维护者账号不在文档中记录）；`@tagtag` 与 `@tagtag-dev` 已被他人占用。
2. **配置仓库 Secret**：在 GitHub 仓库设置 `NPM_TOKEN`（Granular Access Token，对 `@tagjs` 有读写权限），release workflow 已引用该 Secret；也可改用 npm Trusted Publishing（OIDC）后移除该变量。
3. **确认公开地址**：当前元数据统一使用
   - repository：`https://github.com/tagtag-dev/ui`（子目录 `packages/*`）
   - homepage：`https://ui.tagtag.cn`
   - bugs：`https://github.com/tagtag-dev/ui/issues`

   若仓库或域名不同，只需改 3 个 `package.json` 的对应字段，再跑一次 `pnpm verify:pack`。

## 4. 发布运行手册

```bash
# 1) 本地门禁
pnpm install
pnpm check
pnpm test
pnpm build:libs
pnpm verify:pack

# 2) 记录变更（当前）
#    版本说明统一放在 docs/release-notes/<version>/ 下
#    （原 .changeset/*.md 已归档至 docs/release-notes/0.0.1/）

# 3) 发布（core → ui → cli）
#    首发 0.0.1 使用 beta 标签，验收后再提升
pnpm release:beta
#    = build:libs && verify:pack && verify:size && publish:libs:beta
#    CI 需 NPM_TOKEN；本地发布需 npm 2FA OTP
#    提升：npm dist-tag add @tagjs/ui@0.0.1 latest（core、cli 同理）
```

发布顺序无需手工干预：`publish:libs` 固定按 `core → ui → cli` 顺序发布，`workspace:^` 在发布时重写为真实范围版本。GitHub Actions 使用 `Release` 工作流（`dry_run=false`）时，会在 npm 发布成功后自动创建并推送 `v<version>` tag，并用 `docs/release-notes/<version>/README.md` 创建同名 GitHub Release（已存在则跳过）。

> **`0.0.1` / `0.0.2` 已发布，三包当前版本为 `0.0.3`**：历史变更说明归档在 `docs/release-notes/0.0.1/`、`0.0.2/` 与 `0.0.3/`。`0.0.2` 含公开 API 破坏性调整（见 `docs/release-notes/0.0.2/README.md` 的 BREAKING 一节）；`0.0.3` 聚焦 CLI 五模板与跨平台修复。`pnpm release` 只推送当前版本、不会自动改版本号；版本号与 npm 上已有版本相同时，`pnpm publish` 会返回 `no new packages`。需要自动版本管理时再启用 changesets。

## 5. 验收快照

- `@tagjs/ui` tarball（0.0.3）：`peerDependencies` = `@nuxt/ui ^4.13.2`、`@tagjs/core ^0.0.3`、`echarts ^6.1.0`、`pinia ^4.1.0`、`vue ^3.5.47`、`vue-router ^5.6.1`；可选 peer 为 `nuxt ^4.1.0`、`@nuxt/kit ^4.7.1`、`tailwindcss ^4.3.5`。
- `@tagjs/ui` dependencies：`@internationalized/date ^3.12.4`、`uqr ^0.1.3`（`tailwindcss` 已改为可选 peer）。
- `@tagjs/core` tarball（0.0.3）：`peerDependencies` = `ofetch ^1.5.1`、`pinia ^4.1.0`、`vue ^3.5.47`、`vue-router ^5.6.1`；保留 `./demo` 子入口。
- 所有包 tarball 中不再出现 `workspace:` / `catalog:` 协议。
- 所有包 `publishConfig.access = "public"`。

## 6. P1 完成情况

| 项                          | 状态     | 说明                                                                                                                                                                                                                                     |
| --------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 覆盖率阈值                  | 已完成   | 接入 `@vitest/coverage-v8` 与 `test:coverage`；阈值已提升至 statements 80 / branches 70 / functions 78 / lines 82，当前 83.59 / 72.84 / 80 / 85.56（1.0 目标 lines ≥ 80 已达成）；a11y 冒烟覆盖 20 例                                    |
| SSR 冒烟 / Nuxt 集成        | 已完成   | 7 个组件服务端渲染 + 无 DOM 环境用例共 8 条；`apps/nuxt` 真实 Nuxt 4 应用构建通过，以 `ssr: false` + `nitro.preset: static` 产出纯静态 SPA（`/admin/*` 已完整迁移后台：登录校验、AppShell、9 个功能页与组件画廊），`nuxt typecheck` 通过 |
| 视觉回归 / E2E              | 已完成   | 视觉回归由 `playwright.config.ts` + `.github/workflows/visual.yml`（`macos-latest`，基线为 `*-darwin.png`）承担；E2E 走 `playwright.e2e.config.ts` 与 `tests/e2e`，CI 覆盖 Chromium 与 WebKit                                            |
| 文档覆盖门禁                | 已完成   | `docs:check` 校验 62 个公开组件全部登记到文档分类                                                                                                                                                                                        |
| 包元数据                    | 已完成   | 补 `exports["./package.json"]`、`engines`                                                                                                                                                                                                |
| 体积预算                    | 已完成   | `verify:size`：入口 ≤ 8 KB、单 chunk ≤ 7 KB、组件合计 ≤ 132 KB（构建启用 minify）；当前入口最大 1.6 KB、最大 chunk 5.1 KB、106 个 chunk 合计 114.7 KB（相对当前体积余量约 15%）                                                          |
| API 表自动生成 / 版本化文档 | 部分完成 | `docs/API.md` 与文档站 `/docs/api` 均已由源码自动生成（覆盖 62 个组件，可搜索 props / emits / slots）；按版本快照的文档尚未提供                                                                                                          |

> 上表为 0.0.1 验收快照；0.0.2 的体积预算为 103 个 chunk 合计 172.8 KB / 190 KB（最大 chunk 7.2 KB / 10 KB），文档覆盖 62 个公开组件。`docs/release-notes/0.0.2/` 已与版本号对齐，0.0.2 已发布并创建 `v0.0.2` tag 与 GitHub Release。0.0.3 的体积预算与 0.0.2 持平（103 个 chunk、172.8 KB，最大 chunk 7.2 KB），发布说明已归档到 `docs/release-notes/0.0.3/`，提交推送后由 Release 工作流创建 `v0.0.3` tag 与 GitHub Release。

## 7. changesets 接入清单（可选）

发布已通过 `publish:libs` 直接可用（`core → ui → cli`）。changesets 仅在需要自动改版本号、生成 CHANGELOG 与打 tag 时接入。

### 7.1 安装并初始化

```bash
pnpm add -Dw @changesets/cli
pnpm changeset init
```

在 `pnpm-workspace.yaml` 的 `catalog` 中补回 `"@changesets/cli": ^3.2.0`（根 `devDependencies` 用 `catalog:` 引用时必需）。

### 7.2 恢复根脚本（`package.json`）

```json
"changeset": "changeset",
"version": "changeset version",
"release": "pnpm build:libs && pnpm verify:pack && pnpm verify:size && changeset publish"
```

### 7.3 确认 `.changeset/config.json`

```json
{
  "access": "public",
  "baseBranch": "main",
  "updateInternalDependencies": "patch",
  "ignore": ["@tagjs/admin", "@tagjs/docs", "@tagjs/pro"]
}
```

### 7.4 迁移已归档的发布说明（可选）

`docs/release-notes/0.0.1/*.md` 是初版说明素材。如需纳入 changeset，按 changeset 格式手工转换（frontmatter 指定包名与 bump 类型后放回 `.changeset/`）：

```md
---
"@tagjs/ui": patch
---

变更说明……
```

### 7.5 恢复 CI（`.github/workflows/release.yml`）

```yaml
on:
  push:
    branches: [main]

permissions:
  contents: write
  pull-requests: write
  id-token: write

# 在 steps 中恢复该步骤
- uses: changesets/action@v1
  with:
    version: pnpm version
    publish: pnpm release
    commit: "chore: version packages"
    title: "chore: version packages"
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
```

### 7.6 前置条件

- 初始化 git 仓库并推送到 `main`（changesets 依赖 git 提交与打 tag）。
- 确认 npm 上的 `@tagjs` scope 归属，并配置仓库 `secrets.NPM_TOKEN`。
- `0.0.1`、`0.0.2` 已发布，当前版本为 `0.0.3`；启用 changesets 后按常规流程 `changeset version` 升版本（`changeset publish` 只推送当前版本，不会自动跳号）。

### 7.7 验证

```bash
pnpm changeset          # 能正常写入 .changeset/*.md
pnpm changeset status   # 查看待发布包与版本变化
pnpm release            # 构建 + 产物校验 + 发布
```

## 8. 第二轮工程优化（已落地）

| 项                  | 落地内容                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pro 开源发布        | `@tagjs/pro` 解除 `private`，补齐 `author` / `homepage` / `repository` / `bugs` / `keywords` / `publishConfig`，版本对齐 `0.0.4`，`files` 排除 `__tests__`；`verify:pack` 目标扩展为 `ui / core / pro / cli`，`publish:libs*` 按 `core → ui → pro → cli` 发布；pro 已通过 publint、arethetypeswrong 与 tarball 校验。                                                                                                                                                          |
| Changesets 版本管理 | 安装 `@changesets/cli` 与 `@changesets/changelog-github`，新增 `.changeset/config.json`（四个 `@tagjs/*` 库包 `fixed` 同版本、`access=public`、GitHub changelog）；根脚本新增 `pnpm changeset`、`pnpm version:packages`。                                                                                                                                                                                                                                                      |
| API 表自动生成      | 新增 `scripts/gen-api.mjs`：从 `packages/ui` 组件源码解析 `defineProps` / `defineEmits` / `defineSlots`（含命名类型与 `withDefaults`），生成 `docs/API.md`（62 个组件）；`pnpm gen:api` 更新，`pnpm check:api` 接入 `pnpm check` 防漂移，生成文件不参与格式化。同步生成 `apps/docs/src/data/api.generated.ts`，文档站新增 `/docs/api` 页面按组件展示可搜索的 props / emits / slots 契约，导航与搜索已接入。                                                                    |
| 大组件拆分          | `DesignerInspector.vue` 由 858 行降至 221 行，拆出 `DesignerPageSettings`、`DesignerSpanPicker`、`DesignerContainerSection`、`DesignerTabsEditor`、`DesignerFieldSection`、`DesignerOptionsEditor`、`DesignerRulesPanel`、`DesignerLogicPanel`，并提取 `containerMeta.ts` 共享容器元数据；`apps/docs` 的 `HomePage.vue` 由 955 行降至 40 行，拆为 `components/home/*` 9 个板块与 `home-data.ts` 数据模块。对外 props / emits 契约保持不变，Pro 137 个单测全过，docs 构建通过。 |
| Changeset CI        | `ci.yml` 新增 PR 级 `changeset` job（`changeset status --since=origin/<base>`）；新增 `version.yml`，push `main` 后由 `changesets/action` 自动维护版本 PR，npm 发布仍由 `Release` 工作流人工触发。                                                                                                                                                                                                                                                                             |
| 体积与门禁          | 语言包已独立为 `dist/locales/{zh-CN,en-US}.js` 按需加载；UI / Pro 构建启用 minify，UI 组件总 gzip 由 178.3 KB 降至 114.7 KB / 132 KB（余量约 15%），最大 chunk 由 7.2 KB 降至 5.1 KB / 7 KB，`verify:size` 通过。`pnpm check` 串联 `vp check`、模板快照校验与 API 参考校验。                                                                                                                                                                                                   |

## 9. 0.0.5 发布与版本自动化

- 四个包 `@tagjs/core` / `@tagjs/ui` / `@tagjs/pro` / `@tagjs/cli` 已通过 Release 工作流（`NPM_TOKEN` 认证 + `NPM_CONFIG_PROVENANCE=true`）发布 `0.0.5`，其中 `@tagjs/pro` 为首次公开发布；已创建 `v0.0.5` tag 与 GitHub Release。后续可迁移至 npm Trusted Publishing（OIDC）以移除长期 `NPM_TOKEN`。
- 修复版本 PR 遗漏：`pnpm version:packages` 现在会在 `changeset version` 后执行 `scripts/sync-framework-version.mjs`，把 `packages/cli/src/templates.mjs` 的 `FRAMEWORK_VERSION` 自动对齐 core/ui 版本，避免发版时模板版本漂移导致 Check / Test / Pack 失败。

## 10. 0.0.6 发布结果（2026-12-19）

> 以下为 0.0.6 发布前后的实测结果，已随 `v0.0.6` 正式发布。

- 公开组件 **73 个**（`@tagjs/ui` 73 / `@tagjs/pro` 10），`pnpm docs:check` 校验分类登记、API 与演示完整覆盖，并已接入 `pnpm check`。
- `@tagjs/ui` 单测 **132 个文件 / 910 个用例**全部通过；覆盖率 statements 89.56% / branches 82.04% / functions 88.11% / lines 92.14%（门槛 85 / 80 / 84 / 88）。Core 87 / Pro 137 / CLI 64 例通过。
- `pnpm verify:size`：组件合计 **124 个 chunk / 144.8 KB**（预算 160 KB），最大 chunk 5.1 KB（预算 7 KB）。
- P2 已收口：`Tour`、`DiffViewer`、`Cropper` 落地，连同 `List` / `VirtualList` / `Calendar` / `Image` / `ImagePreview` / `AvatarGroup` / `Anchor` / `Affix` 一并进入本版本；富文本 / 代码编辑器、Map 适配、Pro 行业模板、主题市场、a11y 全量、键盘专项与 RTL 明确不再排期。
- 变更说明：`.changeset/ui-p2-components.md` 与 `.changeset/cli-example-command.md`（四包 patch，按仓库 0.0.x 节奏升至 0.0.6）。CLI 发布包仅含 `blank` / `vue` / `nuxt` 三模板与 `giget`，完整示例迁至仓库 `examples/vue`、`examples/nuxt`，由 `tagtag example vue|nuxt` 按发布标签拉取；`init -t vue-full|nuxt-full` 为 **BREAKING** 迁移提示，已写入 0.0.6 发布说明与文档站更新日志。
- 发布说明已归档：`docs/release-notes/0.0.6/README.md`；文档站更新日志、搜索索引、路线图与 `docs/VERSIONING.md` 已同步至 0.0.6。
- 发布流程加固：`scripts/sync-framework-version.mjs` 在版本提升后自动重建 `examples/*`，避免版本 PR 里示例依赖仍指向上一个版本；`scripts/verify-packages.mjs` 校验 CLI 包仅含轻量模板、`bin/tagtag.mjs` 与 `giget`；Release 工作流在发布前执行 `check`、Nuxt / Pro 示例检查与 `pnpm test`。
- 全量验证通过：`pnpm fmt`、`pnpm check`、`pnpm typecheck`、`pnpm test`、`pnpm build:libs`、`pnpm build:docs`、`pnpm build:admin`、`pnpm build:nuxt`、`pnpm verify:pack`、`pnpm verify:size`；本地 E2E 冒烟断言已更新为「三个轻量模板」。
- 发布注意：已发布的 `v0.0.5` 标签早于 `examples/`，需待 0.0.6 版本 PR 合并并运行 Release 工作流创建 `v0.0.6` 标签后，`tagtag example` 默认拉取才会生效；发布前可用 `--ref main` 验证。
- 发布执行：版本 PR 将两处 changeset 由 `minor` 修正为 `patch`，四包升至 `0.0.6` 且示例依赖同步为 `^0.0.6`；组织策略禁止 Actions 创建 PR（API 返回 409），版本 PR 由维护者手动创建并合并。Release 工作流先以 `dry_run=true` 验证再正式发布：四包已发布且 `latest=0.0.6`，已创建 `v0.0.6` tag 与 GitHub Release；从 registry 安装 `@tagjs/cli@0.0.6` 执行 `tagtag example vue my-app` 验证通过。Cloudflare Workers 三个站点在版本 PR 阶段因新版本尚未发布失败，发布后在 `main` 已恢复成功。

## 11. 发布后自动校验

- 新增 `scripts/verify-release.mjs`（`pnpm verify:release`）：按 `packages/core/package.json` 版本轮询 npm registry，校验四包 `dist-tags.latest` 与目标版本一致，并确认 tarball 可访问；支持 `--version` 与 `NPM_REGISTRY` / `RELEASE_VERIFY_TIMEOUT_MS` 覆盖。
- 新增 `.github/workflows/post-release.yml`：在 `Release` 工作流成功完成后自动触发（也支持手动 `workflow_dispatch`），依次执行 npm registry 校验、GitHub Release 校验、以及 `pnpm dlx @tagjs/cli@<version> example vue app` 冒烟（断言项目名重写、`@tagjs/ui` 版本匹配、无 `workspace:` / `catalog:` / `@tagjs/demo` 残留）。
- CI 工作流统一升级至 Node 24 运行时版本：`actions/checkout@v7`、`actions/setup-node@v7`、`pnpm/action-setup@v6`、`actions/upload-artifact@v7`，消除 Node 20 弃用告警；`Changeset` job 跳过 `changeset-release/*` 分支，避免版本 PR 因 changeset 已被消费而误报失败。

## 12. 安全、Node 兼容与文档 SEO 加固（2026-12-19）

- **依赖安全**：`pnpm-workspace.yaml` 新增安全覆盖 `tar@<8.0.2 → 8.1.10`、`glob@<14.0.6 → 14.0.9`、`minimatch@<11.0.8 → 11.0.19`，修复经 Nuxt / `@vercel/nft` / `node-pre-gyp` / `js-beautify` 传递引入的 21 high + 6 moderate；`pnpm audit --registry=https://registry.npmjs.org` 现为 0 漏洞。新增根脚本 `audit` 与 `.github/workflows/audit.yml`（每周一及 lockfile / workspace / package 变更的 PR 时执行，按 high 级别阻断）。
- **Node 最低版本门禁**：CI 的 `Check` 与 `Test` 改为 Node 22 / 24 双版本矩阵，验证 `engines.node >=22.22.3` 承诺；其余构建、E2E、发布任务保持 Node 24。
- **文档站 SEO**：新增 `apps/docs/src/data/seo-routes.json`（19 条路由描述与优先级）与 `apps/docs/src/lib/seo.ts`，路由切换后同步 `description` / `canonical` / `og:title` / `og:description` / `og:url` / Twitter 卡片，404 输出 `noindex`；首页补 `canonical` / `og:url` / `robots`。新增 `apps/docs/scripts/gen-sitemap.mjs`，文档站构建结束后生成 `dist/sitemap.xml`（19 条 URL），`robots.txt` 增加 `Sitemap` 声明；`build:docs` 改为走 `@tagjs/docs` 包脚本以包含 sitemap 步骤。
- **静态部署响应头**：`apps/docs` / `apps/admin` / `apps/nuxt` 的 `public/_headers` 增加基础安全头（`nosniff`、`Referrer-Policy`、`X-Frame-Options`、`Permissions-Policy`）与指纹资源一年 immutable 缓存（`/assets/*`、`/_nuxt/*`）；示例快照已同步重建。验证通过：`pnpm check`、`pnpm test`、`pnpm audit`、`pnpm build:docs`（sitemap 19 条）、`pnpm build:admin`、`pnpm build:nuxt`。

## 13. 后续计划（暂缓）

当前项目主要由单人维护、直推 `main` 风险可控，以下工程化措施暂不启用，待出现协作者或发布频率上升后再开启：

- **`main` 分支保护 / Ruleset**：触发条件为新增长期协作者、或外部 PR 增多。届时启用禁止强推与删除、要求 PR 合并、必需检查 `Check` / `Test` / `Build` / `Pack` / `E2E`（`Visual regression` 视稳定性决定），保留管理员紧急绕过；可配合短生命周期的 `feat/*` / `fix/*` 分支与 `CODEOWNERS`。注意组织策略目前禁止 GitHub Actions 创建 PR，版本 PR 仍需手动创建或先调整组织策略。
- **npm Trusted Publishing（OIDC）**：将 `release.yml` 从 `NPM_TOKEN` 迁移到 npm Trusted Publishing，移除长期 token，仅保留 `id-token: write` 与 provenance。
- **合并策略与保护细节**：按协作规模再评估 squash / rebase 线性历史、签名提交与合并队列，个人维护阶段不引入额外流程成本。
