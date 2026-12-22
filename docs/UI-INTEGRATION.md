# @tagjs/ui 接入指南

宿主安装 `@tagjs/ui` 与 peer 依赖 `@nuxt/ui`、`vue`、`vue-router`、`pinia`、`@tagjs/core`；`tailwindcss` 与 `@nuxt/kit` 为可选 peer（Vite 宿主只装所需部分，Nuxt 宿主由 Nuxt 自带）。pnpm / npm 会自动补齐 peer，显式声明可以锁定版本并避免重复实例。安装后既能使用 Nuxt UI 的 `U*`，也能使用 TagTag 的组件（显式导入或 `Tag*` 自动导入）。

## 入口一览

| 入口                                                                | 适用宿主             | 作用                                                              |
| ------------------------------------------------------------------- | -------------------- | ----------------------------------------------------------------- |
| `@tagjs/ui`                                                         | 所有                 | 组件、类型、设计令牌与工具函数；显式 import 与自动导入都指向这里  |
| `@tagjs/ui/vue`                                                     | Vite + Vue 3         | 一键创建应用：配置 + Pinia + 主题 Store + UI 插件 + 路由          |
| `@tagjs/ui/vite`                                                    | Vite + Vue 3         | 组合 `@nuxt/ui/vite`、注册 `Tag*` 自动导入，可选注入首屏主题脚本  |
| `@tagjs/ui/vue-plugin`                                              | Vite + Vue 3         | 运行时插件：安装 Nuxt UI 运行时与 `v-permission`                  |
| `@tagjs/ui/nuxt`                                                    | Nuxt 4.1+            | Nuxt 模块：安装 `@nuxt/ui`、注册 `Tag*`、生成运行时插件与首屏脚本 |
| `@tagjs/ui/chart`                                                   | 所有                 | ECharts 适配器：可选 peer、挂载时动态导入、跟随明暗主题           |
| `@tagjs/ui/locale`                                                  | 所有                 | 语言包（`zh_cn` / `en_us`）与文案工具，供 `UApp :locale` 使用     |
| `@tagjs/ui/styles.css`                                              | 所有                 | 样式入口：按序引入 `tailwindcss`、`@nuxt/ui` 与设计令牌           |
| `@tagjs/ui/tokens.css`                                              | 已有 Tailwind 的宿主 | 仅设计令牌与 `@theme` / `@layer`，不含 Tailwind 预检              |
| `@tagjs/ui/{shell,design,feedback,form,data,layout,nav,permission}` | 所有                 | 按组件域拆分的入口，便于按需引入                                  |

Vue 宿主推荐 `createTagTagApp`；需要手工装配时再用 Vite 插件 + 运行时插件。Nuxt 宿主只用 `@tagjs/ui/nuxt`，不要再叠加 Vite 插件或手写主题插件。

新建项目可以直接用 CLI 生成上述全部配置（交互式选择，或按模板名指定；含依赖安装、git 初始化与 README）：

```bash
pnpm dlx @tagjs/cli init my-admin                 # 交互选择：轻量模板（blank / vue / nuxt）
pnpm dlx @tagjs/cli init my-admin -t vue          # 轻量 Vue 3 后台
pnpm dlx @tagjs/cli init my-admin -t nuxt         # 轻量 Nuxt 4 后台
pnpm dlx @tagjs/cli example vue my-console        # 完整示例（同 apps/admin）
pnpm dlx @tagjs/cli example nuxt my-nuxt-console  # 完整示例（同 apps/nuxt）
pnpm dlx @tagjs/cli doctor my-admin
```

> 注：pnpm 11+ 默认 `minimumReleaseAge=1440`（1 天），`@latest` 只会解析到发布满 24 小时的最新版；要立即用上新版，请显式加上版本号，如 `pnpm dlx @tagjs/cli@<version> example vue my-console`。
>
> 完整示例不打包进 CLI，由 `tagtag example` 按框架发布标签拉取；可用 `--ref <分支|标签>` 指定版本。

## 1. 安装

```bash
pnpm add @tagjs/ui @nuxt/ui tailwindcss vue vue-router pinia @tagjs/core
```

