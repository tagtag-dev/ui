# 0.0.5

发布日期：2026-12-18 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本是 `@tagjs/pro` 首次公开发布，同时收紧了工程门禁与组件体积预算。

## 新增

- **`@tagjs/pro` 开源发布**：解除 `private`，补齐发布元数据，设计器属性面板拆分为 `DesignerPageSettings`、`DesignerSpanPicker`、`DesignerContainerSection`、`DesignerTabsEditor`、`DesignerFieldSection`、`DesignerOptionsEditor`、`DesignerRulesPanel`、`DesignerLogicPanel` 等子组件，并提取容器元数据模块。
- **API 参考自动生成**：`pnpm gen:api` 从组件源码解析 props / emits / slots，生成 `docs/API.md`（62 个公开组件），并同步生成文档站数据，新增可搜索的 `/docs/api` 页面；`pnpm check:api` 校验漂移。
- **Changesets 版本流程**：接入 `@changesets/cli` 与 GitHub changelog，新增版本 PR 与 PR 状态检查工作流。

## 改进

- 组件文案 i18n 补全（`schema`、`fileUpload`、`shell`、`request` 等），新增 `en-US` 切换回归测试。
- `AppShell` 页脚支持随语言环境切换默认文案。
- 文档站首页拆分 9 个板块组件，降低单文件复杂度。
- CLI 模板快照改为目录自动发现，并新增 `pnpm check:templates` 门禁。

## 性能

- `@tagjs/ui` 与 `@tagjs/pro` 构建启用 minify：UI 组件总 gzip 由 178.3 KB 降至 114.7 KB（106 chunks），最大 chunk 由 7.2 KB 降至 5.1 KB。
- 体积预算收紧为：组件合计 ≤ 132 KB、单 chunk ≤ 7 KB。

## 发布校验

- `pnpm check`、`pnpm test`（Core 87 / UI 686 / Pro 137 / CLI 60）、`pnpm verify:size`、`pnpm verify:pack` 通过。
