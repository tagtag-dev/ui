<script setup lang="ts">
/**
 * 标签工具栏 —— 顶栏里的多标签页导航条（门户 / 后台两个外壳共用）。
 *
 * <p>能力：点击切换、可关闭（固定标签除外）、右击上下文菜单、工具栏
 * （刷新 / 全屏 / 批量关闭）、超出宽度时左右滚动。
 *
 * <p>滚动量测、拖拽排序与单标签渲染分别收敛到 `tabs/` 下的组合式与子组件。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { ContextMenuItem, DropdownMenuItem } from "@nuxt/ui";
import { useTagTabsStore, type TagTab, type TagTabScope } from "@tagjs/core";
import { uiConfig } from "../config";
import TagTabItem from "./tabs/TagTabItem.vue";
import { useTabDrag } from "./tabs/useTabDrag";
import { useTabScroller } from "./tabs/useTabScroller";

const props = withDefaults(
  defineProps<{
    scope?: TagTabScope;
    /** 内嵌模式：嵌进外壳顶栏当弹性区用。 */
    inline?: boolean;
  }>(),
  { scope: "admin", inline: false },
);

const emit = defineEmits<{ refresh: [] }>();

const route = useRoute();
const router = useRouter();
const store = useTagTabsStore();

const tabs = computed<TagTab[]>(() => store.tabsOf(props.scope));
const affixPath = computed(() => store.affixOf(props.scope).path);

const scroller = useTabScroller();
const {
  overflowing,
  canScrollStart,
  canScrollEnd,
  updateEdgeMasks,
  settleEdgeMasks,
  onWheel,
  scrollByStep,
  revealActive,
} = scroller;

const { dragIndex, dropIndex, onDragStart, onDragOver, onDrop, onDragEnd } = useTabDrag({
  tabs,
  affixPath,
  reorder: (from, to) => store.reorder(props.scope, from, to),
});

