<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { useThemeStore } from "@tagjs/core";
import CodeBlock from "@/components/CodeBlock.vue";
import Mascot from "@/components/Mascot.vue";
import { isNuxtMode } from "@/composables/useDocsMode";

const quickStartSteps = computed(() =>
  isNuxtMode.value
    ? [
        "安装 @tagjs/ui，同时保留 Nuxt 自带的 Vue 与 Pinia",
        "在 nuxt.config.ts 注册 @tagjs/ui/nuxt，它会安装 @nuxt/ui、关闭 color-mode 并自动导入 core 的 Store 与 composables",
        "tagtag 配置写入 appName、storagePrefix、配色、首屏脚本与 config 业务字段",
        "引入 @tagjs/ui/styles.css，页面里直接用 Tag*（模块已自动导入）",
      ]
    : [
        "安装 @tagjs/ui，同时保留你自己的 Vue、Router 与 Pinia",
        "在 Vite 配置中接入 ui() 插件，自动获得 Nuxt UI、Tag* 自动导入与首屏主题脚本",
        "用 createTagTagApp 一行完成配置、Pinia、主题、图标与路由装配",
        "引入 @tagjs/ui/styles.css，在业务页面直接使用组件",
      ],
);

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
// columns / rows 与 Vue 版一致；Tag* 由 @tagjs/ui/nuxt 自动注册，无需 import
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

const codeCopied = ref(false);
const theme = useThemeStore();
let codeTimer: number | undefined;

function onCodeCopied(ok: boolean): void {
  if (!ok) return;
  window.clearTimeout(codeTimer);
  codeCopied.value = false;
  window.requestAnimationFrame(() => {
    window.clearTimeout(codeTimer);
    codeCopied.value = true;
    codeTimer = window.setTimeout(() => {
      codeCopied.value = false;
    }, 1800);
  });
}

onBeforeUnmount(() => {
  window.clearTimeout(codeTimer);
});
</script>

<template>
  <section
    class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28"
    aria-labelledby="quickstart-title"
  >
    <div class="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
      <div class="min-w-0">
        <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">
          Quick start
        </p>
        <h2
          id="quickstart-title"
          class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
        >
          接入只需四步，或一条命令生成
        </h2>
        <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
          新项目用
          <code class="rounded bg-elevated px-1 py-0.5 font-mono text-[0.9em]">tagtag init</code>
          直接得到可运行的 vue / nuxt 后台；已有工程按下面四步接入，不需要迁移设计体系。
        </p>

        <ol class="mt-9 space-y-5">
          <li v-for="(step, index) in quickStartSteps" :key="step" class="flex gap-3.5">
            <span
              class="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-primary/20 bg-primary/10 text-xs font-semibold text-primary"
            >
              {{ index + 1 }}
            </span>
            <span class="text-[15px] leading-7 text-pretty text-muted">{{ step }}</span>
          </li>
        </ol>

        <div class="mt-9 flex flex-wrap gap-2.5">
          <UButton to="/docs/cli" label="用 CLI 一键生成" icon="i-lucide-terminal" />
          <UButton
            to="/docs/getting-started"
            color="neutral"
            variant="soft"
            label="手动接入指南"
            icon="i-lucide-book-open"
          />
          <UButton
            to="/docs/theming"
            color="neutral"
            variant="soft"
            label="了解主题令牌"
            icon="i-lucide-palette"
          />
        </div>
      </div>

      <div class="relative min-w-0">
        <CodeBlock
          :code="quickCodeVue"
          :code-nuxt="quickCodeNuxt"
          lang="vue"
          filename="OrderListPage.vue"
          filename-nuxt="app/pages/orders/index.vue"
          bare
          @copied="onCodeCopied"
        />
        <Mascot
          :pose="codeCopied ? 'cheer' : 'peek'"
          :shades="theme.isDark"
          class="pointer-events-none absolute bottom-full left-1/2 hidden w-[84px] -translate-x-1/2 translate-y-[19px] lg:block"
        />
      </div>
    </div>
  </section>
</template>
