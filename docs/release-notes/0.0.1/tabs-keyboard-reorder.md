---
"@tagtag/ui": patch
---

`TabsBar` 增加键盘排序：聚焦标签后按 `Alt+ArrowLeft` / `Alt+ArrowRight` 可在不拖拽的情况下调整顺序，移动后焦点自动跟随被移动的标签并滚动到可见区域；固定标签与首尾边界不响应。标签按钮同步暴露 `aria-keyshortcuts`，拖拽与键盘两条路径共用 `store.reorder`。
