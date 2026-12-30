# @tagjs/cli

TagTag Framework 的命令行工具：一条命令拉起可运行的轻量项目骨架，或按需拉取与官方应用一致的完整示例。

```bash
# 交互式选择：空白 / Vue 3 后台 / Nuxt 4 后台
pnpm dlx @tagjs/cli init my-app

# 空白脚手架：欢迎页 + 特性卡片 + 路由 + 主题
pnpm dlx @tagjs/cli init my-app -t blank

# 轻量 Vue 3 后台（登录 + 概览 / 用户 / 部门 / 菜单 / 设置）
pnpm dlx @tagjs/cli init my-vue-admin -t vue

# 轻量 Nuxt 4 后台（SPA + 静态产物，登录 + 五个后台模块）
pnpm dlx @tagjs/cli init my-nuxt-admin -t nuxt

# 完整 Vue 3 示例：等同 apps/admin（登录 / 门户 / 看板 / 用户 / 角色 / 部门 / 菜单 / 组件 / 设置）
pnpm dlx @tagjs/cli example vue my-console

# 完整 Nuxt 4 示例：等同 apps/nuxt（后台全量页面，纯静态产物）
pnpm dlx @tagjs/cli example nuxt my-nuxt-console
```

> 注：pnpm 11+ 默认 `minimumReleaseAge=1440`（1 天），`@latest` 只会解析到发布满 24 小时的最新版；要立即用上新版，请显式加上版本号，如 `pnpm dlx @tagjs/cli@<version> init my-app`。

不带 `-t` 时在终端里交互选择模板；非交互环境（CI、管道）保持默认 `blank`。

`init` 与 `example` 默认自动安装依赖、初始化 git，并检测当前环境使用的包管理器（pnpm / npm / yarn / bun）。

`<name>` 支持多种写法：

```bash
tagtag init my-app            # 新建目录，包名 my-app
tagtag init apps/admin -t vue # 多级路径，包名取末段 admin
tagtag init @acme/portal -t nuxt  # scoped 包名，目录为 portal
tagtag init . --force         # 在当前目录生成

tagtag example vue              # 省略目录时使用 tagtag-example-vue
tagtag example nuxt my-console  # 新建目录并改写应用名 / 存储前缀
```

## 命令

| 命令                                | 说明                                                                |
| ----------------------------------- | ------------------------------------------------------------------- |
| `tagtag init <name>`                | 创建轻量项目（默认安装依赖 + git init）                             |
| `tagtag example <vue\|nuxt> [path]` | 拉取完整示例：等同 `apps/admin` 或 `apps/nuxt`，独立可运行          |
| `tagtag doctor [path]`              | 检查环境、Node 版本、依赖、构建配置、入口文件、样式入口与版本一致性 |
| `tagtag doctor --json`              | 以 JSON 输出检查结果，便于 CI 解析（退出码不变）                    |
| `tagtag templates`                  | 列出可用模板、示例与别名                                            |
| `tagtag --version`                  | 查看版本                                                            |
| `tagtag --help`                     | 查看帮助                                                            |

## init 选项

| 选项                    | 说明                                      |
| ----------------------- | ----------------------------------------- |
| `-t, --template <name>` | 模板：`blank`（默认）/ `vue` / `nuxt`     |
| `--pm <name>`           | 包管理器：`pnpm` / `npm` / `yarn` / `bun` |
| `--no-install`          | 只生成文件，不安装依赖                    |
| `--no-git`              | 不初始化 git 仓库                         |
| `--force`               | 目标目录非空时仍然写入                    |

## example 选项

支持与 `init` 相同的 `--pm` / `--no-install` / `--no-git` / `--force`，另加：

| 选项          | 说明                                                                     |
| ------------- | ------------------------------------------------------------------------ |
| `--ref <ref>` | 拉取示例的 Git 分支或标签，默认 `v<框架版本>`（与 @tagjs/core 版本一致） |

示例源码在仓库 `examples/vue`、`examples/nuxt`，通过 `giget` 从 `github:tagtag-dev/ui/examples/<kind>` 按固定发布标签拉取，不占用 CLI 包体积。拉取后会按目录名改写 `package.json` 名称、应用名、存储前缀、页面标题与 README。

开发分支尚未打标签时可用 `--ref main`；本地调试可直接指定目录：`TAGTAG_EXAMPLE_TEMPLATE=examples/vue tagtag example vue my-console`；分叉仓库可用 `TAGTAG_EXAMPLE_REPO=github:<user>/<repo>`。

## 模板

| 模板    | 内容                                                                                                                      |
| ------- | ------------------------------------------------------------------------------------------------------------------------- |
| `blank` | 空白脚手架：欢迎页 + 三张特性卡 + 路由与主题，最小可运行                                                                  |
| `vue`   | 轻量 Vue 3 后台：登录 + 概览 / 用户 / 部门 / 菜单 / 设置，侧栏与菜单联动，路由与按钮权限，`vue-tsc` + `vp` 检查与分包构建 |
| `nuxt`  | 轻量 Nuxt 4 后台：`@tagjs/ui/nuxt` 模块接入，登录 + 五个后台模块                                                          |

别名：`minimal`/`base` → `blank`，`admin`/`vue-admin` → `vue`，`nuxt-admin` → `nuxt`。

