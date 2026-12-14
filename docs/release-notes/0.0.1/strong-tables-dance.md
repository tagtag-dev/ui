---
"@tagtag/ui": patch
---

新增 `DataTable` 特征测试（渲染、空/错误态、分页、选择、排序、筛选、列隐藏、树形展开、内联编辑），并把数据派生、内联编辑、表头筛选与顶部工具栏分别抽取为 `useDataTableData` / `useDataTableEditing` / `useDataTableHeader` / `DataTableToolbar`，组件脚本从千行单体收敛为渲染 + 组合式逻辑。行为和公开 API 保持不变。
