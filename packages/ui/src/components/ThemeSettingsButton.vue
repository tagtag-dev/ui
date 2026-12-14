<script setup lang="ts">
/**
 * 主题设置 —— 顶栏锚点浮层（外观 / 界面 / 侧栏三页签）。
 *
 * <p>点按钮在锚点处浮出，不遮全屏、不打断上下文；改一下就能看到
 * 当前页面跟着变。持久化在 core 的主题 Store（localStorage）。
 * 三个页签各自独立成组件，本文件只承担外壳、页签切换与侧栏宽度状态。
 */
import { computed, onMounted, ref } from "vue";
import { useResizablePanel, useThemeStore, swatchColors } from "@tagtag/core";
import { uiConfig } from "../config";
import ThemeAppearancePanel from "./theme/ThemeAppearancePanel.vue";
import ThemeInterfacePanel from "./theme/ThemeInterfacePanel.vue";
import ThemeSidebarPanel from "./theme/ThemeSidebarPanel.vue";

const props = withDefaults(
  defineProps<{
    /** 按钮撑满所处行（`flex-1`）。 */
    grow?: boolean;
    /** 外壳侧栏配置：与侧栏右缘拖拽把手共用同一份宽度状态。 */
    sidebar?: {
      widthKey: string;
      defaultWidth: number;
      minWidth: number;
      maxWidth?: number;
    } | null;
    /** 标签页 scope（仅用于无障碍文案）。 */
    tabsScope?: "admin" | "portal";
  }>(),
  { grow: false, sidebar: undefined, tabsScope: "admin" },
);

const theme = useThemeStore();

type PanelTab = "theme" | "display" | "sidebar";
const tab = ref<PanelTab>("theme");

const tabs = computed<{ value: PanelTab; label: string; icon: string }[]>(() => {
  const labels = uiConfig.theme.settings;
  return [
    { value: "theme", label: labels.tabAppearance, icon: "i-lucide-swatch-book" },
    { value: "display", label: labels.tabDisplay, icon: "i-lucide-sliders-horizontal" },
    { value: "sidebar", label: labels.tabSidebar, icon: "i-lucide-panel-left" },
  ];
});

const hasSidebar = computed(() => Boolean(props.sidebar));
const panelTabs = computed(() =>
  hasSidebar.value ? tabs.value : tabs.value.filter((item) => item.value !== "sidebar"),
);
/** 无侧栏时若停留在侧栏页，兜底回外观页。 */
const effectiveTab = computed<PanelTab>(() =>
  tab.value === "sidebar" && !hasSidebar.value ? "theme" : tab.value,
);

/** 触发按钮上的小圆点：跟随当前主色。 */
const currentPalette = computed(() => swatchColors(theme.settings.primary));

/**
 * 圆点渐变依赖本地主题；SSR 拿不到用户偏好，挂载后再写入内联样式，
 * 避免水合阶段服务端与客户端的 style 不一致。
 */
const paletteMounted = ref(false);
onMounted(() => {
  paletteMounted.value = true;
});
const swatchStyle = computed(() =>
  paletteMounted.value
    ? {
        background: `linear-gradient(135deg, ${currentPalette.value.mid}, ${currentPalette.value.dark})`,
      }
    : undefined,
);

/**
 * 侧栏宽度滑块与应用侧栏右缘拖拽把手共用同一 storageKey（同 ref）：
 * 这里滑动侧栏即时跟着变；那边拖完，这里的滑块与数值也同步。
 */
const fallbackSidebar = {
  widthKey: "tagtag-shell-noop-width",
  defaultWidth: 240,
  minWidth: 200,
  maxWidth: 380,
};
const sidebarCfg = computed(() => {
  const cfg = props.sidebar ?? fallbackSidebar;
  return { ...cfg, maxWidth: cfg.maxWidth ?? fallbackSidebar.maxWidth };
});
const {
  width: sidebarWidth,
  setWidth: setSidebarWidth,
  resetWidth: resetSidebarWidth,
} = useResizablePanel({
  storageKey: () => sidebarCfg.value.widthKey,
  defaultWidth: () => sidebarCfg.value.defaultWidth,
  minWidth: () => sidebarCfg.value.minWidth,
  maxWidth: () => sidebarCfg.value.maxWidth,
  edge: "right",
});

function resetTheme(): void {
  theme.reset();
  resetSidebarWidth();
  tab.value = "theme";
}
</script>

<template>
  <UPopover
    :content="{ align: 'end', side: 'bottom', collisionPadding: 12 }"
    :ui="{ content: 'p-0' }"
  >
    <UButton
      color="neutral"
      variant="ghost"
      size="sm"
      square
      :aria-label="uiConfig.theme.settings.title"
      class="group relative"
      :class="props.grow ? 'flex-1 justify-center' : ''"
    >
      <template #leading>
        <span class="relative inline-flex size-4 shrink-0">
          <UIcon
            name="i-lucide-palette"
            class="size-4 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
          />
          <span
            class="absolute -right-1 -bottom-1 size-2.5 rounded-full ring-2 ring-bg"
            :style="swatchStyle"
          />
        </span>
      </template>
    </UButton>

    <template #content>
      <div class="flex w-[min(92vw,24rem)] flex-col">
        <!-- 头部 -->
        <div class="flex items-start justify-between gap-3 px-4 pt-4 pb-3">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-palette" class="size-4 shrink-0 text-primary" />
              <p class="text-sm font-semibold text-highlighted">
                {{ uiConfig.theme.settings.title }}
              </p>
              <UBadge v-if="theme.isCustomized" color="primary" variant="subtle" size="xs">
                {{ uiConfig.theme.settings.custom }}
              </UBadge>
            </div>
            <p class="mt-1 text-11 text-muted">{{ uiConfig.theme.settings.hint }}</p>
          </div>
          <UButton
            :label="uiConfig.theme.settings.reset"
            color="neutral"
            variant="subtle"
            size="xs"
            icon="i-lucide-rotate-ccw"
            class="shrink-0"
            :disabled="!theme.isCustomized"
            @click="resetTheme"
          />
        </div>

        <!-- 分类页签 -->
        <UTabs
          :model-value="effectiveTab"
          :items="panelTabs"
          :aria-label="uiConfig.theme.settings.tabsLabel"
          color="primary"
          variant="pill"
          size="xs"
          :content="false"
          class="mx-4 mb-3"
          :ui="{ list: 'w-full p-0.5' }"
          @update:model-value="(value: string | number) => (tab = value as PanelTab)"
        />

        <!-- 内容区：只在这里滚动；聚焦后可用方向键滚动，满足键盘可达 -->
        <div
          role="region"
          tabindex="0"
          :aria-label="uiConfig.theme.settings.panelLabel"
          class="max-h-[min(30rem,calc(100vh-11rem))] overflow-y-auto px-4 pb-4 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset focus-visible:outline-none"
        >
          <ThemeAppearancePanel v-if="effectiveTab === 'theme'" />
          <ThemeInterfacePanel
            v-else-if="effectiveTab === 'display'"
            :has-sidebar="hasSidebar"
            :tabs-scope="tabsScope"
          />
          <ThemeSidebarPanel
            v-else-if="effectiveTab === 'sidebar' && hasSidebar"
            :cfg="sidebarCfg"
            :width="sidebarWidth"
            @update:width="setSidebarWidth"
            @reset="resetSidebarWidth"
          />
        </div>
      </div>
    </template>
  </UPopover>
</template>
