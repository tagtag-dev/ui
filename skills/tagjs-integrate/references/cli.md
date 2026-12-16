# CLI 脚手架

`@tagjs/cli` 提供 `tagtag init` 与 `tagtag doctor`：新项目一条命令生成可运行工程，已有项目用 `doctor` 自检接入是否完整。

## 创建项目

无需全局安装：

```bash
pnpm dlx @tagjs/cli@<version> init my-app
# npm: npx  ·  yarn: yarn dlx  ·  bun: bunx
```

交互式会列出模板；加 `-t` 跳过选择，加 `--no-install` 只生成文件：

```bash
tagtag init my-app -t vue
tagtag init my-nuxt -t nuxt-full
tagtag init . --force        # 生成到当前目录（非空需 --force）
```

| 参数                    | 说明                                                                  |
| ----------------------- | --------------------------------------------------------------------- |
| `-t, --template <name>` | `blank` \| `vue` \| `nuxt` \| `vue-full` \| `nuxt-full`，默认 `blank` |
| `--pm <name>`           | `pnpm` \| `npm` \| `yarn` \| `bun`，默认自动检测；README 命令跟随     |
| `--no-install`          | 只生成文件，不安装依赖                                                |
| `--no-git`              | 不初始化 git（默认 `git init` + 首次提交到 `main`）                   |
| `--force`               | 目标目录非空时仍生成（不覆盖已有的 `pnpm-workspace.yaml`）            |

模板别名：`minimal` / `base` → `blank`，`admin` / `vue-admin` → `vue`，`nuxt-admin` → `nuxt`，`full` / `full-vue` / `admin-full` / `vue-admin-full` → `vue-full`，`full-nuxt` / `nuxt-admin-full` → `nuxt-full`。

| 模板                     | 内容                                                                |
| ------------------------ | ------------------------------------------------------------------- |
| `blank`                  | 最小可运行应用：一个首页 + 路由表 + 样式入口                        |
| `vue`                    | Vite + Vue 3 后台骨架：mock 登录 + 概览 / 用户 / 部门 / 菜单 / 设置 |
| `nuxt`                   | Nuxt 4 后台骨架：注册 `@tagjs/ui/nuxt`，`Tag*` 与 core 自动导入     |
| `vue-full` / `nuxt-full` | 等同 `apps/admin` / `apps/nuxt` 的全量实例，可直接改业务            |

生成项目里的 `@tagjs/core` / `@tagjs/ui` 版本由 CLI 内置的 `FRAMEWORK_VERSION` 决定，与框架发布版本同步，不会指向不存在的依赖。

## 自检

```bash
tagtag doctor            # 默认检查当前目录
tagtag doctor apps/admin # 指定项目
tagtag doctor --json     # 供 CI 解析
```

检查 Node 与包管理器、依赖是否声明并安装、`vite` / `nuxt` 配置是否注册插件、样式入口是否引入、入口文件是否完整、`@tagjs` 包版本是否一致。有问题时打印清单并以退出码 1 结束。

```bash
tagtag doctor --json > doctor.json
```

## 注意

- CLI 只负责新建项目；已有工程请按 `vite.md` / `nuxt.md` 手动接入。
- `@latest` 可能因 pnpm `minimumReleaseAge` 拿到旧版，需要立即用新版时显式指定版本号（见 `troubleshooting.md`）。
- 绝对路径与 `..` 会被拒绝，只接受项目名、相对路径或 `@scope/name`。
