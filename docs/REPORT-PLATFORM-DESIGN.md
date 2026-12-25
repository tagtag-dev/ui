# 单机报表平台设计文档（Java + @tagjs/ui）

> 状态：设计定稿（待评审）  
> 范围：单机、内部使用、无 SaaS、无 Docker、无多租户；聚焦「在线写 Java 接口 + 在线写前端页面 + 发布不重启」。  
> 关联文档：[`REPORT-SFC-POC.md`](./REPORT-SFC-POC.md)（SFC 编译与沙箱 POC）。

## 1. 背景与目标

平台要解决的不是「拖拽看板」，而是**内部应用的在线交付效率**：

- 后端：在线编写 Java 接口，保存/发布后即时生效，不重启 JVM。
- 前端：在线编写 Vue SFC 页面，支持高级 DIY，保存即预览，发布不刷新 Shell。
- AI：生成 Java Handler / SFC 草稿，输出 diff，人工确认后应用；不自动发布。
- 交付：单机安装包，自带运行时，不依赖 Docker、Node、Chromium。

### 1.1 非目标

- 多租户、计费、弹性伸缩、云存储、CDN。
- PDF / 打印 / 套打 / Excel 导出（后续如需要，另立 PageModel 引擎）。
- 通用低代码拖拽设计器（本阶段以代码为中心）。
- 运行期执行任意第三方 npm 包。

## 2. 总体架构

```
┌──────────────────────────── 浏览器 ────────────────────────────┐
│  Shell（Vue 3 + @tagjs/ui，构建期产物，运行期不重启）            │
│   ├─ 页面注册表 / 路由 / 登录 / RBAC                             │
│   ├─ Monaco：Java 编辑器 + Vue 编辑器                            │
│   ├─ 浏览器编译 SFC（@vue/compiler-sfc，懒加载）                  │
│   └─ 预览 iframe（sandbox，加载 IIFE 运行时）                     │
└───────────────┬──────────────────────────────┬──────────────────┘
                │ /api/**                      │ /artifacts/** /sandbox/**
                ▼                              ▼
┌──────────────────────────── Java 单进程 ─────────────────────────┐
│ 传输层（Javalin/Jetty）→ 自建路由表（不可变快照，原子替换）        │
│ 模块编译（JavaCompiler）→ 子 ClassLoader → init/destroy → 排空     │
│ 元数据（H2）· 版本/指针 · 审计 · OpenAPI/api.d.ts 生成             │
│ 本地文件：modules / pages / artifacts / logs / backups            │
└──────────────────────────────────────────────────────────────────┘
```

设计原则：

1. **平台不可变，业务可热更**：Shell 与平台核心升级才重启；模块与页面按版本热发布。
2. **不可变版本 + 原子指针**：发布只换指针，回滚只换回指针。
3. **契约先行**：Java 路由元数据生成 OpenAPI，再生成 `api.d.ts`，前端与 AI 都只能引用真实接口。
4. **代码即数据**：模块源码、页面源码、编译产物都落本地磁盘并版本化，不进 Git、不进主构建。

## 3. 技术栈定稿