`vue`、`vue-router`、`pinia`、`@tagjs/core`、`@nuxt/ui` 是 peerDependencies，由宿主提供；`tailwindcss` 由本包作为依赖带入，显式安装可避免与宿主版本分叉。

## 2. Vite 配置

```ts
// vite.config.ts
import { defineConfig } from "vite-plus";
import vue from "@vitejs/plugin-vue";
import ui from "@tagjs/ui/vite";

export default defineConfig({
  plugins: [vue(), ui()],
});
```

`ui()` 内部组合了 `@nuxt/ui/vite`：Tailwind、组件与组合式 API 自动导入都只走这一条管线。不要再单独添加 `@nuxt/ui/vite` 或第二个 `unplugin-vue-components`（Nuxt UI 会直接报重复实例错误）。

### 可选项

```ts
ui({
  // 关闭 @tagjs/ui 的 Tag* 自动导入
  tagtagComponents: false,
  // 自定义自动导入前缀，默认 "Tag"
  tagtagPrefix: "Tag",
  // 顺带注入首屏主题脚本，等价于再注册一个 themeBoot()
  themeBoot: { storagePrefix: "my-app" },
  // 透传给 Nuxt UI 的其它配置
  icon: { clientBundle: { scan: true } },
});
```

`themeBoot` 传 `true` 时使用默认存储前缀；也可以继续把 `themeBoot()` 作为独立插件注册，两种方式等价。首屏脚本的 `storagePrefix` 必须与 `createTagTagApp`（或 `createTagTag` 的 `config.storagePrefix`）一致。

| 选项               | 类型                          | 默认    | 说明                                                            |
| ------------------ | ----------------------------- | ------- | --------------------------------------------------------------- |
| `tagtagComponents` | `boolean`                     | `true`  | 是否注册 `Tag*` 自动导入                                        |
| `tagtagPrefix`     | `string`                      | `"Tag"` | 自动导入前缀                                                    |
| `themeBoot`        | `boolean \| ThemeBootOptions` | 不注入  | 传 `true` 或 `{ storagePrefix }` 时一并注入首屏主题脚本         |
| 其余字段           | `NuxtUIOptions`               | —       | 原样透传给 `@nuxt/ui/vite`，如 `ui.colors`、`icon.clientBundle` |

需要让 `@vitejs/plugin-vue` 跨文件解析 `defineProps` 类型时，再启用 `vueScriptFs`：

```ts
import ui, { vueScriptFs } from "@tagjs/ui/vite";

plugins: [vue({ script: { fs: vueScriptFs } }), ui()];
```

`Tag*` 通过解析器合并进 Nuxt UI 自带的 `unplugin-vue-components`，只认领前缀，不会改写宿主自己组件目录的命名。

## 3. 创建应用

推荐用 `createTagTagApp` 完成装配，应用上下文、Pinia、主题 Store、UI 插件与路由一次到位：

```ts
// src/main.ts
import "./styles.css";
import { createTagTagApp } from "@tagjs/ui/vue";
import { routes } from "./routes";

createTagTagApp({
  appName: "my-app",
  storagePrefix: "my-app",
  demo: true,
  homeRouteName: "home",
  routes,
}).mount("#app");
```

路由表保持为纯数据，框架内部会调用 `createTagTagRouter`：

```ts
// src/routes.ts
import type { RouteRecordRaw } from "vue-router";

export const routes: RouteRecordRaw[] = [
  { path: "/", name: "home", component: () => import("./pages/HomePage.vue") },
];
```

- 通用配置（`appName`、`storagePrefix`、`demo`、`apiBase`、`adminTitle` 等）写入本次应用上下文（`createTagTag`）的响应式配置；
- `auth` / `menus` 可注入鉴权与菜单适配器（缺省按 `demo` 选择演示适配器或 `/auth/*` HTTP 适配器）；`affix` 声明各外壳的固定标签；`locale` 同时切换内置组件文案与 core i18n；
- 路由相关字段：`routes`、`history`、`loginRouteName`、`homeRouteName`、`adminPrefix`；
- 已有自定义路由时传 `router`，此时忽略上面的路由简写；
- `permission: false` 可关闭 `v-permission`；
- 默认根组件是 `TagTagRoot`（`UApp > RouterView + MessageProvider + Notification`，语言包自动注入），需要自定义时传 `root`；
- 返回标准 `VueApp`，并额外挂载 `pinia` 与 `router`（未传路由时为 `undefined`），可在挂载前做鉴权、错误处理与 `await app.router.isReady()`。

