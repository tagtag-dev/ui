<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { useThemeStore } from "@tagjs/core";
import AdminPreview from "@/components/AdminPreview.vue";
import Mascot from "@/components/Mascot.vue";
import { SITE } from "@/config/site";
import { isNuxtMode } from "@/composables/useDocsMode";
import { copyText } from "@/lib/clipboard";

const installCommand = computed(() =>
  isNuxtMode.value
    ? "pnpm add @tagjs/ui @nuxt/ui @pinia/nuxt pinia tailwindcss ofetch @tagjs/core"
    : "pnpm add @tagjs/ui @nuxt/ui tailwindcss vue vue-router pinia ofetch @tagjs/core",
);
const installOptional = `# 可选：需要图表时再安装
pnpm add echarts

# 可选：离线图标包，避免运行时从 Iconify 拉取
pnpm add -D @iconify-json/lucide`;

const copyState = ref<"idle" | "copied" | "failed">("idle");

async function copyInstall(): Promise<void> {
  copyState.value = (await copyText(installCommand.value)) ? "copied" : "failed";
  if (copyState.value === "copied") {
    pokeMascot();
    window.setTimeout(() => {
      copyState.value = "idle";
    }, 1600);
  }
}

const copyIcon = computed(
  () =>
    ({ copied: "i-lucide-check", failed: "i-lucide-alert-circle", idle: "i-lucide-copy" })[
      copyState.value
    ],
);
const copyLabel = computed(
  () => ({ copied: "已复制", failed: "重试", idle: "复制" })[copyState.value],
);
const copyTone = computed(
  () => ({ copied: "text-success", failed: "text-error", idle: "text-dimmed" })[copyState.value],
);
const copyMessage = computed(
  () =>
    ({
      copied: "安装命令已复制到剪贴板",
      failed: "复制失败，请手动选择安装命令",
      idle: "",
    })[copyState.value],
);

const mascotCheering = ref(false);
const mascotPose = computed<"perch" | "cheer">(() => (mascotCheering.value ? "cheer" : "perch"));
const theme = useThemeStore();
let cheerTimer: number | undefined;

function pokeMascot(): void {
  window.clearTimeout(cheerTimer);
  mascotCheering.value = false;
  window.requestAnimationFrame(() => {
    mascotCheering.value = true;
    cheerTimer = window.setTimeout(() => {
      mascotCheering.value = false;
    }, 1500);
  });
}

onBeforeUnmount(() => {
  window.clearTimeout(cheerTimer);
});
</script>

