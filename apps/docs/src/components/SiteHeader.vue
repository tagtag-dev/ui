<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { BrandTile, Drawer, ShellNavList, ShellSearchPanel, ThemeSettingsButton } from "@tagtag/ui";
import FrameworkMark from "@/components/FrameworkMark.vue";
import { useThemeStore } from "@tagtag/core";
import { HEADER_LINKS, DOCS_NAV, buildSearchGroups } from "@/config/nav";
import { SITE } from "@/config/site";
import { DOCS_MODES, docsMode, setDocsMode } from "@/composables/useDocsMode";

const route = useRoute();
const router = useRouter();
const theme = useThemeStore();

const searchOpen = ref(false);
const navOpen = ref(false);
const shortcutKey = ref("⌘");

const searchGroups = computed(() =>
  buildSearchGroups((to) => {
    searchOpen.value = false;
    void router.push(to);
  }),
);

function isActive(to: string): boolean {
  if (to === "/") return route.path === "/";
  if (to === "/docs") {
    return (
      route.path.startsWith("/docs") &&
      !route.path.startsWith("/docs/components") &&
      !route.path.startsWith("/docs/roadmap")
    );
  }
  return route.path.startsWith(to);
}

function onKeydown(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchOpen.value = !searchOpen.value;
  }
}

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
  if (!/Mac|iPhone|iPad|iPod/i.test(navigator.userAgent)) shortcutKey.value = "Ctrl";
});
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-default/70 bg-default/85 backdrop-blur-md supports-[backdrop-filter]:bg-default/70"
  >
    <div class="mx-auto flex h-14 w-full max-w-[1400px] items-center gap-2 px-4 sm:px-6">
      <RouterLink
        to="/"
        class="group flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
      >
        <span class="sr-only">TAGTAG UI 首页</span>
        <BrandTile />
        <span class="flex items-baseline gap-1.5">
          <span class="text-sm font-semibold tracking-tight text-highlighted">TAGTAG</span>
          <span class="text-sm font-medium text-muted">UI</span>
        </span>
        <UBadge color="primary" variant="subtle" size="xs" class="hidden sm:inline-flex">
          {{ SITE.version }}
        </UBadge>
      </RouterLink>

      <nav class="ml-4 hidden items-center gap-0.5 md:flex" aria-label="主导航">
        <RouterLink
          v-for="link in HEADER_LINKS"
          :key="link.to"
          :to="link.to"
          :aria-current="isActive(link.to) ? 'page' : undefined"
          class="rounded-lg px-2.5 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
          :class="
            isActive(link.to)
              ? 'bg-primary/10 font-medium text-primary'
              : 'text-muted hover:bg-elevated hover:text-default'
          "
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          class="hidden items-center gap-2 rounded-lg border border-default bg-elevated/40 py-1 ps-2.5 pe-1 text-xs text-dimmed transition-colors hover:border-primary/40 hover:text-default focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none sm:flex"
          :aria-label="`搜索文档 ${shortcutKey} K`"
          @click="searchOpen = true"
        >
          <UIcon name="i-lucide-search" class="size-3.5" />
          <span class="pe-4">搜索文档</span>
          <UKbd>{{ shortcutKey }}</UKbd>
          <UKbd>K</UKbd>
        </button>

        <UButton
          class="sm:hidden"
          color="neutral"
          variant="ghost"
          size="sm"
          square
          icon="i-lucide-search"
          aria-label="搜索文档"
          @click="searchOpen = true"
        />

        <div
          class="flex items-center gap-0.5 rounded-lg border border-default bg-elevated/40 p-0.5"
          role="group"
          aria-label="文档模式"
        >
          <button
            v-for="mode in DOCS_MODES"
            :key="mode.value"
            type="button"
            class="flex items-center gap-1.5 rounded-md px-2 py-1 text-11 font-semibold transition-all focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none sm:px-2.5"
            :class="
              docsMode === mode.value
                ? 'bg-primary text-white shadow-sm shadow-primary/30'
                : 'text-dimmed hover:bg-elevated hover:text-default'
            "
            :aria-pressed="docsMode === mode.value"
            :title="`${mode.label} 模式`"
            @click="setDocsMode(mode.value)"
          >
            <FrameworkMark :mode="mode.value" />
            <span class="hidden sm:inline">{{ mode.label }}</span>
          </button>
        </div>

        <UButton
          color="neutral"
          variant="ghost"
          size="sm"
          square
          :icon="theme.isDark ? 'i-lucide-sun' : 'i-lucide-moon'"
          :aria-label="theme.isDark ? '切换到浅色模式' : '切换到深色模式'"
          @click="theme.toggleMode()"
        />

        <ThemeSettingsButton />

        <UButton
          :to="SITE.repoUrl"
          target="_blank"
          rel="noopener noreferrer"
          color="neutral"
          variant="ghost"
          size="sm"
          square
          icon="i-lucide-github"
          aria-label="在 GitHub 上查看源码"
          title="GitHub 源码"
        />

        <UButton
          to="/docs/getting-started"
          label="开始使用"
          icon="i-lucide-rocket"
          size="sm"
          class="hidden md:inline-flex"
        />

        <UButton
          class="lg:hidden"
          color="neutral"
          variant="ghost"
          size="sm"
          square
          icon="i-lucide-menu"
          aria-label="打开导航"
          @click="navOpen = true"
        />
      </div>
    </div>

    <ShellSearchPanel
      v-model:open="searchOpen"
      :groups="searchGroups"
      placeholder="搜索文档、组件与指南..."
    />

    <Drawer
      v-model:open="navOpen"
      title="文档导航"
      icon="i-lucide-book-open"
      side="left"
      size="sm"
      :show-footer="false"
    >
      <ShellNavList
        :sections="DOCS_NAV"
        :active="isActive"
        variant="drawer"
        aria-label="文档导航"
        @navigate="navOpen = false"
      />
    </Drawer>
  </header>
</template>
