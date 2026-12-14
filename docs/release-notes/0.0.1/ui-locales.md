---
"@tagtag/ui": minor
---

新增多语言支持：内置 `zh-CN` / `en-US` 语言包，根入口与 `@tagtag/ui/locale` 均导出 `setUiLocale` / `getUiLocale` / `uiLocales` / `defaultUiLocale`，并保留 `configureUi` 做局部覆盖。`uiConfig` 为响应式对象，切换语言后已挂载组件实时更新，无需重新挂载；同时把 `DataTable`、`TagTabItem`、`ErrorBoundary`、`PageHeader`、表单占位符与外壳无障碍文案等默认文案统一收敛到语言包。主题设置面板（外观 / 界面 / 侧栏）文案、圆角与字号档位名、侧栏背景名及调色板标签也按语言映射，`@tagtag/core` 的选项定义保持不变，未覆盖项回退 core 自带标签。
