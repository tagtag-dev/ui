# 低代码报表 SFC 代码模式 POC 方案（方案 C）

> 目标：验证「在浏览器内编译 Vue SFC，并在沙箱 iframe 中实时渲染报表页面」是否可作为 `@tagjs/report` 的代码模式。
> 本文只覆盖前端 POC，不涉及后端、数据源、权限与持久化。
> 平台整体设计（Java + @tagjs/ui、热发布、版本/回滚）见 [`REPORT-PLATFORM-DESIGN.md`](./REPORT-PLATFORM-DESIGN.md)。

## 1. 背景与结论

低代码报表需要两种编辑方式：

- **可视化模式**：拖拽图表、配置数据与样式，产出报表 Schema。
- **代码模式（方案 C）**：直接编辑 Vue SFC 源码，保存后实时更新页面布局。

方案 C 能力最强，但引入三类新问题：浏览器内编译、代码执行隔离、样式与运行时一致性。POC 的目的不是做完整产品，而是用最小成本证明这三件事可控，并给出 go / no-go 结论。

**当前判断**：可行，但应作为 `@tagjs/report` 的独立子入口（`@tagjs/report/sfc`），不作为唯一编辑模式；代码模式定位为「逃生舱」，代码为真源、单向驱动预览，不与可视化 Schema 做无损双向同步。

## 2. POC 目标

### 2.1 要证明

1. `@vue/compiler-sfc` 能在目标浏览器（Chrome / Safari 最近两个大版本）中完成 `parse → compileScript → compileStyle`，且产物体积可接受。
2. 编译产物能在 `sandbox="allow-scripts"` 的 iframe 中渲染，父页与沙箱之间只通过 `postMessage` 通信。
3. 沙箱内可使用白名单组件（至少 `Chart`、`Statistic`）与 ECharts，主题跟随宿主明暗模式。
4. 编辑源码后 300ms 内完成热更新，编译/运行错误能定位到行列并展示，不出现白屏。
5. 常见逃逸用例（访问父页 DOM、`localStorage`、顶层跳转、外链请求）全部被阻断。

### 2.2 不证明（POC 范围外）

- 可视化拖拽设计器、报表 Schema、数据源与查询编排。
- 多页报表、协作、版本管理、导出 PDF / 图片。
- Options API、`<script>` 与 `<script setup>` 混用、第三方 `import`。
- SSR / Nuxt 服务端渲染（代码模式仅客户端）。
- 完整 Nuxt UI / Tailwind 类名支持（见 §4.4 样式策略）。

## 3. 方案架构

```
┌──────────────────────────── 宿主页面（可信） ────────────────────────────┐
│  CodeMirror 6 编辑器                                                      │
│        │ source                                                           │
│        ▼                                                                  │
│  compileSFC()  ── parse / compileScript / compileStyle ──► { code, css }  │
│        │                                     │                            │
│        │ postMessage(render)                 │ 诊断信息映射回编辑器        │
│        ▼                                     ▼                            │
│  ┌──────────────── sandbox iframe（不可信，opaque origin） ─────────────┐ │
│  │  自包含 runtime：Vue runtime-only + 白名单组件 + ECharts              │ │
│  │  createApp(compiledComponent).mount(root)                            │ │
│  │  app.config.errorHandler / window.onerror → postMessage(error)       │ │
│  └──────────────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────────────┘
```

### 3.1 关键决策

| 决策          | 选择                             | 理由                                                               |
| ------------- | -------------------------------- | ------------------------------------------------------------------ |
| 编译位置      | 父页编译                         | 编译器可信、错误可直接映射到编辑器；沙箱只执行                     |
| 执行位置      | `sandbox="allow-scripts"` iframe | 与宿主 DOM / 存储 / Cookie 隔离；**禁止**叠加 `allow-same-origin`  |
| Vue 构建      | runtime-only                     | 已预编译 render，无需运行时模板编译，可保持 CSP 禁止 `unsafe-eval` |
| 运行时来源    | 预构建自包含 bundle              | 沙箱无法 import 宿主模块；版本必须与宿主完全一致                   |
| 组件使用      | 全局白名单注册                   | 禁止任意 `import`，避免供应链与越权                                |
| 代码与 Schema | 代码为真源，单向预览             | 避免高成本的 AST 反向映射                                          |
| 样式          | 报表基础 CSS + 可选宿主 CSS 注入 | iframe 不继承宿主 Tailwind 产物                                    |

