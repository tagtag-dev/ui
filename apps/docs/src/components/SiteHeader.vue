<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch, useTemplateRef } from "vue";
import { useRoute, useRouter } from "vue-router";
import { BrandTile, Drawer, ShellNavList, ShellSearchPanel } from "@tagjs/ui";
import { useThemeStore } from "@tagjs/core";
import FrameworkMark from "@/components/FrameworkMark.vue";
import {
  DOCS_MODULES,
  HEADER_LINKS,
  MODULE_NAV,
  buildSearchGroups,
  moduleForPath,
} from "@/config/nav";
import type { DocsModuleKey } from "@/config/nav";
import { EXAMPLE_SITES, SITE } from "@/config/site";
import { DOCS_MODES, docsMode, setDocsMode } from "@/composables/useDocsMode";

const route = useRoute();
const router = useRouter();
const theme = useThemeStore();

const searchOpen = shallowRef(false);
const navOpen = shallowRef(false);
const announceOpen = shallowRef(true);
const headerRoot = useTemplateRef<HTMLElement | null>("headerRoot");
let headerResizeObserver: ResizeObserver | undefined;

/** 把吸顶头实际高度同步到 CSS 变量，侧栏、吸顶筛选条与锚点跳转共用同一偏移。 */
function syncHeaderHeight(): void {
  const el = headerRoot.value;
  if (!el) return;
  const height = Math.round(el.getBoundingClientRect().height);
  if (height > 0) {
    document.documentElement.style.setProperty("--docs-header-h", `${height}px`);
  }
}
const shortcutKey = shallowRef("⌘");

const searchGroups = computed(() =>
  buildSearchGroups((to) => {
    searchOpen.value = false;
    void router.push(to);
  }),
);

function isActive(to: string): boolean {
  if (to === "/") return route.path === "/";
  if (to === "/docs") return moduleForPath(route.path) === "docs";
  if (to === "/docs/components") return moduleForPath(route.path) === "components";
  if (to === "/docs/roadmap") return moduleForPath(route.path) === "roadmap";
  return route.path.startsWith(to);
}

function isCurrentPage(to: string): boolean {
  return route.path === to;
}

/** 移动端抽屉：先选模块，再显示该模块自己的菜单。 */
const drawerModule = ref<DocsModuleKey>(moduleForPath(route.path));
const drawerNav = computed(() => MODULE_NAV[drawerModule.value]);
watch(
  () => route.path,
  (path) => {
    drawerModule.value = moduleForPath(path);
    closeExamples();
  },
);

/** 顶栏 Mega Menu（对齐 voidzero.dev）：悬停即开、320ms 延迟关闭防闪断、点击切换、Esc/外点关闭。 */
const examplesOpen = shallowRef(false);
const examplesTrigger = useTemplateRef<HTMLButtonElement | null>("examplesTrigger");
let examplesCloseTimer: ReturnType<typeof setTimeout> | undefined;

function clearExamplesTimer(): void {
  if (examplesCloseTimer !== undefined) {
    clearTimeout(examplesCloseTimer);
    examplesCloseTimer = undefined;
  }
}

function openExamples(): void {
  clearExamplesTimer();
  examplesOpen.value = true;
}

function scheduleCloseExamples(): void {
  clearExamplesTimer();
  examplesCloseTimer = setTimeout(() => {
    examplesOpen.value = false;
  }, 320);
}

function closeExamples(restoreFocus = false): void {
  clearExamplesTimer();
  examplesOpen.value = false;
  if (restoreFocus) examplesTrigger.value?.focus();
}

function onDocumentPointerDown(event: PointerEvent): void {
  if (!examplesOpen.value) return;
  const target = event.target as Node | null;
  if (target && headerRoot.value && !headerRoot.value.contains(target)) {
    closeExamples();
  }
}

function onMenuKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape" && examplesOpen.value) {
    event.preventDefault();
    closeExamples(true);
  }
}

function onKeydown(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchOpen.value = !searchOpen.value;
  }
}

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
  document.addEventListener("pointerdown", onDocumentPointerDown);
  document.addEventListener("keydown", onMenuKeydown);
  if (!/Mac|iPhone|iPad|iPod/i.test(navigator.userAgent)) shortcutKey.value = "Ctrl";
  syncHeaderHeight();
  if (typeof ResizeObserver !== "undefined" && headerRoot.value) {
    headerResizeObserver = new ResizeObserver(syncHeaderHeight);
    headerResizeObserver.observe(headerRoot.value);
  }
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  document.removeEventListener("pointerdown", onDocumentPointerDown);
  document.removeEventListener("keydown", onMenuKeydown);
  clearExamplesTimer();
  headerResizeObserver?.disconnect();
});
</script>

