---
"@tagtag/ui": minor
---

补齐设计系统组件的实用细节。`TablePagination` 在切换每页条数时回到第一页，并在总数收缩时自动收敛越界页码；`StatStrip` 改用自适应网格分隔线，换行时不再出现多余的左侧竖线；`UserAvatar` 新增 `src` 图片地址与加载失败回退；`LoadingSkeleton` 增加 `role="status"` / `aria-busy` 与可配置的 `label` 读屏文案，并尊重 `prefers-reduced-motion`；`DataPanel` 新增 `level` 控制标题语义层级；`EmptyState` 的 inline 形态可同时展示描述与操作。同时补充 `skeleton.loading` 的中英文案。