## 4. 技术设计

### 4.1 编译流水线

POC 仅支持 `<script setup>`，模板内联编译：

```ts
import { parse, compileScript, compileStyle } from "@vue/compiler-sfc";

export interface CompileResult {
  code?: string;
  css?: string;
  errors: Array<{
    phase: "parse" | "script" | "template" | "style";
    message: string;
    line?: number;
    column?: number;
  }>;
}

export function compileSFC(source: string, id = "report"): CompileResult {
  const { descriptor, errors } = parse(source, { filename: "Report.vue" });
  if (errors.length) {
    return {
      errors: errors.map((error) => ({
        phase: "parse",
        message: String(error.message ?? error),
        line: (error as { loc?: { start?: { line?: number } } }).loc?.start?.line,
      })),
    };
  }
  if (!descriptor.scriptSetup) {
    return { errors: [{ phase: "script", message: "POC 仅支持 <script setup>" }] };
  }

  const script = compileScript(descriptor, { id, inlineTemplate: true });
  const styles = descriptor.styles.map((style) =>
    compileStyle({
      source: style.content,
      filename: "Report.vue",
      id,
      scoped: style.scoped,
    }),
  );
  const styleErrors = styles.flatMap((style) =>
    style.errors.map((error) => ({
      phase: "style" as const,
      message: String(error.message ?? error),
    })),
  );

  return {
    code: script.content,
    css: styles.map((style) => style.code).join("\n"),
    errors: styleErrors,
  };
}
```

要点：

- `id` 必须同时传给 `compileScript` 与 `compileStyle`，否则 scoped 样式选择器对不上。
- `inlineTemplate: true` 让 `<script setup>` 的模板一起编译，省去二次 `compileTemplate`。
- 编译在父页执行，但**输入不可信**：限制源码大小（如 256KB）、限制编译时间、捕获异常，避免拖死主线程。
- 若浏览器构建不可用或主线程阻塞明显，退路是 Web Worker 编译（接口不变）。

### 4.2 沙箱运行时

单独构建一个自包含入口（Vite lib 模式），产物内联进 `srcdoc` 或通过 blob URL 加载：

```ts
// packages/report/src/sfc/runtime-entry.ts
import { createApp, h } from "vue";
import { Chart, registerChartModules } from "@tagjs/ui/chart";
import { BarChart, LineChart, PieChart } from "echarts/charts";
import { GridComponent, LegendComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import Statistic from "@tagjs/ui/components/data/Statistic.vue";

registerChartModules([
  [BarChart, LineChart, PieChart],
  [GridComponent, LegendComponent, TooltipComponent],
  CanvasRenderer,
]);

const COMPONENTS = { Chart, Statistic };
let app: ReturnType<typeof createApp> | null = null;

function mount(code: string, css: string, props: Record<string, unknown>) {
  app?.unmount();
  document.getElementById("app")!.innerHTML = "";
  document.getElementById("sfc-style")!.textContent = css;

  const module = new Function("Vue", `${code}; return __sfc__;`)({ createApp, h });
  app = createApp(module, props);
  for (const [name, component] of Object.entries(COMPONENTS)) app.component(name, component);
  app.config.errorHandler = (error) =>
    post({ type: "error", phase: "runtime", message: String(error) });
  app.mount("#app");
  post({ type: "rendered", id: currentId, durationMs: performance.now() - startedAt });
}
```

注意：

- `new Function` 只用于把编译产物包装成模块，**不是**运行时模板编译；若 CSP 要求完全禁用 `unsafe-eval`，改为把产物以 blob URL 的 ES module 注入，并通过 `import()` 加载。
- 运行时 Vue 版本必须与宿主一致，握手时上报版本，不一致直接拒绝渲染并提示升级。
- 组件白名单按报表能力逐步扩大（`Chart`、`Statistic`、`DataTable`、`Image` 等），不暴露任意组件。
- 沙箱内不注册路由、Pinia、HTTP 客户端；需要数据时由父页通过 `props` 注入。

