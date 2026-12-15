# 构建与启动方案（Vite 配置 + 应用引导）

> 状态：**已落地**。`apps/admin/vite.config.ts` 现为 `createAppConfig(loadAppEnv(...))` 一行，构建配置拆到 `apps/admin/build/*`，引导与配置分别落在 `apps/admin/src/bootstrap/*`、`apps/admin/src/config/*`。第 1–3 节保留方案讨论时的原文与行号，仅作背景参考。

## 0. 结论摘要

当前两个文件的问题**不是"文件太长"**，而是三件事混在一起：

1. **职责没有边界**：构建配置里塞了图标清单、主题色、代理、别名；入口里塞了框架配置、主题、演示数据、401 会话策略。
2. **顺序靠隐式副作用**：`configureTagTag()` 依赖"先于 router 执行"，但 ES import 会先把 `router` 模块求值，实际顺序与注释相反，只是配置对象恰好是响应式的才没有暴露问题。
3. **环境不可配**：端口、代理、标题、配色全部写死，dev / staging / prod 只能改代码。

建议按**三层**重构，并优先在仓库现有结构上扩展，而不是另起一套：

| 层     | 职责                                                                | 落点                                                   |
| ------ | ------------------------------------------------------------------- | ------------------------------------------------------ |
| 构建层 | 把 Vite 配置拆成可组合的 plugins / 环境 / 构建策略                  | `apps/admin/build/*`（单应用就近；后续可提升为共享包） |
| 配置层 | 环境变量 → 类型化、校验后的应用配置；区分构建期常量与运行时可改配置 | `apps/admin/src/config/*`                              |
| 引导层 | 按显式顺序完成插件安装、状态初始化、会话与挂载                      | `apps/admin/src/bootstrap/*`                           |

推荐方案 **B（分层，非过度拆分）**：`vite.config.ts` 收敛为 1 个 `createAppConfig(env)` 调用，`main.ts` 收敛为 `bootstrap()` 调用；其余都进具名模块。详见第 6 节。

---

## 1. 重构前诊断（历史记录）

> 本节记录的是重构前的代码形态，行号已失效、统一改为文件/符号级描述，仅作决策背景。当前结构见第 4 节与第 10 节。

### 1.1 `apps/admin/vite.config.ts`

| 重构前位置                       | 问题                                                                            | 影响                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `vite.config.ts`                 | 60+ 个图标手写清单                                                              | 配置噪音；菜单/主题新增图标容易漏；与 `packages/core` 的菜单数据脱节                   |
| `vite.config.ts` + `src/main.ts` | 主题色写了两遍                                                                  | 双源，改一处漏一处                                                                     |
| `vite.config.ts`                 | `port`、`proxy.target` 写死                                                     | 多环境（本地 / 联调 / 预发）无法只靠环境变量切换                                       |
| `vite.config.ts`                 | `new URL(...).pathname`                                                         | Windows、含空格或中文的路径会得到错误路径（缺 `decodeURIComponent` / `fileURLToPath`） |
| 整体                             | 没有 `base`、`build.target`、`sourcemap`、`define`（版本/构建时间）、chunk 策略 | 生产构建缺少可运营信息；排查线上问题没有版本锚点                                       |
| 整体                             | 没有按 `mode` 区分 dev / prod                                                   | 预览、灰度、生产只能同一套策略                                                         |

### 1.2 `apps/admin/src/main.ts`

| 位置                  | 问题                                                       | 影响                                                                                                   |
| --------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `main.ts` 顶部 import | `import router` 先于 `configureTagTag()` 执行              | 与 `ARCHITECTURE.md §3` 的"先配置再建路由"相反；当前仅因配置是 `reactive` 单例才没炸，属于**隐式契约** |
| `main.ts` 入口主体    | 入口同时承担组合根、框架配置、主题、演示数据、401 会话策略 | 任何一项变化都要改入口；无法单测、无法复用                                                             |
| `main.ts` demo seed   | `DEMO_ADMIN_MENU` 在入口写死，401 时又重复 seed            | 业务/演示数据污染入口；seed 与 reset 逻辑重复                                                          |
| `main.ts` 401 处理    | 直接操作 3 个 store + router                               | 会话清理没有单一出口，后面加 store 容易漏                                                              |
| `main.ts` 挂载        | 直接 `app.mount`                                           | 没有全局错误处理、没有首屏导航完成时机控制                                                             |
| 整体                  | 没有异步引导                                               | 未来接运行期配置（`/config.json`）、鉴权预热、i18n 时会继续堆进入口                                    |