| 层       | 选型                                                | 说明                                              | 放弃的方案                                               |
| -------- | --------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------- |
| 运行时   | **Java 21 LTS**                                     | jpackage 打包，运行时必须包含 `jdk.compiler`      | Go / Rust：无法安全卸载用户代码                          |
| HTTP     | **Javalin 6（Jetty）**                              | 只做传输层，注册单一 catch-all，由自建路由表分发  | Spring Boot：组件扫描/动态注册与热更冲突                 |
| 编译     | **javax.tools.JavaCompiler**                        | 内存编译，`--release 21 -proc:none`               | Janino/Groovy：语法与生态受限                            |
| 隔离     | **子 ClassLoader（按模块按版本）**                  | 支持新增类/方法；可选独立 worker 进程             | JVM HotSwap：只能改方法体                                |
| 元数据   | **H2 2.x（file 模式）**                             | 纯 Java、零安装、易备份                           | SQLite（native 依赖）、Postgres（需安装）                |
| 数据访问 | **JDBC + HikariCP**                                 | 薄封装 `Db`，禁止 JPA/实体扫描                    | MyBatis/JPA：热更与元数据扫描复杂                        |
| JSON     | **Jackson**                                         | 模块边界统一 `Map`/JSON                           | —                                                        |
| 前端     | **Vue 3 + TypeScript**                              | 复用现有 tagtag 技术栈                            | React：重写成本                                          |
| UI       | **@tagjs/ui + @nuxt/ui**                            | Shell、组件、主题、表单/表格                      | 自研组件库                                               |
| 构建     | **Vite+**                                           | 与仓库现有工具链一致                              | Webpack                                                  |
| 图表     | **ECharts 6 + `@tagjs/ui/chart`**                   | 可选 peer，动态加载                               | 自研图表                                                 |
| 编辑器   | **Monaco Editor**                                   | Java/Vue/TS 高亮、诊断、LSP 接入                  | CodeMirror 6：Java LSP 生态弱（POC 用，正式版换 Monaco） |
| SFC 编译 | **@vue/compiler-sfc**                               | 浏览器懒加载，仅编辑/发布时使用                   | 自研编译器                                               |
| 沙箱     | **iframe `sandbox="allow-scripts"` + IIFE runtime** | 单机内部隔离；运行时含 Vue + 白名单组件 + ECharts | 主应用直接执行：样式/全局污染                            |
| 契约     | **OpenAPI 3.1 + 自生成 `api.d.ts`**                 | Java 直接生成文本，不需要 Node                    | tRPC：Java 侧不适用                                      |
| 实时     | **SSE**                                             | 发布通知、编译状态                                | WebSocket：当前无双向需求                                |
| 打包     | **jpackage**                                        | 自带 JRE（含 `jdk.compiler`），MSI/deb/dmg        | Docker：明确不做                                         |
| 服务     | **WinSW / systemd / launchd**                       | 开机自启、崩溃重启、日志轮转                      | 容器编排                                                 |
| AI       | **外部 LLM API（可选本地 Ollama）**                 | 生成 diff，人工应用                               | 自训模型                                                 |

> 技术栈按上表定稿；若需替换 Javalin、H2 或 Monaco，只影响对应适配层，不改变整体架构。

## 4. 运行时与部署

### 4.1 进程模型

| 进程            | 职责                                   | 必需 |
| --------------- | -------------------------------------- | ---- |
| `report-app`    | Web、API、模块编译、路由分发、静态资源 | 是   |
| `report-worker` | 执行用户 Java、耗时任务（可选）        | 否   |
| H2              | 元数据、版本、指针、审计               | 内嵌 |
| 本地磁盘        | 模块源码/class、页面产物、日志、备份   | 是   |

- 默认监听 `127.0.0.1:8080`；局域网访问需显式开启并配置 TLS、防火墙与登录。
- 数据目录放在安装目录之外（Windows `%PROGRAMDATA%\tagtag-report`，Linux `/var/lib/tagtag-report`）。
- 不使用 Docker；安装包通过 jpackage 生成，升级时替换程序目录并执行迁移。

### 4.2 目录结构

```
data/
  db/                         # H2 文件
  modules/<moduleId>/<version>/
    src/                      # Java 源码（可再编辑）
    classes/                  # 编译产物
  pages/<pageId>/<version>/
    page.vue                  # 源码
    page.js                   # 编译产物
    page.css
    meta.json                 # hash / 编译时间 / 依赖版本
  artifacts/current.json      # 页面/模块指针（也可存 DB）
  logs/
  backups/
```

## 5. 后端设计

### 5.1 模块模型

每个模块是一个独立源码目录，实现统一接口：

```java
public interface ApiModule {
  void routes(Router router);
  default void init(Ctx ctx) {}
  default void destroy() {}
}
```

```java
public final class OrdersModule implements ApiModule {
  @Override
  public void routes(Router r) {
    r.get("/api/orders", req -> db.query(
        "select id, amount, status from orders where status = ?", req.query("status")));
    r.post("/api/orders/{id}/close", req -> db.update(
        "update orders set status = 'closed' where id = ?", req.path("id")));
  }
}
```

约束：

- `ApiModule`、`Router`、`Ctx`、`Db` 等共享接口由**父 ClassLoader** 加载。
- 模块只依赖门面：`Db`、`Cache`、`Http`、`Auth`、`Log`；不暴露 Spring Bean。
- 禁止可变静态状态、自建线程池/定时任务；需要状态放 `Ctx`。
- 模块之间不传自定义 DTO，统一 `Map`/JSON，避免类身份不一致。

