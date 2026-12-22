# 0.1.1

发布日期：2026-12-22 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本为 0.1.0 之后的缺陷与体验修复：集中处理组件展示页的布局、可访问性与紧凑控件点击热区问题，并修正 Calendar、Breadcrumb、DateInput、FileUpload 等组件的细节。

## 修复与可访问性

- `Calendar` 根容器改为宽度自适应（`w-full`），不再在卡片右侧留下空白；示例补齐区间约束、禁用日期与「回到今天」交互。
- `Breadcrumb` 在移动端不再截断标签：分隔项改为 `shrink-0` + 容器横向滚动，链接纵向内边距提升到 24px 点击高度。
- 日期 / 时间控件补齐可访问名称：`DateInput` 声明 `ariaLabel` 并透传到输入框，`SchemaForm` 的日期、时间与时刻控件自动继承字段标签。
- `FileUpload` 拖拽区支持可访问名称：`ariaLabel` / `label` 优先，回退到本地化文案（zh-CN「上传文件」、en-US "Upload file"），`SchemaForm` 文件字段同步受益。
- 紧凑图标按钮扩大点击热区而不改变视觉尺寸：`DataTable` 展开按钮与行拖拽手柄、`JsonViewer` 折叠箭头、`ColorInput` 取色触发、`EmptyState` 行内操作、`TagTabItem` 关闭按钮、`Alert` 关闭按钮。
- `DateTime` 分段输入隐藏日期与时间之间的逗号，统一展示为空格分隔的 `2026-12-22 10:15`。
- 顶栏、启动器与看板细节：`AppLauncher` 与 `ShellDesktopTopNav` 焦点环改为内嵌避免被裁切；`Kanban` 拖拽悬停列高亮改为 `ring-inset`；`FlowCanvas` 画布补充内边距。

## 组件展示页

- 6 个实例画廊统一区块样式与间距：`GallerySection` 改为圆角卡片 + 主题色标题条，页面根间距统一为 `space-y-5`。
- 表单画廊：控件按需限宽、`DateInput` 补齐月 / 季 / 年粒度示例并添加 `aria-label`，各表单区块增加提交内联反馈。
- 反馈画廊：`LoadingOverlay` 增加开关、透明 / 遮罩 / 整屏三形态与自动关闭演示；`Result` 补齐失败态。
- 数据画廊：`QrCode` 四个示例补齐说明标签，`List` 增加 `bordered`，垂直 `Steps` 改为独立可交互。
- 设计系统画廊：`ToolbarBand` 状态筛选补齐占位与可访问名称；`StatStrip` 增加加载态切换；`LoadingSkeleton` 五种形态独立预览。
- 布局与导航画廊：`AuthLayout`、`NavMenu`、`Breadcrumb` 等区块与整体间距对齐。

## 测试

- 新增 `DateInput` 的 `aria-label` 透传用例、`FileUpload` 拖拽区可访问名称（显式 / label / 本地化回退）用例，以及 `Kanban` 拖拽高亮 `ring-inset` 断言。
- 示例快照已重新同步到 `examples/vue` 与 `examples/nuxt`。

## 发布校验

- 公开组件 99 个不变，`docs:check` 分类 / API / 演示 / 发版文档覆盖通过。
- 体积预算：156 个 chunk / 190.1 KB（预算 192 KB），最大 chunk 6.1 KB（预算 7 KB）。
- `pnpm check`（格式 / lint / 类型 / 示例快照 / 模板版本 / API / 文档覆盖）、`pnpm test`（4/4 包）、`pnpm build:libs`、`pnpm verify:pack`、`pnpm verify:size`、`pnpm publish:libs:dry`、`pnpm check:examples:build` 全部通过。
