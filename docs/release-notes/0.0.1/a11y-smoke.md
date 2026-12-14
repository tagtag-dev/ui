---
"@tagtag/ui": patch
---

新增基于 `axe-core` 的可访问性冒烟测试（`a11ySmoke.test.ts`）：对 `Dialog`、`DataTable`、`FormItem`、`PageShell`、`TabsBar`、`ConfirmDialog`、`Form`、`SearchForm`、`AppShell`、`AppLauncher`、`SplitPane`、`FileUpload`、`FormDialog` 挂载后扫描 WCAG 2.x A/AA 结构性规则，只拦截 critical / serious 级违规；关闭依赖真实布局的对比度与地标规则，以适配 happy-dom。测试辅助 `scanA11y` / `expectNoA11yViolations` 可复用于后续组件。仅增加开发期依赖与测试，公开 API 不变。
