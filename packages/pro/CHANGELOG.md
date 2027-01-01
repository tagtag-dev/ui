# @tagjs/pro

## 0.1.11

### Patch Changes

- `SchemaRenderer` 的 `error` 事件载荷由 `unknown` 改为 `FormErrorEvent`，与 `SchemaForm` 校验失败事件保持一致。
- Updated dependencies []:
  - @tagjs/ui@0.1.11
  - @tagjs/core@0.1.11

## 0.1.10

### Patch Changes

- Updated dependencies []:
  - @tagjs/ui@0.1.10
  - @tagjs/core@0.1.10

## 0.1.9

### Patch Changes

- Updated dependencies []:
  - @tagjs/ui@0.1.9
  - @tagjs/core@0.1.9

## 0.1.8

### Patch Changes

- Vue 3.5 迁移收尾与质量加固：24 个组件 props 迁移为响应式解构、5 处模板引用迁移到 useTemplateRef；修复 Watermark 响应性；补齐 21 个边界分支测试并删除不可达死代码。
- Updated dependencies []:
  - @tagjs/ui@0.1.8
  - @tagjs/core@0.1.8

## 0.1.7

### Patch Changes

- 组件 API 现代化与历史兼容清理：全量迁移到 Vue 3.5 响应式 props 解构 / useTemplateRef / defineModel，移除现代浏览器 API 存在性守卫，改用 `Object.hasOwn` / `toSorted` / `structuredClone` 等原生 API。

  破坏性变更：删除 `FlowNode.assignee` 旧字段与 v1 流程实例快照迁移（仅支持 `version: 2`）；删除表格筛选条件的字符串 DSL 解析（请传结构化对象）；删除 `DataTableRowReorderEvent` 废弃的 `from` / `to` 字段；删除 `SlideSection` 的 `tone` / `wide` 兼容 props。

  另含依赖升级（vite-plus 1.12.0、vue-tsc 3.4.5、vue-router 5.7.7、shiki 4.8.3 等）、apps/pro 类型检查修复与 13 处 Nuxt UI 类型偏差修正、表单设计器列宽把手与流程画布 UX 优化及设计令牌合规。

- Updated dependencies []:
  - @tagjs/core@0.1.7
  - @tagjs/ui@0.1.7

## 0.1.6

### Patch Changes

- 主题设置：修复侧栏背景预览缩略图不显示——`sidebarPreview()` 末尾纯色基底改由 `background` 简写写入（`background-image` 不接受色值），并提升渐变缩略图浓度；`ThemeSidebarPanel` 同步改为 `background` 绑定。
- CLI：`tagtag example` 与完整模板初始化生成项目时，将界面顶栏标题与页签后缀（`adminTitle` / `titleSuffix`）以及 `.env.example` 默认值一并改写为项目名，不再残留 `TAGTAG ADMIN`；补充对应单元测试。
- 文档：更新 CLI 完整示例使用指南中的项目说明与命名改写描述。
- Updated dependencies []:
  - @tagjs/core@0.1.6
  - @tagjs/ui@0.1.6

## 0.1.5

### Patch Changes

- 文档站：完善首页 Open Source 模块，详情区与操作按钮移到右侧，终端预览支持移动端折行、复制状态与逐包源码链接；统一首页标题比例与焦点样式。
- Pro 演示站：整体迁移至 Imperial Gold 黑金工程视觉，自托管 Geist 字体，统一设计令牌、细线直角、终端与代码块配色，并适配亮暗主题与窄屏。
- Core：修复首页自身权限或角色不满足时反复跳转首页的导航死循环，改为取消本次导航。
- CLI：轻量 Vue / Nuxt 后台模板补全菜单驱动侧栏、页面级权限守卫与按钮权限、共享 Pinia 演示数据、菜单表单校验与说明文档；Vue 模板新增 `vue-tsc` 类型检查、Rolldown 运行库分包与 Nuxt Vite 8 兼容处理；doctor 增加 `vue-tsc` 检查。
- Updated dependencies []:
  - @tagjs/core@0.1.5
  - @tagjs/ui@0.1.5

## 0.1.4

### Patch Changes

