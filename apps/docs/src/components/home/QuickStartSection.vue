<script setup lang="ts">
import { computed, ref } from "vue";
import AdminPreview from "@/components/AdminPreview.vue";
import CodeBlock from "@/components/CodeBlock.vue";
import { isNuxtMode } from "@/composables/useDocsMode";

type ShowcaseTab = "preview" | "code" | "cli";
const activeTab = ref<ShowcaseTab>("code");

const tabs: { key: ShowcaseTab; label: string; icon: string }[] = [
  { key: "preview", label: "企业级外壳", icon: "i-lucide-layout-template" },
  { key: "code", label: "四步接入", icon: "i-lucide-code-2" },
  { key: "cli", label: "CLI 一键生成", icon: "i-lucide-terminal" },
];

const shellHighlights = [
  "多级导航、页面标签与启动器统一装配，后台与门户共享同一套外壳",
  "主题预设、主色、圆角、字号与明暗模式全部即时生效",
  "全局搜索、命令面板与权限占位按业务数据自由接入",
];

const quickStartSteps = computed(() =>
  isNuxtMode.value
    ? [
        "安装 @tagjs/ui，同时保留 Nuxt 自带的 Vue 与 Pinia",
        "在 nuxt.config.ts 注册 @tagjs/ui/nuxt，自动导入 core 的 Store 与 composables",
        "tagtag 配置写入 appName、storagePrefix、配色与首屏脚本",
        "引入 @tagjs/ui/styles.css，页面里直接用 Tag* 组件",
      ]
    : [
        "安装 @tagjs/ui，同时保留你自己的 Vue、Router 与 Pinia",
        "在 Vite 配置中接入 ui() 插件，自动获得 Nuxt UI、Tag* 自动导入与首屏主题脚本",
        "用 createTagTagApp 一行完成配置、Pinia、主题、图标与路由装配",
        "引入 @tagjs/ui/styles.css，在业务页面直接使用组件",
      ],
);

