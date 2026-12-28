<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { SITE } from "@/config/site";
import { isNuxtMode } from "@/composables/useDocsMode";
import { copyText } from "@/lib/clipboard";

const installCommand = computed(() =>
  isNuxtMode.value
    ? "pnpm add @tagjs/ui @nuxt/ui @pinia/nuxt pinia tailwindcss ofetch @tagjs/core"
    : "pnpm add @tagjs/ui @nuxt/ui tailwindcss vue vue-router pinia ofetch @tagjs/core",
);

const heroCards = [
  {
    title: "企业级外壳",
    description: "AppShell 统一门户与后台：多级导航、页签、启动器、全局搜索与主题设置开箱即用。",
    icon: "i-lucide-layout-template",
    to: "/docs/components/shell",
    action: "立即查看",
    tone: "bm-tile-blue",
  },
  {
    title: `${SITE.version} · 全量组件`,
    description: "从设计系统、声明式表单到生产级数据表与主题化图表，业务页高频组合一次到位。",
    icon: "i-lucide-blocks",
    to: "/docs/components",
    action: "浏览组件",
    tone: "bm-tile-purple",
  },
  {
    title: "语义令牌与主题引擎",
    description: "主色、中性色、圆角、字号与明暗模式全部落到 --ui-* 令牌，切换即时生效。",
    icon: "i-lucide-palette",
    to: "/docs/theming",
    action: "阅读文档",
    tone: "bm-tile-cyan",
  },
] as const;

const copyState = ref<"idle" | "copied" | "failed">("idle");
let copyTimer: number | undefined;

async function copyInstall(): Promise<void> {
  copyState.value = (await copyText(installCommand.value)) ? "copied" : "failed";
  if (copyState.value === "copied") {
    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      copyState.value = "idle";
    }, 1600);
  }
}

onBeforeUnmount(() => {
  window.clearTimeout(copyTimer);
});

const copyIcon = computed(
  () =>
    ({ copied: "i-lucide-check", failed: "i-lucide-alert-circle", idle: "i-lucide-copy" })[
      copyState.value
    ],
);
const copyLabel = computed(
  () => ({ copied: "已复制", failed: "重试", idle: "复制" })[copyState.value],
);
const copyMessage = computed(
  () =>
    ({
      copied: "安装命令已复制到剪贴板",
      failed: "复制失败，请手动选择安装命令",
      idle: "",
    })[copyState.value],
);
</script>

