# 用 Cloudflare 部署 admin、nuxt 与 docs

本仓库是 pnpm workspace 单仓多应用。三个应用各自部署为一个 **Worker + Static Assets**（新版控制台把 Workers 与 Pages 合并后，从 Git 新建的静态站点就是这个形态），共用同一个 GitHub 仓库。

```
GitHub repo (tagtag-dev/ui)
   ├── Worker tagtag-vue   ── apps/admin  ──► apps/admin/dist
   ├── Worker tagtag-nuxt  ── apps/nuxt   ──► apps/nuxt/.output/public
   └── Worker tagtag-docs  ── apps/docs   ──► apps/docs/dist
```

三个应用都是纯静态 SPA，不需要 Node 运行时。产物目录、SPA 回退与项目名都写在各自的 `wrangler.jsonc` 里，控制台只负责「构建 + 执行部署命令」。

---

## 0. 前置条件

1. 改动已提交并推送到 GitHub。Cloudflare 从远端仓库拉代码构建，本地没 push 的改动不会生效：

   ```bash
   git add -A
   git commit -m "chore: 更新静态站点配置"
   git push
   ```

2. Cloudflare 账号已安装 GitHub App，并授权 `tagtag-dev/ui` 仓库：Dashboard → **Workers & Pages** → **创建** → **连接到 Git**，首次会跳转 GitHub 授权。

3. 本地先跑通构建，确认命令本身没问题：

   ```bash
   pnpm install
   pnpm run build:libs
   pnpm --filter @tagjs/admin build
   pnpm --filter @tagjs/nuxt-example build
   pnpm --filter @tagjs/docs build
   ```

   预期产物：`apps/admin/dist/index.html`、`apps/nuxt/.output/public/index.html`、`apps/docs/dist/index.html`。

---

## 1. 三个项目的构建参数

| 项目名（Worker） | 应用  | 构建命令                                                         | 产物目录                   |
| ---------------- | ----- | ---------------------------------------------------------------- | -------------------------- |
| `tagtag-vue`     | admin | `pnpm run build:libs && pnpm --filter @tagjs/admin build`        | `apps/admin/dist`          |
| `tagtag-nuxt`    | nuxt  | `pnpm run build:libs && pnpm --filter @tagjs/nuxt-example build` | `apps/nuxt/.output/public` |
| `tagtag-docs`    | docs  | `pnpm run build:libs && pnpm --filter @tagjs/docs build`         | `apps/docs/dist`           |

三个项目的**根目录都留空**（即仓库根）。产物目录不用填进控制台——部署命令执行的 `wrangler deploy` 会读 `wrangler.jsonc` 里的 `assets.directory`。

---

## 2. 创建项目

Dashboard → **Workers & Pages** → **创建** → **Worker** → **连接到 Git** → 选择 `tagtag-dev/ui`。

### 2.1 设置构建与部署

| 字段     | admin                                                     | nuxt                                                             | docs                                                     |
| -------- | --------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------- |
| 项目名称 | `tagtag-vue`                                              | `tagtag-nuxt`                                                    | `tagtag-docs`                                            |
| 生产分支 | `main`                                                    | `main`                                                           | `main`                                                   |
| 根目录   | **留空**                                                  | **留空**                                                         | **留空**                                                 |
| 构建命令 | `pnpm run build:libs && pnpm --filter @tagjs/admin build` | `pnpm run build:libs && pnpm --filter @tagjs/nuxt-example build` | `pnpm run build:libs && pnpm --filter @tagjs/docs build` |
| 部署命令 | `npx wrangler deploy -c apps/admin/wrangler.jsonc`        | `npx wrangler deploy -c apps/nuxt/wrangler.jsonc`                | `npx wrangler deploy -c apps/docs/wrangler.jsonc`        |

三项关键说明：

- **根目录必须留空**。填 `apps/admin` 会让 `pnpm install` 与 `build:libs` 脱离 workspace 根，直接失败（备用写法见 §3）。
- **部署命令不能留空**。留空会跑默认的 `npx wrangler deploy`，在 monorepo 根目录触发应用探测报错（见 §10）。
- **不要选框架预设**。预设会改写构建命令和输出目录，导致找不到产物。

### 2.2 点「部署」

