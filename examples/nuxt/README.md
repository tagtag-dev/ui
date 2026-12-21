# tagtag-example-nuxt

由 `@tagjs/cli` 生成的 TagTag Framework 项目。

```bash
pnpm install
pnpm dev
```

| 命令           | 说明                            |
| -------------- | ------------------------------- |
| `pnpm dev`     | 启动 Nuxt 开发服务器            |
| `pnpm build`   | 静态构建（输出 .output/public） |
| `pnpm preview` | 预览构建产物                    |
| `pnpm check`   | Nuxt 类型检查                   |

文档：https://ui.tagtag.cn

## 目录

- `nuxt.config.ts`：`@tagjs/ui/nuxt` 模块、`tagtag` 配置与 Nitro static 产物
- `app/pages/`：文件式路由，`admin/*` 对应后台页面（薄包装）
- `app/views/{auth,portal,admin}/`：按域分组的页面实现，`new` / `[id]` 等多条路由复用同一视图
- `app/layouts/`：后台与门户布局，外壳位于 `app/shells/`
- `app/middleware/auth.global.ts`：登录守卫
- `app/config/`：应用名、存储前缀、业务配置与品牌覆盖
- `app/stores/`、`app/data/`、`app/components/`、`app/composables/`：状态、演示数据与共用组件

## 说明

`ssr: false` + Nitro static：产物是纯静态文件，可直接托管到 CDN 或对象存储。
