<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef } from "vue";
import { SITE } from "@/config/site";
import { isNuxtMode } from "@/composables/useDocsMode";
import { copyText } from "@/lib/clipboard";
import HeroStack from "./HeroStack.vue";

const installCommand = computed(() =>
  isNuxtMode.value
    ? "pnpm add @tagjs/ui @nuxt/ui @pinia/nuxt pinia tailwindcss ofetch @tagjs/core"
    : "pnpm add @tagjs/ui @nuxt/ui tailwindcss vue vue-router pinia ofetch @tagjs/core",
);

const copyState = shallowRef<"idle" | "copied" | "failed">("idle");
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

const heroEntries = [
  {
    title: "企业级外壳",
    code: "APP SHELL",
    description: "多级导航、页签、启动器与全局搜索开箱即用。",
    icon: "i-lucide-layout-template",
    to: "/docs/components/shell",
  },
  {
    title: `${SITE.version} · 全量组件`,
    code: "UI LIBRARY",
    description: "设计系统、声明式表单与生产级数据表。",
    icon: "i-lucide-blocks",
    to: "/docs/components",
  },
  {
    title: "语义令牌与主题",
    code: "DESIGN TOKENS",
    description: "主色、圆角、字号与明暗模式即时联动。",
    icon: "i-lucide-palette",
    to: "/docs/theming",
  },
] as const;
</script>

<template>
  <section aria-labelledby="hero-title">
    <div class="vz-wrap">
      <div class="relative px-4 pt-12 pb-8 sm:px-6 sm:pt-16 lg:px-10 lg:pt-20">
        <div
          class="pointer-events-none absolute inset-0 vz-blueprint opacity-40"
          aria-hidden="true"
        />

        <div class="relative mx-auto max-w-4xl text-center">
          <p
            class="vz-mono inline-flex items-center gap-2.5 rounded-none border border-default bg-default px-2.5 py-1.5 text-11 font-medium text-muted"
          >
            <span class="vz-status-dot" aria-hidden="true" />
            <span class="text-highlighted">tagtag / framework</span>
            <span aria-hidden="true" class="text-dimmed">/</span>
            <span>v{{ SITE.version }}</span>
          </p>

          <h1 id="hero-title" class="vz-hero-title text-balance text-highlighted">
            <span class="block">不止组件，</span>
            <span class="block">构建可信界面</span>
          </h1>

          <p
            class="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-pretty text-muted sm:text-lg"
          >
            从外壳、设计系统到表单、表格与主题令牌，一套建立在 Nuxt UI 语义令牌之上、同时支持 Vue 3
            与 Nuxt 4 的组件库。本站也完全由它构建。
          </p>

          <div class="mx-auto mt-8 max-w-3xl">
            <div
              class="flex items-center gap-2 rounded-none border border-default bg-default p-1.5 ps-3.5 text-start sm:ps-4"
            >
              <span class="vz-mono shrink-0 text-sm font-semibold text-primary" aria-hidden="true">
                $
              </span>
              <code
                class="vz-mono min-w-0 flex-1 truncate text-11 text-highlighted sm:text-13"
                :title="installCommand"
              >
                {{ installCommand }}
              </code>
              <button
                type="button"
                :title="installCommand"
                :aria-label="copyState === 'copied' ? '安装命令已复制' : '复制安装命令'"
                class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-none px-2.5 text-xs font-medium text-muted transition-colors duration-fast hover:bg-elevated hover:text-highlighted"
                @click="copyInstall"
              >
                <UIcon :name="copyIcon" class="size-3.5" />
                <span class="hidden sm:inline">{{ copyLabel }}</span>
              </button>
              <RouterLink
                to="/docs/getting-started"
                class="vz-btn vz-btn-primary shrink-0 px-3.5 sm:px-4"
              >
                <span class="hidden sm:inline">快速开始</span>
                <span class="sm:hidden">开始</span>
                <UIcon name="i-lucide-arrow-right" class="size-3.5" />
              </RouterLink>
            </div>
            <span class="sr-only" aria-live="polite">{{ copyMessage }}</span>

            <div
              class="vz-mono mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-11 text-muted"
            >
              <RouterLink
                to="/docs/cli"
                class="inline-flex items-center gap-1.5 rounded-none transition-colors duration-fast hover:text-primary"
              >
                <UIcon name="i-lucide-terminal" class="size-3.5" />
                pnpm dlx @tagjs/cli init my-admin
                <UIcon name="i-lucide-arrow-right" class="size-3" />
              </RouterLink>
              <span class="hidden sm:inline text-dimmed" aria-hidden="true">/</span>
              <span>MIT License</span>
              <span class="hidden text-dimmed sm:inline" aria-hidden="true">·</span>
              <span>Semantic Tokens</span>
              <span class="hidden text-dimmed sm:inline" aria-hidden="true">·</span>
              <a
                :href="SITE.repoUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 rounded-none transition-colors duration-fast hover:text-primary"
              >
                GitHub
                <UIcon name="i-lucide-arrow-up-right" class="size-3" />
              </a>
            </div>
          </div>
        </div>

        <div class="mt-4 -mb-2 sm:mt-0">
          <HeroStack />
        </div>
      </div>

      <div class="grid border-t border-default md:grid-cols-3 md:divide-x md:divide-default">
        <RouterLink
          v-for="item in heroEntries"
          :key="item.title"
          :to="item.to"
          class="group flex items-center justify-between gap-4 border-b border-default px-5 py-5 transition-colors duration-normal last:border-b-0 hover:bg-elevated/60 md:border-b-0 sm:px-6 sm:py-6"
        >
          <div class="flex min-w-0 items-start gap-3.5">
            <span
              class="grid size-10 shrink-0 place-items-center rounded-none border border-default bg-default text-primary"
            >
              <UIcon :name="item.icon" class="size-4.5" />
            </span>
            <div class="min-w-0">
              <p class="vz-mono text-10 font-medium tracking-widest text-dimmed">{{ item.code }}</p>
              <h2 class="mt-0.5 text-base font-semibold tracking-tight text-highlighted">
                {{ item.title }}
              </h2>
              <p class="mt-1 text-xs leading-relaxed text-muted">{{ item.description }}</p>
            </div>
          </div>
          <UIcon
            name="i-lucide-arrow-up-right"
            class="size-4 shrink-0 text-dimmed transition-[transform,color] duration-normal group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
          />
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.vz-hero-title {
  margin-top: 1.5rem;
  font-family: var(--vz-font-sans);
  font-size: clamp(2.5rem, 5.8vw, 4.5rem);
  font-weight: 600;
  line-height: 1.06;
  letter-spacing: -0.045em;
}
</style>
