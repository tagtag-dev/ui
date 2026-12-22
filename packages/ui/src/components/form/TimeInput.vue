<script setup lang="ts">
/**
 * 时间输入：对外用 `HH:mm` 字符串双向绑定，内部包装 `UInputTime`。
 *
 * <p>补齐表单与筛选里「只要时间字符串」的场景：`UInputTime` 的值类型是 `Time`，
 * 这里统一完成转换，并支持 `min` / `max` 约束与一键清空。
 */
import { computed } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type InputVariant,
  type UIProp,
} from "../../ui";
import { TIME_SEGMENT_UI, toTime, toTimeString } from "./temporal";

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    /** 可选最早时间，`HH:mm`。 */
    min?: string;
    /** 可选最晚时间，`HH:mm`。 */
    max?: string;
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    disabled?: boolean;
    readonly?: boolean;
    /** 有值时展示清空按钮，默认 true。 */
    clearable?: boolean;
    name?: string;
    id?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    min: undefined,
    max: undefined,
    size: "md",
    color: undefined,
    variant: undefined,
    disabled: false,
    readonly: false,
    clearable: true,
    name: undefined,
    id: undefined,
    ui: undefined,
  },
);

const selected = computed(() => toTime(model.value));
const minValue = computed(() => toTime(props.min) ?? undefined);
const maxValue = computed(() => toTime(props.max) ?? undefined);
const showClear = computed(() => props.clearable && !!selected.value);

const inputUi = computed<UIProp>(() =>
  resolveUi(
    {
      ...TIME_SEGMENT_UI,
      base: [TIME_SEGMENT_UI.base, showClear.value ? "pe-8" : undefined],
    },
    props.ui,
  ),
);

function setValue(value: unknown): void {
  model.value = toTimeString(value);
}
</script>

<template>
  <UInputTime
    :id="id"
    :model-value="selected ?? undefined"
    :min-value="minValue"
    :max-value="maxValue"
    :name="name"
    :hour-cycle="24"
    :size="size"
    :color="color"
    :variant="variant"
    :disabled="disabled"
    :readonly="readonly"
    :ui="inputUi"
    :class="['w-full', props.class]"
    @update:model-value="setValue"
  >
    <template #trailing>
      <UButton
        v-if="showClear"
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        size="xs"
        :disabled="disabled || readonly"
        :aria-label="uiConfig.form.clearTime"
        :title="uiConfig.form.clearTime"
        data-slot="clear"
        @click="model = ''"
      />
    </template>
  </UInputTime>
</template>