### 4.3 消息协议

```ts
type HostToSandbox =
  | { type: "init"; nonce: string; vue: string }
  | { type: "render"; id: number; code: string; css: string; props?: Record<string, unknown> }
  | { type: "theme"; dark: boolean; vars: Record<string, string> }
  | { type: "dispose" };

type SandboxToHost =
  | { type: "ready"; vue: string }
  | { type: "rendered"; id: number; durationMs: number }
  | {
      type: "error";
      id?: number;
      phase: "parse" | "script" | "template" | "style" | "runtime";
      message: string;
      line?: number;
      column?: number;
    }
  | { type: "event"; name: string; payload: unknown };
```

校验规则：

- 父页只接受 `event.source === iframe.contentWindow` 的消息；沙箱是 opaque origin，**不能依赖 `event.origin`**。
- 每条消息携带 `nonce`，初始化时由父页生成，防止其他窗口注入。
- 消息体做结构校验（`type` 枚举、`id` 数字、`code`/`css` 字符串），非法消息直接丢弃。
- `dispose` 时卸载 app、清空 DOM、移除监听，防止重复挂载导致内存泄漏。

### 4.4 样式与主题

这是方案 C 最大的落地风险，POC 必须明确策略：

| 策略                        | 做法                                                                      | 代价                                         |
| --------------------------- | ------------------------------------------------------------------------- | -------------------------------------------- |
| A. 报表基础 CSS（推荐 POC） | `@tagjs/report` 自带基础样式与设计令牌；SFC 内使用内联 style / 语义 class | 不支持任意 Tailwind 类名                     |
| B. 宿主 CSS 注入            | 父页把已编译的应用 CSS 字符串传给沙箱，插入 `<style>`                     | CSS 体积大、可能污染沙箱；跨域样式表无法读取 |
| C. 完整 Tailwind 支持       | 沙箱内再跑一遍 Tailwind 构建                                              | 浏览器内构建成本高，POC 不做                 |

主题同步：

- 父页读取 `html.dark` 与 `--ui-*` 计算值，通过 `theme` 消息下发。
- 沙箱把变量写到 `document.documentElement.style`，并切换 `dark` class。
- `Chart` 已支持 `themeTokens` 覆盖，可直接复用 `readChartTokens()` 的结果。

### 4.5 组件白名单与 import 策略

POC 规则：**禁止任何 `import` 语句**。

- 编译前扫描 `descriptor.scriptSetup.content`，命中 `import` 直接返回 `script` 阶段错误。
- 模板中按名称解析白名单组件，未注册组件报「组件不存在」。
- 后续若需放开，改为「允许的包名白名单 + 构建期预打包」，不允许运行时任意 URL import。

### 4.6 错误模型

| 阶段     | 来源                                                              | 展示                             |
| -------- | ----------------------------------------------------------------- | -------------------------------- |
| parse    | `parse()` 的 `errors`                                             | 编辑器行内标记 + 底部问题条      |
| script   | `compileScript()` 抛错 / 禁止 import                              | 同上                             |
| template | 内联编译错误（`loc`）                                             | 同上                             |
| style    | `compileStyle()` 的 `errors`                                      | 同上                             |
| runtime  | `app.config.errorHandler`、`window.onerror`、`unhandledrejection` | 画布上层 overlay，保留上一帧画面 |

运行错误不能让 iframe 白屏：overlay 覆盖在 root 之上，用户可继续编辑；下一次渲染成功后自动清除。

### 4.7 热更新

- 编辑器输入 debounce 300ms；编译成功才下发 `render`。
- 复用同一个 iframe，只做 `app.unmount()` + 重新 `createApp`，不 reload iframe。
- 更新时保留滚动位置与 iframe 尺寸；组件内部状态默认丢失（POC 接受）。
- 连续输入时用递增 `id` 丢弃过期结果，避免旧编译覆盖新画面。

