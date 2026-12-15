# @tagjs/cli

TagTag Framework 的命令行工具：一条命令拉起可运行的项目骨架。

```bash
pnpm dlx @tagjs/cli init my-admin -t admin
cd my-admin
pnpm dev
```

`init` 默认自动安装依赖、初始化 git，并检测当前环境使用的包管理器（pnpm / npm / yarn / bun）。

## 命令

| 命令                 | 说明                                |
| -------------------- | ----------------------------------- |
| `tagtag init <name>` | 创建项目（默认安装依赖 + git init） |
| `tagtag doctor`      | 检查环境、依赖、vite 插件与样式入口 |
| `tagtag templates`   | 列出可用模板                        |
| `tagtag --version`   | 查看版本                            |
| `tagtag --help`      | 查看帮助                            |

## init 选项

| 选项                    | 说明                                      |
| ----------------------- | ----------------------------------------- |
| `-t, --template <name>` | 模板：`minimal`（默认）或 `admin`         |
| `--pm <name>`           | 包管理器：`pnpm` / `npm` / `yarn` / `bun` |
| `--no-install`          | 只生成文件，不安装依赖                    |
| `--no-git`              | 不初始化 git 仓库                         |
| `--force`               | 目标目录非空时仍然写入                    |

## 模板

| 模板      | 内容                                      |
| --------- | ----------------------------------------- |
| `minimal` | 单页面 + 路由 + 主题，验证框架连通        |
| `admin`   | 侧栏 + 顶栏 + 概览/设置两页，可直接长业务 |

## 生成的项目

- `@tagjs/ui` 的 peer 依赖（`@nuxt/ui`、`tailwindcss`、`ofetch` 等）已显式声明
- `vite.config.ts` 已配置 `@tagjs/ui/vite` 与 `vue` / `vue-router` 去重
- pnpm 用户会得到 `pnpm-workspace.yaml`，放行 `vue-demi` 等依赖的安装脚本
