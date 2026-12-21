<p align="center">
  <img src="./docs/brand/tagtag-mascot.svg" alt="TAGTAG UI" width="112" />
</p>

<h1 align="center">TAGTAG UI</h1>

<p align="center">
  基于 <strong>Vite+ · Vue 3 · Nuxt UI</strong> 的开源企业级前端基座
</p>

<p align="center">
  <a href="https://github.com/tagtag-dev/ui/actions/workflows/ci.yml"><img src="https://github.com/tagtag-dev/ui/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D22.22.3-339933.svg" alt="Node >= 22.22.3" />
</p>

一套可复用的「外壳 + 组件 + 后台 + 文档」，让你从第一天就拥有可交付产品的骨架，而不是从零搭布局。

- 开源地址：<https://github.com/tagtag-dev/ui>
- 问题反馈：<https://github.com/tagtag-dev/ui/issues>

```
Core  ──  运行时（配置 / 鉴权 / 菜单 / 标签页 / 主题 / 路由）
  ▲
  ├── UI      ──  AppShell、通用业务组件与设计令牌
  ├── Admin   ──  门户 + 企业后台（登录 / 工作台 / 看板 / 用户 / 角色 / 组织 / 设置）
  ├── Nuxt    ──  Nuxt 4.7+ 真实集成示例（后台 + 纯静态产物）
  ├── Demo    ──  admin / nuxt 共用的演示页面与数据
  ├── Docs    ──  官方站点与组件文档
  ├── Pro     ──  低代码通用拖拽等增强组件（免费开源）
  └── CLI     ──  脚手架与工程命令
```

## 界面预览

同一套外壳，切换主题即换风格：浅色 Neutral / 深色 Ocean / 青绿 Mint / 深色 Iris（`apps/admin` 演示模式，1440 × 900）。

<p align="center">
  <img src="./docs/screenshots/portal-light.png" alt="门户工作台 · 浅色 Neutral" width="49%" />
  <img src="./docs/screenshots/dashboard-dark.png" alt="数据看板 · 深色 Ocean" width="49%" />
</p>

<p align="center">
  <img src="./docs/screenshots/users-mint.png" alt="用户管理 · 浅色 Mint" width="49%" />
  <img src="./docs/screenshots/login-iris.png" alt="登录页 · 深色 Iris" width="49%" />
</p>

## 快速开始

环境要求：**Node.js ≥ 22.22.3**（推荐 24 LTS）、**pnpm 12**（仓库通过 `packageManager` 固定版本，推荐启用 Corepack）。

```bash
pnpm install
pnpm dev          # 启动 Admin（http://localhost:5173）
pnpm dev:docs     # 启动文档站（http://localhost:5180）
pnpm dev:pro      # 启动 Pro 低代码设计器演示（http://localhost:5190）
pnpm dev:nuxt     # 启动 Nuxt 4 集成示例
pnpm build        # 递归构建所有包
pnpm check        # 类型与代码检查
pnpm test         # 单元测试
```

交互入口：`/portal` 为员工工作台（任务、应用、申请、公告），`/admin` 为企业后台，右上角一键互跳；门户支持「分栏 / 门户」两种版式。

演示模式内置账号：`admin / admin123`（任意账号密码亦可登录）。关闭演示模式只需在 `createTagTag({ config: { demo: false } })` 中关闭 `demo` 并配置后端 `/auth/*`。

## 版本与稳定性

当前 `@tagjs/*` 仍在快速迭代，允许在 minor 版本中调整 API；不兼容变更会标注 **BREAKING**。正式版的准入条件、废弃策略与发布门禁见 [docs/VERSIONING.md](docs/VERSIONING.md)，本次发布改造记录与运行手册见 [docs/RELEASE-READINESS.md](docs/RELEASE-READINESS.md)。

## 目录结构

