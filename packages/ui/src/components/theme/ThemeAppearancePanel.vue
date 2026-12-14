<script setup lang="ts">
/** 主题设置 · 外观页签：预设主题、强调色、自定义品牌色、中性色。 */
import { computed, ref, watch } from "vue";
import { NEUTRAL_PALETTES, PRESETS, PRIMARY_PALETTES, useThemeStore } from "@tagtag/core";
import { uiConfig } from "../../config";
import { paletteLabel, presetDescription, presetSubtitle } from "./panel-labels";
import {
  checkClassFor,
  dotStyle,
  flatColor,
  isRecommended,
  presetSwatchStyle,
  tileClass,
} from "./theme-panel-shared";

const theme = useThemeStore();

/** 推荐预设置顶并打标，其余保留在后。 */
const orderedPresets = computed(() => [
  ...PRESETS.filter((p) => isRecommended(p.id)),
  ...PRESETS.filter((p) => !isRecommended(p.id)),
]);

const currentPrimaryText = computed(() => paletteLabel(theme.settings.primary));
const currentNeutralText = computed(() => paletteLabel(theme.settings.neutral));
const checkClass = computed(() => checkClassFor(theme.settings.primary));

/** 自定义主色：输入 hex 后立即套用（走 OKLCH 生成整套色阶）。 */
const customHex = ref(
  theme.settings.primary.startsWith("#") ? theme.settings.primary.toUpperCase() : "",
);
const customError = ref(false);

/** 主题复位或切到命名色板时，清掉残留的自定义输入。 */
watch(
  () => theme.settings.primary,
  (value) => {
    if (!value.startsWith("#")) {
      customHex.value = "";
      customError.value = false;
    }
  },
);

function applyCustomColor(): void {
  const raw = customHex.value.trim();
  if (!raw) return;
  const value = raw.startsWith("#") ? raw : `#${raw}`;
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) {
    customError.value = true;
    return;
  }
  customError.value = false;
  customHex.value = value.toUpperCase();
  theme.applyPrimary(value);
}

function selectPreset(id: string): void {
  theme.applyPreset(id);
}

function selectPrimary(name: string): void {
  theme.applyPrimary(name);
  customHex.value = "";
  customError.value = false;
}

function selectNeutral(name: string): void {
  theme.applyNeutral(name);
}
</script>