### 5.2 编译流水线

1. 读取模块源码（内存 `JavaFileObject`）。
2. `JavaCompiler.getTask`，参数 `--release 21 -proc:none -parameters`，classpath = 平台 API + 白名单 jar。
3. `DiagnosticCollector` 收集错误，映射为 `{file, line, column, message}` 返回 Monaco。
4. 成功则输出 `Map<String, byte[]>`；失败保持线上旧版本。

```java
JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
DiagnosticCollector<JavaFileObject> diagnostics = new DiagnosticCollector<>();
StandardJavaFileManager fm = compiler.getStandardFileManager(diagnostics, null, UTF_8);
CompilationTask task = compiler.getTask(
    null, fm, diagnostics,
    List.of("--release", "21", "-proc:none", "-parameters"),
    null, sources);
boolean ok = task.call();
```

> 注意：jpackage 的运行时镜像必须包含 `jdk.compiler`，否则 `ToolProvider.getSystemJavaCompiler()` 返回 `null`。

### 5.3 ClassLoader 与路由快照

```java
final class RouteSnapshot {
  final Map<RouteKey, Handler> routes;
  final Map<String, ModuleRuntime> modules;
}

private volatile RouteSnapshot current;

void publish(String moduleId, Map<String, byte[]> classes) {
  ModuleRuntime next = load(moduleId, classes);   // 子 ClassLoader
  next.init(ctx);
  RouteSnapshot old = current;
  current = old.with(moduleId, next);             // 原子替换
  drainAndDestroy(old.modules().get(moduleId));   // 排空后销毁
}
```

- `ModuleRuntime` 持有 ClassLoader、路由列表、活跃请求计数、版本号。
- 分发时按版本计数；`destroy` 前等待计数归零，超时（如 30s）强制释放并记录告警。
- 旧 ClassLoader 置空引用，配合 `destroy` 清理 ThreadLocal、JDBC Driver、日志 Appender。
- 编译串行队列；发布单写锁，读路径无锁。
- 发布前执行 DB 迁移（只做加法）；破坏性变更走维护窗口。

### 5.4 数据访问

```java
public interface Db {
  List<Map<String, Object>> query(String sql, Object... params);
  int update(String sql, Object... params);
  <T> T tx(Function<Db, T> work);
}
```

- 连接池由平台管理，模块只拿 `Db`；禁止模块自行创建数据源。
- 外部业务库通过数据源配置接入；H2 只存平台元数据。
- SQL 参数化，禁止拼接；慢查询记录到审计日志。

### 5.5 契约生成

- 路由注册时收集 `method / path / params / return` 元数据。
- 发布后生成 OpenAPI 3.1 JSON 与 `api.d.ts` 文本，存 `api_spec` 表并推送前端。
- 前端 Monaco 通过 `addExtraLib` 注入 `api.d.ts`；沙箱运行时只暴露 `api` 客户端，不暴露 `fetch`。
- 发布前校验：页面引用的接口与字段是否仍存在，缺失则阻断发布。

## 6. 前端设计

### 6.1 Shell 启动

开发态：

```bash
./mvnw spring-boot:run   # 或 java -jar，8080
pnpm dev                 # Vite 5190，/api 代理到 8080
```

发布态：Shell 由 `vite build` 产出，放进 Java 静态目录，由 Java 托管；**运行期不需要 Node**。

```ts
// vite.config.ts
import vue from "@vitejs/plugin-vue";
import ui from "@tagjs/ui/vite";
import { defineConfig } from "vite-plus";

export default defineConfig({
  base: "/",
  plugins: [vue(), ui({ themeBoot: { storagePrefix: "tagtag-report" } })],
  server: {
    port: 5190,
    proxy: { "/api": "http://localhost:8080", "/artifacts": "http://localhost:8080" },
  },
});
```

```ts
// main.ts
import "./styles.css";
import { createTagTagApp } from "@tagjs/ui/vue";
import { createAppRouter } from "@/router";

const router = createAppRouter();
const app = createTagTagApp({ appName: "tagtag-report", storagePrefix: "tagtag-report", router });
router.isReady().then(() => app.mount("#app"));
```

