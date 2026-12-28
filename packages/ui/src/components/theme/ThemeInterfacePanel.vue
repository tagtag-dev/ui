<script setup lang="ts">
/** 主题设置 · 界面页签：外观模式、圆角、字号、密度、字体族、渐变与标签栏开关。 */
import { computed } from "vue";
import {
  DENSITY_OPTIONS,
  FONT_FAMILY_OPTIONS,
  FONT_SIZE_OPTIONS,
  MODE_OPTIONS,
  RADIUS_OPTIONS,
  useTagTabsStore,
  useThemeStore,
} from "@tagjs/core";
import { segClass } from "./theme-panel-shared";
import {
  densityLabel,
  fontFamilyLabel,
  fontSizeLabel,
  modeLabel,
  radiusLabel,
  radiusText,
} from "./panel-labels";
import { uiConfig } from "../../config";

const props = defineProps<{
  /** 是否存在侧栏：决定是否显示标签栏开关。 */
  hasSidebar: boolean;
  /** 标签页 scope（按作用域独立持久化显隐）。 */
  tabsScope: "admin" | "portal";
}>();

const theme = useThemeStore();
const tagTabs = useTagTabsStore();

/** 当前外壳的标签栏显隐（按 scope 独立持久化）。 */
const tabsBarVisible = computed(() => tagTabs.barVisibleOf(props.tabsScope));
function onTabsBarVisible(value: boolean): void {
  tagTabs.setBarVisible(props.tabsScope, value);
}

/** 装饰性渐变开关（氛围光 / 侧栏 / 顶栏 / 导航选中）。 */
const gradientsOn = computed(() => theme.settings.gradients);
function onGradientsToggle(value: boolean): void {
  theme.applyGradients(value);
}

const currentModeLabel = computed(() => modeLabel(theme.settings.mode));

function selectRadius(value: number): void {
  theme.applyRadius(value);
}

function selectFontSize(value: number): void {
  theme.applyFontSize(value);
}

function selectDensity(value: (typeof DENSITY_OPTIONS)[number]["value"]): void {
  theme.applyDensity(value);
}

function selectFontFamily(value: (typeof FONT_FAMILY_OPTIONS)[number]["value"]): void {
  theme.applyFontFamily(value);
}
</script>

