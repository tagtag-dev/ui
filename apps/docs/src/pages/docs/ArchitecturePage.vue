<script setup lang="ts">
import { DataPanel, Grid, KeyValueGrid, StatStrip, StatusDot } from "@tagjs/ui";
import CodeBlock from "@/components/CodeBlock.vue";
import InlineCodeText from "@/components/InlineCodeText.vue";
import PageTitle from "@/components/PageTitle.vue";
import { isNuxtMode } from "@/composables/useDocsMode";

const layers = [
  {
    key: "apps",
    title: "应用层",
    icon: "i-lucide-monitor",
    packages: "apps/admin · apps/nuxt · apps/docs",
    summary: "管理后台、Nuxt 真实集成示例与官方文档站，只做业务编排与页面拼装，不重复造设计系统。",
  },
  {
    key: "ui",
    title: "组件层",
    icon: "i-lucide-layout-grid",
    packages: "@tagjs/ui",
    summary: "外壳、设计系统、表单、数据、反馈、布局与主题令牌；统一封装 Nuxt UI 原语。",
  },
  {
    key: "core",
    title: "运行时",
    icon: "i-lucide-cog",
    packages: "@tagjs/core",
    summary: "配置、HTTP、鉴权、菜单、标签页、主题 Store、路由工厂与基础 composables。",
  },
  {
    key: "eco",
    title: "增强与工具层",
    icon: "i-lucide-box",
    packages: "@tagjs/pro · @tagjs/cli",
    summary: "免费开源增强组件（低代码通用拖拽等）与脚手架命令，按需接入，不进入基础运行时。",
  },
];

const responsibilities = [
  { label: "@tagjs/core", value: "配置 / HTTP / 鉴权 / 菜单 / 标签 / 主题 / 路由", mono: true },
  { label: "@tagjs/ui", value: "组件与设计令牌，建立在 Nuxt UI 之上", mono: true },
  { label: "@tagjs/pro", value: "低代码通用拖拽等增强组件（免费开源）", mono: true },
  { label: "@tagjs/cli", value: "脚手架与工程命令", mono: true },
];

const rules = [
  "组件一律基于 Nuxt UI 原语二次封装，不另起设计体系；`UCard`、`UModal`、`UTable` 的结构不重写。",
  "只收敛间距、字号、语义色与组合逻辑；每个组件都透传 `ui`、`class` 与具名插槽。",
  "颜色、圆角、阴影全部走 Nuxt UI 语义令牌，不在组件里写死 `gray-*`、`slate-*` 等调色板类。",
  "业务页面优先使用 `PageShell` / `DataPanel` / `StatStrip` 等设计系统组件，再用原子组件补充局部。",
  "新增能力先进 `packages/ui`，被两个以上应用使用后再考虑沉淀，避免把业务耦合带进组件库。",
];

const directory = `TagTag-Framework/
├─ apps/
│  ├─ admin/          # 管理后台示例
│  ├─ nuxt/           # Nuxt 4 真实集成示例
│  └─ docs/           # 官方站点 + 说明文档
├─ packages/
│  ├─ core/           # 运行时：应用上下文、HTTP、鉴权 / 菜单适配器、主题
│  ├─ ui/             # 组件库与设计令牌
│  ├─ demo/           # 演示应用共享层（admin / nuxt 共用页面与外壳）
│  ├─ pro/            # 低代码通用拖拽等增强组件（免费开源）
│  └─ cli/            # 脚手架
├─ skills/            # AI Skills：接入 / 配置 / 页面开发
└─ pnpm-workspace.yaml`;

const tokenFlow = `/* 应用样式入口：一行按顺序引入 tailwindcss、@nuxt/ui 与设计令牌 */
@import "@tagjs/ui";

/* 品牌色不在 CSS 里写死：createTagTagApp / createTagTag({ config: { colors } }) 在运行时注入
   --ui-primary（浅色 600 / 深色 400），组件只消费 --ui-* 语义变量 */`;

const bootstrap = `// 应用入口：一行装配应用上下文、Pinia、主题 Store、UI 插件与路由
import { createTagTagApp } from "@tagjs/ui/vue";
import { routes } from "./router/routes";

createTagTagApp({
  appName: "tagtag-docs",
  storagePrefix: "tagtag-docs",
  colors: { primary: "indigo", neutral: "slate" },
  homeRouteName: "home",
  routes,
}).mount("#app");`;

