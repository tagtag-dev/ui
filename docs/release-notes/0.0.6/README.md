# 0.0.6

发布日期：2026-12-19 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本收口 P2 组件，重构 CLI 完整示例的交付方式，并把后台新增 / 编辑 / 详情页统一改为独立路由页面。

## 新增

- **P2 组件收口**：新增 `List` / `VirtualList`（视口窗口、`scrollToIndex` / `scrollToTop`、三态与受控选择）、`Calendar`（6×7 网格、禁用日期与范围）、`Image` / `ImagePreview`（加载 / 错误态、灯箱缩放旋转下载）、`AvatarGroup`、`Anchor`（滚动监听、自定义容器与吸顶）、`Affix`、`Tour`（目标高亮、自动翻转方位、遮罩、异步 `beforeNext`、键盘切换）、`DiffViewer`（LCS 逐行差异、统一 / 并排视图）与 `Cropper`（内联裁剪框、拖拽平移、缩放重置、Canvas 导出 data URL / Blob）。
- **既有组件增强**：`Tree` 支持拖拽排序（前 / 内 / 后落点、`canDrop` 守卫），`FileUpload` 支持图片裁剪（Canvas 导出、取消恢复旧值），补充 `Mock` 适配器。
- **CLI 完整示例命令**：新增 `tagtag example vue|nuxt [dir]`，通过 `giget` 从仓库固定发布标签拉取 `examples/vue` / `examples/nuxt`，并按目标项目名重写标题、应用配置与存储前缀。
- **后台与门户页面独立化**：`apps/admin`、`apps/nuxt` 的用户 / 角色 / 部门 / 菜单 / 通知等新增、编辑与查看详情改为独立路由页面并重新设计版式；门户任务 / 应用 / 公告 / 实例新增详情路由；菜单管理新增 `IconPicker` 图标选择组件。

## 改进

- CLI 模板收敛为 `blank`、`vue`、`nuxt` 三个轻量模板，发布包不再携带完整实例；`example` 支持 `--ref` 与 `TAGTAG_EXAMPLE_TEMPLATE` / `TAGTAG_EXAMPLE_REPO` / `TAGTAG_EXAMPLE_REF` 覆盖，方便本地开发与分叉仓库。
- 完整示例与 `apps/admin`、`apps/nuxt`、`@tagjs/demo` 同源，通过 `pnpm gen:examples` 生成快照、`pnpm check:examples` 校验依赖与可移植性；版本提升时自动同步 `FRAMEWORK_VERSION` 与示例依赖。
- 新组件全部接入 API 参考自动生成、文档演示、Skills 与路线图；文档站 CLI 页、更新日志、搜索索引与路线图同步至 0.0.6。
- Nuxt 鉴权中间件对齐 core 路由守卫，补齐门户路由与权限校验，并修复后台外壳「前往工作台」断链。

## BREAKING

- `tagtag init -t vue-full` / `nuxt-full`（及别名 `full`、`full-vue`、`admin-full`、`full-nuxt` 等）不再生成项目，命令会退出并提示迁移到 `tagtag example vue|nuxt`。轻量模板 `blank`、`vue`、`nuxt` 保持不变。

## 修复

- 图标选择器改用完整 `i-lucide-*` 图标名，Nuxt 图标本地打包可正确识别动态选择的图标。
- 移除误跟踪的 `apps/admin/public/favicon.miora` 并在 `.gitignore` 忽略 `*.miora`，避免系统缩略图缓存进入静态产物。
- 后台新增 / 编辑 / 详情页去除阴影，统一跟随当前主题与无阴影页面规范。

## 发布校验

- 公开组件 73 个（`@tagjs/ui` 73 / `@tagjs/pro` 10），`docs:check` 分类登记、API 与演示覆盖通过。
- 单测：UI 132 文件 / 910 例（覆盖率 statements 89.56% / branches 82.04% / functions 88.11% / lines 92.14%）、Core 87 例、Pro 137 例、CLI 64 例。
- `verify:size`：组件合计 124 个 chunk / 144.8 KB（预算 160 KB），最大 chunk 5.1 KB（预算 7 KB）。
- `pnpm fmt`、`pnpm check`（含示例快照、API 与文档覆盖）、`pnpm typecheck`、`pnpm test`、`pnpm build:libs`、`pnpm build:docs`、`pnpm build:admin`、`pnpm build:nuxt`、`pnpm verify:pack`、`pnpm verify:size` 全部通过。
- CLI tarball 仅包含 `bin/`、`src/`、`templates/vue-lite`、`templates/nuxt-lite`，依赖仅新增 `giget`。