`@tagjs/ui/vue` 同时 re-export `createTagTag`、`useTagTag`、`useThemeStore`、`createTagTagRouter` 与相关类型，页面只需从这一入口导入；`createTagTagApp` 返回值额外挂载 `pinia`、`router` 与 `tagtag` 上下文。

### 手工装配

需要完全控制安装顺序时，再回到 Vite 插件 + 运行时插件：

```ts
// src/main.ts
import { createApp } from "vue";
import { createPinia } from "pinia";
import { createTagTag } from "@tagjs/core";
import { TagTagRoot } from "@tagjs/ui/vue";
import ui from "@tagjs/ui/vue-plugin";

// 与 vite.config.ts 中 themeBoot.storagePrefix 保持一致
const pinia = createPinia();
const tagtag = createTagTag({ config: { appName: "my-app", storagePrefix: "my-app" }, pinia });

createApp(TagTagRoot).use(pinia).use(tagtag).use(ui).mount("#app");
```

该插件安装 Nuxt UI 的图标与路由集成，并默认注册 `v-permission` 指令，无需再直接引用 `@nuxt/ui` 或 `@tagjs/core`。颜色模式默认关闭，由 `@tagjs/core` 的主题 Store 接管。

不需要权限指令时用工厂函数关闭：

```ts
import { createTagTagUi } from "@tagjs/ui/vue-plugin";

app.use(createTagTagUi({ permission: false }));
```

`@tagjs/ui/vue-plugin` 的默认导出就是 `createTagTagUi()` 的实例，两种写法只安装一次。

## 4. 样式入口

```css
/* src/styles.css */
@import "@tagjs/ui";

/* 扫描宿主自己的类名；组件库源码由 @tagjs/ui 的入口负责扫描 */
@source "./**/*.{vue,ts}";
```

`@tagjs/ui` 已按顺序引入 `tailwindcss`、`@nuxt/ui` 与 TagTag 设计令牌。纯 CSS / 非 Tailwind 工具链可以写显式的 `@import "@tagjs/ui/styles.css"`，两者指向同一个入口。

### Nuxt 4 应用

`@nuxt/ui` v4 的模块元数据要求 **Nuxt >= 4.1.0**，因此 Nuxt 侧只支持 Nuxt 4.1+。Nuxt 使用官方模块 `@tagjs/ui/nuxt`，不需要上面的 Vite 插件与运行时插件：

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  // 主题与标签 Store 依赖 Pinia；@nuxt/ui 由 @tagjs/ui/nuxt 负责安装
  modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"],
  tagtag: {
    appName: "my-app",
    storagePrefix: "my-app",
    colors: { primary: "indigo", neutral: "slate" },
  },
  css: ["~/assets/main.css"],
});
```

```css
/* app/assets/main.css：一条入口包含 Tailwind、@nuxt/ui 与设计令牌 */
@import "@tagjs/ui/styles.css";

@source "../app.vue";
@source "../layouts/**/*.vue";
@source "../pages/**/*.vue";
@source "../components/**/*.vue";
```

模块会完成以下工作，宿主不再手写：

- 以 `colorMode: false` 安装并配置 `@nuxt/ui`，明暗统一交给 TagTag 主题 Store；
- 通过 Nuxt 模块依赖声明 `@nuxt/ui`，`@nuxt/icon`、`@nuxt/fonts` 等会被一并安装，不会出现 `#build/nuxt-icon-svg` 缺失；
- 注册 `Tag*` 自动导入（如 `<TagPageShell />`），范围严格等于 `@tagjs/ui` 的公开导出；
- 自动导入 `@tagjs/core` 的 `useTagTag`、`useThemeStore`、`useAuthStore`、`useMenuStore`、`useTagTabsStore`、`useNotificationStore`、`useRequest`、`usePageTitle`（`autoImports: false` 可关闭）；
- 生成运行时插件：通过 `createTagTag` 创建并安装应用上下文（配置 / HTTP / 消息 / 鉴权与菜单适配器 / 固定标签）、注册 `v-permission`，并在挂载前创建主题 Store；
- 按 `tagtag.storagePrefix` 把首屏防闪烁脚本注入 `<head>`；
- 为工作区源码模式补充 `build.transpile`。