const bootstrapNuxt = `// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"],
  tagtag: {
    appName: "tagtag-nuxt",
    storagePrefix: "tagtag-nuxt",
    colors: { primary: "indigo", neutral: "slate" },
    // 业务字段与 appName / storagePrefix / colors 合并为 createTagTag 应用上下文
    config: { apiBase: "/api", titleSuffix: " · TAGTAG" },
  },
});

// 模块自动完成：安装 @nuxt/ui（colorMode: false）、注册 Tag* 自动导入、
// 生成运行时插件（createTagTag 上下文 + v-permission + 主题 Store）、注入首屏脚本。`;
</script>

<template>
  <PageTitle
    title="架构与约定"
    description="TAGTAG UI 的分层、包职责、组件二次封装规则与主题令牌流转，理解这些约定后再写业务代码。"
    action-to="/docs/roadmap"
    action-label="下一节：路线图"
  />

  <div class="mt-8 space-y-10">
    <StatStrip
      :items="[
        { label: '核心包', value: '5', icon: 'i-lucide-package' },
        { label: '组件分类', value: '6', icon: 'i-lucide-layout-grid' },
        { label: '构建工具', value: 'Vite+', icon: 'i-lucide-zap' },
        { label: '设计底座', value: 'Nuxt UI', icon: 'i-lucide-swatch-book' },
      ]"
    />

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        分层模型
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        自上而下单向依赖：应用只依赖组件层，组件层只依赖运行时，Pro 与 CLI 按需挂载。
      </p>
      <Grid :columns="1" :md="2" :gap="4">
        <DataPanel v-for="layer in layers" :key="layer.key" padding="md">
          <div class="flex items-start gap-3">
            <span
              class="grid size-9 shrink-0 place-items-center rounded-none bg-primary/10 text-primary"
            >
              <UIcon :name="layer.icon" class="size-4" />
            </span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-sm font-semibold text-highlighted">{{ layer.title }}</h3>
                <code class="rounded-sm bg-elevated px-1.5 py-0.5 text-11 text-muted">
                  {{ layer.packages }}
                </code>
              </div>
              <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ layer.summary }}</p>
            </div>
          </div>
        </DataPanel>
      </Grid>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">包职责</h2>
      <DataPanel padding="md">
        <KeyValueGrid :items="responsibilities" :columns="1" />
      </DataPanel>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        组件封装约定
      </h2>
      <div class="space-y-2">
        <div
          v-for="(rule, index) in rules"
          :key="rule"
          class="flex items-start gap-3 rounded-none border border-default bg-default p-4"
        >
          <span
            class="grid size-6 shrink-0 place-items-center rounded-full bg-elevated text-xs font-semibold tabular-nums text-muted"
          >
            {{ index + 1 }}
          </span>
          <p class="text-sm leading-relaxed text-muted">
            <InlineCodeText :text="rule" />
          </p>
        </div>
      </div>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        主题令牌流转
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        品牌色由
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">createTagTag</code>
        （或
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]"
          >createTagTagApp</code
        >）/
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">configureUi</code>
        写入 CSS 变量，组件只消费
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">--ui-*</code>
        语义令牌，应用和组件之间不需要共享调色板常量。
      </p>
      <CodeBlock :code="tokenFlow" lang="css" filename="entry.css" />
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        应用启动顺序
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        {{
          isNuxtMode
            ? "Nuxt 中由 @tagjs/ui/nuxt 安装 @nuxt/ui（colorMode: false）、注册 Tag* 自动导入，并生成运行时插件完成 createTagTag 应用上下文、v-permission 与主题 Store 初始化；首屏脚本同时注入 <head>。"
            : "先注册配置与 Pinia，再挂路由、UI 插件，最后初始化主题 Store，保证首屏主题与持久化状态一致。"
        }}
      </p>
      <CodeBlock
        :code="bootstrap"
        :code-nuxt="bootstrapNuxt"
        lang="ts"
        filename="main.ts"
        filename-nuxt="nuxt.config.ts"
      />
      <div class="flex flex-wrap items-center gap-4 text-sm text-muted">
        <StatusDot :label="isNuxtMode ? 'Nuxt 模块' : '配置'" tone="done" />
        <StatusDot label="Pinia" tone="done" />
        <StatusDot v-if="!isNuxtMode" label="路由" tone="done" />
        <StatusDot :label="isNuxtMode ? '运行时插件' : 'UI 插件'" tone="done" />
        <StatusDot label="主题 Store" tone="run" />
      </div>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        目录结构
      </h2>
      <CodeBlock :code="directory" lang="text" filename="workspace" />
    </section>
  </div>
</template>
