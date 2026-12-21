<script setup lang="ts">
/** 主题设置 · 侧栏页签：侧栏背景预设与宽度调节。 */
import { computed } from "vue";
import { SIDEBAR_OPTIONS, useThemeStore, type SidebarBg } from "@tagjs/core";
import { uiConfig } from "../../config";
import { sidebarLabel } from "./panel-labels";
import { tileClass } from "./theme-panel-shared";

const props = defineProps<{
  /** 与外壳侧栏右缘拖拽把手共用的宽度配置。 */
  cfg: { widthKey: string; defaultWidth: number; minWidth: number; maxWidth: number };
  width: number;
}>();

const emit = defineEmits<{
  "update:width": [value: number];
  reset: [];
}>();

const theme = useThemeStore();

const currentSidebarLabel = computed(() => sidebarLabel(theme.settings.sidebar));

function selectSidebar(value: SidebarBg): void {
  theme.applySidebar(value);
}

function onWidthInput(value: number | number[] | undefined): void {
  const next = Array.isArray(value) ? value[0] : value;
  if (next !== undefined && Number.isFinite(next)) emit("update:width", next);
}
</script>

<template>
  <div role="tabpanel" :aria-label="uiConfig.theme.sidebar.panelLabel">
    <section>
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.sidebar.backgroundTitle }}
        </h3>
        <span class="text-11 text-dimmed">{{ currentSidebarLabel }}</span>
      </div>
      <div class="grid grid-cols-5 gap-2">
        <button
          v-for="option in SIDEBAR_OPTIONS"
          :key="option.value"
          type="button"
          class="group/bg flex flex-col items-center gap-1.5 rounded-lg border p-1.5 transition-colors focus-visible:outline-none"
          :class="tileClass(theme.settings.sidebar === option.value)"
          :aria-label="
            uiConfig.theme.sidebar.backgroundLabel.replace('{name}', sidebarLabel(option.value))
          "
          :aria-pressed="theme.settings.sidebar === option.value"
          @click="selectSidebar(option.value)"
        >
          <span
            class="relative block h-12 w-full overflow-hidden rounded-md ring-1 ring-default/80 ring-inset"
            :class="option.preview ? 'bg-elevated' : 'grid place-items-center bg-elevated'"
            :style="option.preview ? { backgroundImage: option.preview } : undefined"
          >
            <UIcon v-if="!option.preview" name="i-lucide-ban" class="size-4 text-dimmed" />
          </span>
          <span class="text-11 leading-none">{{ sidebarLabel(option.value) }}</span>
        </button>
      </div>
      <p class="mt-2 text-11 leading-snug text-dimmed">
        {{ uiConfig.theme.sidebar.backgroundHint }}
      </p>
    </section>

    <section class="mt-4 border-t border-default pt-3.5">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.sidebar.widthTitle }}
        </h3>
        <span class="flex items-center gap-2">
          <button
            v-if="width !== cfg.defaultWidth"
            type="button"
            class="text-11 font-medium text-dimmed transition-colors hover:text-primary"
            @click="emit('reset')"
          >
            {{ uiConfig.theme.sidebar.reset }}
          </button>
          <span class="text-11 font-medium tabular-nums text-dimmed">{{ width }}px</span>
        </span>
      </div>
      <USlider
        :model-value="width"
        :min="cfg.minWidth"
        :max="cfg.maxWidth"
        :step="10"
        size="sm"
        :aria-label="uiConfig.theme.sidebar.widthLabel.replace('{width}', String(width))"
        @update:model-value="onWidthInput"
      />
      <p class="mt-2 text-11 leading-snug text-dimmed">
        {{
          uiConfig.theme.sidebar.widthHint
            .replace("{min}", String(cfg.minWidth))
            .replace("{max}", String(cfg.maxWidth))
        }}
      </p>
    </section>
  </div>
</template>
