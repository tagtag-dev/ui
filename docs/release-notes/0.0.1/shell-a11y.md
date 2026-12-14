---
"@tagtag/ui": patch
---

补齐外壳与查询表单的无障碍细节：标签栏改用导航语义并把 `aria-current` 落到可聚焦按钮上，滚动箭头在不可用时进入 `disabled` 状态，关闭按钮键盘聚焦时可见；`SearchForm` 暴露 `aria-busy`，展开按钮的 `aria-controls` 仅在进阶区渲染时指向目标。新增 `TabsBar`、`ShellSidebar`、`ShellMobileHeader`、`ShellUserMenu` 的 DOM 测试。