首次构建约 2–4 分钟。成功后默认地址是 `https://<项目名>.<你的子域>.workers.dev`（`workers_dev: true`）。

---

## 3. 构建命令为什么这样写

- **必须先 `build:libs`**（admin / nuxt）。这两个应用以 production 模式构建时，`@tagjs/ui`、`@tagjs/core` 解析的是各自 `dist`；`vite.config.ts` / `nuxt.config.ts` 在加载阶段就要读 `@tagjs/ui/vite`，不先构建就是 `Cannot find module .../dist/index.js`。
- **`--filter` 包名必须一字不差**：`@tagjs/admin`、`@tagjs/nuxt-example`、`@tagjs/docs`。写错时 pnpm 只打印 `No projects matched the filters in "<repo>"` 并以 **0** 退出，构建阶段显示成功，到部署阶段才报 `assets.directory ... does not exist`。
- **docs 同样需要 `build:libs`**：它的 `build` 脚本只负责 `vp build` 与 sitemap 生成；本地可用根命令 `pnpm build:docs` 一步完成。

### 备用方案：根目录设为应用目录

如果控制台不允许改 Deploy command，可以把根目录指向应用目录，让 `wrangler` 自动发现配置：

| 字段     | admin                                                        | nuxt                                                                | docs                                                        |
| -------- | ------------------------------------------------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------- |
| 根目录   | `apps/admin`                                                 | `apps/nuxt`                                                         | `apps/docs`                                                 |
| 构建命令 | `pnpm -w run build:libs && pnpm --filter @tagjs/admin build` | `pnpm -w run build:libs && pnpm --filter @tagjs/nuxt-example build` | `pnpm -w run build:libs && pnpm --filter @tagjs/docs build` |
| 部署命令 | `npx wrangler deploy`                                        | `npx wrangler deploy`                                               | `npx wrangler deploy`                                       |

`-w` 不能省略：工作目录已切到应用目录，直接 `pnpm run build:libs` 会报 `ERR_PNPM_NO_SCRIPT`。两种方案不要混用（根目录留空 + `-c`，或根目录设为应用目录 + 不带 `-c`）。

---

## 4. 环境变量

| 项目  | 必填                                | 可选                                                                                  |
| ----- | ----------------------------------- | ------------------------------------------------------------------------------------- |
| 全部  | `NODE_VERSION=22.22.3`              | —                                                                                     |
| admin | `VITE_DEMO=true`、`VITE_BASE_URL=/` | `VITE_APP_VERSION`（默认取 `apps/admin/package.json`）、标题 / 页脚 / 主色等 `VITE_*` |
| nuxt  | 仅 `NODE_VERSION`                   | 无（`apps/nuxt/app/config/env.ts` 里 demo 恒为 true，apiBase 写死）                   |
| docs  | 无                                  | `VITE_BASE_URL`、`VITE_PRIMARY_COLOR`、`VITE_NEUTRAL_COLOR`                           |

> 所有 `VITE_*` 都是**构建期内联**进 JS 的：改完必须重新部署才生效，且 Production / Preview 两套变量要分别填。`VITE_API_PROXY_TARGET` 只用于本地 dev，不要加。

---

## 5. SPA 回退

回退由各应用 `wrangler.jsonc` 的 `assets.not_found_handling` 决定：

```jsonc
"assets": {
  "directory": "./dist", // nuxt 为 "./.output/public"
  "not_found_handling": "single-page-application",
}
```

所有未命中静态文件的路径都会重写到 `index.html`，因此 `/admin/users`、`/docs/getting-started` 这类深层链接直接刷新不会 404。

注意：

- 静态资源（`/assets/*`、`/_nuxt/*`）命中真实文件时优先返回文件，不受这条规则影响。
- 仓库**没有** `_redirects` 文件；Workers 下它不参与路由，只会作为普通文件上传。这是 Pages 时代的产物，已不再需要。
- 部署后深层链接仍 404，先确认 `wrangler.jsonc` 的 `assets.directory` 指向真实产物目录、`not_found_handling` 未被覆盖。

---

## 6. 构建监视路径（可选但推荐）

三个项目都在 **Settings → Build → Build watch paths** 里设置，避免无关改动触发重建。

admin 项目，Include paths：

