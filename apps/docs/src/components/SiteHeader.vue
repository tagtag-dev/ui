<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { BrandTile, Drawer, ShellNavList, ShellSearchPanel, ThemeSettingsButton } from "@tagjs/ui";
import FrameworkMark from "@/components/FrameworkMark.vue";
import { useThemeStore } from "@tagjs/core";
import { HEADER_LINKS, DOCS_NAV, buildSearchGroups } from "@/config/nav";
import { EXAMPLE_SITES, SITE } from "@/config/site";
import { DOCS_MODES, docsMode, setDocsMode } from "@/composables/useDocsMode";

const route = useRoute();
const router = useRouter();
const theme = useThemeStore();

const searchOpen = ref(false);
const navOpen = ref(false);
const scrolled = ref(false);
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

function onScroll(): void {
  scrolled.value = window.scrollY > 8;
}

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (!/Mac|iPhone|iPad|iPod/i.test(navigator.userAgent)) shortcutKey.value = "Ctrl";
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  window.removeEventListener("scroll", onScroll);
});
</script>

<template>
  <header class="sticky top-0 z-40 px-3 pt-3 sm:px-4">
    <div
      class="mx-auto flex h-16 w-full max-w-[1500px] items-center gap-2 rounded-2xl px-3 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 sm:px-4"
      :class="
        scrolled
          ? 'border border-default/70 bg-default/80 shadow-lg shadow-black/5 backdrop-blur-xl supports-[backdrop-filter]:bg-default/70'
          : 'border border-transparent bg-transparent'
      "
    >
      <RouterLink
        to="/"
        class="group flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
      >
        <span class="sr-only">TAGTAG UI 首页</span>
        <BrandTile />
        <span class="hidden items-baseline gap-1.5 sm:flex">
          <span class="text-sm font-semibold tracking-tight text-highlighted">TAGTAG</span>
          <span class="text-sm font-medium text-muted">UI</span>
        </span>
        <UBadge color="primary" variant="subtle" size="xs" class="hidden lg:inline-flex">
          {{ SITE.version }}
        </UBadge>
      </RouterLink>

      <nav class="ml-4 hidden items-center gap-0.5 whitespace-nowrap lg:flex" aria-label="主导航">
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

        <UPopover :content="{ align: 'start', side: 'bottom', sideOffset: 8 }">
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm text-muted transition-colors hover:bg-elevated hover:text-default focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
            aria-label="在线示例"
          >
            示例
            <UIcon name="i-lucide-chevron-down" class="size-3.5 text-dimmed" />
          </button>

          <template #content>
            <div class="w-72 p-1.5">
              <p
                class="px-2.5 pt-1 pb-1.5 text-10 font-semibold tracking-[0.18em] text-dimmed uppercase"
              >
                在线示例
              </p>
              <a
                v-for="site in EXAMPLE_SITES"
                :key="site.key"
                :href="site.url"
                target="_blank"
                rel="noopener noreferrer"
                class="group flex items-start gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-elevated/70 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
              >
                <span
                  class="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15"
                >
                  <UIcon :name="site.icon" class="size-4" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block text-sm font-medium text-highlighted">{{ site.label }}</span>
                  <span class="block truncate text-xs text-muted">{{ site.host }}</span>
                </span>
                <UIcon
                  name="i-lucide-arrow-up-right"
                  class="mt-1 size-3.5 shrink-0 text-dimmed transition-colors group-hover:text-primary"
                />
              </a>
            </div>
          </template>
        </UPopover>
      </nav>

      <div class="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          class="hidden items-center gap-2 rounded-lg border border-default bg-elevated/40 py-1 ps-2.5 pe-1 text-xs text-dimmed transition-colors hover:border-primary/40 hover:text-default focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none lg:flex"
          :aria-label="`搜索文档 ${shortcutKey} K`"
          @click="searchOpen = true"
        >
          <UIcon name="i-lucide-search" class="size-3.5" />
          <span class="pe-4">搜索文档</span>
          <UKbd>{{ shortcutKey }}</UKbd>
          <UKbd>K</UKbd>
        </button>

        <UButton
          class="lg:hidden"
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
          class="hidden sm:inline-flex"
        />

        <UButton
          to="/docs/getting-started"
          label="开始使用"
          icon="i-lucide-rocket"
          size="sm"
          class="hidden xl:inline-flex"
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
      :ui="{ body: 'min-h-0' }"
    >
      <ShellNavList
        :sections="DOCS_NAV"
        :active="isActive"
        variant="drawer"
        aria-label="文档导航"
        @navigate="navOpen = false"
      />

      <template #footer>
        <div class="w-full">
          <div class="flex items-center justify-between gap-2">
            <p class="text-10 font-semibold tracking-[0.18em] text-dimmed uppercase">在线示例</p>
            <a
              :href="SITE.repoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 rounded text-10 font-medium text-muted transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
            >
              <UIcon name="i-lucide-github" class="size-3" />
              GitHub
              <UIcon name="i-lucide-arrow-up-right" class="size-3" />
            </a>
          </div>
          <div class="mt-2 grid grid-cols-2 gap-2">
            <a
              v-for="site in EXAMPLE_SITES"
              :key="site.key"
              :href="site.url"
              target="_blank"
              rel="noopener noreferrer"
              class="flex flex-col gap-1 rounded-lg border border-default bg-elevated/40 px-2.5 py-2 transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
            >
              <span class="flex items-center gap-1.5 text-xs font-medium text-highlighted">
                <UIcon :name="site.icon" class="size-3.5 shrink-0 text-primary" />
                <span class="truncate">{{ site.label }}</span>
              </span>
              <span class="truncate text-10 text-dimmed">{{ site.host }}</span>
            </a>
          </div>
        </div>
      </template>
    </Drawer>
  </header>
</template>