```
TagTag-Framework/
├── apps/
│   ├── admin/              # @tagjs/admin —— 门户 + 后台应用
│   ├── nuxt/               # @tagjs/nuxt-example —— Nuxt 4 真实集成示例
│   ├── pro/                # @tagjs/pro-example —— 低代码表单设计器演示
│   └── docs/               # @tagjs/docs  —— 官方站点 + 组件文档
├── packages/
│   ├── core/               # @tagjs/core  —— 框架运行时
│   ├── ui/                 # @tagjs/ui    —— AppShell + 通用组件 + 设计令牌
│   ├── demo/               # @tagjs/demo  —— admin / nuxt 共用的演示页面与数据
│   ├── pro/                # @tagjs/pro   —— 低代码通用拖拽等增强组件（免费开源）
│   └── cli/                # @tagjs/cli   —— 脚手架（init 轻量模板 / example / doctor）
├── examples/               # 完整示例快照（tagtag example 按发布标签拉取）
│   ├── vue/                # 等同 apps/admin
│   └── nuxt/               # 等同 apps/nuxt
├── docs/                   # 架构、接入、组件 API 与版本策略
├── skills/                 # 可安装的 AI Skills（接入 / 配置 / 页面开发）
├── pnpm-workspace.yaml     # catalog 统一依赖版本
└── tsconfig.base.json
```

## 包说明

| 包                    | 职责                                                            | 许可 |
| --------------------- | --------------------------------------------------------------- | ---- |
| `@tagjs/core`         | 配置、HTTP、鉴权 / 菜单 / 标签页 / 主题 Store、路由工厂         | MIT  |
| `@tagjs/ui`           | `AppShell`、导航 / 标签 / 启动器 / 搜索、通用业务组件与设计令牌 | MIT  |
| `@tagjs/demo`         | 门户 / 后台演示页面、外壳与演示数据（admin、nuxt 示例共用）     | 内部 |
| `@tagjs/admin`        | 门户工作台与企业后台页面、布局装配                              | MIT  |
| `@tagjs/nuxt-example` | Nuxt 4 真实集成示例，覆盖后台、纯静态产物与模块接入             | MIT  |
| `@tagjs/docs`         | 官方站点与组件文档，全程使用 `@tagjs/ui` 构建                   | MIT  |
| `@tagjs/pro-example`  | 低代码表单设计器演示站（`apps/pro`）                            | 内部 |
| `@tagjs/pro`          | 低代码通用拖拽（表单 / 流程设计器）等免费开源增强组件           | MIT  |
| `@tagjs/cli`          | `tagtag init / example / doctor`                                | MIT  |

## 技术栈

- **Vite+**（`vite-plus`）统一 dev / build / check / fmt
- **Vue 3** `<script setup>` + TypeScript strict
- **Vue Router 5** / **Pinia 4**
- **Nuxt 4.7+**（`@tagjs/ui/nuxt` 模块与 `apps/nuxt` 示例）
- **Nuxt UI 4** + **Tailwind CSS 4**
- **pnpm workspace** + `catalog:` 锁定版本
- **Vitest + Playwright** 单元、视觉与 E2E 测试

> 包同时提供 `development` 与 `import` 两个条件导出：开发期直接消费 `src`，构建产物消费 `dist`。`@nuxt/ui`、`vue`、`vue-router`、`pinia`、`@tagjs/core` 是 `@tagjs/ui` 的 peer，需要在宿主中显式安装。

## 在宿主项目中接入

### 用 CLI 创建新项目

```bash
pnpm dlx @tagjs/cli init my-admin -t vue          # 轻量 Vue 3 后台骨架
pnpm dlx @tagjs/cli init my-admin -t nuxt         # 轻量 Nuxt 4 后台骨架
pnpm dlx @tagjs/cli init my-app                   # blank 空白脚手架
pnpm dlx @tagjs/cli example vue my-console        # 完整 Vue 3 示例（同 apps/admin）
pnpm dlx @tagjs/cli example nuxt my-nuxt-console  # 完整 Nuxt 4 示例（同 apps/nuxt）
pnpm dlx @tagjs/cli doctor my-admin               # 检查依赖 / 插件 / 入口文件
```

> 注：pnpm 11+ 默认 `minimumReleaseAge=1440`（1 天），`@latest` 只会解析到发布满 24 小时的最新版；要立即用上新版，请显式加上版本号，如 `pnpm dlx @tagjs/cli@<version> init my-admin -t vue`。

生成的工程已包含 Vite / Nuxt 配置、`createTagTagApp` 入口、路由表、样式入口与 README，并默认安装依赖、初始化 `main` 分支。下面的两节适用于向已有工程手动接入或理解装配细节。

