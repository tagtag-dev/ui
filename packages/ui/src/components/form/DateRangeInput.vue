<script setup lang="ts">
/**
 * 日期区间输入：两个 `DateInput` + 分隔符，对外用 `{ start, end }` 字符串双向绑定。
 *
 * <p>自动串联起止约束（结束不早于开始、开始不晚于结束），可选 `presets` 渲染快捷区间。
 */
import { computed } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlSize,
  type DateGranularity,
  type DateRange,
  type DateRangePreset,
  type UIProp,
} from "../../ui";
import DateInput from "./DateInput.vue";

const model = defineModel<DateRange>({ default: () => ({ start: "", end: "" }) });

const props = withDefaults(
  defineProps<{
    /** 日期粒度：日 / 月 / 季 / 年；两端共用。 */
    granularity?: DateGranularity;
    /** 可选最早日期（左端与右端共用）。 */
    min?: string | Date;
    /** 可选最晚日期（左端与右端共用）。 */
    max?: string | Date;
    separator?: string;
    /** 快捷区间按钮。 */
    presets?: DateRangePreset[];
    size?: ControlSize;
    disabled?: boolean;
    readonly?: boolean;
    clearable?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    granularity: "day",
    min: undefined,
    max: undefined,
    separator: "~",
    presets: undefined,
    size: "md",
    disabled: false,
    readonly: false,
    clearable: true,
    ui: undefined,
  },
);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "space-y-2",
      row: "flex flex-col gap-2 sm:flex-row sm:items-center",
      field: "min-w-0 sm:flex-1",
      separator: "hidden shrink-0 text-muted sm:inline",
      presets: "flex flex-wrap items-center gap-1.5",
    },
    props.ui,
    props.class,
  ),
);

const range = computed<DateRange>(() => ({
  start: typeof model.value?.start === "string" ? model.value.start : "",
  end: typeof model.value?.end === "string" ? model.value.end : "",
}));

const startMax = computed(() => range.value.end || props.max);
const endMin = computed(() => range.value.start || props.min);

const startLabel = computed(() => uiConfig.form.startDate);
const endLabel = computed(() => uiConfig.form.endDate);

function setStart(value: string): void {
  model.value = { ...range.value, start: value };
}

function setEnd(value: string): void {
  model.value = { ...range.value, end: value };
}

function applyPreset(preset: DateRangePreset): void {
  if (props.disabled || props.readonly) return;
  model.value = { start: preset.start, end: preset.end };
}

function isActivePreset(preset: DateRangePreset): boolean {
  return range.value.start === preset.start && range.value.end === preset.end;
}
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <div data-slot="row" :class="resolvedUi.row">
      <div data-slot="field" :class="resolvedUi.field">
        <DateInput
          :model-value="range.start"
          :granularity="granularity"
          :min="min"
          :max="startMax"
          :size="size"
          :disabled="disabled"
          :readonly="readonly"
          :clearable="clearable"
          :aria-label="startLabel"
          @update:model-value="setStart"
        />
      </div>
      <span v-if="separator" data-slot="separator" :class="resolvedUi.separator">
        {{ separator }}
      </span>
      <div data-slot="field" :class="resolvedUi.field">
        <DateInput
          :model-value="range.end"
          :granularity="granularity"
          :min="endMin"
          :max="max"
          :size="size"
          :disabled="disabled"
          :readonly="readonly"
          :clearable="clearable"
          :aria-label="endLabel"
          @update:model-value="setEnd"
        />
      </div>
    </div>
    <div v-if="presets?.length" data-slot="presets" :class="resolvedUi.presets">
      <UButton
        v-for="preset in presets"
        :key="`${preset.start}-${preset.end}`"
        type="button"
        size="xs"
        color="neutral"
        :variant="isActivePreset(preset) ? 'solid' : 'soft'"
        :disabled="disabled || readonly"
        :label="preset.label"
        @click="applyPreset(preset)"
      />
    </div>
  </div>
</template>