<template>
  <section
    class="relative -mt-[4.75rem] overflow-hidden border-b border-default pt-[4.75rem]"
    aria-labelledby="hero-title"
  >
    <div class="pointer-events-none absolute inset-0 docs-glow" aria-hidden="true" />
    <div class="pointer-events-none absolute inset-0 docs-grid" aria-hidden="true" />
    <div
      class="relative mx-auto grid w-full max-w-[1500px] items-center gap-12 px-4 pt-12 pb-16 sm:gap-16 sm:px-6 sm:pt-16 sm:pb-20 lg:min-h-[calc(100vh-6rem)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:pt-20 lg:pb-24"
    >
      <div class="min-w-0">
        <UBadge color="primary" variant="subtle" size="sm" class="rounded-full">
          <span aria-hidden="true" class="mr-1.5 inline-block size-1.5 rounded-full bg-primary" />
          {{ SITE.tagline }}
        </UBadge>

        <h1
          id="hero-title"
          class="mt-6 text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-highlighted sm:text-6xl lg:text-[3rem] xl:text-[3.75rem] 2xl:text-[4rem]"
        >
          <span class="lg:whitespace-nowrap">企业后台的每一块拼图</span><br />
          <span class="text-primary">都在 TAGTAG UI</span>
        </h1>

        <p class="mt-6 max-w-2xl text-base leading-[1.8] text-pretty text-muted sm:text-lg">
          从外壳、设计系统到表单、表格与主题令牌，一套建立在 Nuxt UI 语义令牌之上、可以直接落地的
          Vue 3 组件库。网站本身也完全由它构建。
        </p>

        <div class="mt-9 flex flex-wrap items-center gap-3">
          <UButton
            to="/docs/getting-started"
            size="lg"
            icon="i-lucide-rocket"
            label="开始使用"
            class="min-h-12 px-6"
          />
          <UButton
            to="/docs/components"
            size="lg"
            color="neutral"
            variant="soft"
            icon="i-lucide-layout-grid"
            label="浏览组件"
            class="min-h-12 px-6"
          />
          <UButton
            :to="SITE.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
            size="lg"
            color="neutral"
            variant="ghost"
            icon="i-lucide-github"
            label="GitHub"
            aria-label="在 GitHub 上查看源码"
          />
        </div>

        <button
          type="button"
          :title="installCommand"
          :aria-label="copyState === 'copied' ? '安装命令已复制' : '复制安装命令'"
          class="mt-8 inline-flex max-w-full items-center gap-2.5 rounded-xl border border-default bg-default/80 py-2.5 ps-4 pe-2.5 font-mono text-[13px] text-muted backdrop-blur transition-[color,border-color,transform] hover:border-primary/40 hover:text-default focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none motion-safe:active:scale-[0.99]"
          @click="copyInstall"
        >
          <span class="text-dimmed">$</span>
          <span class="truncate">{{ installCommand }}</span>
          <span
            class="ms-1 inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-11"
            :class="copyTone"
          >
            <UIcon :name="copyIcon" class="size-3.5" />
            <span class="hidden sm:inline">{{ copyLabel }}</span>
          </span>
        </button>
        <span class="sr-only" aria-live="polite">{{ copyMessage }}</span>

        <RouterLink
          to="/docs/cli"
          class="mt-4 inline-flex max-w-full items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
        >
          <UIcon name="i-lucide-terminal" class="size-3.5 shrink-0" />
          <span class="truncate">或 pnpm dlx @tagjs/cli init my-admin</span>
          <UIcon name="i-lucide-arrow-right" class="size-3.5 shrink-0" />
        </RouterLink>

        <details class="group mt-3 max-w-full">
          <summary
            class="inline-flex cursor-pointer list-none items-center gap-1 py-1 text-xs text-dimmed transition-colors hover:text-default focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none [&::-webkit-details-marker]:hidden"
          >
            <UIcon name="i-lucide-file-code-2" class="size-3.5 shrink-0" />
            查看完整安装命令
            <UIcon
              name="i-lucide-chevron-down"
              class="size-3.5 shrink-0 transition-transform group-open:rotate-180"
            />
          </summary>
          <pre
            class="mt-2 max-w-full overflow-x-auto rounded-lg border border-default bg-default/80 px-3 py-2 font-mono text-[11px] leading-5 break-words whitespace-pre-wrap text-muted"
            >{{ installCommand }}

{{ installOptional }}</pre>
        </details>

        <div class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-dimmed">
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-circle-check" class="size-3.5 text-success" />
            MIT 开源
          </span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-circle-check" class="size-3.5 text-success" />
            100% 语义令牌
          </span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-circle-check" class="size-3.5 text-success" />
            暗色模式开箱可用
          </span>
        </div>
      </div>

      <!-- Product preview -->
      <div class="relative min-w-0">
        <AdminPreview />
        <div
          class="pointer-events-none absolute bottom-full left-1/2 z-10 hidden translate-x-[-50%] translate-y-[28px] lg:block xl:translate-y-[32px]"
        >
          <button
            type="button"
            class="pointer-events-auto block cursor-pointer rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
            title="点我一下"
            aria-label="和 TAGTAG 吉祥物打个招呼"
            @click="pokeMascot"
          >
            <Mascot
              :pose="mascotPose"
              :look="'center'"
              :shades="theme.isDark"
              legs
              class="w-[76px] transition-transform duration-200 motion-safe:hover:scale-[1.03] xl:w-[88px]"
            />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