## 5. 包与目录

```
packages/report/
  package.json
  src/
    index.ts                 # schema + renderer（POC 可先空）
    sfc.ts                   # 子入口：compileSFC + SandboxPreview + CodeEditor
    sfc/
      compile.ts
      sandbox.ts             # iframe 创建、握手、消息校验、dispose
      protocol.ts            # HostToSandbox / SandboxToHost
      runtime-entry.ts       # 沙箱自包含运行时（单独构建）
    components/
      CodeEditor.vue         # CodeMirror 6
      SandboxPreview.vue     # iframe + overlay + 错误条
  vite.config.ts             # 两个构建入口：库入口 + runtime-entry
```

`package.json` 关键字段：

```json
{
  "name": "@tagjs/report",
  "exports": {
    ".": {
      "development": "./src/index.ts",
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    },
    "./sfc": {
      "development": "./src/sfc.ts",
      "types": "./dist/sfc.d.ts",
      "import": "./dist/sfc.js"
    }
  },
  "peerDependencies": {
    "vue": "catalog:",
    "@tagjs/ui": "workspace:^",
    "@tagjs/core": "workspace:^",
    "echarts": "catalog:",
    "@vue/compiler-sfc": "catalog:",
    "codemirror": "catalog:"
  },
  "peerDependenciesMeta": {
    "echarts": { "optional": true },
    "@vue/compiler-sfc": { "optional": true },
    "codemirror": { "optional": true }
  }
}
```

POC 演示放在独立私有应用 `apps/report-poc`（`pnpm dev:report-poc`），不污染 `apps/pro`。

## 6. POC 实施计划（3 天）

| 阶段    | 内容                              | 产出                          | 退出条件                                                |
| ------- | --------------------------------- | ----------------------------- | ------------------------------------------------------- |
| D1 上午 | 包骨架 + 浏览器编译 spike         | `compileSFC()` 在普通页面跑通 | 硬编码 SFC 能输出 code/css，错误能打印                  |
| D1 下午 | 沙箱运行时 + 握手 + Chart 渲染    | `SandboxPreview` 可显示图表   | iframe 内 Chart 正常渲染，父页收到 `ready` / `rendered` |
| D2 上午 | CodeMirror 编辑器 + 诊断 + 热更新 | 可编辑、可实时预览            | 输入后 300ms 内画面更新；错误定位到行                   |
| D2 下午 | 主题同步、错误 overlay、安全用例  | 安全与稳定性验证              | §8 用例全部通过                                         |
| D3      | 性能实测、结论、go/no-go          | POC 报告                      | 给出体积、耗时、风险与后续建议                          |

## 7. 验收标准

| 编号 | 项目   | 标准                                                              | 判定     |
| ---- | ------ | ----------------------------------------------------------------- | -------- |
| A1   | 编译   | 200 行以内 SFC 编译 P95 < 100ms                                   | 实测     |
| A2   | 首屏   | runtime 已缓存时，iframe `ready` < 1s                             | 实测     |
| A3   | 热更新 | 停止输入到画面更新 P95 < 300ms                                    | 实测     |
| A4   | 渲染   | 含 1 个 Chart + 3 个 Statistic 的页面正常显示                     | 人工     |
| A5   | 主题   | 切换 `html.dark` 后图表与文字颜色跟随                             | 人工     |
| A6   | 错误   | 语法错误定位行列；运行错误显示 overlay 且不白屏                   | 人工     |
| A7   | 隔离   | iframe 无法访问父页 DOM、`localStorage`、Cookie                   | 自动用例 |
| A8   | 安全   | §8 四条逃逸用例全部失败                                           | 自动用例 |
| A9   | 体积   | `@tagjs/report/sfc` gzip 实测值记录在案（暂定 ≤ 250KB，含编辑器） | 构建产物 |
| A10  | 兼容   | Chrome / Safari 最近两个大版本通过 A1–A8                          | 人工     |

A1–A3、A9 为 go / no-go 硬指标；其余为功能验收。

