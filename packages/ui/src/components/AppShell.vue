<script setup lang="ts">
/**
 * 统一外壳骨架：门户壳与后台壳共用同一份「移动顶栏 + 侧栏 + 抽屉 + 桌面顶栏 +
 * 内容区 + 页脚 + 搜索面板」。
 *
 * <p>两套布局退化为「配置」：
 * - 后台 = 侧栏参与 flex 行（contained 滚动）+ 面包屑 + 跨壳入口；
 * - 门户侧栏 = 侧栏 fixed 定位、内容用变量让位（document 滚动）；
 * - 门户顶栏 = 无侧栏、横向导航 + 顶栏用户菜单。
 *
 * <p>各视觉区块拆到 `shell/` 子组件，本文件只保留布局状态与组合。
 */
import { computed, onBeforeUnmount, onMounted, ref, useSlots, useTemplateRef, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { routeLoading, useMenuStore, useShellSidebar, useTagTabsStore } from "@tagjs/core";
import { useShellScroll } from "../composables/useShellScroll";
import type {
  LauncherConfig,
  ShellSearchConfig,
  ShellSidebarConfig,
  ShellUserConfig,
  TagTagLinkTarget,
} from "../types";
import RouteTransition from "./RouteTransition.vue";
import ShellFooter from "./ShellFooter.vue";
import { uiConfig } from "../config";
import ShellSearchPanel from "./ShellSearchPanel.vue";
import ShellDesktopSidebarHeader from "./shell/ShellDesktopSidebarHeader.vue";
import ShellDesktopTopNav from "./shell/ShellDesktopTopNav.vue";
import ShellDrawerContent from "./shell/ShellDrawerContent.vue";
import ShellMobileHeader from "./shell/ShellMobileHeader.vue";
import ShellSidebar from "./shell/ShellSidebar.vue";
import type {
  ShellBrand,
  ShellBreadcrumb,
  ShellLauncherBind,
  ShellNav,
  ShellTopNav,
} from "./shell/shell-types";

const props = withDefaults(
  defineProps<{
    /** contained：整屏固定、内容区独立滚动（后台）；document：文档流、窗口滚动（门户）。 */
    scroll: "contained" | "document";
    brand: ShellBrand;
    nav: ShellNav;
    sidebar?: ShellSidebarConfig;
    showSidebar?: boolean;
    tabsScope: "admin" | "portal";
    pageTitle: string;
    mobileSubtitle?: string;
    launcher: LauncherConfig;
    user: ShellUserConfig;
    search: ShellSearchConfig;
    breadcrumb?: ShellBreadcrumb;
    backTarget?: string;
    crossLink?: TagTagLinkTarget;
    topNav?: ShellTopNav;
    glow?: "always" | "unless-flush";
    contentMaxWidth?: boolean;
    footer?: { left: string; right: string };
  }>(),
  {
    sidebar: undefined,
    showSidebar: true,
    mobileSubtitle: "",
    breadcrumb: undefined,
    backTarget: undefined,
    crossLink: undefined,
    topNav: undefined,
    glow: "always",
    contentMaxWidth: false,
    footer: undefined,
  },
);

defineSlots<{
  /** 默认插槽：外部框架（如 Nuxt `<NuxtPage>`）自带路由出口时，用它替代内置 `RouteTransition`。 */
  default?: () => unknown;
  "mobile-brand"?: () => unknown;
  "drawer-brand"?: () => unknown;
  "drawer-extras"?: () => unknown;
  "header-actions"?: () => unknown;
  "header-user"?: () => unknown;
}>();

const slots = useSlots();
/** 外部注入页面内容（Nuxt / 自定义路由）时，不再渲染内置 `RouteTransition`。 */
const hasPageSlot = computed(() => Boolean(slots.default));

const tabs = useTagTabsStore();
const menu = useMenuStore();
const route = useRoute();
const router = useRouter();

/** 优先按菜单里的页面缓存配置判定；未配置时沿用路由 meta.keepAlive。 */
function pageKeepAlive(path: string): boolean {
  const resolved = router.resolve(path);
  const configured = (
    props.tabsScope === "portal" ? menu.portalKeepAlive : menu.adminKeepAlive
  ).get(resolved.path);
  if (configured !== undefined) return configured;
  return resolved.meta.keepAlive === true;
}

const fallbackSidebar: ShellSidebarConfig = {
  widthKey: "tagtag-shell-noop-width",
  collapsedKey: "tagtag-shell-noop-collapsed",
  defaultWidth: 240,
  minWidth: 220,
  maxWidth: 380,
};

const sidebarCfg = computed(() => props.sidebar ?? fallbackSidebar);
const footerCfg = computed(
  () => props.footer ?? { left: "TagTag Framework", right: uiConfig.shell.footerTagline },
);
const hasSidebar = computed(() => props.showSidebar !== false && Boolean(props.sidebar));
const sidebarFixed = computed(() => props.sidebar?.position === "fixed");
const showTopNav = computed(() => Boolean(props.topNav));

const {
  collapsed: sidebarCollapsed,
  toggleCollapsed,
  width: sidebarWidth,
  widthPx: sidebarWidthPx,
  resizing: sidebarResizing,
  onResizeStart: onSidebarResizeStart,
  onResizeKey: onSidebarResizeKey,
  resetWidth: resetSidebarWidth,
} = useShellSidebar({
  widthKey: () => sidebarCfg.value.widthKey,
  collapsedKey: () => sidebarCfg.value.collapsedKey,
  defaultWidth: () => sidebarCfg.value.defaultWidth,
  minWidth: () => sidebarCfg.value.minWidth,
  maxWidth: () => sidebarCfg.value.maxWidth,
});

const sidebarMinWidth = computed(() => props.sidebar?.minWidth ?? fallbackSidebar.minWidth);
const sidebarMaxWidth = computed(() => props.sidebar?.maxWidth ?? fallbackSidebar.maxWidth);

const mobileMenuOpen = ref(false);
const desktopLauncherOpen = ref(false);
const searchOpen = ref(false);

function closeOverlays(): void {
  mobileMenuOpen.value = false;
  desktopLauncherOpen.value = false;
}

function selectApp(key: string): void {
  closeOverlays();
  props.launcher.onSelect(key);
}

function openSearchFromDrawer(): void {
  searchOpen.value = true;
  mobileMenuOpen.value = false;
}

function goCrossLink(): void {
  if (props.crossLink) void router.push(props.crossLink.to);
}

function goBack(): void {
  if (props.backTarget) void router.push(props.backTarget);
}

const activeApp = computed(() =>
  props.launcher.apps.find((app) => app.key === props.launcher.activeKey),
);

/** 启动器在多处复用同一份数据，统一成可 `v-bind` 的对象，避免逐处重复。 */
const launcherProps = computed<ShellLauncherBind>(() => ({
  apps: props.launcher.apps,
  activeKey: props.launcher.activeKey,
  recentApps: props.launcher.recentApps,
  browseApps: props.launcher.browseApps,
  loading: props.launcher.loading,
  switchTo: props.launcher.switchTo,
}));

const routeFlush = computed(() => route.meta.flush === true);
const flush = ref(routeFlush.value);
function syncFlushLayout(): void {
  flush.value = routeFlush.value;
}

// 外部注入页面内容时没有内置 RouteTransition 的入场钩子，直接跟随路由 meta 同步。
watch(routeFlush, (value) => {
  if (hasPageSlot.value) flush.value = value;
});

const glowVisible = computed(() => props.glow === "always" || !flush.value);

const sectionEl = useTemplateRef<HTMLElement>("sectionEl");

const { pageReloadKey, handleAfterEnter, refreshCurrentPage, atTop } = useShellScroll({
  scroll: () => props.scroll,
  route,
  router,
  tabs,
  tabsScope: () => props.tabsScope,
  hasPageSlot,
  sectionEl,
  keepAliveOf: pageKeepAlive,
});

function onGlobalShortcut(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchOpen.value = true;
  }
}