```css
/* styles.css */
@import "@tagjs/ui";
@source "./**/*.{vue,ts}";
```

### 6.2 页面编辑与编译

- Monaco 编辑 SFC；保存时懒加载 `@vue/compiler-sfc` 在浏览器编译。
- 编译产物 `{ js, css, hash, diagnostics }`；错误映射到 Monaco 行列。
- 草稿态直接 `postMessage` 给 iframe 渲染，不落盘。
- 发布态把 `source + js + css + hash` 提交给 Java，写入不可变版本目录。
- 不支持任意 `import`；模板只能使用白名单组件与注入的 `api`。

### 6.3 沙箱运行时

- 独立构建为 IIFE（Vite lib 模式），内含 Vue runtime-only、白名单组件、ECharts。
- iframe 使用 `sandbox="allow-scripts"`，**不加** `allow-same-origin`。
- 运行时通过经典 `<script src="/sandbox/report-sandbox.js">` 加载；CSP 显式允许该 host。
- 父页与沙箱仅通过 `postMessage` 通信，校验 `event.source` 与 nonce。

```ts
type HostToSandbox =
  | { type: "init"; nonce: string; vue: string }
  | { type: "render"; id: number; js: string; css: string; props?: Record<string, unknown> }
  | { type: "theme"; dark: boolean; vars: Record<string, string> }
  | { type: "dispose" };

type SandboxToHost =
  | { type: "ready"; vue: string }
  | { type: "rendered"; id: number; durationMs: number }
  | { type: "error"; id?: number; phase: string; message: string; line?: number; column?: number }
  | { type: "event"; name: string; payload: unknown };
```

### 6.4 白名单组件与 API 客户端

- 白名单：`Chart`、`DataTable`、`Statistic`、表单控件、`PageShell`、布局组件等，按需扩展。
- 页面内通过全局 `api` 取数：`api.get / api.post / api.useQuery`，统一鉴权、错误、取消。
- 页面禁止直接 `fetch`、`localStorage`、`window.parent`；需要能力时由平台注入。

```vue
<script setup>
const { data, loading } = api.useQuery("/api/orders", { status: "open" });
</script>
<template>
  <DataTable :rows="data" :loading="loading" :columns="columns" />
</template>
```

## 7. 发布、版本与回滚

### 7.1 后端发布

1. 编译模块 → 新 ClassLoader → `init`。
2. 生成新路由快照 → 原子替换。
3. 旧版本排空 → `destroy`。
4. 生成 OpenAPI / `api.d.ts` → SSE 通知前端。

### 7.2 前端发布

1. 浏览器编译 SFC。
2. 写 `pages/<id>/<version>/`（先临时目录，`fsync` 后原子 rename）。
3. 事务内写 `page_version` 并更新 `publish_pointer`。
4. SSE 广播 `page.published`；运行态按版本加载，Shell 不刷新。

```ts
events.on("page.published", async ({ pageId, version }) => {
  const { js, css } = await fetchArtifact(pageId, version);
  iframe.contentWindow?.postMessage({ type: "render", id: ++seq, js, css }, "*");
});
```

### 7.3 回滚

- 回滚 = 更新 `publish_pointer` 到旧版本，不重新编译、不重启。
- 前端下次加载旧产物；后端按需重建旧版本 ClassLoader（建议保留当前 + 上一个热实例）。
- 回滚操作写入审计日志。

## 8. 数据模型

| 表                            | 关键字段                                                             | 说明         |
| ----------------------------- | -------------------------------------------------------------------- | ------------ |
| `module`                      | `id, name, base_path, created_at`                                    | 模块         |
| `module_version`              | `id, module_id, version, src_path, classes_path, status, created_at` | 模块版本     |
| `page`                        | `id, name, route, created_at`                                        | 页面         |
| `page_version`                | `id, page_id, version, source, js_path, css_path, hash, status`      | 页面版本     |
| `publish_pointer`             | `target_type, target_id, version`                                    | 当前发布指针 |
| `api_spec`                    | `version, openapi_json, dts_text, created_at`                        | 契约快照     |
| `user` / `role` / `user_role` | —                                                                    | 本地 RBAC    |
| `audit_log`                   | `actor, action, target, detail, created_at`                          | 审计         |

## 9. 安全与治理

