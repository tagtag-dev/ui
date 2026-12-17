<script setup lang="ts">
import { Alert, Grid, PageShell } from "@tagjs/ui";
import { COMPONENT_CATEGORIES, SITE, TOTAL_COMPONENTS } from "@/config/site";

const entries = [
  {
    to: "/docs/cli",
    icon: "i-lucide-terminal",
    title: "CLI 脚手架",
    description:
      "一条命令生成可运行的 Vue 3 / Nuxt 4 后台：模板、依赖、路由、主题与首屏脚本全部就位。",
  },
  {
    to: "/docs/getting-started",
    icon: "i-lucide-rocket",
    title: "快速开始",
    description: "安装、Vite 插件或 Nuxt 模块、运行时插件与样式入口，几步接入现有项目。",
  },
  {
    to: "/docs/theming",
    icon: "i-lucide-palette",
    title: "主题与令牌",
    description: "主色、中性色、圆角、字号与明暗模式如何落到 Nuxt UI 语义令牌。",
  },
  {
    to: "/docs/components",
    icon: "i-lucide-layout-grid",
    title: "组件总览",
    description: `按设计系统、表单、数据、反馈、布局与外壳浏览 ${TOTAL_COMPONENTS} 个组件。`,
  },
  {
    to: "/docs/skills",
    icon: "i-lucide-sparkles",
    title: "Skills",
    description:
      "三个可直接安装的 Skills：接入、应用配置与页面开发，按模块渐进加载准确的 API 与示例。",
  },
  {
    to: "/docs/architecture",
    icon: "i-lucide-network",
    title: "架构与约定",
    description:
      "core / ui / pro / cli 的分层边界、Vue 与 Nuxt 接入入口，以及每个组件都必须满足的泛用性契约。",
  },
];

const structure = `TagTag-Framework/
├─ packages/
│  ├─ core/        # 无渲染运行时：配置 / 请求 / 鉴权 / 菜单 / 标签页 / 主题
│  ├─ ui/          # 展示组件与设计令牌（本站的全部视觉来源）
│  ├─ pro/         # 低代码通用拖拽等增强组件（免费开源）
│  └─ cli/         # 脚手架与工程命令
├─ skills/         # 可安装的 AI Skills（SKILL.md + references）
└─ apps/
   ├─ admin/       # 企业级管理后台示例（Vite + Vue）
   ├─ nuxt/        # Nuxt 4 真实集成示例（SPA + 静态产物）
   └─ docs/        # 本站：官网 + 组件文档`;
</script>

<template>
  <PageShell
    title="TAGTAG UI 文档"
    description="一套建立在 Nuxt UI 之上、同时支持 Vite+ / Vue 3 与 Nuxt 4 的企业级组件库。文档本身也完全由 @tagjs/ui 构建。"
    size="md"
    :ui="{
      title: 'text-3xl leading-[1.12] tracking-[-0.03em] sm:text-4xl',
      description: 'mt-4 max-w-3xl text-base leading-[1.75]',
      wrapper: 'gap-5',
    }"
  >
    <template #actions>
      <UButton to="/docs/cli" icon="i-lucide-terminal" label="用 CLI 创建项目" />
      <UButton
        to="/docs/getting-started"
        color="neutral"
        variant="soft"
        icon="i-lucide-rocket"
        label="快速开始"
      />
    </template>

    <Alert
      tone="primary"
      title="文档站即示例"
      description="左侧导航、面包屑、搜索面板、主题切换、表格与表单，全部由 @tagjs/ui 的组件和语义令牌渲染，没有额外的设计体系。"
    />

    <Grid :columns="1" :sm="2" :gap="4" class="mt-5">
      <RouterLink
        v-for="entry in entries"
        :key="entry.to"
        :to="entry.to"
        class="group rounded-xl border border-default bg-default p-5 transition-all hover:border-primary/40 hover:shadow-md hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none"
      >
        <span class="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
          <UIcon :name="entry.icon" class="size-4.5" />
        </span>
        <h2 class="mt-4 flex items-center gap-1 text-sm font-semibold text-highlighted">
          {{ entry.title }}
          <UIcon
            name="i-lucide-arrow-right"
            class="size-3.5 text-primary opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
          />
        </h2>
        <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ entry.description }}</p>
      </RouterLink>
    </Grid>

    <div class="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <section class="min-w-0 rounded-xl border border-default bg-default p-5">
        <h2 class="flex items-center gap-2 text-sm font-semibold text-highlighted">
          <UIcon name="i-lucide-folder-tree" class="size-4 text-primary" />
          仓库结构
        </h2>
        <p class="mt-1.5 text-sm text-muted">
          文档站位于 <code class="font-mono text-xs">apps/docs</code>，与
          <code class="font-mono text-xs">admin</code>、
          <code class="font-mono text-xs">nuxt</code> 同级，共享工作区版本目录。
          <a
            :href="SITE.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
          >
            <UIcon name="i-lucide-github" class="size-3.5" />
            在 GitHub 查看源码
          </a>
        </p>
        <pre
          tabindex="0"
          aria-label="仓库结构"
          class="mt-3 max-w-full overflow-x-auto rounded-lg border border-default bg-elevated/40 px-4 py-3 font-mono text-xs leading-6 text-muted"
          >{{ structure }}</pre>
      </section>

      <section class="min-w-0 rounded-xl border border-default bg-default p-5">
        <h2 class="flex items-center gap-2 text-sm font-semibold text-highlighted">
          <UIcon name="i-lucide-compass" class="size-4 text-primary" />
          从哪里开始
        </h2>
        <ul class="mt-3 space-y-3">
          <li
            v-for="(item, index) in [
              '第一次接触：用 CLI 一键生成模板，或读快速开始手动接入。',
              '要做业务页：从设计系统与表单开始，再按需接入数据表。',
              '要统一视觉：读主题与令牌，只改一处配置。',
              '要做多语言：读文案与本地化，切换语言包或按分区覆盖。',
              '想让 AI 一起写页面：安装 Skills，让助手按模块加载 API 与示例。',
              '要扩展框架：读架构与约定，先满足组件泛用性契约。',
            ]"
            :key="item"
            class="flex gap-2.5 text-sm"
          >
            <span
              class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-elevated text-10 font-medium text-muted"
            >
              {{ index + 1 }}
            </span>
            <span class="leading-relaxed text-muted">{{ item }}</span>
          </li>
        </ul>
      </section>
    </div>

    <section class="mt-8">
      <h2 class="text-sm font-semibold text-highlighted">组件域</h2>
      <div class="mt-3 flex flex-wrap gap-2">
        <RouterLink
          v-for="category in COMPONENT_CATEGORIES"
          :key="category.key"
          :to="`/docs/components/${category.key}`"
          class="inline-flex items-center gap-1.5 rounded-lg border border-default bg-default px-2.5 py-1.5 text-xs text-muted transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
        >
          <UIcon :name="category.icon" class="size-3.5" />
          {{ category.title }}
          <span class="text-10 text-dimmed">{{ category.components.length }}</span>
        </RouterLink>
      </div>
    </section>
  </PageShell>
</template>