```
apps/admin/*
packages/*
pnpm-lock.yaml
pnpm-workspace.yaml
package.json
tsconfig.base.json
```

nuxt / docs 项目把 `apps/admin/*` 换成 `apps/nuxt/*` 或 `apps/docs/*`，其余相同。

---

## 7. 本地预览与命令行部署

### 7.1 本地预览产物（最接近线上）

```bash
pnpm run build:libs
pnpm --filter @tagjs/admin build
npx wrangler dev -c apps/admin/wrangler.jsonc --port 8788
open http://localhost:8788/admin/users

pnpm --filter @tagjs/nuxt-example build
npx wrangler dev -c apps/nuxt/wrangler.jsonc --port 8789
open http://localhost:8789/admin/users

pnpm --filter @tagjs/docs build
npx wrangler dev -c apps/docs/wrangler.jsonc --port 8790
open http://localhost:8790/docs/getting-started
```

必须用 `wrangler dev -c <应用>/wrangler.jsonc`：只有它会读取应用自己的 `wrangler.jsonc`，让 `not_found_handling` 真正生效，从而验证 SPA 深链回退。`wrangler pages dev` 找的是 `_redirects`（仓库没有），`pnpm --filter <pkg> preview` 只是 Vite preview，都不读 Workers 配置。

### 7.2 命令行直接部署

```bash
npx wrangler login

pnpm run build:libs
pnpm --filter @tagjs/admin build
npx wrangler deploy -c apps/admin/wrangler.jsonc

pnpm --filter @tagjs/nuxt-example build
npx wrangler deploy -c apps/nuxt/wrangler.jsonc

pnpm --filter @tagjs/docs build
npx wrangler deploy -c apps/docs/wrangler.jsonc
```

只想确认配置与产物、不上线：`npx wrangler deploy --dry-run -c apps/admin/wrangler.jsonc`，日志里出现 `Read N files from the assets directory` 即正确（当前 admin 33、nuxt 106、docs 112 个文件）。

### 7.3 线上浏览与排查

```bash
open https://tagtag-vue.pages.dev   # 旧 Pages 项目
open https://tagtag-vue.<你的子域>.workers.dev
npx wrangler tail -c apps/admin/wrangler.jsonc
```

---

## 8. 自定义域名

Worker → **Settings → Domains & Routes**：

- 域名已托管在 Cloudflare：直接添加 Custom Domain，自动写 DNS 并签发证书。
- 域名在别处：按提示把 CNAME 指向 Worker 的 `workers.dev` 地址（先确保 `workers_dev: true`）。

当前文档与示例站按以下域名引用：`ui.tagtag.cn`（docs）、`vue.tagtag.cn`（admin）、`nuxt.tagtag.cn`（nuxt）。改名时记得同步 `apps/docs/src/config/site.ts` 的 `EXAMPLE_SITES` 与两个 `ProjectLinksButton.vue`。

---

## 9. 上线后验证清单

1. 首页能打开，控制台无 `_nuxt/*` 或 `/assets/*` 的 404。
2. 直接访问并刷新深层链接 `/admin/users`、`/admin/components/forms`，不出现 404。
3. demo 登录 `admin / admin123` 能进入看板（admin 应用）。
4. 页脚显示的版本号、标题与环境变量一致（验证变量确实在构建期注入）。
5. admin 的 Network 面板里没有 `/api/*` 请求（demo 模式下不应有任何 API 调用）。

---

## 10. 故障排查

