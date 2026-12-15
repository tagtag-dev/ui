# @tagjs/cli

TagTag Framework 的命令行工具：一条命令拉起可运行的项目骨架。

```bash
# 空白脚手架：@tagjs/ui + 路由 + 主题
pnpm dlx @tagjs/cli init my-app

# Vue 3 后台模板
pnpm dlx @tagjs/cli init my-vue-admin -t vue

# Nuxt 4 后台模板（SPA + 静态产物）
pnpm dlx @tagjs/cli init my-nuxt-admin -t nuxt
```

`init` 默认自动安装依赖、初始化 git，并检测当前环境使用的包管理器（pnpm / npm / yarn / bun）。

`<name>` 支持多种写法：

```bash
tagtag init my-app            # 新建目录，包名 my-app
tagtag init apps/admin -t vue # 多级路径，包名取末段 admin
tagtag init @acme/portal -t nuxt  # scoped 包名，目录为 portal
tagtag init . --force         # 在当前目录生成
```

## 命令

| 命令                   | 说明                                                                |
| ---------------------- | ------------------------------------------------------------------- |
| `tagtag init <name>`   | 创建项目（默认安装依赖 + git init）                                 |
| `tagtag doctor [path]` | 检查环境、Node 版本、依赖、构建配置、入口文件、样式入口与版本一致性 |
| `tagtag doctor --json` | 以 JSON 输出检查结果，便于 CI 解析（退出码不变）                    |
| `tagtag templates`     | 列出可用模板与别名                                                  |
| `tagtag --version`     | 查看版本                                                            |
| `tagtag --help`        | 查看帮助                                                            |

## init 选项

| 选项                    | 说明                                      |
| ----------------------- | ----------------------------------------- |
| `-t, --template <name>` | 模板：`blank`（默认）/ `vue` / `nuxt`     |
| `--pm <name>`           | 包管理器：`pnpm` / `npm` / `yarn` / `bun` |
| `--no-install`          | 只生成文件，不安装依赖                    |
| `--no-git`              | 不初始化 git 仓库                         |
| `--force`               | 目标目录非空时仍然写入                    |

## 模板

| 模板    | 内容                                                   |
| ------- | ------------------------------------------------------ |
| `blank` | 空白脚手架：单页面 + 路由 + 主题，最小可运行           |
| `vue`   | Vue 3 后台：侧栏 + 顶栏 + 概览/设置两页，`vp` 构建     |
| `nuxt`  | Nuxt 4 后台：`@tagjs/ui/nuxt` 模块接入，SPA + 静态产物 |

别名：`minimal`/`base` → `blank`，`admin`/`vue-admin` → `vue`，`nuxt-admin` → `nuxt`。

## 生成的项目

- `@tagjs/ui` 的 peer 依赖（`@nuxt/ui`、`tailwindcss`、`ofetch` 等）已显式声明
- Vue 模板用 `@tagjs/ui/vue` 的 `createTagTagApp` 一行完成配置、Pinia、主题与路由，`src/router.ts`（或 `src/routes.ts`）只保留路由表
- Nuxt 模板通过 `@tagjs/ui/nuxt` 自动完成 `@nuxt/ui`、`Tag*` 自动导入、`@tagjs/core` composables 自动导入与主题注入
- 两个框架的样式入口都收敛为 `@import "@tagjs/ui/styles.css"`，Vue 模板默认注入 `themeBoot` 防止首屏闪烁
- pnpm 用户会得到 `pnpm-workspace.yaml`，放行 `vue-demi` 等依赖的安装脚本
- 生成的 README 使用实际包管理器的命令；git 仓库默认初始化为 `main` 分支，未配置 `user.name`/`user.email` 时跳过首次提交
- `tagtag doctor` 可随时检查依赖缺失、插件未注册、入口文件（`index.html` 的 `#app` 与 `/src/main.ts`、Nuxt 的 `app/app.vue`）、样式未引入、Node 版本、`@tagjs` 版本一致性、重复 vue 副本；在 workspace 根目录会自动只做环境检查
