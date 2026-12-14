---
"@tagtag/ui": patch
---

为 `Dialog`、`SearchForm`、`DataTable`（含内部 `DataTableToolbar`）补充 `defineSlots` 类型声明：自定义工具栏、批量操作、错误态、分页、展开行与 `#<列 key>-cell` 单元格插槽现在都有参数类型提示，其余插槽继续透传给 `UTable`。仅增强类型，不改变运行时行为。
