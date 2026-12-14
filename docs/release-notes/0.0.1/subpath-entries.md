---
"@tagtag/ui": minor
---

新增分组子路径导出：`@tagtag/ui/shell`、`/design`、`/feedback`、`/form`、`/data`、`/layout`、`/nav`、`/permission`，可按功能域按需引入，避免从根入口加载全部组件；同时构建切换为 `unbundle`（模块级产物）并让 `.d.ts` 外部化依赖类型，根入口 `dist/index.js` 由约 401 kB 降至约 7 kB、`dist/vite.d.ts` 由约 400 kB 降至约 1 kB。根入口导出保持不变。