完整示例（原 `vue-full` / `nuxt-full`）不再打包进 CLI，请使用 `tagtag example vue|nuxt`：

| 示例   | 内容                                                                                                                           |
| ------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `vue`  | 完整 Vue 3 实例：同 `apps/admin`，登录 + 门户 + 后台全量页面，源码在 `src/pages/{auth,portal,admin}`、`src/layouts` 等业务目录 |
| `nuxt` | 完整 Nuxt 4 实例：同 `apps/nuxt`，后台全量页面，`app/views` + `app/pages` 文件路由，纯静态 SPA                                 |

## 生成的项目

- `@tagjs/ui` 的 peer 依赖（`@nuxt/ui`、`tailwindcss`、`ofetch` 等）已显式声明
- Vue 模板用 `@tagjs/ui/vue` 的 `createTagTagApp` 一行完成配置、Pinia、主题与路由，`src/router.ts`（或 `src/routes.ts`）只保留路由表
- Nuxt 模板通过 `@tagjs/ui/nuxt` 自动完成 `@nuxt/ui`、`Tag*` 自动导入、`@tagjs/core` composables 自动导入与主题注入
- 两个框架的样式入口都收敛为 `@import "@tagjs/ui/styles.css"`，Vue 模板默认注入 `themeBoot` 防止首屏闪烁
- 轻量 Vue 模板在 `vite.config.ts` 配置了图标扫描，`i-lucide-*` 会在构建时打包进产物，离线可用
- 轻量 `vue` / `nuxt` 自带可运行的后台：本地 mock 鉴权（`admin/admin123` 全部权限、`user/user123` 仅概览与用户查看权限）、登录守卫、用户 / 部门 / 菜单的增删改与筛选、系统设置表单；初始数据在 `data/admin.ts`
- 轻量 `vue` / `nuxt` 模板的演示数据都放在 Pinia store（`stores/admin.ts`）中，跨页面切换不丢修改；侧边栏由菜单数据 + 启用状态 + 排序 + 当前账号权限实时生成，页面权限（Vue 走 `meta.permission` 守卫，Nuxt 在会话恢复后检查）与按钮 `v-permission` 默认启用；「菜单管理」校验父级类型、防树成环、路由已注册与路径唯一
- 轻量 `vue` 模板使用 `vue-tsc --noEmit && vp check` 做完整类型与格式/lint 检查，并预置 Rolldown `codeSplitting` 运行库分包（不设高 `chunkSizeWarningLimit` 掩盖大 chunk）
- 接入真实后端时，保留 `demo: false`（框架 `demo` 默认是 `true`，删掉会切回任意密码可登录的内置演示模式），只移除 `auth/mock.ts` 与自定义 `auth` 适配器赋值，即使用默认 HTTP 登录（`${apiBase}/auth/login`、`/auth/me`、`/auth/logout`）；接口结构不一致时传入自定义 `TagTagAuthAdapter`
- pnpm 用户会得到 `pnpm-workspace.yaml`，放行 `vue-demi` 等依赖的安装脚本；在已有 workspace 内初始化时不再重复生成，`--force` 也不会覆盖已有配置
- `package.json` 记录生成时的 `packageManager`，`.env` 默认被忽略，`init` 会先校验 Node 版本（≥ 22.22.3）
- 生成的 README 使用实际包管理器的命令；git 仓库默认初始化为 `main` 分支，未配置 `user.name`/`user.email` 时跳过首次提交
- `tagtag doctor` 可随时检查依赖缺失、插件未注册、入口文件（`index.html` 的 `#app` 与 `/src/main.ts`、Nuxt 的 `app/app.vue`）、样式未引入、Node 版本、`@tagjs` 版本一致性、重复 vue 副本；在 workspace 根目录会自动只做环境检查

完整示例是 `apps/admin`、`apps/nuxt` 与 `@tagjs/demo` 的快照，生成时直接拍平目录，不保留 `demo` 中间层：Vue 落到 `src/{pages,layouts,stores,components,composables,data,config}`（页面按 `auth` / `portal` / `admin` 分域），Nuxt 落到 `app/{views,layouts,stores,components,composables,data,config}`（`views` 同样按域分组，外壳在 `app/shells/`，`pages` 保留文件路由薄包装）。校验除了比对差异，还会确认示例里没有残留 `@tagjs/demo`、`../../packages`、`workspace:`、`catalog:` 等无法独立运行的仓库内写法。修改源应用后需重新生成示例快照，并在提交/发版前确认标签包含最新示例：

```bash
pnpm --filter @tagjs/cli sync:examples   # 重新生成 examples/vue、examples/nuxt
pnpm --filter @tagjs/cli check           # 校验示例是否与 apps/* 一致
pnpm check:examples:build                # 复用本地依赖实际构建两个示例并清理产物
```

发布时如果 `@tagjs/core` / `@tagjs/ui` 的版本变化，`pnpm version:packages` 会在 `changeset version` 之后自动同步 `packages/cli/src/templates.mjs` 里的 `FRAMEWORK_VERSION`，并重建 `examples/vue`、`examples/nuxt`（也可单独执行 `node scripts/sync-framework-version.mjs`）；`check` 会校验它与两个包的实际版本一致，`tagtag example` 默认拉取对应版本的发布标签，避免示例指向不存在的依赖版本。