<template>
  <!-- 公告通知条放在吸顶容器之外：处于普通文档流，向下滚动时自然滚走。 -->
  <div v-if="announceOpen" class="vz-dark announce-bar hidden md:block">
    <div class="vz-wrap flex h-10 items-center justify-between gap-4 px-4">
      <RouterLink to="/docs/changelog" class="announce-link group flex min-w-0 items-center gap-3">
        <span class="announce-badge vz-mono">NEW</span>
        <span class="vz-mono truncate text-xs tracking-wide">
          TAGTAG FRAMEWORK {{ SITE.version }} · 同一套组件驱动 VUE 3 与 NUXT 4
        </span>
        <span class="announce-arrow vz-mono" aria-hidden="true">→</span>
      </RouterLink>
      <button
        type="button"
        class="announce-close grid size-7 place-items-center rounded-none"
        aria-label="关闭公告"
        @click="announceOpen = false"
      >
        <UIcon name="i-lucide-x" class="size-3.5" />
      </button>
    </div>
  </div>

  <!-- 只有主导航吸顶，桌面与移动端高度均为 64px。 -->
  <div ref="headerRoot" class="docs-site-header sticky top-0">
    <header class="site-header">
      <div class="vz-wrap flex h-16 items-center gap-4 px-4 sm:px-6">
        <RouterLink
          to="/"
          class="group flex shrink-0 items-center gap-2.5"
          aria-label="TAGTAG UI 首页"
        >
          <BrandTile size="sm" :lift="false" />
          <span class="flex items-baseline gap-1.5">
            <span class="text-base font-bold tracking-[-0.04em] text-highlighted">TAGTAG</span>
            <span class="vz-mono text-xs font-medium text-muted">UI</span>
          </span>
          <span
            class="vz-mono hidden rounded-none border border-default px-1.5 py-0.5 text-10 font-medium text-muted sm:inline-flex"
          >
            {{ SITE.version }}
          </span>
        </RouterLink>

        <nav class="ml-4 hidden items-center gap-1 whitespace-nowrap lg:flex" aria-label="主导航">
          <RouterLink
            v-for="link in HEADER_LINKS.slice(1)"
            :key="link.to"
            :to="link.to"
            :aria-current="isActive(link.to) ? 'page' : undefined"
            class="relative rounded-none px-3 py-1.5 text-sm transition-colors duration-normal"
            :class="
              isActive(link.to)
                ? 'font-semibold text-highlighted'
                : 'font-medium text-muted hover:text-highlighted'
            "
          >
            {{ link.label }}
            <span
              v-if="isActive(link.to)"
              aria-hidden="true"
              class="bg-primary absolute inset-x-3 -bottom-4 h-0.5"
            />
          </RouterLink>

          <button
            ref="examplesTrigger"
            type="button"
            class="inline-flex items-center gap-1 rounded-none px-3 py-1.5 text-sm font-medium transition-colors duration-normal"
            :class="examplesOpen ? 'text-highlighted' : 'text-muted hover:text-highlighted'"
            aria-label="在线示例"
            aria-haspopup="true"
            aria-controls="header-megamenu-examples"
            :aria-expanded="examplesOpen"
            @pointerenter="openExamples"
            @mouseleave="scheduleCloseExamples"
            @click="openExamples"
          >
            示例
            <UIcon
              name="i-lucide-chevron-down"
              class="size-3 transition-transform duration-normal"
              :class="examplesOpen ? 'rotate-180' : ''"
              aria-hidden="true"
            />
          </button>
        </nav>

        <div class="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            class="mr-1 hidden items-center gap-2 rounded-none border border-default bg-elevated/40 py-1.5 ps-2.5 pe-1.5 text-xs text-muted transition-colors duration-fast hover:border-primary/40 hover:text-highlighted xl:flex"
            :aria-label="`搜索文档 ${shortcutKey} K`"
            @click="searchOpen = true"
          >
            <UIcon name="i-lucide-search" class="size-3.5" />
            <span class="pe-3">搜索文档</span>
            <span class="flex items-center gap-0.5">
              <UKbd class="rounded-sm">{{ shortcutKey }}</UKbd>
              <UKbd class="rounded-sm">K</UKbd>
            </span>
          </button>

          <UButton
            class="xl:hidden"
            color="neutral"
            variant="ghost"
            size="sm"
            square
            icon="i-lucide-search"
            aria-label="搜索文档"
            @click="searchOpen = true"
          />

          <div
            class="flex items-center gap-0.5 rounded-none border border-default bg-elevated/40 p-0.5"
            role="group"
            aria-label="文档模式"
          >
            <button
              v-for="mode in DOCS_MODES"
              :key="mode.value"
              type="button"
              class="flex items-center gap-1.5 rounded-none px-2 py-1 text-12 font-medium transition-colors duration-fast sm:px-2.5"
              :class="
                docsMode === mode.value
                  ? 'bg-primary text-inverted'
                  : 'text-dimmed hover:text-default'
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
            class="hidden md:inline-flex"
          />

          <RouterLink
            to="/docs/getting-started"
            class="vz-btn vz-btn-primary hidden lg:inline-flex"
          >
            开始使用
            <UIcon name="i-lucide-arrow-up-right" class="size-3.5" />
          </RouterLink>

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
        title="站点导航"
        icon="i-lucide-book-open"
        side="left"
        size="sm"
        :ui="{
          container: 'overflow-hidden',
          body: 'min-h-0 overflow-y-auto',
          footer: 'shrink-0 border-t border-default pt-3',
        }"
      >
        <template #header-actions>
          <UButton
            color="neutral"
            variant="ghost"
            size="sm"
            square
            icon="i-lucide-x"
            aria-label="关闭导航"
            data-vaul-no-drag
            @pointerdown.stop
            @click.stop="navOpen = false"
          />
        </template>

        <div class="px-3 pb-2">
          <div
            class="grid grid-cols-3 gap-1 rounded-none border border-default bg-elevated/40 p-1"
            role="group"
            aria-label="导航模块"
          >
            <button
              v-for="mod in DOCS_MODULES"
              :key="mod.key"
              type="button"
              class="flex items-center justify-center gap-1.5 rounded-none px-2 py-2 text-xs font-medium transition-colors duration-fast"
              :class="
                drawerModule === mod.key
                  ? 'bg-primary text-inverted'
                  : 'text-muted hover:bg-muted/60 hover:text-highlighted'
              "
              :aria-pressed="drawerModule === mod.key"
              @click="drawerModule = mod.key"
            >
              <UIcon :name="mod.icon" class="size-3.5 shrink-0" />
              <span>{{ mod.label }}</span>
            </button>
          </div>
        </div>

        <ShellNavList
          :key="drawerModule"
          :sections="drawerNav"
          :active="isCurrentPage"
          variant="drawer"
          :aria-label="`${DOCS_MODULES.find((m) => m.key === drawerModule)?.label}菜单`"
          @navigate="navOpen = false"
        />

        <template #footer>
          <div class="w-full">
            <div class="flex items-center justify-between gap-2">
              <p class="vz-label">Live examples</p>
              <a
                :href="SITE.repoUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 rounded-none text-11 font-medium text-muted transition-colors hover:text-primary"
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
                class="flex flex-col gap-1 rounded-none border border-default bg-elevated/40 px-2.5 py-2 transition-colors hover:border-primary/40"
              >
                <span class="flex items-center gap-1.5 text-xs font-medium text-highlighted">
                  <UIcon :name="site.icon" class="size-3.5 shrink-0 text-primary" />
                  <span class="truncate">{{ site.label }}</span>
                </span>
                <span class="vz-mono truncate text-11 text-dimmed">{{ site.host }}</span>
              </a>
            </div>
          </div>
        </template>
      </Drawer>
    </header>

    <!-- 与 voidzero.dev 一致的 Mega Menu：全宽细线面板 + 分组标签栏 + 悬停反色网格卡片。 -->
    <Transition name="megamenu">
      <div
        v-show="examplesOpen"
        id="header-megamenu-examples"
        role="region"
        aria-label="在线示例菜单"
        class="megamenu-outer hidden lg:block"
        @pointerenter="openExamples"
        @mouseleave="scheduleCloseExamples"
      >
        <div class="vz-wrap vz-ticks megamenu-panel">
          <div class="megamenu-head flex h-12 items-center justify-between px-5">
            <p class="vz-mono text-xs font-medium uppercase tracking-widest text-muted">
              Live examples //
            </p>
            <span class="vz-mono text-11 text-dimmed">VUE 3 · NUXT 4</span>
          </div>
          <div class="megamenu-grid">
            <a
              v-for="site in EXAMPLE_SITES"
              :key="site.key"
              :href="site.url"
              target="_blank"
              rel="noopener noreferrer"
              class="megamenu-card group relative block p-6"
              @click="closeExamples()"
            >
              <UIcon
                name="i-lucide-arrow-up-right"
                class="megamenu-card-arrow absolute right-5 top-5 size-3.5 transition-colors duration-fast"
                aria-hidden="true"
              />
              <span
                class="megamenu-card-icon mb-6 grid size-8 place-items-center rounded-md"
                aria-hidden="true"
              >
                <UIcon :name="site.icon" class="size-4" />
              </span>
              <h3 class="megamenu-card-title mb-1 text-lg font-medium">{{ site.label }}</h3>
              <p class="megamenu-card-desc text-sm text-pretty">{{ site.description }}</p>
            </a>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.docs-site-header {
  z-index: var(--z-docs-header, 50);
}