> 一句话：这两个文件现在是"能跑"，但不是"可演进"。

---

## 2. 业界做法

### 2.1 Vben Admin 5（vue-vben-admin）

- 入口 `apps/web-antd/src/bootstrap.ts` 是一个**显式编排函数**：`initComponentAdapter` → `createApp` → `registerLoadingDirective` → `setupI18n` → `initStores(app, { namespace })` → `registerAccessDirective` → `app.use(router)` → 动态标题 → `app.mount`。
- 构建配置抽成 monorepo 内部包 `internal/vite-config`，对外只暴露 `config` / `options` / `plugins` / `env`（`loadAndConvertEnv`）。
- **借鉴点**：入口只做"按顺序调用 setup"；构建配置是**仓库内可复用资产**，不是每个 app 复制一份。

### 2.2 Soybean Admin（soybean-admin）

- `vite.config.ts` 是函数式配置：`defineConfig(configEnv => ...)`，内部 `loadEnv(configEnv.mode, process.cwd())`，再交给 `setupVitePlugins(viteEnv, buildTime)`、`createViteProxy(viteEnv, enableProxy)`。
- `build/config` 只导出 `proxy` / `time`；`build/plugins` 单独管插件；`define: { BUILD_TIME }` 注入构建信息。
- `src/main.ts` 是 `async function setupApp()`：`setupLoading` → `setupNProgress` → `setupIconifyOffline` → `setupDayjs` → `createApp` → `setupStore(app)` → `await setupRouter(app)` → `setupI18n(app)` → 版本通知 → `app.mount`。
- **借鉴点**：按 concern 拆 `build/`；env 是唯一来源；引导步骤全部是具名函数。它还使用 `vite-plugin-vue-transition-root-validator` 守护 `<Transition>` 根节点（与本次修的 `TagTabItem` 警告同类问题）。

### 2.3 Ant Design Pro / Umi

- 构建期：`config/config.ts`、`config/proxy.ts`、`config/routes.ts` 分离；运行期：`src/app.tsx` 通过 `getInitialState`、`layout`、`request` 约定注入。
- **借鉴点**：**构建期配置与运行期配置分离**；能约定就不写胶水。

### 2.4 Nuxt 3 / Nuxt UI

- `runtimeConfig.public` 与私有 `runtimeConfig` 分离；`NUXT_` 环境变量映射；plugin 支持 `dependsOn` / 顺序；主题放 `app.config.ts`。
- **借鉴点**：**运行时可改配置**与**构建期常量**是两类东西；插件依赖要显式声明。

### 2.5 横向对比

| 能力         | Vben   | Soybean       | Umi       | Nuxt     | TagTag 重构前    |
| ------------ | ------ | ------------- | --------- | -------- | ---------------- |
| 构建配置复用 | 内部包 | `build/` 目录 | `config/` | 框架内置 | 单文件内联       |
| env 类型化   | 有     | 有            | 有        | 有       | 无               |
| 引导顺序显式 | 有     | 有            | 约定      | 插件依赖 | 隐式 import 顺序 |
| 运行期配置   | 有     | 部分          | 有        | 有       | 无               |
| 演示数据隔离 | 有     | 有            | mock 层   | 有       | 入口写死         |
| 全局错误处理 | 有     | 有            | 有        | 有       | 无               |

> 「TagTag 重构前」是方案 B 落地前的状态；当前实现（build/ 分层、env 类型化、bootstrap 顺序编排、`createAppRouter` 工厂、`installErrorHandlers`）见第 10 节。

---

## 3. 设计原则

1. **单一事实源**：主题色、代理地址、标题只在一个地方定义（env），其余读取。
2. **构建期 / 运行期分离**：`import.meta.env` 是不可变构建常量；`window.__TAGTAG_CONFIG__`（可选）是部署后可改配置。
3. **组合根只编排**：入口不写业务分支，不做数据 seed，只按顺序调用 setup。
4. **顺序显式**：不依赖 import 副作用；router 用工厂函数，在配置之后创建。
5. **失败可观测**：至少接入 `app.config.errorHandler`、`unhandledrejection`、`router.onError`，并在产物注入版本/构建时间。

---

## 4. 目标结构

