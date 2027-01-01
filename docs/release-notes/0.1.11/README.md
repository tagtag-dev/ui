# 0.1.11

发布日期：2027-01-01 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本是 0.1.10 之后的 patch 版本：补齐表单相关公共类型的遗漏，并修复 `FormDialog` 缺少 `beforeClose` 支持的问题。**无破坏性变更**，仅事件/回调类型更精确，升级即用。

## 缺陷修复

- **表单提交事件类型**：此前 `FormDialog` / `FormDrawer` 的 `onSubmit` 与 `Form` / `FormDialog` / `FormDrawer` / `SchemaForm` 的 `submit` 事件均声明为 `unknown`，业务代码无法从类型上得知校验后的表单状态位于 `event.data`，容易误把事件对象当成状态读取。现新增并导出：
  - `FormSubmitEvent<TState = Record<string, unknown>> = Event & { data: TState }`；
  - `FormSubmitHandler<TState = Record<string, unknown>> = (event: FormSubmitEvent<TState>) => void | Promise<void>`。
- **组件签名**：`FormDialogProps.onSubmit`（及继承它的 `FormDrawerProps.onSubmit`）改为 `FormSubmitHandler`，`Form` / `FormDialog` / `FormDrawer` / `SchemaForm` 的 `submit` 事件载荷改为 `FormSubmitEvent`；运行时仍由 Nuxt UI 表单提交事件透传，`event.data` 即校验通过后的状态。
- **校验失败事件类型**：新增并导出 `FormErrorItem` 与 `FormErrorEvent`（`errors`、可选 `children` / `data`），`Form` / `SchemaForm` 以及 pro 的 `SchemaRenderer` 的 `error` 事件改为 `FormErrorEvent`，与 Nuxt UI 校验失败时的实际载荷一致。`FormDialog` / `FormDrawer` 的 `error` 同时承载校验失败事件与 `onSubmit` 抛错，保留 `unknown` 并补充说明。
- **校验函数类型**：`FormDialogProps.validate`、`Form` 与 `SchemaForm` 的 `validate` prop 改为 `FormValidateHandler`（返回 `FieldError[]`，支持同步/异步与空返回），不再是无约束的 `unknown`。
- **FormDialog 关闭守卫**：`FormDialogProps` 新增并透传 `beforeClose`，与文档描述及 `FormDrawer` 能力对齐；取消 / 关闭时返回 `false` 或抛错会保持弹窗打开。
- **图表点击事件类型**：`Chart` 的 `click` 事件载荷由 `unknown` 改为 ECharts 的 `ECElementEvent`。
- **导出入口**：`FormSubmitEvent` / `FormSubmitHandler` / `FormErrorEvent` / `FormErrorItem` / `FormValidateHandler` 可从 `@tagjs/ui` 与 `@tagjs/ui/form` 导入；`components-manifest.ts` 同步登记，入口文件由 `pnpm gen:ui-entries` 重新生成；同时补回入口生成时会丢失的 DataTable 公共类型导出。

## 测试与文档

- **单测**：`Form`、`FormDialog`、`FormDrawer`、`SchemaForm` 补充提交事件与校验失败事件断言，覆盖 `event.data` 与状态一致、`error.errors` 载荷、`onSubmit` 收到带状态的提交事件、校验失败时不调用 `onSubmit`，以及 `FormDialog` 的 `beforeClose` 阻止关闭。
- **示例**：演示站表单画廊与文档表单页统一改为从 `event.data` 读取校验后的状态；文档片段同步展示 `FormSubmitEvent` 的导入与用法。
- **API 参考**：`pnpm gen:api` 重新生成 `docs/API.md` 与文档站 API 数据。

## 发布校验

- `pnpm exec vp check --fix`（0 错误）
- `pnpm check`（格式 / lint / 类型 / 令牌 / 示例快照 / 模板版本 / API / 文档覆盖 / 文档片段 / Changelog）
- `pnpm test`（四包全部通过）
- `pnpm typecheck`、`pnpm build:libs`
- 升级无需任何迁移；本版本为 `0.x` patch，未包含 **BREAKING** 变更。