### Vite + Vue 3

```ts
// vite.config.ts
import vue from "@vitejs/plugin-vue";
import ui from "@tagjs/ui/vite";

export default defineConfig({
  // ui() 负责 @nuxt/ui、Tag* 自动导入，并在首屏注入主题脚本
  plugins: [vue(), ui({ themeBoot: { storagePrefix: "my-app" } })],
});
```

```ts
// src/main.ts
import "./styles.css";
import { createTagTagApp } from "@tagjs/ui/vue";
import { routes } from "./routes";

createTagTagApp({ appName: "my-app", storagePrefix: "my-app", routes }).mount("#app");
```

需要自定义路由或挂载前装配（鉴权、错误处理、`router.isReady()`）时，传入 `router` 并从返回值取 `pinia` / `router`：

```ts
const app = createTagTagApp({ appName: "my-app", router: createAppRouter() });
await app.router!.isReady();
app.mount("#app");
```

### Nuxt 4

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"],
  tagtag: {
    appName: "my-app",
    storagePrefix: "my-app",
    colors: { primary: "indigo", neutral: "slate" },
    // 业务字段合并进运行时上下文配置（apiBase / titleSuffix / demo / footer 等）
    config: { apiBase: "/api", titleSuffix: " · MY APP" },
  },
  css: ["~/assets/main.css"],
});
```

模块会以 `colorMode: false` 安装 `@nuxt/ui`（含 `@nuxt/icon`、`@nuxt/fonts` 等依赖）、注册 `Tag*` 自动导入、生成运行时插件，并把 `appName`、`storagePrefix`、`colors` 与 `config` 一并注入，按 `tagtag.storagePrefix` 写入首屏主题脚本。可运行的完整示例见 `apps/nuxt`，完整步骤见 [docs/UI-INTEGRATION.md](./docs/UI-INTEGRATION.md)。

## 构建与发布

```bash
pnpm build:libs    # 只构建 packages/*
pnpm release       # 构建 + 校验 + 发布到 npm（core → ui → cli，latest）
pnpm release:beta  # 同上，但打 beta dist-tag
pnpm publish:libs  # 只执行发布，不重复构建
pnpm verify:pack
pnpm verify:size
```

`Release` 工作流为手动触发，`dry_run` 输入默认开启（只做构建、打包校验与 `publish --dry-run`），关闭后才真正推送到 npm；发布 scope 为 `@tagjs`，需配置仓库 Secret `NPM_TOKEN`（对 `@tagjs` 有写权限），或改用 npm Trusted Publishing（OIDC）。首发以 `beta` 标签发布，验收后执行 `npm dist-tag add` 将对应版本切到 `latest`（core、cli 同理）。

## 文档

- [ARCHITECTURE.md](./ARCHITECTURE.md) —— 架构与关键设计
- [docs/UI-INTEGRATION.md](./docs/UI-INTEGRATION.md) —— `@tagjs/ui` 接入指南
- [docs/COMPONENT-API.md](./docs/COMPONENT-API.md) —— 组件 API 与审计修复记录
- [docs/COMPONENT-ROADMAP.md](./docs/COMPONENT-ROADMAP.md) —— 组件补齐路线图
- [docs/BUILD-AND-BOOTSTRAP.md](./docs/BUILD-AND-BOOTSTRAP.md) —— 构建与启动流程
- [docs/VERSIONING.md](./docs/VERSIONING.md) —— 版本语义与发布门禁
- [docs/DEPLOY-CLOUDFLARE.md](./docs/DEPLOY-CLOUDFLARE.md) —— 用 Cloudflare Workers 部署 admin、nuxt 与 docs
- [docs/SKILLS.md](./docs/SKILLS.md) —— Skills 与安装方式
- [BUSINESS-GOALS.md](./BUSINESS-GOALS.md) —— 商业模式与阶段目标

## 贡献

1. Fork 本仓库并从 `main` 创建分支。
2. 提交前在本地通过 `pnpm check`、`pnpm test`，涉及视觉或交互的改动补充对应测试。
3. 提交 Pull Request，CI 会执行类型检查、文档覆盖检查与测试。

## 许可

Core / UI / Admin / Nuxt / Docs / CLI / Pro 均采用 MIT；`@tagjs/demo` 为内部私有包。