模块选项：

| 选项            | 类型                                                                                   | 默认       | 说明                                                           |
| --------------- | -------------------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------- |
| `prefix`        | `string`                                                                               | `"Tag"`    | `Tag*` 自动导入前缀                                            |
| `components`    | `boolean`                                                                              | `true`     | 是否注册 `Tag*` 自动导入                                       |
| `permission`    | `boolean`                                                                              | `true`     | 是否注册 `v-permission` 指令                                   |
| `themeBoot`     | `boolean`                                                                              | `true`     | 是否按 `storagePrefix` 注入首屏主题脚本                        |
| `storagePrefix` | `string`                                                                               | `"tagtag"` | localStorage 前缀，主题、标签页与登录态共用                    |
| `appName`       | `string`                                                                               | `"tagtag"` | 写入应用上下文配置的应用名                                     |
| `colors`        | `{ primary?: string; neutral?: string }`                                               | 核心预设   | 默认主色与中性色                                               |
| `config`        | `DeepPartial<TagTagConfig>`                                                            | —          | 额外透传 `apiBase`、`titleSuffix`、`demo`、`footer` 等业务配置 |
| `affix`         | `Partial<Record<"admin" \| "portal", { path: string; title: string; icon?: string }>>` | —          | 各外壳的固定标签（不可关闭的锚点页）；不传使用中性首页兜底     |

关闭某个能力时显式传 `false`，例如 `tagtag: { components: false }`。`config` 中的 `appName`、`storagePrefix`、`colors` 会被顶层选项覆盖，确保首屏脚本与运行时 Store 使用同一个存储前缀。模块默认关闭 `@nuxt/ui` 的 `colorMode`，交给 TagTag 主题 Store；如果确实需要 Nuxt UI 原生 color mode，可显式设置 `ui: { colorMode: true }`，但两套主题脚本会同时改写 `<html>`，不建议混用。

`apps/nuxt` 是真实可运行示例：`/admin/*` 完整迁移了 `apps/admin` 的后台（登录、看板、用户、角色、组织、菜单、设置与组件画廊），页面与外壳来自共享工作区包 `@tagjs/demo`，Nuxt 侧只保留薄包装与文件路由。业务相关的菜单、鉴权与登录态仍放在 `app/plugins/tagtag.ts`，`app/middleware/auth.global.ts` 负责守卫，`app/layouts/admin.vue` 只把页面出口交给 `AdminShell`。`/integration` 是最小集成页，用于验证模块挂载。`nuxt generate` 输出纯静态 SPA（`ssr: false` + `nitro.preset: "static"`）到 `.output/public`，部署时开启 SPA 回退即可，不需要 Node 运行时。

## 5. 使用组件

```vue
<template>
  <UApp :locale="zh_cn">
    <UButton label="Nuxt UI 原语" />
    <PageShell title="页面标题">
      <DataTable :data="rows" :columns="columns" />
    </PageShell>
  </UApp>
</template>

<script setup lang="ts">
import { zh_cn } from "@tagjs/ui/locale";
import { DataTable, PageShell } from "@tagjs/ui";
</script>
```

- `U*`：来自 `@nuxt/ui`，按 Nuxt UI 的方式自动导入。
- `Tag*`：Vue 侧由 `ui()` 的解析器注册，Nuxt 侧由 `@tagjs/ui/nuxt` 注册；例如不写 import 直接使用 `<TagPageShell />`、`<TagDataTable />`。也可以显式 `import { PageShell } from "@tagjs/ui"`，两者指向同一个包入口，不会重复加载组件。
- 语言包：从 `@tagjs/ui/locale` 取，无需依赖 `@nuxt/ui/locale`。

### 可编辑 DataTable

```vue
<DataTable :columns="columns" :data="rows" row-id="id" editable @cell-edit="onCellEdit" />
```

