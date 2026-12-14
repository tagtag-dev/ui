---
"@tagtag/ui": minor
---

重做 `NavMenu` 与 `AuthLayout`。`NavMenu` 新增 `size` / `align` / `block` / `surface` 布局档位、默认 `nav` 语义与 `aria-label`、折叠态自动 tooltip 与子项浮层，并在 `NavMenuItem` 上补充 `description` / `type` / `popover`。`AuthLayout` 提供更完整的默认品牌面（渐变、网格、光晕、能力列表与页脚）、`split` / `centered` 双骨架、`splitAt` 容器阈值，以及 `tagline` / `brandEyebrow` / `brandHeadline` / `brandDescription` / `features` / `card` 属性与品牌区插槽；`AuthFeature` 从 `@tagtag/ui/layout` 导出。窄容器通过容器查询自动收敛为单列。`#brand` 插槽内容仍包在品牌面内边距与纵向布局容器中，自定义品牌面不会再贴边。
