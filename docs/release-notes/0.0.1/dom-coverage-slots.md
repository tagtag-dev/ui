---
"@tagtag/ui": patch
---

补齐外壳与容器组件的 DOM 测试：`AppShell`（contained/document 布局、侧栏显隐、快捷键、页脚品牌）、`AppLauncher`（当前应用标记、搜索过滤、回车打开、加载/空态）、`SplitPane`（键盘/受控/持久化）、`FileUpload`（大小与数量校验、原生事件转发）、`FormDialog`（提交成功关闭、异常不关闭、取消）。同时为 `PageShell`、`PageHeader`、`Grid`、`Stack`、`SplitPane`、`Form`、`FormDialog`、`AppLauncher`、`FileUpload` 补充 `defineSlots` 类型声明，仅增强类型提示，不改变运行时行为。