```text
tooling/
  pack.ts                 # 现有：库包 pack 默认值

apps/admin/
  .env.example            # 契约文档（默认值由代码兜底，无需提交 .env）
  vite.config.ts          # 仅：defineConfig((env) => createAppConfig(loadAppEnv(env, root)))
  build/
    index.ts              # createAppConfig / loadAppEnv 出口
    config.ts             # 插件 + 别名 + server + build + define 组装
    env.ts                # loadEnv -> AppBuildEnv（读取 + 归一化 + 默认值）
    icon-safelist.ts      # 由 scripts/gen-icon-safelist.mjs 生成
    vite-plus.d.ts        # 补齐 vite-plus 缺失的 loadEnv 类型
    plugins/
      proxy.ts            # createProxy(env)
  src/
    config/
      env.ts              # import.meta.env -> AppEnv（类型化）
      app.ts              # AppEnv -> TagTagConfig（框架配置）
    bootstrap/
      index.ts            # bootstrap(): 组合根
      session.ts          # seedMenus / resetSession
      errors.ts           # installErrorHandlers
    main.ts               # 3 行：import styles + bootstrap()
```

> 取舍：只有一个应用时，`build/` 放在 app 内可直接复用其 `node_modules`（`@vitejs/plugin-vue`、`@tagjs/ui`），无需新增 workspace 包；出现第二个应用时再把 `build/` 提升为 `tooling/app` 或 `@tagjs/vite-config`。

---

## 5. 关键设计

### 5.1 构建配置：函数式 + 按 concern 拆

`apps/admin/vite.config.ts` 最终只保留"接线"：

```ts
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite-plus";
import { createAppConfig, loadAppEnv } from "./build";

// Windows 上 URL.pathname 会得到 /C:/... 这种带盘符前缀的路径；
// fileURLToPath 会正确处理盘符、百分号编码与含空格 / 中文的路径。
const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig((env) => createAppConfig(loadAppEnv(env, root)));
```

`build/config.ts` 负责组装：

```ts
export function createAppConfig(env: AppBuildEnv) {
  return {
    base: env.base,
    resolve: { alias: { "@": env.srcDir } },
    plugins: [vuePlugin(), uiPlugin(env), ...],
    server: { port: env.devPort, strictPort: true, proxy: createProxy(env) },
    build: buildPolicy(env),
    define: {
      __APP_VERSION__: JSON.stringify(env.version),
      __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    },
  };
}
```

`build/env.ts` 只做 env 读取与默认值，不碰业务：

```ts
export interface AppBuildEnv {
  mode: string;
  isProd: boolean;
  base: string;
  devPort: number;
  proxyTarget: string;
  primary: string;
  neutral: string;
  version: string;
}

export function loadAppEnv({ mode }: ConfigEnv): AppBuildEnv {
  /* loadEnv + 默认值 */
}
```

### 5.2 env 契约

`.env.example` 是唯一契约，`src/config/env.ts` 做类型化和兜底，拒绝散落的 `import.meta.env.X`：

```ts
const env = import.meta.env;

export const APP_ENV = {
  apiBase: env.VITE_API_BASE || "/api",
  demo: env.VITE_DEMO !== "false",
  primary: env.VITE_PRIMARY_COLOR || "indigo",
  neutral: env.VITE_NEUTRAL_COLOR || "slate",
  titleSuffix: env.VITE_APP_TITLE_SUFFIX || "TAGTAG ADMIN",
} as const;
```

进阶（可选）：用 `zod` / 手写 `assertEnv` 在启动时校验必填项，失败直接给出可读错误，而不是运行到一半白屏。

### 5.3 引导顺序（已落地）

`apps/admin/src/bootstrap/index.ts` 的当前实现（入口只做编排，装配细节在 `createTagTagApp` 内部）：

```ts
export async function bootstrap(): Promise<void> {
  loadBrandOverrides({ ... }); // 1. 品牌覆盖（demo / 租户等，默认值来自 APP_ENV）

  const router = createAppRouter(); // 2. 路由工厂，不作为模块副作用
  const app = createTagTagApp({
    ...resolveAppConfig(APP_ENV), // 3. 环境配置 → TagTagConfig
    router,
    affix: { admin: ..., portal: ... }, // 固定标签由应用声明
  }); // ↑ 内部按序完成应用上下文（createTagTag）/ Pinia / 主题 Store / UI 插件 / router 安装

  installErrorHandlers(app, router); // 4. 全局错误与路由错误
  seedMenus(app.pinia); // 5. 仅 demo 注入菜单
  onUnauthorized(() => resetSession(app.pinia, router)); // 6. 401 单一出口

  await router.isReady(); // 7. 首屏导航完成
  app.mount("#app");
}
```

