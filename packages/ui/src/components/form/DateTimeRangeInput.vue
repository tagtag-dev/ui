<script setup lang="ts">
/**
 * 日期时间区间输入：两个 `DateTimeInput` + 分隔符，对外绑定 `{ start, end }`。
 *
 * <p>用于日志审计、操作记录等需要精确到分钟的时间范围筛选；自动串联起止约束，
 * 支持快捷区间预设。
 */
import { computed } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlSize,
  type DateRange,
  type DateRangePreset,
  type UIProp,
} from "../../ui";
import DateTimeInput from "./DateTimeInput.vue";

const model = defineModel<DateRange>({ default: () => ({ start: "", end: "" }) });

const props = withDefaults(
  defineProps<{
    /** 可选最早时刻（两端共用）。 */
    min?: string | Date;
    /** 可选最晚时刻（两端共用）。 */
    max?: string | Date;
    separator?: string;
    /** 时间格式：`iso` → `YYYY-MM-DDTHH:mm`，`space` → `YYYY-MM-DD HH:mm`。 */
    format?: "iso" | "space";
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
    min: undefined,
    max: undefined,
    separator: "~",
    format: "iso",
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

const startLabel = computed(() => uiConfig.form.startDateTime);
const endLabel = computed(() => uiConfig.form.endDateTime);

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
        <DateTimeInput
          :model-value="range.start"
          :format="format"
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
        <DateTimeInput
          :model-value="range.end"
          :format="format"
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