onMounted(() => {
  window.addEventListener("keydown", onGlobalShortcut);
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onGlobalShortcut);
});

/**
 * 顶栏「贴合」态：与画布同底，只保留一道细分隔线（无投影）。
 * 文档流外壳（门户）仅在页面顶部贴合，滚动后转为玻璃底；
 * 独立滚动外壳（后台）内容不经过顶栏，恒为贴合态。
 */
const headerMerged = computed(() => props.scroll === "contained" || atTop.value);

const shellMainStyle = computed(() => ({
  "--shell-sidebar-w": hasSidebar.value && sidebarFixed.value ? sidebarWidth.value : "0px",
}));

defineExpose({
  openLauncher: () => {
    desktopLauncherOpen.value = true;
  },
});
</script>

<template>
  <div
    :class="
      scroll === 'contained' ? 'flex h-dvh flex-col bg-canvas lg:flex-row' : 'min-h-dvh bg-canvas'
    "
  >
    <ShellMobileHeader
      :brand="brand"
      :subtitle="mobileSubtitle"
      :merged="headerMerged"
      @search="searchOpen = true"
      @menu="mobileMenuOpen = true"
    >
      <template v-if="$slots['mobile-brand']" #mobile-brand>
        <slot name="mobile-brand" />
      </template>
    </ShellMobileHeader>

    <ShellSidebar
      v-if="hasSidebar"
      :brand="brand"
      :nav="nav"
      :user="user"
      :collapsed="sidebarCollapsed"
      :width="sidebarWidth"
      :width-px="sidebarWidthPx"
      :min-width="sidebarMinWidth"
      :max-width="sidebarMaxWidth"
      :resizing="sidebarResizing"
      :fixed="sidebarFixed"
      @resize-start="onSidebarResizeStart"
      @resize-key="onSidebarResizeKey"
      @reset="resetSidebarWidth"
    />

    <!-- 移动端抽屉 -->
    <USlideover v-model:open="mobileMenuOpen" side="left" :ui="{ content: 'w-72 max-w-[85%]' }">
      <template #content>
        <ShellDrawerContent
          :brand="brand"
          :nav="nav"
          :user="user"
          :launcher="launcherProps"
          :active-app="activeApp"
          :sidebar="sidebarCfg"
          :tabs-scope="tabsScope"
          @close="mobileMenuOpen = false"
          @search="openSearchFromDrawer"
          @select-app="selectApp"
        >
          <template v-if="$slots['drawer-brand']" #drawer-brand>
            <slot name="drawer-brand" />
          </template>
          <template v-if="$slots['drawer-extras']" #drawer-extras>
            <slot name="drawer-extras" />
          </template>
        </ShellDrawerContent>
      </template>
    </USlideover>

    <!-- 主区 -->
    <div
      :class="
        scroll === 'contained'
          ? 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden'
          : 'flex min-h-dvh flex-col lg:pl-(--shell-sidebar-w)'
      "
      :style="shellMainStyle"
    >
      <ShellDesktopTopNav
        v-if="showTopNav"
        v-model:launcher-open="desktopLauncherOpen"
        :brand="brand"
        :nav-label="nav.label"
        :top-nav="topNav"
        :page-title="pageTitle"
        :flush="flush"
        :content-max-width="contentMaxWidth"
        :merged="headerMerged"
        :launcher-props="launcherProps"
        :cross-link="crossLink"
        :tabs-scope="tabsScope"
        @select-app="selectApp"
        @cross-link="goCrossLink"
        @search="searchOpen = true"
      >
        <template v-if="$slots['header-actions']" #header-actions>
          <slot name="header-actions" />
        </template>
        <template v-if="$slots['header-user']" #header-user>
          <slot name="header-user" />
        </template>
      </ShellDesktopTopNav>

      <ShellDesktopSidebarHeader
        v-else
        v-model:launcher-open="desktopLauncherOpen"
        :collapsed="sidebarCollapsed"
        :back-target="backTarget"
        :launcher-props="launcherProps"
        :active-app="activeApp"
        :breadcrumb="breadcrumb"
        :tabs-scope="tabsScope"
        :page-title="pageTitle"
        :merged="headerMerged"
        :cross-link="crossLink"
        :sidebar="sidebarCfg"
        :bar-visible="tabs.barVisibleOf(tabsScope)"
        @toggle-collapsed="toggleCollapsed"
        @back="goBack"
        @select-app="selectApp"
        @refresh="refreshCurrentPage"
        @search="searchOpen = true"
        @cross-link="goCrossLink"
      >
        <template v-if="$slots['header-actions']" #header-actions>
          <slot name="header-actions" />
        </template>
      </ShellDesktopSidebarHeader>

      <!-- 路由切换进度条 -->
      <UProgress
        v-if="routeLoading"
        indeterminate
        size="xs"
        class="fixed inset-x-0 top-0 z-50 h-0.5 rounded-none"
        :ui="{ root: 'bg-transparent' }"
      />

      <!-- 内容区：contained（独立滚动） -->
      <section
        v-if="scroll === 'contained'"
        ref="sectionEl"
        class="flex-1 overflow-auto"
        :class="flush ? '' : 'px-4 pb-6 pt-3 sm:px-6'"
      >
        <div class="relative flex min-h-full flex-col">
          <div
            v-if="glowVisible"
            aria-hidden="true"
            class="page-glow pointer-events-none absolute inset-x-0 -top-4 h-56 sm:-top-5"
          />
          <div class="relative flex-1">
            <slot v-if="hasPageSlot" />
            <RouteTransition
              v-else
              :reload-key="pageReloadKey"
              :scope="tabsScope"
              @before-enter="syncFlushLayout"
              @after-enter="handleAfterEnter"
            />
          </div>
          <div class="mt-auto" aria-hidden="true" />
          <footer
            class="mt-6 -mx-4 -mb-6 hidden items-center justify-between border-t border-default/60 px-4 py-4 text-11 text-dimmed sm:-mx-6 sm:px-6 lg:flex"
          >
            <ShellFooter :left="footerCfg.left" :right="footerCfg.right" />
          </footer>
        </div>
      </section>

      <!-- 内容区：document（窗口滚动） -->
      <template v-else>
        <main class="w-full flex-1" :class="flush ? '' : 'px-4 pb-6 pt-3 sm:px-6'">
          <div
            class="relative w-full"
            :class="contentMaxWidth && !flush ? 'mx-auto max-w-[1600px]' : ''"
          >
            <div
              v-if="glowVisible"
              aria-hidden="true"
              class="page-glow pointer-events-none absolute inset-x-0 -top-4 h-56 sm:-top-5"
            />
            <slot v-if="hasPageSlot" />
            <RouteTransition
              v-else
              :reload-key="pageReloadKey"
              :scope="tabsScope"
              @before-enter="syncFlushLayout"
              @after-enter="handleAfterEnter"
            />
          </div>
        </main>
        <footer
          v-if="!flush"
          class="hidden items-center justify-between border-t border-default/60 px-4 py-3 text-11 text-dimmed sm:px-6 lg:flex"
        >
          <ShellFooter :left="footerCfg.left" :right="footerCfg.right" />
        </footer>
      </template>
    </div>

    <ShellSearchPanel
      v-model:open="searchOpen"
      :groups="search.groups"
      :placeholder="search.placeholder"
    />
  </div>
</template>