| 步骤                                       | 必须在前            | 原因                                     |
| ------------------------------------------ | ------------------- | ---------------------------------------- |
| `loadBrandOverrides`                       | `createTagTagApp`   | 覆盖项要在配置装配前写入                 |
| `createAppRouter`                          | `createTagTagApp`   | 路由作为选项注入，不依赖 import 顺序     |
| `createTagTagApp`（上下文 / Pinia / 主题） | 所有 store 与 mount | 应用上下文绑定 Pinia；主题要早于首屏渲染 |
| `installErrorHandlers`                     | 首次导航            | 尽早接管渲染与路由错误                   |
| `seedMenus`                                | 首次导航            | 导航要读菜单                             |
| `onUnauthorized`                           | 任何请求前          | 401 统一清态                             |
| `mount`                                    | 最后                | —                                        |

### 5.4 配置三级模型

| 级别       | 来源                                                              | 可变性           | 例子                   |
| ---------- | ----------------------------------------------------------------- | ---------------- | ---------------------- |
| 构建期常量 | `import.meta.env` / `define`                                      | 打包后不可变     | API base、主题色、版本 |
| 运行期配置 | `window.__TAGTAG_CONFIG__` / `/config.json`                       | 部署后可改       | 网关地址、租户、开关   |
| 框架配置   | `createTagTag({ config })` 上下文配置（兼容 `configureTagTag()`） | 应用级响应式对象 | 标题、侧栏尺寸、footer |

推荐：先做前两级（构建期 + 框架配置）；需要容器化多环境时再加运行期配置，避免过早引入 `/config.json` 的加载时序问题。

### 5.5 图标策略（重点）

现状的 60 行清单本质是"**动态图标 + 静态图标混在一个手写数组**"。企业级做法通常是：

- **静态图标**：交给 `@nuxt/icon` 的 `clientBundle.scan.globInclude` 自动收集（Soybean 的 `setupIconifyOffline` 同理）。
- **动态图标**（菜单 `icon: "users"` → `i-lucide-users`、主题预设）：保留一份**受控白名单**，但由脚本生成，而不是手改。
- 推荐：`scripts/gen-icon-safelist.mjs` 读取 `packages/core/src/menu.ts` / `theme/presets.ts` 的短名，生成 `apps/admin/build/icon-safelist.ts`；`vp check` 前可校验是否过期。
- 不推荐：全量 `@iconify-json/lucide` 打进 client bundle（体积换省心，后台首屏不划算）。

落地后 `vite.config.ts` 不再出现任何图标名。

### 5.6 错误与观测

最小集：

```ts
app.config.errorHandler = (error, _instance, info) => {
  /* 上报 + 控制台 */
};
window.addEventListener("unhandledrejection", (e) => {
  /* 上报 */
});
router.onError((error) => {
  /* 路由懒加载失败 */
});
```

配合 `define` 注入 `__APP_VERSION__` / `__BUILD_TIME__`，线上问题可定位到具体构建。

### 5.7 顺序陷阱（已解决）

重构前入口用 `import router from "./router"`，`router/index.ts` 顶层的 `createTagTagRouter()` 会在 `configureTagTag()` **之前**求值；当时没出问题只是因为 `createTagTagRouter` 内部拿到的是响应式配置单例引用，守卫到导航时才读。

现在路由改为 `createAppRouter()` 工厂，由 `bootstrap` 创建后作为 `router` 选项传给 `createTagTagApp`，配置在该函数内部先于路由安装执行，入口不再 import 路由单例。改动时仍需遵守：**任何 store / 路由读取配置前，`createTagTagApp`（内部创建并安装 `createTagTag` 应用上下文）必须已经执行**。

> 顺带：Soybean 用 `vite-plugin-vue-transition-root-validator` 在构建期拦截"`<Transition>` 根节点非元素"，可作为后续质量门禁参考。

---

## 6. 三种方案与推荐

| 方案               | 内容                                                         | 改动面 | 收益                   | 风险          | 适用           |
| ------------------ | ------------------------------------------------------------ | ------ | ---------------------- | ------------- | -------------- |
| A 轻量             | `build/` 拆 plugins/proxy + `main.ts` 拆 setup 函数          | 小     | 可读性、顺序显式       | 低            | 只想止血       |
| **B 分层（推荐）** | `apps/admin/build` 共享构建 + `src/config` + `src/bootstrap` | 中     | 多环境、可演进、可单测 | 中            | 长期维护       |
| C 配置中心         | B + `/config.json` 运行期配置 + 远程下发                     | 大     | 部署即改配置           | 加载时序/缓存 | 容器化、多租户 |