<template>
  <div role="tabpanel" :aria-label="uiConfig.theme.interface.panelLabel">
    <section>
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.interface.modeTitle }}
        </h3>
        <span class="text-12 text-dimmed">{{ currentModeLabel }}</span>
      </div>
      <div class="grid grid-cols-3 gap-0.5 rounded-lg bg-elevated p-0.5">
        <button
          v-for="mode in MODE_OPTIONS"
          :key="mode.value"
          type="button"
          class="flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors"
          :class="segClass(theme.settings.mode === mode.value)"
          :aria-pressed="theme.settings.mode === mode.value"
          @click="theme.setMode(mode.value)"
        >
          <UIcon :name="mode.icon" class="size-4" />
          {{ modeLabel(mode.value) }}
        </button>
      </div>
    </section>

    <section class="mt-4 border-t border-default pt-3.5">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.interface.radiusTitle }}
        </h3>
        <span class="text-12 text-dimmed">{{ radiusText(theme.settings.radius) }}</span>
      </div>
      <div class="grid grid-cols-4 gap-0.5 rounded-lg bg-elevated p-0.5">
        <button
          v-for="option in RADIUS_OPTIONS"
          :key="option.value"
          type="button"
          class="rounded-md py-1.5 text-xs font-medium transition-colors"
          :class="segClass(theme.settings.radius === option.value)"
          :aria-pressed="theme.settings.radius === option.value"
          @click="selectRadius(option.value)"
        >
          {{ radiusLabel(option.value) }}
        </button>
      </div>
    </section>

    <section class="mt-4 border-t border-default pt-3.5">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.interface.fontSizeTitle }}
        </h3>
        <span class="text-12 text-dimmed">
          {{
            uiConfig.theme.interface.fontSizeValue.replace(
              "{size}",
              String(theme.settings.fontSize),
            )
          }}
        </span>
      </div>
      <div class="grid grid-cols-4 gap-0.5 rounded-lg bg-elevated p-0.5">
        <button
          v-for="option in FONT_SIZE_OPTIONS"
          :key="option.value"
          type="button"
          class="rounded-md py-1.5 text-xs font-medium transition-colors"
          :class="segClass(theme.settings.fontSize === option.value)"
          :aria-label="`${fontSizeLabel(option.value)} ${option.value}px`"
          :aria-pressed="theme.settings.fontSize === option.value"
          @click="selectFontSize(option.value)"
        >
          {{ option.value }}px
        </button>
      </div>
      <p class="mt-2 text-12 leading-snug text-dimmed">
        {{ uiConfig.theme.interface.fontSizeHint }}
      </p>
    </section>

    <section class="mt-4 border-t border-default pt-3.5">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.interface.densityTitle }}
        </h3>
        <span class="text-12 text-dimmed">{{ densityLabel(theme.settings.density) }}</span>
      </div>
      <div class="grid grid-cols-3 gap-0.5 rounded-lg bg-elevated p-0.5">
        <button
          v-for="option in DENSITY_OPTIONS"
          :key="option.value"
          type="button"
          class="rounded-md py-1.5 text-xs font-medium transition-colors"
          :class="segClass(theme.settings.density === option.value)"
          :aria-pressed="theme.settings.density === option.value"
          @click="selectDensity(option.value)"
        >
          {{ densityLabel(option.value) }}
        </button>
      </div>
      <p class="mt-2 text-12 leading-snug text-dimmed">
        {{ uiConfig.theme.interface.densityHint }}
      </p>
    </section>

    <section class="mt-4 border-t border-default pt-3.5">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.interface.fontFamilyTitle }}
        </h3>
        <span class="text-12 text-dimmed">{{ fontFamilyLabel(theme.settings.fontFamily) }}</span>
      </div>
      <div class="grid grid-cols-3 gap-0.5 rounded-lg bg-elevated p-0.5">
        <button
          v-for="option in FONT_FAMILY_OPTIONS"
          :key="option.value"
          type="button"
          class="rounded-md py-1.5 text-xs font-medium transition-colors"
          :class="segClass(theme.settings.fontFamily === option.value)"
          :aria-pressed="theme.settings.fontFamily === option.value"
          @click="selectFontFamily(option.value)"
        >
          {{ fontFamilyLabel(option.value) }}
        </button>
      </div>
      <p class="mt-2 text-12 leading-snug text-dimmed">
        {{ uiConfig.theme.interface.fontFamilyHint }}
      </p>
    </section>

    <section class="mt-4 border-t border-default pt-3.5">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.interface.visualTitle }}
        </h3>
        <span class="text-12 text-dimmed">
          {{ gradientsOn ? uiConfig.theme.interface.gradient : uiConfig.theme.interface.solid }}
        </span>
      </div>
      <label
        class="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-default px-3 py-2.5 transition-colors hover:bg-elevated/60"
      >
        <span class="min-w-0">
          <span class="block text-xs font-medium text-default">
            {{ uiConfig.theme.interface.gradientLabel }}
          </span>
          <span class="block text-12 leading-tight text-dimmed">
            {{ uiConfig.theme.interface.gradientHint }}
          </span>
        </span>
        <USwitch
          :model-value="gradientsOn"
          size="sm"
          :aria-label="uiConfig.theme.interface.enableGradient"
          @update:model-value="onGradientsToggle"
        />
      </label>
    </section>

    <!-- 导航：标签栏（仅侧栏布局存在标签栏，桌面端才显示） -->
    <section v-if="hasSidebar" class="mt-4 hidden border-t border-default pt-3.5 lg:block">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.interface.navTitle }}
        </h3>
        <span class="text-12 text-dimmed">
          {{ tabsBarVisible ? uiConfig.theme.interface.shown : uiConfig.theme.interface.hidden }}
        </span>
      </div>
      <label
        class="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-default px-3 py-2.5 transition-colors hover:bg-elevated/60"
      >
        <span class="min-w-0">
          <span class="block text-xs font-medium text-default">
            {{ uiConfig.theme.interface.tabsBarLabel }}
          </span>
          <span class="block text-12 leading-tight text-dimmed">
            {{ uiConfig.theme.interface.tabsBarHint }}
          </span>
        </span>
        <USwitch
          :model-value="tabsBarVisible"
          size="sm"
          :aria-label="uiConfig.theme.interface.showTabsBar"
          @update:model-value="onTabsBarVisible"
        />
      </label>
      <p class="mt-2 text-12 leading-snug text-dimmed">
        {{ uiConfig.theme.interface.tabsBarFoot }}
      </p>
    </section>
  </div>
</template>