```ts
const columns: DataTableColumn[] = [
  { key: "name", label: "名称" },
  { key: "amount", label: "预算", editable: "number" },
  {
    key: "status",
    label: "状态",
    editable: "select",
    editOptions: [
      { label: "运行中", value: "running" },
      { label: "已停用", value: "stopped" },
    ],
  },
];

function onCellEdit({
  row,
  key,
  value,
}: {
  row: Record<string, unknown>;
  key: string;
  value: unknown;
}) {
  row[key] = value;
}
```

`editable` 也可写在列上单独开启；`editProps` 透传给 `UInput` / `UInputNumber` / `USelect`。

### 列筛选

列上声明 `filter` 即可在表头渲染筛选控件，默认本地过滤当前 `data`：

```ts
const columns: DataTableColumn[] = [
  { key: "name", label: "名称", filter: true },
  {
    key: "status",
    label: "状态",
    filter: "select",
    filterOptions: [
      { label: "运行中", value: "running" },
      { label: "已停用", value: "stopped" },
    ],
  },
  {
    key: "amount",
    label: "预算",
    filter: "number",
  },
];
```

```vue
<DataTable v-model:column-filters="filters" :columns="columns" :data="rows" paginate />
```

- `filter: true` 为文本包含（忽略大小写、去首尾空格），`filter: "select"` 为下拉精确匹配，需配 `filterOptions`。
- `filter: "number"` 渲染最小 / 最大两个输入，按 `min~max` 区间过滤（任一端可留空）；非数字单元格在有区间时不保留。
- 自定义匹配用 `filterFn(value, query)`；`filterPlaceholder` 覆盖文本占位符。
- 本地筛选与 `paginate` 自动联动：筛选结果变少时页码收敛，`total` 取筛选后的条数。
- 服务端筛选设 `manualFiltering`：只同步 `columnFilters`、不在本地过滤，按它发请求即可。
- 有生效筛选时工具栏出现「清除筛选」按钮；未配置 `filter` 的列不参与过滤。
- 配置 `storageKey` 后，筛选条件与密度 / 列显隐 / 固定列一起写入 localStorage，刷新后自动恢复。
- 有生效筛选时工具栏显示「已筛选 {count} 项 · 共 {total} 条」（总数未知时只显示前半段），无结果时空态自动切换为「没有符合筛选条件的记录」并提供「清除筛选」按钮；可用 `filteredEmptyTitle` / `filteredEmptyDescription` / `filteredEmptyIcon` 覆盖，文案默认读 `uiConfig.dataTable`。
- 文本 / 数字筛选输入框支持 `Esc` 清空当前列、`Enter` 收起输入框；文本筛选有内容时右侧出现可点击的清除图标（`i-lucide-x`），避免筛选条长时间占住焦点。

### 本地分页

```vue
<DataTable v-model:page="page" v-model:page-size="size" :columns="columns" :data="rows" paginate />
```

`paginate` 会按 `page/pageSize` 切片 `data` 并自动收敛越界页码；服务端分页不要开启，改传 `total` 并配合 `useServerTable`。

### 行选择与批量操作

```vue
<DataTable :columns="columns" :data="rows" row-id="id" selectable>
  <template #selection="{ selectedRows, clearSelection }">
    <UButton size="xs" @click="archive(selectedRows)">归档</UButton>
    <UButton size="xs" variant="ghost" @click="clearSelection">清空</UButton>
  </template>
</DataTable>
```

`selectable` 开启选择列后，选中行会自动出现批量操作条；`#selection` 与 `#toolbar` 都暴露 `selectedRows` / `selectedCount` / `clearSelection`。不需要批量条时设 `:show-selection-bar="false"`。

### 查询条件状态（useSearchState）

`SearchForm` 只负责布局与按钮，条件本身由宿主持有。`useSearchState` 把条件拆成「草稿」和「已应用」两份，避免用户还没点查询就触发取数：

```ts
import { useSearchState } from "@tagjs/ui";

const { draft, applied, dirty, submit, reset } = useSearchState({
  initialFilters: { keyword: "", status: "all" },
  normalize: (filters) => ({ ...filters, keyword: filters.keyword.trim() }),
  onSubmit: (filters) => table.applyFilters(filters),
});
```

