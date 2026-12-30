# tagtag-example-vue

由 `@tagjs/cli` 生成的 TagTag Framework 项目。

```bash
pnpm install
pnpm dev
```

| 命令             | 说明                                         |
| ---------------- | -------------------------------------------- |
| `pnpm dev`       | 启动开发服务器                               |
| `pnpm build`     | 生产构建                                     |
| `pnpm preview`   | 预览构建产物                                 |
| `pnpm typecheck` | vue-tsc 类型检查（含 .vue）                  |
| `pnpm check`     | vue-tsc 类型检查 + vp check 格式与 lint 检查 |

文档：https://ui.tagtag.cn

## 目录

- `src/main.ts`：入口，`bootstrap()` 按顺序完成装配
- `src/bootstrap/`：错误处理、演示菜单、401 跳转与挂载
- `src/router/index.ts`：登录 / 门户 / 后台三层路由，`meta.keepAlive` 控制标签缓存
- `src/config/`：`VITE_*` 环境变量转为应用配置（标题、配色、演示开关）与品牌覆盖
- `src/pages/{auth,portal,admin}/`、`src/layouts/`：按域分组的登录、门户与后台页面，以及后台 / 门户外壳
- `src/stores/`、`src/data/`、`src/components/`、`src/composables/`：状态、演示数据与共用组件
- `build/`：Vite 构建配置（图标白名单、分包、接口代理、HTML 标题）

## 环境变量

复制 `.env.example` 为 `.env` 调整标题、配色、接口地址；保持 `VITE_DEMO=true` 时不请求后端。
