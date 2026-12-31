# 0.1.8

发布日期：2026-12-31 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本是 0.1.7 组件现代化之后的收尾与质量加固：补齐剩余组件的 Vue 3.5 响应式 props 解构与 `useTemplateRef` 迁移，修复 `Watermark` 的响应性问题，补齐边界分支测试并清理不可达死代码。**无破坏性变更，无 API 变更**，升级即用。

## Vue 3.5 迁移收尾

- **响应式 props 解构**：24 个组件迁移到 Vue 3.5 响应式 props 解构（`DesignerNode` / `FlowInspector` / `TablePagination` / `SchemaFieldControl` / `Watermark` 等），覆盖 0.1.7 批量迁移时因边界情况遗漏的文件；修复 4 处解构变量与内层局部变量同名遮蔽（`TablePagination` / `DesignerFieldSection` / `DesignerInspector` / `FlowInspector`）。
- **模板引用**：5 处迁移到 `useTemplateRef`（`FormDesigner` / `FlowDesigner` / `FormDialog` / `FormDrawer` / `DataTable`）。
- **Watermark 响应性修复**：`resolveWatermarkOptions` 不再在 setup 时对 props 做一次性快照，改为在 `computed` 内重建 options 字面量，水印选项变更现在能正确触发重绘。
- **刻意保留项固化**：为 4 个整体转发 `props` 的组件（`DataTable` / `Drawer` / `Dialog` / `Tree`）、`PageTabs` 纯受控契约与 notifications 数据域 id 补充注释，说明保留原因，避免后续误迁移。

## 质量加固

- **测试补齐**：新增 21 个边界分支测试——快捷键多选分支、`moveMany` / `shiftSelection` 全分支、`moveFields` / `duplicateFields` 边界（空数组、跨父级、missing key）、`parseFormSchema` 版本守卫、`toSubmitData` 未知字段过滤、`rules` maxLength、registry 未知分组排序、流程运行时 service 节点成败两路径与 view 容错。Pro 覆盖率恢复到门禁线以上（statements 99.14 / branches 97.22 / functions 99.33 / lines 99.62）。
- **死代码清理**：删除 `cloneBranch` 中不可达的 key 冲突重试循环与 `gcd` 中不可达的 `|| 1` 兜底。
- **CI 体积门禁**：`verify:app-size` 增加 2% 容差带（超预算但容差内警告通过、超容差才失败），消除产物字节数正常波动导致的反复误报。

## 发布校验

- `pnpm exec vp check --fix`（0 错误）
- `pnpm check`（格式 / lint / 类型 / 令牌 / 示例快照 / 模板版本 / API / 文档覆盖 / 文档片段 / Changelog）
- `pnpm test`（UI 167 文件 / 1389 例、Core 237 例、Pro 40 文件 / 354 例、CLI 69 例）
- `pnpm verify:pack`（四包 0.1.8）、`pnpm verify:size`
- 升级无需任何迁移；自 0.1.7 升级无行为变化（`Watermark` 选项响应性为缺陷修复）。