## 8. 安全测试清单

在 SFC 中依次写入以下代码，预期全部被阻断：

1. `<script setup>` 中访问 `parent.document.body.innerHTML` → 抛错，父页无变化。
2. 读取 `localStorage` / `document.cookie` → 抛错或返回空，父页数据不泄漏。
3. `window.top.location.href = "https://example.com"` → 被 sandbox 阻止。
4. `fetch("https://example.com")` → 被 CSP `connect-src 'none'` 阻止。

补充检查：

- `sandbox` 属性只包含 `allow-scripts`，不得出现 `allow-same-origin`、`allow-top-navigation`、`allow-forms`、`allow-popups`。
- iframe `srcdoc` 内 meta CSP：`default-src 'none'; script-src 'nonce-<n>' blob:; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'`。
- 父页不向 iframe 暴露任何全局对象、Pinia、HTTP 客户端或路由。

## 9. 风险与对策

| 风险                                            | 影响                 | 对策                                                        |
| ----------------------------------------------- | -------------------- | ----------------------------------------------------------- |
| `@vue/compiler-sfc` 浏览器构建不可用 / 体积过大 | 方案不成立           | D1 上午先 spike；失败则改 Worker 预打包或服务端预编译       |
| Tailwind / Nuxt UI 类名在沙箱失效               | 代码模式观感差       | POC 用报表基础 CSS；后续评估宿主 CSS 注入                   |
| Vue 双实例 / 版本漂移                           | 渲染异常、响应式失效 | 固定版本 + `ready` 握手校验，不一致拒绝渲染                 |
| iframe 内存泄漏                                 | 长时间编辑卡顿       | 单实例复用、`dispose` 清理、监听器统一回收                  |
| 沙箱逃逸                                        | 安全事件             | `allow-scripts` + CSP + 无 import + 消息校验，安全用例进 CI |
| 代码与可视化双源冲突                            | 数据不一致           | 明确代码模式单向：代码为真源，不反向写 Schema               |
| 主线程编译卡顿                                  | 输入延迟             | 限制源码大小、debounce、必要时迁 Worker                     |
| 发布门禁漏检新包                                | 发版事故             | 同步 `publish:libs`、`verify-packages`、体积预算、changeset |

## 10. 待决问题

1. 是否允许 `import` 第三方库？决定白名单机制与供应链策略。
2. 样式走「报表基础 CSS」还是「宿主 CSS 注入」？决定代码模式的书写约定。
3. 切换代码 / 可视化模式时是否保留筛选与表单状态？
4. 是否支持 Options API 与 `<script>` + `<script setup>` 混用？
5. `@tagjs/report` 采用 MIT 独立包，还是商业授权包？影响仓库与发布流程。

## 11. 工程接入清单

新增包后至少同步以下位置，否则发版门禁会漏检：

- 根 `package.json`：`publish:libs` / `publish:libs:beta` / `publish:libs:dry` 增加 `@tagjs/report`。
- `scripts/verify-packages.mjs`：`targets` 增加 `report`。
- `scripts/check-bundle-size.mjs`：如需纳入预算，增加 report 入口与 chunk 上限。
- `scripts/gen-api.mjs` / `scripts/check-doc-coverage.mjs`：新组件与文档纳入生成/校验。
- `docs/`：README 或接入指南补充 `@tagjs/report/sfc` 用法。
- Changeset：新增 minor 条目；首次发布前确认 `publishConfig.access`、`repository.directory`、`files`。
- `apps/report-poc`：私有演示应用，不参与发布。

## 12. 后续演进

POC 通过后按以下顺序推进，避免一次性做大：

1. `@tagjs/report` 核心：报表 Schema、渲染器、图表物料与配置面板（可视化模式）。
2. `@tagjs/report/sfc`：稳定编译/沙箱协议，补全错误定位、主题与性能。
3. 代码与 Schema 的有限互操作：仅支持「块级注释 + 约定结构」的单向生成，不做通用 AST 回写。
4. 数据源与筛选联动、导出、多页与权限，按产品优先级排期。
