# @tagjs/cli

## 0.1.4

No changes in this release.

## 0.1.3

### Patch Changes

- 模板与完整示例同步至框架版本 `^0.1.3`，组件类名迁移到语义令牌与主题色阶；跳过 `node_modules` 等生成目录避免示例同步递归。

## 0.1.2

No changes in this release.

## 0.1.1

No changes in this release.

## 0.1.0

### Patch Changes

- 升级生成项目依赖到最新稳定版：Vue 3.5.48、Vue Router 5.7.6、Pinia 4.1.1、@pinia/nuxt 1.0.4、@nuxt/ui 4.13.3、@vitejs/plugin-vue 6.1.2、@iconify-json/lucide 1.2.168、vue-tsc 3.4.3、Vite+ 1.11.1（内核 8.4.4001）；CLI 模板与完整示例同步新版本，并移除无效的 `@nuxt/vite-server>vite` 覆盖配置。

## 0.0.8

### Patch Changes

- [`5370318`](https://github.com/tagtag-dev/ui/commit/53703183536c0a06dcd203d038caf55e837d3f6b) Thanks [@openwj](https://github.com/openwj)! - `tagtag example vue|nuxt` 生成的完整示例不再保留 `demo` 中间层：按业务目录拍平（Vue 落到 `src/{pages,layouts,stores,components,composables,data,config}`，Nuxt 落到 `app/{views,layouts,shells,stores,components,composables,data,config}`，`app/pages` 保留文件路由薄包装）；页面去掉冗余的 `Page` 后缀并按 `auth` / `portal` / `admin` 分域，本地导入同步改写为 `@/` 与 `~/` 别名；生成期校验禁止残留 demo 路径并校验全部本地导入可解析。仓库另增 `check:examples:build`，用本地依赖实际构建两个示例以防止生成结果无法构建。`init` 轻量模板的页面命名同步去 `Page` 后缀（`Home` / `Login` / `Dashboard` / `Users` / `Departments` / `Menus` / `Settings`），与完整示例保持一致。

## 0.0.7

### Patch Changes

- 模板改用运行时上下文：以 `useTagTag().messages` / `getToken()` / `config` 替换 `message`、`getToken`、`useTagTagConfig` 等兼容调用；删除 `validateName` 兼容别名；模板依赖版本与根 catalog 对齐，并新增 `check:versions` 门禁防止两处版本漂移。

## 0.0.6

### Patch Changes

- [`22ffe99`](https://github.com/tagtag-dev/ui/commit/22ffe99a42b96c4469a3ce4ba10b0373d2628cc4) Thanks [@openwj](https://github.com/openwj)! - CLI 模板收敛为 `blank`、`vue`、`nuxt` 三个轻量模板；完整实例不再打包进发布包，新增 `tagtag example vue|nuxt [dir]` 通过 `giget` 从仓库固定发布标签拉取 `examples/vue`、`examples/nuxt`，落盘后按目标项目名重写标题、配置、README 与存储前缀。**BREAKING**：`init -t vue-full|nuxt-full`（及别名）不再生成项目，改为输出迁移到 `tagtag example` 的提示。

- [`22ffe99`](https://github.com/tagtag-dev/ui/commit/22ffe99a42b96c4469a3ce4ba10b0373d2628cc4) Thanks [@openwj](https://github.com/openwj)! - 新增 P2 组件与数据展示增强：`List` / `VirtualList`（视口窗口、`scrollToIndex` / `scrollToTop`、三态与受控选择）、`Calendar`（6×7 网格、禁用日期与范围）、`Image` / `ImagePreview`（加载 / 错误态、灯箱缩放旋转下载）、`AvatarGroup`、`Anchor`（滚动监听、自定义容器与吸顶）、`Affix`、`Tour`（目标高亮、自动翻转方位、遮罩、异步 `beforeNext`、键盘切换）、`DiffViewer`（LCS 逐行差异、统一 / 并排视图）与 `Cropper`（内联裁剪框、拖拽平移、缩放重置、Canvas 导出 data URL / Blob）；`Tree` 支持拖拽排序（前 / 内 / 后落点、`canDrop` 守卫），`FileUpload` 支持图片裁剪（Canvas 导出、取消恢复旧值）；补充 `Mock` 适配器，文档覆盖门禁接入 `pnpm check`。

## 0.0.5

### Patch Changes

- [`746e193`](https://github.com/tagtag-dev/ui/commit/746e193e96987d2160683d1c28635221fed4f952) Thanks [@openwj](https://github.com/openwj)! - 修复 CLI 模板快照漂移、补齐组件文案 i18n 与无障碍覆盖；`@tagjs/pro` 解除私有状态并开源发布（设计器属性面板拆分）；文档首页拆分板块；新增 API 参考自动生成与 Changesets 版本流程；UI / Pro 构建启用 minify，组件体积预算收紧至 132 KB。
