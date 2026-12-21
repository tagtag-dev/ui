---
"@tagjs/cli": patch
---

`tagtag example vue|nuxt` 生成的完整示例不再保留 `demo` 中间层：按业务目录拍平（Vue 落到 `src/{pages,layouts,stores,components,composables,data,config}`，Nuxt 落到 `app/{views,layouts,shells,stores,components,composables,data,config}`，`app/pages` 保留文件路由薄包装）；页面去掉冗余的 `Page` 后缀并按 `auth` / `portal` / `admin` 分域，本地导入同步改写为 `@/` 与 `~/` 别名；生成期校验禁止残留 demo 路径并校验全部本地导入可解析。仓库另增 `check:examples:build`，用本地依赖实际构建两个示例以防止生成结果无法构建。`init` 轻量模板的页面命名同步去 `Page` 后缀（`Home` / `Login` / `Dashboard` / `Users` / `Departments` / `Menus` / `Settings`），与完整示例保持一致。