- 默认仅本机访问；局域网访问必须开启登录、TLS 与防火墙白名单。
- 用户 Java 代码在子 ClassLoader 中执行，属于「可信内部代码」；如需更强隔离，启用独立 worker 进程。
- 前端用户代码只在 sandbox iframe 中执行；CSP 禁止外链、表单、顶层跳转。
- 编译限制：源码大小、编译超时、依赖白名单、禁止 `System.exit`/自建线程。
- RBAC：模块/页面的查看、编辑、发布、回滚分开授权。
- 审计：登录、编译、发布、回滚、数据源变更全部记录。

## 10. AI 辅助

- 输入：当前源码、OpenAPI、组件白名单、数据源元数据、错误诊断。
- 输出：统一 diff（Java 或 SFC），不直接写入运行态。
- 流程：生成 diff → 人工查看 → 应用 → 编译/校验 → 草稿预览 → 人工发布。
- 护栏：接口/组件/字段存在性校验，禁止新增依赖，禁止访问网络与文件系统。
- 评测：维护一组「需求 → 期望接口/页面」样例，回归编译通过率与人工接受率。

## 11. 非功能要求

| 项           | 目标                                           |
| ------------ | ---------------------------------------------- |
| 模块发布     | P95 < 2s（不含人工操作）                       |
| 页面发布     | P95 < 1s                                       |
| 草稿预览更新 | P95 < 300ms                                    |
| 回滚         | < 2s                                           |
| 热更稳定性   | 连续 50 次发布无失败请求；Metaspace 增长可观测 |
| 冷启动       | 单机 < 10s                                     |
| 备份         | H2 + `modules/` + `pages/` 可整包恢复          |

## 12. 里程碑

| 阶段 | 内容                                        | 验收                            |
| ---- | ------------------------------------------- | ------------------------------- |
| M1   | 模块 CRUD、在线编译、路由热替换、API 控制台 | 改 Java 接口不重启即生效        |
| M2   | 页面编辑器、SFC 编译、iframe 预览、发布/SSE | 改页面不刷新 Shell 即生效       |
| M3   | OpenAPI / `api.d.ts`、RBAC、审计、备份/回滚 | 契约变更可阻断错误发布          |
| M4   | AI diff 生成、Monaco Java LSP               | AI 草稿可编译、可回滚           |
| M5   | 安装包、服务化、热更浸泡测试                | 干净机器一键安装，50 次热更稳定 |

## 13. 边界与风险

| 风险               | 影响               | 对策                                       |
| ------------------ | ------------------ | ------------------------------------------ |
| ClassLoader 泄漏   | 内存增长、热更变慢 | 生命周期钩子、Metaspace 监控、定期受控重启 |
| 平台核心变更       | 无法热更           | 明确「平台不可变」，升级走安装包           |
| 前端无完整类型检查 | 运行时错误         | OpenAPI 类型 + zod 校验 + 发布前契约检查   |
| 沙箱能力受限       | 高级 DIY 受限      | 扩展白名单；确需 npm 再引入构建服务        |
| 单机资源争抢       | 编译/查询卡顿      | 编译串行、查询限流、iframe 复用            |
| 破坏性 DB 变更     | 需停机             | 加法迁移优先，破坏性变更走维护窗口         |

## 14. 待确认项

1. HTTP 传输层用 Javalin 还是 Undertow（当前定 Javalin）。
2. 元数据用 H2 还是 SQLite（当前定 H2）。
3. 编辑器统一 Monaco，还是 Java 用 Monaco、Vue 用 CodeMirror（当前定 Monaco）。
4. 用户 Java 是否一开始就放独立 worker 进程（当前先同进程，预留接口）。
5. AI 是否允许出网；离线环境是否接本地模型（当前可配置，默认可关闭）。

## 15. 最小启动清单

1. `server/`：Javalin + H2 + JavaCompiler + 路由快照 + 静态资源。
2. `web/`：Vite + `@tagjs/ui` + `createTagTagApp` + Monaco + SFC 编译。
3. `sandbox/`：Vite lib 构建 IIFE 运行时（Vue + 白名单 + ECharts）。
4. 发布脚本：`pnpm build && pnpm build:sandbox && ./mvnw package`。
5. 安装包：jpackage（含 `jdk.compiler`）+ WinSW/systemd。
