# @tagjs/core

## 0.1.11

No changes in this release.

## 0.1.10

No changes in this release.

## 0.1.9

No changes in this release.

## 0.1.8

No changes in this release.

## 0.1.7

### Patch Changes

- 组件 API 现代化与历史兼容清理：全量迁移到 Vue 3.5 响应式 props 解构 / useTemplateRef / defineModel，移除现代浏览器 API 存在性守卫，改用 `Object.hasOwn` / `toSorted` / `structuredClone` 等原生 API。

  破坏性变更：删除 `FlowNode.assignee` 旧字段与 v1 流程实例快照迁移（仅支持 `version: 2`）；删除表格筛选条件的字符串 DSL 解析（请传结构化对象）；删除 `DataTableRowReorderEvent` 废弃的 `from` / `to` 字段；删除 `SlideSection` 的 `tone` / `wide` 兼容 props。

  另含依赖升级（vite-plus 1.12.0、vue-tsc 3.4.5、vue-router 5.7.7、shiki 4.8.3 等）、apps/pro 类型检查修复与 13 处 Nuxt UI 类型偏差修正、表单设计器列宽把手与流程画布 UX 优化及设计令牌合规。

## 0.1.6

### Patch Changes

- 主题设置：修复侧栏背景预览缩略图不显示——`sidebarPreview()` 末尾纯色基底改由 `background` 简写写入（`background-image` 不接受色值），并提升渐变缩略图浓度；`ThemeSidebarPanel` 同步改为 `background` 绑定。
- CLI：`tagtag example` 与完整模板初始化生成项目时，将界面顶栏标题与页签后缀（`adminTitle` / `titleSuffix`）以及 `.env.example` 默认值一并改写为项目名，不再残留 `TAGTAG ADMIN`；补充对应单元测试。
- 文档：更新 CLI 完整示例使用指南中的项目说明与命名改写描述。

## 0.1.5

### Patch Changes

- 文档站：完善首页 Open Source 模块，详情区与操作按钮移到右侧，终端预览支持移动端折行、复制状态与逐包源码链接；统一首页标题比例与焦点样式。
- Pro 演示站：整体迁移至 Imperial Gold 黑金工程视觉，自托管 Geist 字体，统一设计令牌、细线直角、终端与代码块配色，并适配亮暗主题与窄屏。
- Core：修复首页自身权限或角色不满足时反复跳转首页的导航死循环，改为取消本次导航。
- CLI：轻量 Vue / Nuxt 后台模板补全菜单驱动侧栏、页面级权限守卫与按钮权限、共享 Pinia 演示数据、菜单表单校验与说明文档；Vue 模板新增 `vue-tsc` 类型检查、Rolldown 运行库分包与 Nuxt Vite 8 兼容处理；doctor 增加 `vue-tsc` 检查。

## 0.1.4

No changes in this release.

## 0.1.3

### Patch Changes

- 主题引擎增强：语义色按 OKLCH / sRGB 对比度自动选档并汇总全部预设最坏表面；新增 `density`、`fontFamily` 设置与高对比度支持；新增首屏主题缓存 `boot-cache.ts`（校验变量白名单与 20KB 上限）；导出侧栏背景预设唯一来源 `SIDEBAR_PRESETS`；移除未使用的 `DEFAULT_PRIMARY` / `DEFAULT_NEUTRAL`。

## 0.1.2

### Patch Changes

- 菜单支持页面级缓存配置：`MenuNode` 新增 `keepAlive`，新增 `collectMenuKeepAlive` / `applyMenuKeepAlive` 与菜单 store 的 `adminKeepAlive` / `portalKeepAlive`，外壳与路由过渡优先读取菜单缓存配置并回退路由 `meta.keepAlive` / `keepalive`。

## 0.1.1

No changes in this release.

## 0.1.0

No changes in this release.

## 0.0.8

No changes in this release.

## 0.0.7

### Patch Changes

- 移除历史兼容门面，统一走运行时上下文：删除 `./http`（`http`、`request`、`getToken` / `setToken`、`add*Interceptor`、`onUnauthorized`）与 `services/message`（`message`、`open` / `update` / `dismiss` / `clear`、`connectMessageDriver`）模块，改用 `createTagTag()` / `useTagTag()` 上的 `http`、`messages`、`getToken()` 等；同时移除 `configureTagTag`、`useTagTagConfig`、`resetTagTagConfig` 与 `registerAffix`。`useTagTag(pinia?)` 现支持显式传入 Pinia。**BREAKING**：请把全局调用替换为上下文调用后再升级。

- 加固运行时边界：HTTP 重试退避对 `attempt` / `base` / `max` 归一化并限制指数上限；请求缓存容量与 TTL 对非法值回退；会话 / 登出竞态、消息总线异常与相对时间非法日期不再逃逸；主题媒体查询、内联变量守卫与配置克隆在缺少 `matchMedia` / `MutationObserver` / `structuredClone` 时安全降级。

## 0.0.6

### Patch Changes

- [`22ffe99`](https://github.com/tagtag-dev/ui/commit/22ffe99a42b96c4469a3ce4ba10b0373d2628cc4) Thanks [@openwj](https://github.com/openwj)! - 新增 P2 组件与数据展示增强：`List` / `VirtualList`（视口窗口、`scrollToIndex` / `scrollToTop`、三态与受控选择）、`Calendar`（6×7 网格、禁用日期与范围）、`Image` / `ImagePreview`（加载 / 错误态、灯箱缩放旋转下载）、`AvatarGroup`、`Anchor`（滚动监听、自定义容器与吸顶）、`Affix`、`Tour`（目标高亮、自动翻转方位、遮罩、异步 `beforeNext`、键盘切换）、`DiffViewer`（LCS 逐行差异、统一 / 并排视图）与 `Cropper`（内联裁剪框、拖拽平移、缩放重置、Canvas 导出 data URL / Blob）；`Tree` 支持拖拽排序（前 / 内 / 后落点、`canDrop` 守卫），`FileUpload` 支持图片裁剪（Canvas 导出、取消恢复旧值）；补充 `Mock` 适配器，文档覆盖门禁接入 `pnpm check`。

## 0.0.5

### Patch Changes

- [`746e193`](https://github.com/tagtag-dev/ui/commit/746e193e96987d2160683d1c28635221fed4f952) Thanks [@openwj](https://github.com/openwj)! - 修复 CLI 模板快照漂移、补齐组件文案 i18n 与无障碍覆盖；`@tagjs/pro` 解除私有状态并开源发布（设计器属性面板拆分）；文档首页拆分板块；新增 API 参考自动生成与 Changesets 版本流程；UI / Pro 构建启用 minify，组件体积预算收紧至 132 KB。