.site-header :deep(button[data-slot="base"]),
.site-header :deep(a[data-slot="base"]) {
  border-radius: 0;
}

.site-header {
  border-bottom: 1px solid var(--vz-line);
  background-color: color-mix(in srgb, var(--vz-bg) 88%, transparent);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.announce-link {
  color: var(--vz-ink);
}

.announce-badge {
  border: 1px solid rgb(255 255 255 / 0.24);
  padding: 0.0625rem 0.375rem;
  font-size: 0.625rem;
  line-height: 0.875rem;
  letter-spacing: 0.12em;
  color: var(--vz-ink);
}

.announce-arrow {
  display: inline-grid;
  place-items: center;
  width: 1.25rem;
  height: 1.25rem;
  border: 1px solid rgb(255 255 255 / 0.24);
  border-radius: var(--radius-sm);
  background: #08060d;
  transition: transform var(--duration-normal) var(--ease-out-expo);
}

.announce-link:hover .announce-arrow {
  transform: translateX(3px);
}

.announce-close {
  color: var(--vz-dimmed);
  transition: color var(--duration-fast) var(--ease-out-expo);
}

.announce-close:hover {
  color: var(--vz-ink);
}

/* ---- VoidZero Mega Menu ---- */
.megamenu-outer {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 10;
  pointer-events: none;
}

.megamenu-panel {
  pointer-events: auto;
  border-top: 1px solid var(--vz-line);
  border-bottom: 1px solid var(--vz-line);
  background-color: var(--vz-bg);
  color: var(--vz-ink);
  animation: mm-shadow-in 0.3s var(--ease-out-expo) forwards;
}

.megamenu-head {
  border-bottom: 1px solid var(--vz-line);
}

.megamenu-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.megamenu-card {
  --mm-hover-bg: #16130e;
  --mm-hover-title: #ffffff;
  --mm-hover-desc: rgb(255 255 255 / 0.66);
  --mm-hover-arrow: #e5c158;
  border-right: 1px solid var(--vz-line);
  transition: background-color 100ms ease;
}

.megamenu-card:last-child {
  border-right: 0;
}

.megamenu-card-title {
  color: var(--vz-ink);
  transition: color 100ms ease;
}

.megamenu-card-desc {
  color: var(--vz-muted);
  transition: color 100ms ease;
}

.megamenu-card-arrow {
  color: var(--vz-ink);
}

.megamenu-card-icon {
  background-color: #141311;
  color: #e5c158;
}

.megamenu-card:hover,
.megamenu-card:focus-visible {
  background-color: var(--mm-hover-bg);
  outline: none;
}

.megamenu-card:hover .megamenu-card-title,
.megamenu-card:focus-visible .megamenu-card-title {
  color: var(--mm-hover-title);
}

.megamenu-card:hover .megamenu-card-desc,
.megamenu-card:focus-visible .megamenu-card-desc {
  color: var(--mm-hover-desc);
}

.megamenu-card:hover .megamenu-card-arrow,
.megamenu-card:focus-visible .megamenu-card-arrow {
  color: var(--mm-hover-arrow);
}

.dark .megamenu-card {
  --mm-hover-bg: #faf8f3;
  --mm-hover-title: #141311;
  --mm-hover-desc: rgb(20 19 17 / 0.68);
  --mm-hover-arrow: #946610;
}

.dark .megamenu-card-arrow {
  color: var(--vz-ink);
}

.dark .megamenu-card-icon {
  background-color: #e5c158;
  color: #141311;
}

@keyframes mm-shadow-in {
  from {
    box-shadow:
      0 25px 50px -20px rgb(50 50 93 / 0.12),
      0 15px 30px -30px rgb(0 0 0 / 0.15);
  }
  to {
    box-shadow:
      0 50px 100px -20px rgb(50 50 93 / 0.25),
      0 30px 60px -30px rgb(0 0 0 / 0.28);
  }
}

.dark .megamenu-panel {
  animation-name: mm-shadow-in-dark;
}

@keyframes mm-shadow-in-dark {
  from {
    box-shadow:
      0 25px 50px -20px rgb(0 0 0 / 0.35),
      0 15px 30px -30px rgb(0 0 0 / 0.3);
  }
  to {
    box-shadow:
      0 50px 100px -20px rgb(0 0 0 / 0.65),
      0 30px 60px -30px rgb(0 0 0 / 0.55);
  }
}

.megamenu-enter-active {
  transition:
    opacity 0.2s cubic-bezier(0, 0, 0.2, 1),
    transform 0.2s cubic-bezier(0, 0, 0.2, 1);
}

.megamenu-leave-active {
  transition:
    opacity 0.15s var(--ease-out-expo),
    transform 0.15s var(--ease-out-expo);
}

.megamenu-enter-from,
.megamenu-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (prefers-reduced-motion: reduce) {
  .megamenu-enter-active,
  .megamenu-leave-active {
    transition: none;
  }
}
</style>