<template>
  <div role="tabpanel" :aria-label="uiConfig.theme.appearance.panelLabel">
    <!-- 预览 -->
    <div class="flex flex-wrap items-center gap-1.5 rounded-lg border border-default px-2.5 py-2">
      <UButton color="primary" size="xs">{{ uiConfig.theme.appearance.primaryAction }}</UButton>
      <UButton color="primary" variant="soft" size="xs">
        {{ uiConfig.theme.appearance.secondaryAction }}
      </UButton>
      <UBadge color="primary" variant="subtle" size="xs">
        {{ uiConfig.theme.appearance.tag }}
      </UBadge>
      <span class="ml-auto text-11 text-dimmed">{{ uiConfig.theme.appearance.preview }}</span>
    </div>

    <!-- 预设主题 -->
    <section class="mt-4 border-t border-default pt-3.5">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.appearance.presetTitle }}
        </h3>
        <span class="text-11 text-dimmed">
          {{ theme.currentPreset?.name ?? uiConfig.theme.appearance.custom }}
        </span>
      </div>
      <div class="space-y-0.5">
        <button
          v-for="preset in orderedPresets"
          :key="preset.id"
          type="button"
          class="group/preset flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          :class="
            theme.settings.preset === preset.id
              ? 'bg-primary/10 ring-1 ring-primary/30'
              : 'hover:bg-elevated'
          "
          :aria-pressed="theme.settings.preset === preset.id"
          :title="presetDescription(preset.id, preset.description)"
          @click="selectPreset(preset.id)"
        >
          <span
            class="grid size-8 shrink-0 place-items-center rounded-lg shadow-sm ring-1 ring-black/10 ring-inset"
            :style="presetSwatchStyle(preset)"
          >
            <UIcon :name="preset.icon" class="size-4 drop-shadow-sm" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="flex items-center gap-1">
              <span
                class="truncate text-xs font-semibold"
                :class="theme.settings.preset === preset.id ? 'text-primary' : 'text-highlighted'"
              >
                {{ preset.name }}
              </span>
              <span
                v-if="isRecommended(preset.id)"
                class="shrink-0 rounded bg-primary/10 px-1 text-10 font-medium text-primary"
              >
                {{ uiConfig.theme.appearance.recommended }}
              </span>
            </span>
            <span class="block truncate text-11 text-dimmed">
              {{ presetSubtitle(preset.id, preset.subtitle) }}
            </span>
          </span>
          <UIcon
            v-if="theme.settings.preset === preset.id"
            name="i-lucide-check"
            class="size-4 shrink-0 text-primary"
          />
        </button>
      </div>
    </section>

    <!-- 强调色 -->
    <section class="mt-4 border-t border-default pt-3.5">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.appearance.accentTitle }}
        </h3>
        <span class="text-11 text-dimmed">{{ currentPrimaryText }}</span>
      </div>
      <div class="grid grid-cols-10 gap-1.5">
        <button
          v-for="name in PRIMARY_PALETTES"
          :key="name"
          type="button"
          class="relative grid aspect-square place-items-center rounded-md transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-default"
          :class="
            theme.settings.primary === name
              ? 'ring-2 ring-primary/70 ring-offset-2 ring-offset-default'
              : ''
          "
          :aria-label="paletteLabel(name)"
          :aria-pressed="theme.settings.primary === name"
          :title="paletteLabel(name)"
          @click="selectPrimary(name)"
        >
          <span class="absolute inset-0 rounded-md shadow-sm" :style="flatColor(name)" />
          <span class="absolute inset-0 rounded-md ring-1 ring-black/10 ring-inset" />
          <UIcon
            v-if="theme.settings.primary === name"
            name="i-lucide-check"
            class="relative z-10 size-3.5 drop-shadow"
            :class="checkClass"
          />
        </button>
      </div>

      <!-- 自定义品牌色 -->
      <div class="mt-2.5 flex items-center gap-2">
        <UInput
          v-model="customHex"
          size="xs"
          :placeholder="uiConfig.theme.appearance.customPlaceholder"
          class="flex-1"
          :ui="{ base: customError ? 'ring-2 ring-error' : '' }"
          :aria-label="uiConfig.theme.appearance.customHexLabel"
          @keydown.enter="applyCustomColor"
          @blur="customError = false"
        >
          <template #leading>
            <span
              class="size-3.5 rounded-full shadow-sm ring-1 ring-black/10 ring-inset"
              :style="flatColor(theme.settings.primary)"
            />
          </template>
        </UInput>
        <UButton
          :label="uiConfig.theme.appearance.apply"
          color="neutral"
          variant="subtle"
          size="xs"
          @click="applyCustomColor"
        />
      </div>
      <p v-if="customError" class="mt-1.5 text-11 leading-snug text-error">
        {{ uiConfig.theme.appearance.invalidHex }}
      </p>
      <p v-else class="mt-1.5 text-11 leading-snug text-dimmed">
        {{ uiConfig.theme.appearance.colorHint }}
      </p>
    </section>

    <!-- 中性色 -->
    <section class="mt-4 border-t border-default pt-3.5">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-xs font-semibold text-highlighted">
          {{ uiConfig.theme.appearance.neutralTitle }}
        </h3>
        <span class="text-11 text-dimmed">{{ currentNeutralText }}</span>
      </div>
      <div class="grid grid-cols-5 gap-2">
        <button
          v-for="name in NEUTRAL_PALETTES"
          :key="name"
          type="button"
          class="flex flex-col items-center gap-1.5 rounded-lg border py-2 transition-colors"
          :class="tileClass(theme.settings.neutral === name)"
          :aria-pressed="theme.settings.neutral === name"
          @click="selectNeutral(name)"
        >
          <span
            class="size-5 rounded-full ring-1 ring-black/10 ring-inset"
            :style="dotStyle(name)"
          />
          <span class="text-11 leading-none">{{ paletteLabel(name) }}</span>
        </button>
      </div>
      <p class="mt-2 text-11 leading-snug text-dimmed">
        {{ uiConfig.theme.appearance.neutralHint }}
      </p>
    </section>
  </div>
</template>
