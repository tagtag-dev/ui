# @tagjs/ui

## 0.0.8

### Patch Changes

- Updated dependencies []:
  - @tagjs/core@0.0.8

## 0.0.7

### Patch Changes

- 移除 `@tagjs/ui/vue` 对 `configureTagTag` / `useTagTagConfig` 的再导出，统一使用 `createTagTag` / `patchTagTagConfig` / `useTagTag`；`createTagTagApp()` 返回值新增 `tagtag` 上下文，便于挂载前取用 `http` / `messages`。Nuxt 模块不再注入 `configureTagTag` 兼容层，自动导入由 `useTagTagConfig` 改为 `useTagTag`。**BREAKING**。

- 加固组件边界：尺寸 / 索引 / 分页 / 进度 / 文件数量等数值统一按有限值归一化；`cancelAnimationFrame`、`scrollBy`、`scrollIntoView`、`getComputedStyle`、`clipboard`、选择器查询等浏览器 API 缺失或非法时安全降级；未知 `tone` / `status` / `mode` 回退默认；修复虚拟列表、JSON 循环引用、表格分页与日历非法日期等边界问题。
- Updated dependencies []:
  - @tagjs/core@0.0.7

## 0.0.6

### Patch Changes

- [`22ffe99`](https://github.com/tagtag-dev/ui/commit/22ffe99a42b96c4469a3ce4ba10b0373d2628cc4) Thanks [@openwj](https://github.com/openwj)! - 新增 P2 组件与数据展示增强：`List` / `VirtualList`（视口窗口、`scrollToIndex` / `scrollToTop`、三态与受控选择）、`Calendar`（6×7 网格、禁用日期与范围）、`Image` / `ImagePreview`（加载 / 错误态、灯箱缩放旋转下载）、`AvatarGroup`、`Anchor`（滚动监听、自定义容器与吸顶）、`Affix`、`Tour`（目标高亮、自动翻转方位、遮罩、异步 `beforeNext`、键盘切换）、`DiffViewer`（LCS 逐行差异、统一 / 并排视图）与 `Cropper`（内联裁剪框、拖拽平移、缩放重置、Canvas 导出 data URL / Blob）；`Tree` 支持拖拽排序（前 / 内 / 后落点、`canDrop` 守卫），`FileUpload` 支持图片裁剪（Canvas 导出、取消恢复旧值）；补充 `Mock` 适配器，文档覆盖门禁接入 `pnpm check`。
- Updated dependencies [[`22ffe99`](https://github.com/tagtag-dev/ui/commit/22ffe99a42b96c4469a3ce4ba10b0373d2628cc4)]:
  - @tagjs/core@0.0.6

## 0.0.5

### Patch Changes

- [`746e193`](https://github.com/tagtag-dev/ui/commit/746e193e96987d2160683d1c28635221fed4f952) Thanks [@openwj](https://github.com/openwj)! - 修复 CLI 模板快照漂移、补齐组件文案 i18n 与无障碍覆盖；`@tagjs/pro` 解除私有状态并开源发布（设计器属性面板拆分）；文档首页拆分板块；新增 API 参考自动生成与 Changesets 版本流程；UI / Pro 构建启用 minify，组件体积预算收紧至 132 KB。
- Updated dependencies [[`746e193`](https://github.com/tagtag-dev/ui/commit/746e193e96987d2160683d1c28635221fed4f952)]:
  - @tagjs/core@0.0.5