**推荐 B，分阶段落地**；C 仅在前端需要"不重建即可换网关/租户"时再考虑。

---

## 7. 迁移步骤

> 状态：P0–P2 已完成（见第 10 节落地记录），P3 运行期配置未做。

| 阶段      | 动作                                                                                                         | 验收                                                     | 回滚                        |
| --------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | --------------------------- |
| P0 基线   | 加 `.env.example`、`env.d.ts` 类型；入口补 `errorHandler`；修正 alias 的 `decodeURIComponent`                | dev/build 正常，无新警告                                 | 单文件回滚                  |
| P1 构建层 | 新建 `apps/admin/build/*`；`vite.config.ts` 改为 `createAppConfig(loadAppEnv(...))`；图标改扫描 + 生成白名单 | 代理/端口/配色由 env 控制；图标无缺失；`vp build` 通过   | 恢复原 `vite.config.ts`     |
| P2 引导层 | `src/config/*`、`src/bootstrap/*`；router 改工厂；demo seed / 401 收敛到 `session.ts`                        | 无 import 顺序依赖；`vp check`/`vp build` 通过；401 冒烟 | 恢复原 `main.ts` / `router` |
| P3 可选   | `/config.json` 运行期配置                                                                                    | 改配置不重建即可生效                                     | 保留构建期常量兜底          |

每阶段独立可合并，避免一次性大改。

---

## 8. 验收清单

- [x] `vp check` 0 错误；`vp run -r build` 通过。
- [x] `VITE_API_PROXY_TARGET` / `VITE_DEV_PORT` / `VITE_PRIMARY_COLOR` 改动后**无需改代码**即可生效。
- [x] `configureTagTag` 与 `createAppRouter` 的先后由代码结构保证，不依赖 import 顺序。
- [x] 401 只有 `resetSession()` 一个出口；demo seed 只有 `seedMenus()` 一个出口。
- [x] 图标对比：dev 全量页面无 `Failed to resolve` / 图标空块；生产产物包含全部用到的图标。
- [x] 首屏无主题闪烁；全局错误可被捕获。

---

## 9. 不做什么（Non-goals）

- 不引入 Nuxt / Umi 运行时，保持 Vite + Vue 单页。
- 不重写路由、权限、HTTP 层；只在引导层做编排。
- 不为"分层"而把代码拆成十几个文件；先保证边界，再按需细分。
- 不改 `tooling/pack.ts` 的库包构建约定。
- 不把 `frontend/apps/bpm-console` 纳入本次范围。

---

## 10. 落地记录（方案 B，已实施）

- 构建层：`apps/admin/build/`（`config.ts` / `env.ts` / `plugins/proxy.ts` / `icon-safelist.ts`），`vite.config.ts` 收敛为 9 行。
- 图标：`scripts/gen-icon-safelist.mjs` + `pnpm gen:icons` 从 `packages/core` 生成动态图标白名单；静态图标由 `scan.globInclude` 自动收集。
- 配置层：`src/config/env.ts`（`import.meta.env` 类型化）→ `src/config/app.ts`（`DeepPartial<TagTagConfig>`）。
- 引导层：`src/bootstrap/index.ts` 顺序编排；`session.ts` 收敛 demo seed 与 401 清理；`errors.ts` 全局错误；`router` 改为 `createAppRouter()` 工厂。
- 校验：`pnpm check` 508 个文件 0 错；`pnpm run build` 全部包构建成功（7 个 workspace 包 + 嵌套 `build:libs` 共 11 个任务）；`apps/admin` 独立 `vp check` 与 `vp build` 均通过。

## 附录：参考来源

- Vben Admin：`apps/web-antd/src/bootstrap.ts`、`internal/vite-config/src/index.ts`
  - https://github.com/vbenjs/vue-vben-admin
- Soybean Admin：`vite.config.ts`、`build/config`、`src/main.ts`
  - https://github.com/soybeanjs/soybean-admin
- Ant Design Pro / Umi：`config/config.ts`、`src/app.tsx`
  - https://github.com/ant-design/ant-design-pro
- Nuxt：`runtimeConfig`、plugins、`app.config.ts`
  - https://nuxt.com/docs/api/nuxt-config
- Vue Router：`router.isReady()`
  - https://router.vuejs.org/api/interfaces/Router.html
