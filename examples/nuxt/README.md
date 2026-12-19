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
- `app/pages/`：页面即路由，`admin/*` 对应后台页面
- `app/layouts/admin.vue`：后台布局（侧栏 + 顶栏 + 标签页）
- `app/middleware/auth.global.ts`：登录守卫
- `app/config/`：应用名、存储前缀与业务配置
- `app/demo/`：完整实例的页面、外壳与演示数据，可直接改成业务代码

## 说明

`ssr: false` + Nitro static：产物是纯静态文件，可直接托管到 CDN 或对象存储。
