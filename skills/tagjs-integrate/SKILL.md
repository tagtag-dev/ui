---
name: tagjs-integrate
description: Integrate TAGTAG UI (@tagjs/ui) into a host project. Use when scaffolding with tagtag CLI or doctor, installing dependencies, registering the Vite plugin or Nuxt 4 module, importing the styles entry, or troubleshooting missing U* components and duplicate Nuxt UI plugins.
---

# 接入 TAGTAG UI

先判断宿主类型，再读对应模块的参考文档。

| 宿主 / 场景                                             | 参考                            |
| ------------------------------------------------------- | ------------------------------- |
| 新建项目 / 自检（`tagtag init`、`tagtag doctor`）       | `references/cli.md`             |
| Vite + Vue 3（插件、`createTagTagApp`、手工装配）       | `references/vite.md`            |
| Nuxt 4（官方模块、自动导入、样式）                      | `references/nuxt.md`            |
| 报错与踩坑（`U*` 未解析、重复插件、主题闪烁、版本延迟） | `references/troubleshooting.md` |

## 何时使用

- 新建 Vite + Vue 3 或 Nuxt 4 项目，想用 `tagtag init` 直接得到可运行模板。
- 已有工程接入 `@tagjs/ui`：安装依赖、注册插件 / 模块、引入样式入口。
- 页面 `U*` 不解析、深色首屏闪白、重复注册了 Nuxt UI 插件，或 `@latest` 装到旧版本。

## 最小步骤

1. 新建项目（可选，最快路径）：`pnpm dlx @tagjs/cli init my-app -t vue`。
2. 安装：`pnpm add @tagjs/ui @nuxt/ui tailwindcss vue vue-router pinia @tagjs/core`（Nuxt 项目无需安装 `vue-router`，由 Nuxt 提供）。
3. 接入：
   - Vite：`plugins: [vue(), ui({ themeBoot: { storagePrefix } })]`，入口用 `createTagTagApp`。
   - Nuxt：`modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"]`，配置写在 `tagtag` 下。
4. 样式：`@import "@tagjs/ui";`（或 `@tagjs/ui/styles.css`），再 `@source` 扫描应用源码。
5. 验证：`tagtag doctor`，或手动确认 `U*` 与 `Tag*` 都能解析、深浅色切换无闪烁、`storagePrefix` 三处一致。

## 边界

- 同一应用不要同时注册 Vite 插件与 Nuxt 模块。
- 不要再单独添加 `@nuxt/ui/vite` 或第二个 `unplugin-vue-components`。
- 已有工程不要用 `tagtag init` 覆盖，按参考文档手动接入。
- 应用运行时选项（`appName`、`demo`、`auth`、`menus` 等）见技能 `tagjs-app-config`。

## 相关技能

- 接入后的应用配置（鉴权、菜单、主题、路由）：`tagjs-app-config`。
- 在此基础上写页面：`tagjs-ui-usage`。