```vue
<SearchForm :loading="table.loading.value" @submit="submit" @reset="reset">
  <UInput
    v-model="draft.keyword"
    icon="i-lucide-search"
    placeholder="搜索名称或编号"
    size="sm"
    class="w-64"
    aria-label="关键字"
  />
  <USelect v-model="draft.status" :items="statusItems" size="sm" class="w-32" aria-label="状态" />
  <template #actions>
    <UBadge v-if="dirty" color="warning" variant="soft" size="sm">有未应用的修改</UBadge>
  </template>
</SearchForm>
```

- 默认 `layout="inline"`：容器与控件密度对齐列表页顶部搜索栏，字段横向排列，建议直接用 `size="sm"` 的控件并给出固定宽度。
- 需要「标签 + 多列栅格」的复杂表单时用 `layout="grid"`，字段可继续包在 `FormItem` 里。
- 条件即时生效（如本地过滤的列表）时加 `live`，隐藏提交按钮、只保留重置；提交式查询保持默认即可。
- 高级筛选默认收起，可用 `default-expanded` 设初值；需要外部控制（如记住用户偏好、按条件自动展开）时用 `v-model:expanded`，此时以外部值为准。

- `draft` 绑定表单字段，用户可自由编辑；`applied` 只在下一次 `submit()` 后更新。
- `dirty` 为草稿与已应用条件是否不一致，可用于未保存提示或按钮高亮。
- `submit()` 先执行 `normalize`，再把结果同时写回两份条件并触发 `onSubmit`；`reset()` 恢复 `initialFilters` 并触发 `onReset`。
- 需要从 URL、缓存或外部直接恢复条件时用 `apply(next)`，它静默同步两份条件、不触发回调。

#### 与 URL 查询同步

传入 `query` 适配器即可把条件持久化到地址栏（刷新、分享、前进后退都能恢复）。适配器只需要 `read` / `write`，与 `vue-router` 解耦：

```ts
const route = useRoute();
const router = useRouter();

const { draft, applied, dirty, submit, reset, toQuery, fromQuery } = useSearchState({
  initialFilters: { keyword: "", status: "all" },
  query: {
    read: () => route.query,
    write: (query) => void router.replace({ query }),
  },
});
```

- 初始化时会调用一次 `read()` 并按 `initialFilters` 的值类型做转换（字符串 / 数字 / 布尔 / 数组 / 日期），`initialFilters` 之外的键会被忽略。
- `submit()` / `reset()` 自动调用 `write()`，序列化时省略与初始值相同及为空的字段，地址栏保持干净。
- `apply()` / `fromQuery(raw)` 只更新内部状态、不写 URL，避免与路由监听形成回环；需要响应浏览器前进后退时监听 `route.query` 并调用 `fromQuery(route.query)`。
- 可覆盖 `parse` / `serialize` 定制映射，例如 `?q=` 映射到 `keyword`：`parse: (raw) => ({ ...defaults, keyword: String(raw.q ?? "") })`、`serialize: (f) => (f.keyword ? { q: f.keyword } : {})`。
- `toQuery(filters?)` 手动获取某份条件的查询对象（默认取 `applied`）。

本地即时过滤（输入即生效、无需「查询」按钮）用 `live: true`：草稿变化会立即写为已应用条件，配合 `query` 时地址栏写入按 `debounce`（默认 250ms）合并，避免每个按键都触发一次导航；`flushQuery()` 可立即落盘（如 `blur` 时）。

```ts
const { draft } = useSearchState({
  initialFilters: { keyword: "", role: "ops" },
  live: true,
  query: {
    read: () => route.query,
    write: (query) => void router.replace({ query }),
    parse: (raw) => ({ keyword: String(raw.q ?? ""), role: String(raw.role ?? "ops") }),
    serialize: (filters) => {
      const query: Record<string, string> = {};
      if (filters.keyword.trim()) query.q = filters.keyword.trim();
      if (filters.role !== "ops") query.role = filters.role;
      return query;
    },
  },
});
```

`Roles`（关键词 + 选中角色）与 `Departments`（部门树关键词）使用 `live` 模式，并把 `?q=` / `?role=` 同步到 URL。