function onTabKeydown(event: KeyboardEvent, index: number): void {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  const next = (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
  activeTab.value = tabs[next].key;
  document.getElementById(`quickstart-tab-${tabs[next].key}`)?.focus();
}

const cliSteps = [
  "执行 pnpm dlx @tagjs/cli init my-admin，选择 Vue 3 或 Nuxt 4 模板",
  "自动生成路由、主题、示例页面与依赖清单，无需手工拼装",
  "运行 pnpm dev，立即得到一个可运行的企业级后台",
];

const cliCommands = `# 交互式脚手架（Vue 3 / Nuxt 4）
pnpm dlx @tagjs/cli init my-admin

# 已有工程体检
pnpm dlx @tagjs/cli doctor`;

const quickCodeVue = `<script setup lang="ts">
import { DataTable, PageShell } from "@tagjs/ui";

const columns = [
  { key: "no", label: "订单号" },
  { key: "amount", label: "金额" },
];
const rows = [{ id: 1, no: "SO-2026-001", amount: "¥1,280" }];
</${"script"}>

<template>
  <PageShell title="订单列表" description="30 行完成一个业务页">
    <DataTable :columns="columns" :data="rows" paginate />
  </PageShell>
</template>`;

const quickCodeNuxt = `<script setup lang="ts">
// columns / rows 与 Vue 版一致；Tag* 由 @tagjs/ui/nuxt 自动注册
const columns = [
  { key: "no", label: "订单号" },
  { key: "amount", label: "金额" },
];
const rows = [{ id: 1, no: "SO-2026-001", amount: "¥1,280" }];
</${"script"}>

<template>
  <TagPageShell title="订单列表" description="30 行完成一个业务页">
    <TagDataTable :columns="columns" :data="rows" paginate />
  </TagPageShell>
</template>`;
</script>

<template>
  <section
    class="mx-auto w-full max-w-375 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
    aria-labelledby="quickstart-title"
  >
    <div class="mx-auto max-w-3xl text-center">
      <p class="text-13 font-bold tracking-[0.18em] text-primary uppercase">Quick start</p>
      <h2
        id="quickstart-title"
        class="mt-4 text-3xl font-bold tracking-[-0.035em] text-balance text-highlighted sm:text-4xl lg:text-display-lg"
      >
        从接入到落地，一站式完成
      </h2>
      <p class="mt-4 text-base leading-[1.85] text-pretty text-muted sm:text-lg">
        新项目用 CLI 直接生成可运行的 vue / nuxt 后台；已有工程按步骤接入，不需要迁移设计体系。
      </p>
    </div>

    <div
      class="mx-auto mt-10 flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full border border-default bg-elevated/30 p-1"
      role="tablist"
      aria-label="接入方式"
    >
      <button
        v-for="(tab, index) in tabs"
        :key="tab.key"
        :id="`quickstart-tab-${tab.key}`"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab.key"
        :tabindex="activeTab === tab.key ? 0 : -1"
        aria-controls="quickstart-panel"
        class="inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors"
        :class="
          activeTab === tab.key ? 'bg-inverted text-inverted' : 'text-muted hover:text-highlighted'
        "
        @click="activeTab = tab.key"
        @keydown="onTabKeydown($event, index)"
      >
        <UIcon :name="tab.icon" class="size-3.5" />
        {{ tab.label }}
      </button>
    </div>

    <div
      id="quickstart-panel"
      role="tabpanel"
      :aria-labelledby="`quickstart-tab-${activeTab}`"
      class="mt-8 overflow-hidden rounded-3xl border border-default bm-soft-blue"
    >
      <div class="grid lg:grid-cols-[0.9fr_1.1fr]">
        <div class="flex flex-col p-7 sm:p-10 lg:p-12">
          <template v-if="activeTab === 'preview'">
            <span
              class="grid size-10 place-items-center rounded-xl bg-default/80 text-primary shadow-card"
            >
              <UIcon name="i-lucide-layout-template" class="size-5" />
            </span>
            <h3 class="mt-7 text-2xl font-semibold tracking-[-0.03em] text-highlighted">
              企业级外壳，开箱即用
            </h3>
            <p class="mt-3 text-15 leading-[1.8] text-muted">
              门户与后台共享的 AppShell 已经组合好导航、页签、搜索与主题设置，业务页只需填内容。
            </p>
            <ul class="mt-7 space-y-4">
              <li
                v-for="item in shellHighlights"
                :key="item"
                class="flex gap-3 text-15 leading-7 text-muted"
              >
                <UIcon name="i-lucide-circle-check" class="mt-1 size-4 shrink-0 text-primary" />
                <span>{{ item }}</span>
              </li>
            </ul>
            <div class="mt-auto flex flex-wrap gap-2.5 pt-9">
              <UButton
                to="/docs/components/shell"
                label="浏览外壳组件"
                icon="i-lucide-arrow-right"
                trailing
                class="rounded-full"
              />
              <UButton
                to="/docs/getting-started"
                color="neutral"
                variant="outline"
                label="接入指南"
                class="rounded-full"
              />
            </div>
          </template>

          <template v-else-if="activeTab === 'code'">
            <span
              class="grid size-10 place-items-center rounded-xl bg-default/80 text-primary shadow-card"
            >
              <UIcon name="i-lucide-code-2" class="size-5" />
            </span>
            <h3 class="mt-7 text-2xl font-semibold tracking-[-0.03em] text-highlighted">
              接入只需四步
            </h3>
            <p class="mt-3 text-15 leading-[1.8] text-muted">
              保留你现有的 Vue、Router 与 Pinia，按下面四步接入，不需要迁移设计体系。
            </p>
            <ol class="mt-7 space-y-4">
              <li v-for="(step, index) in quickStartSteps" :key="step" class="flex gap-3.5">
                <span
                  class="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-default/80 text-xs font-semibold text-primary shadow-card"
                >
                  {{ index + 1 }}
                </span>
                <span class="text-15 leading-7 text-muted">{{ step }}</span>
              </li>
            </ol>
            <div class="mt-auto flex flex-wrap gap-2.5 pt-9">
              <UButton
                to="/docs/getting-started"
                label="手动接入指南"
                icon="i-lucide-arrow-right"
                trailing
                class="rounded-full"
              />
              <UButton
                to="/docs/theming"
                color="neutral"
                variant="outline"
                label="了解主题令牌"
                class="rounded-full"
              />
            </div>
          </template>

          <template v-else>
            <span
              class="grid size-10 place-items-center rounded-xl bg-default/80 text-primary shadow-card"
            >
              <UIcon name="i-lucide-terminal" class="size-5" />
            </span>
            <h3 class="mt-7 text-2xl font-semibold tracking-[-0.03em] text-highlighted">
              一条命令生成完整后台
            </h3>
            <p class="mt-3 text-15 leading-[1.8] text-muted">
              @tagjs/cli 提供模板、依赖、路由与主题配置，初始化后即可直接开发业务页面。
            </p>
            <ol class="mt-7 space-y-4">
              <li v-for="(step, index) in cliSteps" :key="step" class="flex gap-3.5">
                <span
                  class="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-default/80 text-xs font-semibold text-primary shadow-card"
                >
                  {{ index + 1 }}
                </span>
                <span class="text-15 leading-7 text-muted">{{ step }}</span>
              </li>
            </ol>
            <div class="mt-auto flex flex-wrap gap-2.5 pt-9">
              <UButton
                to="/docs/cli"
                label="阅读 CLI 文档"
                icon="i-lucide-arrow-right"
                trailing
                class="rounded-full"
              />
            </div>
          </template>
        </div>

        <div
          class="flex min-w-0 items-center justify-center border-t border-default bg-default/50 p-5 sm:p-8 lg:border-t-0 lg:border-l lg:p-10"
        >
          <AdminPreview v-show="activeTab === 'preview'" />
          <CodeBlock
            v-show="activeTab === 'code'"
            :code="quickCodeVue"
            :code-nuxt="quickCodeNuxt"
            lang="vue"
            filename="OrderListPage.vue"
            filename-nuxt="app/pages/orders/index.vue"
            bare
          />
          <pre
            v-show="activeTab === 'cli'"
            tabindex="0"
            aria-label="CLI 命令"
            class="w-full max-w-xl overflow-x-auto rounded-2xl border border-default bg-default px-5 py-6 font-mono text-13 leading-8 text-highlighted shadow-card"
            >{{ cliCommands }}</pre>
        </div>
      </div>
    </div>
  </section>
</template>
