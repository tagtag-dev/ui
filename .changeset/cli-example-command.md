---
"@tagjs/cli": patch
---

CLI 模板收敛为 `blank`、`vue`、`nuxt` 三个轻量模板；完整实例不再打包进发布包，新增 `tagtag example vue|nuxt [dir]` 通过 `giget` 从仓库固定发布标签拉取 `examples/vue`、`examples/nuxt`，落盘后按目标项目名重写标题、配置、README 与存储前缀。**BREAKING**：`init -t vue-full|nuxt-full`（及别名）不再生成项目，改为输出迁移到 `tagtag example` 的提示。
