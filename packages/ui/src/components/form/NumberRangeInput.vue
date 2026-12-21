<script setup lang="ts">
/**
 * 数值区间输入：两个 `UInputNumber` + 分隔符，对外用 `{ min, max }` 双向绑定。
 *
 * <p>只负责布局与取值归一化，不替宿主决定「min 是否必须小于 max」等业务规则；
 * 需要时可在 `Form` 的自定义校验里处理。
 */
import { computed } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type InputVariant,
  type NumberRange,
  type UIProp,
} from "../../ui";
import { emptyNumberRange, normalizeRange, toNullableNumber } from "./number";

const model = defineModel<NumberRange>({ default: () => emptyNumberRange() });

const props = withDefaults(
  defineProps<{
    separator?: string;
    minPlaceholder?: string;
    maxPlaceholder?: string;
    /** 数值下限（不是区间左端）。 */
    min?: number;
    /** 数值上限（不是区间右端）。 */
    max?: number;
    step?: number;
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    disabled?: boolean;
    name?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    separator: "~",
    minPlaceholder: undefined,
    maxPlaceholder: undefined,
    min: undefined,
    max: undefined,
    step: undefined,
    size: "md",
    color: undefined,
    variant: undefined,
    disabled: false,
    name: undefined,
    ui: undefined,
  },
);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "flex items-center gap-2",
      field: "min-w-0 flex-1",
      separator: "shrink-0 text-muted",
    },
    props.ui,
    props.class,
  ),
);

const range = computed(() => normalizeRange(model.value));
const minPlaceholderText = computed(() => props.minPlaceholder ?? uiConfig.form.minPlaceholder);
const maxPlaceholderText = computed(() => props.maxPlaceholder ?? uiConfig.form.maxPlaceholder);

function setMin(value: string | number | null | undefined): void {
  model.value = { ...range.value, min: toNullableNumber(value) };
}

function setMax(value: string | number | null | undefined): void {
  model.value = { ...range.value, max: toNullableNumber(value) };
}
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <div data-slot="field" :class="resolvedUi.field">
      <UInputNumber
        :model-value="range.min"
        :increment="false"
        :decrement="false"
        :placeholder="minPlaceholderText"
        :name="name"
        :aria-label="minPlaceholderText"
        :step="step"
        :min="min"
        :max="max"
        :size="size"
        :color="color"
        :variant="variant"
        :disabled="disabled"
        class="w-full"
        @update:model-value="setMin"
      />
    </div>
    <span v-if="separator" data-slot="separator" :class="resolvedUi.separator">
      {{ separator }}
    </span>
    <div data-slot="field" :class="resolvedUi.field">
      <UInputNumber
        :model-value="range.max"
        :increment="false"
        :decrement="false"
        :placeholder="maxPlaceholderText"
        :name="name"
        :aria-label="maxPlaceholderText"
        :step="step"
        :min="min"
        :max="max"
        :size="size"
        :color="color"
        :variant="variant"
        :disabled="disabled"
        class="w-full"
        @update:model-value="setMax"
      />
    </div>
  </div>
</template>
