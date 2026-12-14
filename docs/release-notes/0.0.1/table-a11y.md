---
"@tagtag/ui": patch
---

改进表格与弹层的无障碍语义：`DataTable` 可排序表头按钮按当前状态提供动态 `aria-label` / `title`（升序、降序、清除排序），排序与筛选清除图标标记 `aria-hidden`；数字筛选的最小/最大值 `aria-label` 改为语言包模板。补充 `Dialog` 关闭后焦点归还触发元素的回归测试（依赖 `reka-ui` `FocusScope` 的默认行为）。
