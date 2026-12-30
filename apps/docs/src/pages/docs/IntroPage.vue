<script setup lang="ts">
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
  <div class="space-y-14">
    <section
      class="intro-hero relative overflow-hidden rounded-none border border-default px-6 py-8 sm:px-10 sm:py-12"
    >
      <div
        class="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 vz-blueprint lg:block"
        aria-hidden="true"
      />
      <div class="relative">
        <p class="vz-label flex items-center gap-2">
          <span class="vz-status-dot" aria-hidden="true" />
          Documentation / v{{ SITE.version }}
        </p>
        <h1
          class="mt-5 text-3xl font-semibold tracking-[-0.04em] text-balance text-highlighted sm:text-4xl lg:text-display-lg"
        >
          TAGTAG UI 文档
        </h1>
        <p class="mt-4 max-w-2xl text-base leading-relaxed text-pretty text-muted sm:text-lg">
          一套建立在 Nuxt UI 之上、同时支持 Vite+ / Vue 3 与 Nuxt 4
          的企业级组件库。文档站本身也完全由
          <code class="vz-mono rounded-sm border border-default bg-default px-1.5 py-0.5 text-sm"
            >@tagjs/ui</code
          >
          构建。
        </p>
        <div class="mt-8 flex flex-wrap gap-2.5">
          <RouterLink to="/docs/getting-started" class="vz-btn vz-btn-primary px-5">
            快速开始
            <UIcon name="i-lucide-arrow-right" class="size-3.5" />
          </RouterLink>
          <RouterLink to="/docs/cli" class="vz-btn vz-btn-secondary">
            <UIcon name="i-lucide-terminal" class="size-4" />
            用 CLI 创建项目
          </RouterLink>
        </div>
      </div>
    </section>

    <section aria-labelledby="docs-start-title">
      <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2
            id="docs-start-title"
            class="text-xl font-semibold tracking-[-0.025em] text-highlighted sm:text-2xl"
          >
            从哪里开始
          </h2>
          <p class="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            按目标挑一条路径：先跑起来，再逐步深入组件、令牌与工程约定。
          </p>
        </div>
        <p class="vz-mono text-11 text-dimmed">6 PATHS</p>
      </div>

      <div class="entry-grid mt-6 rounded-none">
        <RouterLink
          v-for="(entry, index) in entries"
          :key="entry.to"
          :to="entry.to"
          class="entry-cell group flex flex-col p-6"
        >
          <div class="flex items-center justify-between gap-3">
            <span
              class="grid size-9 place-items-center rounded-none border border-default bg-default text-primary"
            >
              <UIcon :name="entry.icon" class="size-4" />
            </span>
            <span class="vz-mono text-10 text-dimmed">0{{ index + 1 }}</span>
          </div>
          <h3
            class="mt-6 flex items-center gap-1.5 text-base font-semibold tracking-[-0.015em] text-highlighted"
          >
            {{ entry.title }}
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-3.5 text-dimmed transition-transform duration-normal group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
            />
          </h3>
          <p class="mt-2 flex-1 text-sm leading-relaxed text-muted">{{ entry.description }}</p>
        </RouterLink>
      </div>
    </section>

    <div class="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <section class="min-w-0 rounded-none border border-default bg-default p-6 sm:p-7">
        <div class="flex items-center justify-between gap-2">
          <h2 class="flex items-center gap-2 text-base font-semibold text-highlighted">
            <UIcon name="i-lucide-folder-tree" class="size-4 text-primary" />
            仓库结构
          </h2>
          <span class="vz-mono text-10 text-dimmed">MONOREPO</span>
        </div>
        <p class="mt-3 text-sm leading-relaxed text-muted">
          文档站位于 <code class="vz-mono text-xs">apps/docs</code>，与
          <code class="vz-mono text-xs">admin</code>、<code class="vz-mono text-xs">nuxt</code>
          同级，共享工作区版本目录。
          <a
            :href="SITE.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            <UIcon name="i-lucide-github" class="size-3.5" />
            GitHub
          </a>
        </p>
        <pre
          tabindex="0"
          aria-label="仓库结构"
          class="vz-mono mt-4 max-w-full overflow-x-auto rounded-none border border-default bg-elevated/40 px-4 py-3 text-xs leading-6 text-muted"
          >{{ structure }}</pre>
      </section>

      <section class="min-w-0 rounded-none border border-default bg-default p-6 sm:p-7">
        <div class="flex items-center justify-between gap-2">
          <h2 class="flex items-center gap-2 text-base font-semibold text-highlighted">
            <UIcon name="i-lucide-compass" class="size-4 text-primary" />
            阅读建议
          </h2>
          <span class="vz-mono text-10 text-dimmed">GUIDE</span>
        </div>
        <ul class="mt-4 space-y-3.5">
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
            class="flex gap-3 text-sm"
          >
            <span class="vz-mono mt-0.5 text-11 font-semibold text-dimmed">0{{ index + 1 }}</span>
            <span class="leading-relaxed text-muted">{{ item }}</span>
          </li>
        </ul>
      </section>
    </div>

    <section aria-labelledby="docs-domains-title" class="border-t border-default pt-8">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 id="docs-domains-title" class="text-base font-semibold text-highlighted">组件域</h2>
        <span class="vz-mono text-11 text-dimmed">{{ TOTAL_COMPONENTS }} COMPONENTS</span>
      </div>
      <div class="mt-4 flex flex-wrap gap-2">
        <RouterLink
          v-for="category in COMPONENT_CATEGORIES"
          :key="category.key"
          :to="`/docs/components/${category.key}`"
          class="inline-flex items-center gap-2 rounded-none border border-default bg-default px-3 py-2 text-xs font-medium text-muted transition-colors duration-fast hover:border-primary/50 hover:text-primary"
        >
          <UIcon :name="category.icon" class="size-3.5" />
          {{ category.title }}
          <span class="vz-mono text-10 text-dimmed">{{ category.components.length }}</span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.intro-hero {
  background-color: var(--vz-ceramic-soft);
}

.entry-grid {
  display: grid;
  gap: 1px;
  border: 1px solid var(--vz-line);
  background-color: var(--vz-line);
}

@media (min-width: 40rem) {
  .entry-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 64rem) {
  .entry-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.entry-cell {
  background-color: var(--vz-bg);
  transition: background-color var(--duration-normal) var(--ease-out-expo);
}

.entry-cell:hover {
  background-color: var(--vz-ceramic-soft);
}
</style>
