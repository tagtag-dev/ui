---
"@tagtag/ui": patch
---

继续拆分大组件内部逻辑：把 `DataTable` 表头筛选控件抽为 `DataTableFilterControl.vue`（文本/选择/数值区间/清除与键盘转发），`useDataTableHeader` 只保留状态与流程；把 `Chart` 的主题同步（模式解析、令牌读取、全局总线订阅、rAF 去重与重建通知）抽为 `useChartTheme`，组件只保留实例生命周期。另修复 `FormDialog` 在同时传入 `onSubmit` prop 时因 `emit("submit")` 与 prop 同名导致提交回调被执行两次的问题。公开 API 不变。
