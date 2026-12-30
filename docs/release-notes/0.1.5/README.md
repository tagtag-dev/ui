# 0.1.5

发布日期：2026-12-30 · `@tagjs/core`、`@tagjs/ui`、`@tagjs/pro`、`@tagjs/cli` 四包同步发布

本版本是 0.1.4 之后的 patch 版本：围绕文档站与演示站的视觉一致性、Core 路由守卫的边界修复，以及 CLI 轻量后台模板的完整度提升。无破坏性变更与数据迁移。

## 文档站

- **Open Source 模块**：包详情（统计、简介、查看文档 / GitHub）移到右侧终端预览上方，左侧四个包标签在大屏下等分撑满高度；终端新增「Terminal Preview」标题与序号、复制状态随切换重置、逐包 `packages/*` 源码链接。
- **移动端与可访问性**：窄屏下终端命令自动折行避免横向截断；标签、复制与源码链接补齐 `focus-visible` 焦点环；标题比例与首页其他区块一致。
- 首页 Open Source 模块保持固定黑金深色带，终端预览使用细线直角窗口与蓝图网格，亮暗模式下表现一致。

## Pro 演示站

- 整体视觉从 macOS 蓝色风格迁移至与文档站统一的 Imperial Gold 黑金工程风格：64px 细线吸顶头、品牌字标与版本标签、下划线导航、直角细线按钮、细线蓝图窗口与代码块。
- 自托管 Geist / Geist Mono 字体，统一设计令牌与语义色；移除交通灯窗口、蓝色光晕与卡片阴影，补齐亮暗主题。
- 所有演示页、页头、幻灯片与代码示例同步直角细线视觉，窄屏无横向溢出。

## Core

- **路由守卫**：当无权限回退的目标本身就是首页，且首页自身的 `meta.permission` 或 `meta.roles` 不满足时，取消本次导航而不是再次跳转首页，修复潜在重定向死循环；新增对应单测。

## CLI 与轻量模板

- **菜单驱动侧栏**：Vue / Nuxt 轻量后台模板新增共享 `menu.ts` 纯函数，按菜单数据、启用状态、排序、权限与已注册路由实时生成侧栏；停用目录不会把子项提升为顶级，按钮权限点不进入侧栏。
- **页面与按钮权限**：Vue 模板通过 `meta.permission` 守卫与 `v-permission` 指令控制页面和操作按钮，Nuxt 模板在会话恢复后检查页面权限；`user` 演示账号仅保留概览与用户查看权限。
- **共享演示数据**：用户、部门、菜单与设置迁移到 Pinia `stores/admin.ts`，跨页面切换保留修改；菜单管理新增父级类型、成环、路由存在性与路径唯一性校验。
- **模板工程化**：Vue 模板新增 `vue-tsc --noEmit` 类型检查与 `typecheck` 脚本、Rolldown 运行库分包；`tagtag doctor` 增加 `vue-tsc` 检查与提示；Nuxt 模板补充 Vite 8 `css.devSourcemap` 迁移钩子与 pnpm overrides，避免原生二进制版本冲突。
- **文档与测试**：更新 CLI README、模板 README、示例 README 与 `docs/cli-admin-template-guide.md`；新增菜单导航/校验与模板一致性测试。

## 发布校验

- `pnpm exec vp check --fix`（0 错误）
- `pnpm check`（格式 / lint / 类型 / 令牌 / 示例快照 / 模板版本 / API / 文档覆盖 / 文档片段 / Changelog）
- `pnpm test`、`pnpm build:libs`、`pnpm verify:pack`、`pnpm verify:size`
- 发版前无需数据库或环境变量迁移；本版本为 `0.x` patch，未包含 **BREAKING** 变更。
