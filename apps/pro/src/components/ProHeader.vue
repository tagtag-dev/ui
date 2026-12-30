<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef } from "vue";
import { useRoute } from "vue-router";
import { useThemeStore } from "@tagjs/ui/vue";

const route = useRoute();
const theme = useThemeStore();
const progress = shallowRef(0);

const proVersion = `v${__PRO_VERSION__}`;

const links = [
  { to: "/", label: "表单设计器", short: "表单", icon: "i-lucide-layout-template" },
  { to: "/flow", label: "流程设计器", short: "流程", icon: "i-lucide-workflow" },
];

const activePath = computed(() => (route.path === "/flow" ? "/flow" : "/"));
const progressStyle = computed(() => ({
  transform: `scaleX(${(progress.value / 100).toFixed(4)})`,
}));

function onScroll(): void {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.value = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
}

onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onScroll);
});
</script>

<template>
  <header class="pro-header sticky top-0" data-deck-header>
    <div
      class="mx-auto flex h-16 w-full max-w-[1400px] items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-10"
    >
      <RouterLink
        to="/"
        class="flex shrink-0 items-center gap-2.5 rounded-lg sm:gap-3"
        aria-label="TAGTAG PRO 首页"
      >
        <span class="pro-logo flex size-8 shrink-0 items-center justify-center">
          <UIcon name="i-lucide-layers" class="size-4" aria-hidden="true" />
        </span>
        <span class="flex flex-col leading-none">
          <span
            class="pro-brand-name text-13 font-semibold whitespace-nowrap text-highlighted"
            translate="no"
            >TAGTAG PRO</span
          >
          <span class="mt-1 hidden text-10 tracking-wide text-dimmed md:block">
            低代码表单与流程引擎
          </span>
        </span>
      </RouterLink>

      <span
        class="pro-version-pill hidden shrink-0 px-2 py-0.5 font-mono text-10 sm:inline-block"
        title="@tagjs/pro 当前版本"
      >
        {{ proVersion }}
      </span>

      <nav
        class="pro-nav ml-0 flex items-center gap-0.5 p-0.5 sm:ml-4 sm:gap-1 sm:p-1"
        aria-label="主导航"
      >
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="pro-nav-link flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap sm:px-3.5 sm:text-13"
          :class="{ 'pro-nav-link-active': activePath === link.to }"
          :aria-current="activePath === link.to ? 'page' : undefined"
        >
          <UIcon
            :name="link.icon"
            class="hidden size-3.5 sm:block"
            :class="activePath === link.to ? 'text-primary' : 'text-dimmed'"
            aria-hidden="true"
          />
          <span class="hidden sm:inline">{{ link.label }}</span>
          <span class="sm:hidden">{{ link.short }}</span>
        </RouterLink>
      </nav>

      <div class="ml-auto flex items-center gap-1.5 sm:gap-2.5">
        <div class="pro-segmented" role="group" aria-label="主题模式">
          <button
            type="button"
            :aria-pressed="!theme.isDark"
            aria-label="切换到浅色主题"
            title="浅色主题"
            data-theme-light
            @click="theme.isDark && theme.toggleMode()"
          >
            <UIcon name="i-lucide-sun" class="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            :aria-pressed="theme.isDark"
            aria-label="切换到深色主题"
            title="深色主题"
            data-theme-toggle
            @click="!theme.isDark && theme.toggleMode()"
          >
            <UIcon name="i-lucide-moon" class="size-3.5" aria-hidden="true" />
          </button>
        </div>

        <a
          href="https://github.com/tagtag-dev/ui"
          target="_blank"
          rel="noreferrer"
          class="hidden size-8 items-center justify-center rounded-lg text-muted transition-colors duration-normal hover:bg-muted hover:text-highlighted min-[420px]:flex"
          aria-label="GitHub 仓库（新窗口打开）"
          title="GitHub 仓库"
        >
          <svg viewBox="0 0 24 24" class="size-4" fill="currentColor" aria-hidden="true">
            <path
              d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.05 11.05 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
            />
          </svg>
        </a>

        <a
          href="#designer"
          class="pro-header-cta hidden h-8 items-center gap-1.5 px-3.5 text-xs font-semibold md:inline-flex"
        >
          立即体验
          <UIcon name="i-lucide-arrow-right" class="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>

    <div class="pro-progress-bar" :style="progressStyle" aria-hidden="true" />
  </header>
</template>
