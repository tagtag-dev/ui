# @tagjs/core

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
