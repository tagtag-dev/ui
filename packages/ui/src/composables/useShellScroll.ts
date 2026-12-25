import { nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from "vue";
import type { RouteLocationNormalizedLoaded, Router } from "vue-router";

interface TabsSource {
  tabsOf(scope: "admin" | "portal"): Array<{ path: string }>;
}

/**
 * 外壳滚动状态：缓存页滚动位置记忆、切页回顶与门户顶栏贴合检测。
 *
 * <p>从 `AppShell.vue` 拆出，组件只保留布局与交互事件绑定。
 */
export function useShellScroll(options: {
  scroll: () => "contained" | "document";
  route: RouteLocationNormalizedLoaded;
  router: Router;
  tabs: TabsSource;
  tabsScope: () => "admin" | "portal";
  hasPageSlot: Ref<boolean>;
  /** 外部通过 `useTemplateRef` 提供的滚动容器，缺省内部自建。 */
  sectionEl?: Readonly<Ref<HTMLElement | null>>;
  /** 页面是否启用缓存；缺省读取路由 meta.keepAlive。 */
  keepAliveOf?: (path: string) => boolean;
}) {
  const { route, router } = options;
  const sectionEl = options.sectionEl ?? ref<HTMLElement | null>(null);

  /** 缓存页的滚动位置记忆：路径 -> scrollTop。标签关闭时清理。 */
  const scrollMemory = new Map<string, number>();

  function scrollSection(): HTMLElement | null {
    return sectionEl.value;
  }

  function readScrollTop(): number {
    if (options.scroll() === "document") return window.scrollY;
    return scrollSection()?.scrollTop ?? 0;
  }

  function writeScrollTop(top: number): void {
    if (options.scroll() === "document") {
      if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
        window.scrollTo(0, top);
      }
      return;
    }
    const section = scrollSection();
    if (section) section.scrollTop = top;
    else if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo(0, top);
    }
  }

  function scrollToTop(): void {
    void nextTick(() => writeScrollTop(0));
  }

  function keepAliveOf(path: string): boolean {
    if (options.keepAliveOf) return options.keepAliveOf(path);
    return router.resolve(path).meta.keepAlive === true;
  }

  // 离开缓存页时记住滚动位置（此刻 DOM 仍停留在旧页面）。
  watch(
    () => route.fullPath,
    (to, from) => {
      if (from && from !== to && keepAliveOf(from)) {
        scrollMemory.set(from, readScrollTop());
      }
    },
  );

  // 关闭标签后丢弃其滚动记忆，重开时从头开始。
  watch(
    () => options.tabs.tabsOf(options.tabsScope()).map((tab) => tab.path),
    (paths) => {
      const alive = new Set(paths);
      for (const path of scrollMemory.keys()) {
        if (!alive.has(path)) scrollMemory.delete(path);
      }
    },
  );

  /** 入场结束后：缓存页恢复滚动位置，其余页面回到顶部。 */
  function handleAfterEnter(): void {
    if (keepAliveOf(route.fullPath)) {
      const saved = scrollMemory.get(route.fullPath);
      if (saved !== undefined) {
        writeScrollTop(saved);
        return;
      }
    }
    scrollToTop();
  }

  const pageReloadKey = ref(0);
  function refreshCurrentPage(): void {
    scrollMemory.delete(route.fullPath);
    pageReloadKey.value++;
    scrollToTop();
  }

  // 外部注入页面内容时，内置 `RouteTransition` 的入场钩子不生效，这里补上切页回到顶部。
  watch(
    () => route.fullPath,
    () => {
      if (options.hasPageSlot.value) scrollToTop();
    },
  );

  /** 文档流外壳（门户）是否已离开顶部：决定顶栏要不要浮起分隔。 */
  const atTop = ref(true);
  function syncScrollState(): void {
    atTop.value = window.scrollY <= 4;
  }

  let scrollListening = false;
  function setScrollListening(enabled: boolean): void {
    if (enabled === scrollListening) return;
    scrollListening = enabled;
    if (enabled) {
      window.addEventListener("scroll", syncScrollState, { passive: true });
      syncScrollState();
    } else {
      window.removeEventListener("scroll", syncScrollState);
      atTop.value = true;
    }
  }

  onMounted(() => {
    // 只有文档流外壳（门户）依赖 window 滚动判断顶栏贴合；独立滚动外壳恒为贴合态。
    setScrollListening(options.scroll() === "document");
  });
  watch(
    () => options.scroll(),
    (mode) => setScrollListening(mode === "document"),
  );
  onBeforeUnmount(() => setScrollListening(false));

  return {
    sectionEl,
    pageReloadKey,
    handleAfterEnter,
    refreshCurrentPage,
    atTop,
  };
}