- 增强流程设计器与运行态 BPM 能力：新增并行分支 / 汇聚、或签 / 会签 / 依次审批与处理人规则解析；支持待办认领、转办、委派、加签、撤回、超时与抄送已读；新增流程定义版本与乐观锁存储、v2 实例快照（兼容 v1 迁移）、节点表单绑定与字段权限；设计器新增属性配置、连线重连及条件 / 默认分支 / 并行度校验，并修复 Pro 样式打包与文档页布局；补充移动端适配，画布支持触摸平移、节点拖动、双指缩放与点按取消选择，设计器与运行态组件在窄屏自适应并放大触控目标。
- Updated dependencies []:
  - @tagjs/core@0.1.4
  - @tagjs/ui@0.1.4

## 0.1.3

### Patch Changes

- Updated dependencies []:
  - @tagjs/ui@0.1.3
  - @tagjs/core@0.1.3

## 0.1.2

### Patch Changes

- Updated dependencies []:
  - @tagjs/ui@0.1.2
  - @tagjs/core@0.1.2

## 0.1.1

### Patch Changes

- 修复组件与实例画廊细节：Calendar 宽度自适应、Breadcrumb 移动端不截断、DateInput / FileUpload 可访问名称补齐，扩大紧凑图标按钮点击热区，并同步打磨 6 个组件画廊与示例。
- Updated dependencies []:
  - @tagjs/ui@0.1.1
  - @tagjs/core@0.1.1

## 0.1.0

### Patch Changes

- Updated dependencies []:
  - @tagjs/ui@0.1.0
  - @tagjs/core@0.1.0

## 0.0.8

### Patch Changes

- Updated dependencies []:
  - @tagjs/core@0.0.8
  - @tagjs/ui@0.0.8

## 0.0.7

### Patch Changes

- 设计器与流程画布加固边界输入：`historyLimit` / `editWindowMs` 归一化；节点与连线端点对非有限坐标归零；`moveFlowNode`、`duplicateFlowNode` 与字段插入索引对 `NaN` / `Infinity` 安全；自动布局间距回退默认。

- 移除历史商业授权遗留：删除 `@tagjs/pro` 根入口及 `useLicenseStore`、`parseLicenseKey`、`PRO_FEATURES` 等许可证工具，同步清理文档、安全说明与对应测试；Pro 仅保留 `designer` / `flow` 子入口。
- Updated dependencies []:
  - @tagjs/core@0.0.7
  - @tagjs/ui@0.0.7

## 0.0.6

### Patch Changes

- [`22ffe99`](https://github.com/tagtag-dev/ui/commit/22ffe99a42b96c4469a3ce4ba10b0373d2628cc4) Thanks [@openwj](https://github.com/openwj)! - 新增 P2 组件与数据展示增强：`List` / `VirtualList`（视口窗口、`scrollToIndex` / `scrollToTop`、三态与受控选择）、`Calendar`（6×7 网格、禁用日期与范围）、`Image` / `ImagePreview`（加载 / 错误态、灯箱缩放旋转下载）、`AvatarGroup`、`Anchor`（滚动监听、自定义容器与吸顶）、`Affix`、`Tour`（目标高亮、自动翻转方位、遮罩、异步 `beforeNext`、键盘切换）、`DiffViewer`（LCS 逐行差异、统一 / 并排视图）与 `Cropper`（内联裁剪框、拖拽平移、缩放重置、Canvas 导出 data URL / Blob）；`Tree` 支持拖拽排序（前 / 内 / 后落点、`canDrop` 守卫），`FileUpload` 支持图片裁剪（Canvas 导出、取消恢复旧值）；补充 `Mock` 适配器，文档覆盖门禁接入 `pnpm check`。
- Updated dependencies [[`22ffe99`](https://github.com/tagtag-dev/ui/commit/22ffe99a42b96c4469a3ce4ba10b0373d2628cc4)]:
  - @tagjs/core@0.0.6
  - @tagjs/ui@0.0.6

## 0.0.5

### Patch Changes

- [`746e193`](https://github.com/tagtag-dev/ui/commit/746e193e96987d2160683d1c28635221fed4f952) Thanks [@openwj](https://github.com/openwj)! - 修复 CLI 模板快照漂移、补齐组件文案 i18n 与无障碍覆盖；`@tagjs/pro` 解除私有状态并开源发布（设计器属性面板拆分）；文档首页拆分板块；新增 API 参考自动生成与 Changesets 版本流程；UI / Pro 构建启用 minify，组件体积预算收紧至 132 KB。
- Updated dependencies [[`746e193`](https://github.com/tagtag-dev/ui/commit/746e193e96987d2160683d1c28635221fed4f952)]:
  - @tagjs/core@0.0.5
  - @tagjs/ui@0.0.5