/** 去掉查询串与哈希后的路径名，用于前缀匹配。 */
function pathnameOf(path: string): string {
  const queryIndex = path.search(/[?#]/);
  return queryIndex >= 0 ? path.slice(0, queryIndex) : path;
}

const activePath = computed<string | null>(() => {
  const exact = tabs.value.find((tab) => tab.path === route.fullPath);
  if (exact) return exact.path;
  const legacy = tabs.value.find((tab) => tab.path === route.path);
  if (legacy) return legacy.path;
  const currentName = pathnameOf(route.fullPath);
  let best: string | null = null;
  let bestLength = -1;
  for (const tab of tabs.value) {
    if (tab.path === affixPath.value) continue;
    const tabName = pathnameOf(tab.path);
    const prefix = tabName.endsWith("/") ? tabName : `${tabName}/`;
    if (currentName !== tabName && !currentName.startsWith(prefix)) continue;
    if (tabName.length > bestLength) {
      best = tab.path;
      bestLength = tabName.length;
    }
  }
  return best;
});

function isActive(path: string): boolean {
  return activePath.value === path;
}

function go(path: string): void {
  if (path !== route.fullPath) void router.push(path);
}

function applyFallback(target: string | null): void {
  if (target && target !== route.fullPath) void router.push(target);
}

function close(path: string): void {
  applyFallback(store.remove(props.scope, path, route.fullPath));
}

watch(
  () => [route.fullPath, tabs.value.length, props.scope] as const,
  async () => {
    await nextTick();
    await settleEdgeMasks();
    revealActive();
  },
  { immediate: true },
);

const tabIndex = (tab: TagTab): number => tabs.value.findIndex((t) => t.path === tab.path);

/** 键盘调整顺序后把焦点交还给被移动的标签，避免 DOM 重排导致焦点丢失。 */
function focusTab(path: string): void {
  const buttons = scroller.scrollerEl.value?.querySelectorAll<HTMLElement>("[data-tab-path]");
  const target = Array.from(buttons ?? []).find((el) => el.dataset.tabPath === path);
  if (!target) return;
  target.focus();
  target.scrollIntoView?.({ block: "nearest", inline: "nearest" });
}

async function moveTab(tab: TagTab, offset: number): Promise<void> {
  const from = tabIndex(tab);
  if (from <= 0) return;
  const to = from + offset;
  if (to <= 0 || to >= tabs.value.length) return;
  store.reorder(props.scope, from, to);
  await nextTick();
  focusTab(tab.path);
}

/** 标签右键菜单：每次按当前标签即时计算，交给 UContextMenu 渲染与定位。 */
function ctxItems(tab: TagTab): ContextMenuItem[][] {
  const index = tabIndex(tab);
  return [
    [
      isActive(tab.path)
        ? {
            label: uiConfig.tabs.refresh,
            icon: "i-lucide-rotate-cw",
            onSelect: () => emit("refresh"),
          }
        : {
            label: uiConfig.tabs.open,
            icon: "i-lucide-external-link",
            onSelect: () => go(tab.path),
          },
    ],
    [
      {
        label: uiConfig.tabs.close,
        icon: "i-lucide-x",
        disabled: tab.path === affixPath.value,
        onSelect: () => close(tab.path),
      },
      {
        label: uiConfig.tabs.closeOthers,
        icon: "i-lucide-square-x",
        disabled: tabs.value.length <= 2,
        onSelect: () => applyFallback(store.closeOthers(props.scope, tab.path, route.fullPath)),
      },
      {
        label: uiConfig.tabs.closeLeft,
        icon: "i-lucide-arrow-left-to-line",
        disabled: index <= 1,
        onSelect: () => applyFallback(store.closeLeft(props.scope, tab.path, route.fullPath)),
      },
      {
        label: uiConfig.tabs.closeRight,
        icon: "i-lucide-arrow-right-to-line",
        disabled: index >= tabs.value.length - 1,
        onSelect: () => applyFallback(store.closeRight(props.scope, tab.path, route.fullPath)),
      },
    ],
  ];
}

const isFullscreen = ref(false);
function syncFullscreen(): void {
  isFullscreen.value = Boolean(document.fullscreenElement);
}
async function toggleFullscreen(): Promise<void> {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    // 浏览器限制或用户拒绝，静默忽略
  }
}

onMounted(() => {
  syncFullscreen();
  document.addEventListener("fullscreenchange", syncFullscreen);
});

onBeforeUnmount(() => {
  document.removeEventListener("fullscreenchange", syncFullscreen);
});

const toolbarItems = computed<DropdownMenuItem[][]>(() => [
  [
    {
      label: isFullscreen.value ? uiConfig.tabs.exitFullscreen : uiConfig.tabs.fullscreen,
      icon: isFullscreen.value ? "i-lucide-minimize" : "i-lucide-maximize",
      onSelect: toggleFullscreen,
    },
  ],
  [
    {
      label: uiConfig.tabs.refreshCurrent,
      icon: "i-lucide-rotate-cw",
      onSelect: () => emit("refresh"),
    },
    {
      label: uiConfig.tabs.closeOthers,
      icon: "i-lucide-square-x",
      disabled: tabs.value.length <= 2,
      onSelect: () => applyFallback(store.closeOthers(props.scope, route.fullPath, route.fullPath)),
    },
    {
      label: uiConfig.tabs.closeAll,
      icon: "i-lucide-circle-x",
      color: "error" as const,
      onSelect: () => router.push(store.closeAll(props.scope)),
    },
  ],
]);
</script>

<template>
  <div
    class="relative flex items-center"
    :class="inline ? 'min-w-0 flex-1 self-stretch' : 'border-b border-default/60 bg-default'"
  >
    <div v-if="overflowing" :ref="scroller.leftArrowEl" class="flex shrink-0 items-center">
      <UTooltip :text="uiConfig.tabs.scrollLeft" :content="{ side: 'bottom' }">
        <UButton
          icon="i-lucide-chevron-left"
          color="neutral"
          variant="ghost"
          size="xs"
          class="ms-1 shrink-0 transition-opacity duration-normal"
          :class="canScrollStart ? 'opacity-100' : 'pointer-events-none opacity-0'"
          :disabled="!canScrollStart"
          :aria-label="uiConfig.tabs.scrollLeft"
          @click="scrollByStep(-1)"
        />
      </UTooltip>
    </div>

    <div class="relative flex min-w-0 flex-1 items-center" :class="inline ? 'h-full' : ''">
      <div
        v-if="!inline"
        class="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-linear-to-r from-default to-transparent transition-opacity duration-normal"
        :class="canScrollStart ? 'opacity-100' : 'opacity-0'"
      />
      <nav
        :ref="scroller.scrollerEl"
        class="flex min-w-0 flex-1 items-center overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        :class="inline ? 'h-full px-1' : 'px-3 py-1.5'"
        :aria-label="uiConfig.tabs.barLabel"
        @wheel="onWheel"
        @scroll.passive="updateEdgeMasks"
      >
        <div
          :ref="scroller.trackEl"
          class="flex shrink-0 items-center"
          :class="inline ? 'h-full gap-1.5' : 'gap-1'"
        >
          <TransitionGroup
            name="tag"
            enter-active-class="transition-[opacity,transform] duration-normal ease-out-expo motion-reduce:transition-none"
            enter-from-class="translate-x-2.5 scale-95 opacity-0"
            move-class="transition-transform duration-normal ease-out-expo motion-reduce:transition-none"
          >
            <TagTabItem
              v-for="(tab, tabIdx) in tabs"
              :key="tab.path"
              :tab="tab"
              :inline="inline"
              :active="isActive(tab.path)"
              :affix="tab.path === affixPath"
              :dragging="dragIndex === tabIdx"
              :drop-target="dropIndex === tabIdx && dragIndex !== null"
              :items="ctxItems(tab)"
              @select="go(tab.path)"
              @close="close(tab.path)"
              @move="moveTab(tab, $event)"
              @dragstart="onDragStart($event, tab)"
              @dragover="onDragOver($event, tab)"
              @drop="onDrop($event)"
              @dragend="onDragEnd"
            />
          </TransitionGroup>
        </div>
      </nav>
      <div
        v-if="!inline"
        class="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-linear-to-l from-default to-transparent transition-opacity duration-normal"
        :class="canScrollEnd ? 'opacity-100' : 'opacity-0'"
      />
    </div>

    <div v-if="overflowing" :ref="scroller.rightArrowEl" class="flex shrink-0 items-center">
      <UTooltip :text="uiConfig.tabs.scrollRight" :content="{ side: 'bottom' }">
        <UButton
          icon="i-lucide-chevron-right"
          color="neutral"
          variant="ghost"
          size="xs"
          class="me-0.5 shrink-0 transition-opacity duration-normal"
          :class="canScrollEnd ? 'opacity-100' : 'pointer-events-none opacity-0'"
          :disabled="!canScrollEnd"
          :aria-label="uiConfig.tabs.scrollRight"
          @click="scrollByStep(1)"
        />
      </UTooltip>
    </div>

    <div
      v-if="tabs.length > 1 || !inline"
      class="flex shrink-0 items-center gap-0.5 px-1.5"
      :class="inline ? 'h-8 self-center' : 'border-s border-default/50'"
    >
      <UTooltip v-if="!inline" :text="uiConfig.tabs.refreshCurrent" :content="{ side: 'bottom' }">
        <UButton
          icon="i-lucide-rotate-cw"
          color="neutral"
          variant="ghost"
          size="xs"
          :aria-label="uiConfig.tabs.refreshCurrent"
          @click="emit('refresh')"
        />
      </UTooltip>
      <UDropdownMenu
        v-if="tabs.length > 1"
        :items="toolbarItems"
        :content="{ align: 'end', side: 'bottom' }"
      >
        <UButton
          icon="i-lucide-ellipsis"
          color="neutral"
          variant="ghost"
          size="xs"
          :aria-label="uiConfig.tabs.toolbar"
        />
      </UDropdownMenu>
    </div>
  </div>
</template>
