<script setup lang="ts">
/**
 * 金额输入：在 `UInput` 之上补充千分位展示、币种前缀与数值收敛。
 *
 * <p>输入过程只做轻量解析（不打断用户键入），失焦时再按 `precision` 四舍五入并
 * 收敛到 `[min, max]`；对外始终以 `number | null` 双向绑定。
 */
import { computed, ref, watch } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type InputVariant,
  type UIProp,
} from "../../ui";
import { clampNumber, formatAmount, parseAmount, plainNumber, roundTo } from "./number";

const model = defineModel<number | null>({ default: null });

const props = withDefaults(
  defineProps<{
    /** 小数位，默认 2。 */
    precision?: number;
    min?: number;
    max?: number;
    /** 是否允许负数；为 false 时下限自动收敛到 0。 */
    allowNegative?: boolean;
    /** 币种符号；传空字符串可隐藏。 */
    currency?: string;
    placeholder?: string;
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    disabled?: boolean;
    readonly?: boolean;
    name?: string;
    id?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    precision: 2,
    min: undefined,
    max: undefined,
    allowNegative: true,
    currency: "¥",
    placeholder: undefined,
    size: "md",
    color: undefined,
    variant: undefined,
    disabled: false,
    readonly: false,
    name: undefined,
    id: undefined,
    ui: undefined,
  },
);

const focused = ref(false);
const text = ref(formatAmount(model.value, props.precision));

const resolvedUi = computed(() => resolveUi({}, props.ui, props.class));
const lowerBound = computed(() => {
  const min = props.min !== undefined && Number.isFinite(props.min) ? props.min : undefined;
  if (props.allowNegative) return min;
  return min === undefined ? 0 : Math.max(min, 0);
});

watch(
  () => model.value,
  (value) => {
    if (!focused.value) text.value = formatAmount(value, props.precision);
  },
);

watch(
  () => props.precision,
  (precision) => {
    if (!focused.value) text.value = formatAmount(model.value, precision);
  },
);

function handleFocus(): void {
  focused.value = true;
  text.value = plainNumber(model.value);
}

function handleInput(value: string | number | null | undefined): void {
  const next = value === null || value === undefined ? "" : String(value);
  text.value = next;
  model.value = parseAmount(next);
}

function handleBlur(): void {
  focused.value = false;
  const parsed = parseAmount(text.value);
  if (parsed === null) {
    text.value = "";
    model.value = null;
    return;
  }
  const next = roundTo(clampNumber(parsed, lowerBound.value, props.max), props.precision);
  model.value = next;
  text.value = formatAmount(next, props.precision);
}
</script>

<template>
  <UInput
    :model-value="text"
    type="text"
    inputmode="decimal"
    :name="name"
    :id="id"
    :placeholder="placeholder ?? uiConfig.form.amountPlaceholder"
    :size="size"
    :color="color"
    :variant="variant"
    :disabled="disabled"
    :readonly="readonly"
    :ui="resolvedUi"
    @update:model-value="handleInput"
    @focus="handleFocus"
    @blur="handleBlur"
  >
    <template v-if="currency || $slots.leading" #leading>
      <slot name="leading">
        <span class="text-muted">{{ currency }}</span>
      </slot>
    </template>
    <template v-if="$slots.trailing" #trailing>
      <slot name="trailing" />
    </template>
  </UInput>
</template>
