---
"@tagtag/ui": patch
---

样式入口支持裸导入：`@import "@tagtag/ui";` 通过 `exports["."].style` 与新增的顶层 `style` 字段解析到同一个 `src/styles/entry.css`，`@tagtag/ui/styles.css` 继续作为显式子路径保留。新增样式入口契约测试，锁定两条路径与入口文件的顺序不变。文档与示例应用统一改用裸导入。