<template>
  <section class="relative overflow-hidden" aria-labelledby="hero-title">
    <div class="pointer-events-none absolute inset-0 bm-aura" aria-hidden="true" />
    <div class="pointer-events-none absolute inset-0 docs-grid opacity-60" aria-hidden="true" />

    <div
      class="relative mx-auto w-full max-w-375 px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-24 lg:px-8 lg:pt-28"
    >
      <div class="mx-auto max-w-4xl text-center">
        <p
          class="inline-flex items-center gap-2 rounded-full border border-default bg-default/70 px-3.5 py-1.5 text-xs font-medium text-muted backdrop-blur"
        >
          <span aria-hidden="true" class="size-1.5 rounded-full bg-primary" />
          {{ SITE.tagline }}
        </p>

        <h1
          id="hero-title"
          class="mt-7 text-display font-bold tracking-[-0.045em] text-balance text-highlighted sm:text-5xl lg:text-display-xl xl:text-6xl 2xl:text-display-2xl"
        >
          <span class="whitespace-nowrap">不止组件，</span
          ><span class="whitespace-nowrap">构建<span class="text-primary">可信界面</span></span>
        </h1>

        <p
          class="mx-auto mt-6 max-w-2xl text-base leading-[1.85] text-pretty text-muted sm:text-lg"
        >
          从外壳、设计系统到表单、表格与主题令牌，一套建立在 Nuxt UI 语义令牌之上、可直接落地的 Vue
          3 组件库。网站本身也完全由它构建。
        </p>

        <!--  BIGMODEL 风格命令条：渐变光晕 + 胶囊输入框  -->
        <div class="relative mx-auto mt-10 max-w-4xl">
          <div
            class="pointer-events-none absolute -inset-x-6 -bottom-4 top-4 rounded-full bm-command-glow"
            aria-hidden="true"
          />
          <div class="relative rounded-full bm-command-ring p-px shadow-pop">
            <div class="flex items-center gap-2 rounded-full bg-default py-2 ps-5 pe-2 text-start">
              <UIcon name="i-lucide-terminal" class="size-4 shrink-0 text-primary" />
              <span class="min-w-0 flex-1 truncate font-mono text-11 text-muted sm:text-13">{{
                installCommand
              }}</span>
              <button
                type="button"
                :title="installCommand"
                :aria-label="copyState === 'copied' ? '安装命令已复制' : '复制安装命令'"
                class="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-12 text-dimmed transition-colors hover:bg-elevated hover:text-default active:scale-95"
                :class="copyState === 'copied' ? 'text-success' : ''"
                @click="copyInstall"
              >
                <UIcon :name="copyIcon" class="size-3.5" />
                <span class="hidden sm:inline">{{ copyLabel }}</span>
              </button>
              <UButton
                to="/docs/getting-started"
                label="快速开始"
                icon="i-lucide-arrow-right"
                trailing
                size="sm"
                class="shrink-0 rounded-full bg-inverted px-4 text-inverted hover:opacity-85"
              />
            </div>
          </div>
          <span class="sr-only" aria-live="polite">{{ copyMessage }}</span>
        </div>

        <div
          class="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-dimmed"
        >
          <RouterLink
            to="/docs/cli"
            class="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
          >
            <UIcon name="i-lucide-sparkles" class="size-3.5" />
            pnpm dlx @tagjs/cli init my-admin
            <UIcon name="i-lucide-arrow-right" class="size-3" />
          </RouterLink>
          <span class="hidden sm:inline" aria-hidden="true">·</span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-circle-check" class="size-3.5 text-success" />
            MIT 开源
          </span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-circle-check" class="size-3.5 text-success" />
            100% 语义令牌
          </span>
          <a
            :href="SITE.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
          >
            <UIcon name="i-lucide-github" class="size-3.5" />
            GitHub
          </a>
        </div>
      </div>

      <!-- 旗舰卡片：参考 BigModel 首屏三色渐变卡片  -->
      <div class="mt-16 grid gap-4 sm:mt-20 md:grid-cols-3 lg:gap-5">
        <RouterLink
          v-for="card in heroCards"
          :key="card.title"
          :to="card.to"
          class="group relative flex min-h-56 flex-col overflow-hidden rounded-2xl p-6 text-inverted ring-1 ring-inset ring-inverted/10 transition-[transform,box-shadow] duration-slow hover:-translate-y-1 hover:shadow-pop sm:p-7"
          :class="card.tone"
        >
          <div
            class="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full bg-inverted/10 blur-2xl"
            aria-hidden="true"
          />
          <div class="relative flex items-center justify-between gap-3">
            <span class="grid size-10 place-items-center rounded-xl bg-inverted/10">
              <UIcon :name="card.icon" class="size-5" />
            </span>
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-4 opacity-70 transition-transform duration-normal group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
            />
          </div>
          <h2 class="relative mt-8 text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
            {{ card.title }}
          </h2>
          <p class="relative mt-2.5 flex-1 text-13 leading-[1.7] opacity-85">
            {{ card.description }}
          </p>
          <span class="relative mt-5 inline-flex items-center gap-1 text-xs font-medium">
            {{ card.action }}
            <UIcon name="i-lucide-arrow-right" class="size-3.5" />
          </span>
        </RouterLink>
      </div>
    </div>
  </section>
</template>