### 列表页一体化（useListPage）

服务端列表页需要把「表格取数 + 筛选草稿 / 已应用 + URL 同步 + 首屏取数 + 详情 / 删除选择」拼在一起，`useListPage` 把这些样板收成一份声明，页面只需保留取数函数与业务动作：

```ts
import { useListPage } from "@tagjs/ui";

const {
  page, pageSize, sorting, rows, total, loading, error,
  draft: filterDraft, dirty: filterDirty, submit: submitFilters, resetFilters, reload,
  deletion: { selected: pendingDelete, open: deleteOpen, show: askDelete },
} = useListPage<AdminUser, UserFilters>({
  fetcher: fetchUsers,
  initialPageSize: 5,
  initialFilters: { keyword: "", status: "all", department: "all" },
  normalize: (filters) => ({ ...filters, keyword: filters.keyword.trim() }),
  // 可选：自定义 URL 短键映射；传 query: false 关闭 URL 同步
  query: { parse: (raw) => ..., serialize: (filters) => ... },
});
```

- 首屏直接用 URL 水合出的条件取数（而不是初始默认值）；`submit()` 归一化草稿、写回 URL 并回到第一页取数，`resetFilters()` 恢复初始条件、清空 URL 并取数，`applyFilters(next)` 用于页面内部联动筛选。
- `deletion`（以及可选的 `detail`）是独立的「选中项 + 开关」句柄（`selected` / `open` / `show(item)`），用于删除确认与少量信息弹层；新增、编辑与查看详情建议跳转独立路由页面，列表页只保留筛选与必要确认。
- 未传 `query` 时自动从当前路由读写查询（按 `initialFilters` 的字段名与类型解析）；无路由或弹窗内列表传 `query: false` 即可。

`Users` 已改用 `useListPage`，仅保留 `deletion` 句柄做删除确认，筛选与表格不再手动拼接 `useSearchState` / `useServerTable`；新增、编辑与查看详情均跳转独立路由页面。

## 6. 组件文案与本地化

组件自身不硬编码文案，统一从 `uiConfig` 读取，可在应用启动时用 `configureUi` 覆盖：

```ts
import { configureUi } from "@tagjs/ui";

configureUi({
  common: { refresh: "Refresh", refreshList: "Reload list", confirm: "OK", cancel: "Cancel" },
  shell: { searchPages: "Search pages...", launcher: "App launcher" },
  result: { success: "Done", notFound: "Not found" },
  tabs: { closeAll: "Close all" },
  pagination: { totalPrefix: "Total", unit: "" },
  dataTable: { emptyTitle: "No records" },
  searchForm: { submit: "Search" },
  formDialog: { submit: "Save" },
});
```

分区：`dataTable` / `searchForm` / `formDialog` / `tabs` / `pagination` / `common` / `shell` / `result`。对象是响应式的，挂载前后调用都可即时生效；未传入的字段保持默认。

## 7. 常见问题

**生产构建出现 `<ubutton>`、`<uformfield>` 等原生标签**

说明 `U*` 在构建期没有被解析为导入。检查：

1. 是否使用了 `@tagjs/ui/vite` 的 `ui()`，而不是只加 Vue 插件。
2. 是否又手动添加了 `@nuxt/ui/vite` 或 `unplugin-vue-components`。
3. 若宿主消费的是 `@tagjs/ui` 的构建产物，确认其中没有残留 `resolveComponent("U*")`：

```bash
grep -c 'resolveComponent("U' node_modules/@tagjs/ui/dist/index.js
```

输出应为 `0`。

**`Tag*` 自动导入不生效**

Vue 侧：确认组件已在 `@tagjs/ui` 的 `src/index.ts` 以 `export { default as X } from "./..."` 形式导出（自动导入面与公开 API 完全一致），且宿主没有把 `components` 设为 `false`。

Nuxt 侧：确认注册的是 `@tagjs/ui/nuxt` 而不是只装了 `@tagjs/ui`，并检查 `.nuxt/components.d.ts` 中是否生成了 `TagPageShell` 等声明；`tagtag.components` 不能为 `false`。
