# 0.0.3

发布日期：2026-12-15 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/cli` 三包同步发布

本版本聚焦脚手架与跨平台体验：CLI 从三个模板扩展到五个（轻量空白 / 轻量后台 / 完整实例），轻量模板补齐可登录的后台模块，并集中修复 Windows / macOS 初始化、依赖安装审批与 `doctor` 自检的问题；示例应用的样式扫描也一并修正。

## 新增

- `@tagjs/cli` 新增 `vue-full` / `nuxt-full` 两个完整实例模板，分别等同 `apps/admin` 与 `apps/nuxt`，由 `scripts/sync-templates.mjs` 从真实应用与 `@tagjs/demo` 生成快照，生成后即为可独立运行的工程。
- 轻量 `vue` / `nuxt` 模板升级为可登录后台：概览、用户、部门、菜单、系统设置五个模块，内置本地鉴权适配器与演示数据，接入后端时删除 `auth/mock.ts` 即可。
- `init` 支持交互式模板选择（非 TTY 环境默认 `blank`）；继续支持 `@scope/name`、嵌套路径、`.` 与 `--force`。
- `doctor` 支持 `--json` 结构化输出（`cwd` / `node` / `ok` / `problems` / `checks`）与指定目录；新增入口文件、样式入口、`@tagjs/ui/vite` 插件、`#app` 挂载点、`engines` 与 `@tagjs/*` 版本一致性检查。
- 生成项目自动写入 `packageManager`（含版本）并生成 `pnpm-workspace.yaml`（含 `allowBuilds` / `onlyBuiltDependencies`），默认忽略 `.env`。

## 改进

- CLI 全量重写：目标路径校验更严格（Windows 保留名、尾部点、文件冲突给出可读错误），workspace 子目录不再写子级工作区配置，`--force` 保留用户已有配置。
- 跨平台路径统一改用 `fileURLToPath`（`apps/admin`、`apps/docs`、`scripts/clean.mjs`），修复 Windows 盘符与百分号编码路径问题。
- 初始化前校验 Node ≥ 22.22.3，与三包 `engines` 保持一致；首次提交消息改为 ASCII，避免不同终端编码问题。
- 生成项目的 `@tagjs/core` / `@tagjs/ui` 依赖范围由 `FRAMEWORK_VERSION` 统一为 `^0.0.3`，模板快照由 `sync-templates --check` 校验，避免发布指向不存在的版本。
- `apps/admin` 与 `apps/nuxt` 的样式入口补扫 `@tagjs/demo`，修复仪表盘图表类名未生成导致的透明柱与缺失样式。
- 仓库 `pnpm check` 忽略生成的完整实例快照（独立项目上下文），快照漂移由 `pnpm --filter @tagjs/cli check` 单独校验，并纳入 CI。

## 修复

- Windows 初始化后白屏：路径解析与 Tailwind `@source` 重写统一为跨平台写法。
- pnpm 11+ 因 `vue-demi` 构建脚本被拦截而报 `ERR_PNPM_IGNORED_BUILDS`：生成的 `pnpm-workspace.yaml` 放行 `vue-demi` 与 `esbuild`。
- macOS 初始化使用 `new URL(...).pathname` 在含中文或空格路径下报错 / 路径错误。
- `--no-install` 的「下一步」补回安装命令，主动跳过安装不再以失败退出。
- 生成 `package.json` 的键顺序符合 oxfmt，生成项目可直接通过 `vp check`。
- `doctor` 不再把 workspace 提升的依赖误报为缺失，已安装的 peer 不再要求重复声明；`package.json`、`index.html`、样式与构建配置不可读时报告问题而不是抛堆栈。
- CLI 拒绝 Windows 保留名、`node_modules`、以点结尾等不可用名称；`--pm` / `-t` 传入 `constructor` 等原型链名称时正确报错，不再生成半成品目录。

## 文档

- CLI 文档与 `packages/cli/README.md` 同步五个模板、交互选择与 `doctor --json`；`doctor` 示例输出对齐 0.0.3。
- 文档站更新日志新增 0.0.3 条目，路线图与搜索索引同步。
- 发布说明归档于 `docs/release-notes/0.0.3/`。

## 发布校验

- `pnpm check`、`pnpm docs:check`、`pnpm test`（`@tagjs/core` 87 / `@tagjs/ui` 668 / `@tagjs/cli` 60）通过。
- `pnpm build:libs`、`pnpm verify:pack`（publint / arethetypeswrong / tarball 校验）、`pnpm verify:size` 通过。
- 生成的 `blank` / `vue` / `nuxt` / `vue-full` / `nuxt-full` 项目在本地完成 install → check → build 验证。