| 现象                                                                                                 | 原因与处理                                                                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ERR_PNPM_UNSUPPORTED_ENGINE`                                                                        | `NODE_VERSION` 没设或低于 22.22.3                                                                                                                                                                                       |
| `Cannot find module '@tagjs/ui/dist/index.js'`                                                       | 构建命令漏了 `pnpm run build:libs`                                                                                                                                                                                      |
| `Cannot find module '@tagjs/ui/dist/vite.js'`（`failed to load config from .../vite.config.ts`）     | 构建命令漏了 `build:libs`：`vite.config.ts` 在加载阶段就要解析 `@tagjs/ui/vite`。admin / nuxt / docs 三个项目的构建命令都必须显式包含 `pnpm run build:libs`（docs 也一样，其 `build` 脚本只负责 `vp build` 与 sitemap） |
| 构建日志里出现 `npm install` 而不是 pnpm                                                             | 确认 `pnpm-lock.yaml` 与 `packageManager` 字段都在仓库里；仍不行时加环境变量 `PNPM_VERSION=12.28.0`                                                                                                                     |
| `vp: command not found`                                                                              | 依赖没装成功，看日志前面的 install 阶段；必要时「清除缓存并重试」                                                                                                                                                       |
| 部署报 `The Cloudflare application detection logic has been run in the root of a workspace`          | Deploy command 留空了；补 `npx wrangler deploy -c apps/<应用>/wrangler.jsonc`                                                                                                                                           |
| 部署报 `The directory specified by the "assets.directory" field ... does not exist: .../apps/x/dist` | 构建命令实际没构建该应用。日志里 `No projects matched the filters in "/opt/buildhome/repo"` 是 pnpm filter 未命中（仍以 0 退出）；把 `--filter` 包名写对，改完「重试部署」而不是仅重跑 deploy                           |
| 深层链接刷新 404                                                                                     | 产物里缺 `index.html`，或 `wrangler.jsonc` 的 `assets.directory` 指向了不存在的目录                                                                                                                                     |
| 页面白屏、资源 404                                                                                   | 产物目录不对（admin / docs 是 `dist`，nuxt 是 `.output/public`，均相对各自 `wrangler.jsonc`）                                                                                                                           |
| 改了 `VITE_*` 没生效                                                                                 | 变量是构建期内联，需要重新部署；确认改的是 Production 那套                                                                                                                                                              |
| 构建超时 / OOM                                                                                       | nuxt 首构建较慢，可清除缓存重试；持续失败则收窄 watch paths 并用「重试部署」而不是新建项目                                                                                                                              |

---

## 11. 限额与配置说明

- 免费版静态资源：单 Worker 最多 20,000 个文件、单文件 25 MiB；对静态资源的请求不计费。当前 admin 33、nuxt 106、docs 112 个文件，远低于上限。
- 构建环境约 2 vCPU / 8 GB 内存，三个应用单次构建都在 1 分钟内完成；构建时长计入套餐额度。

`wrangler.jsonc` 字段说明（三个应用结构一致，仅 `name` 与 `directory` 不同）：

```jsonc
{
  "name": "tagtag-vue", // 必须与控制台里的项目名一致（nuxt 为 tagtag-nuxt，docs 为 tagtag-docs）
  "compatibility_date": "2026-12-14",
  "workers_dev": true, // 保留 <name>.<子域>.workers.dev 地址
  "preview_urls": false, // 关闭每个版本的公开预览地址
  "assets": {
    "directory": "./dist", // nuxt 为 "./.output/public"
    "not_found_handling": "single-page-application",
  },
  "observability": { "enabled": true },
}
```

- `directory` 相对配置文件解析，与运行命令的目录无关。
- `name` 必须等于项目名，否则会新建一个同名不同的 Worker。
- 非 `main` 分支仍会触发构建，但 `preview_urls: false` 关闭了逐版本公开预览地址；需要在 PR 里看预览就把它改为 `true`。
- 部署时若提示 `workers_dev` / `preview_urls` 未声明，是默认行为提示而非错误。
- 新版合并后默认域名是 `https://<name>.<你的子域>.workers.dev`；`.pages.dev` 只属于旧的 Pages 项目。

---

## 12. 与旧版 Pages 的差异

|             | Cloudflare Pages（旧） | Cloudflare Workers + Static Assets（当前） |
| ----------- | ---------------------- | ------------------------------------------ |
| 产物形态    | 纯静态托管             | Worker + 静态资源绑定                      |
| 配置        | 控制台填输出目录       | 仓库内 `wrangler.jsonc`                    |
| SPA 回退    | `_redirects`           | `assets.not_found_handling`                |
| 默认域名    | `<项目>.pages.dev`     | `<项目>.<子域>.workers.dev`                |
| `/api` 同源 | Pages Functions        | Worker 脚本转发                            |

早期按 Pages 建过项目也没关系：新建 Worker 项目、按 §2 填构建与部署命令即可，两个体系可以并存，确认新地址正常后再删旧项目。
