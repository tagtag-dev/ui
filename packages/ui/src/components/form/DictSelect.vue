<script setup lang="ts">
/**
 * 字典选择：`USelectMenu` 的字典驱动版。
 *
 * <p>`dict` 既可传选项数组，也可传已注册的字典名；选项统一按 `label` / `value`
 * 渲染，可带语义色圆点。未注册的字典名按空选项处理，不抛错。不绑定业务。
 */
import { computed } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type DictSource,
  type InputVariant,
  type UIProp,
} from "../../ui";
import { resolveDict } from "./dict";

const model = defineModel<unknown>();

const props = withDefaults(
  defineProps<{
    /** 字典来源：选项数组或已注册的字典名。 */
    dict: DictSource;
    multiple?: boolean;
    placeholder?: string;
    /** 是否为带语义色的选项渲染圆点，默认 true。 */
    showDot?: boolean;
    /** 最大可选数量（`multiple` 时生效）。 */
    max?: number;
    disabled?: boolean;
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    multiple: false,
    placeholder: undefined,
    showDot: true,
    max: undefined,
    disabled: false,
    size: "md",
    color: undefined,
    variant: undefined,
    ui: undefined,
  },
);

const options = computed(() => resolveDict(props.dict));

/**
 * `USelectMenu` 没有 `max` 属性，多选上限在这里裁剪，
 * 避免出现「声明了 max 但实际不生效」的情况。
 */
const maxCount = computed(() => {
  const max = props.max;
  if (max === undefined || !Number.isFinite(max) || max < 0) return undefined;
  return Math.floor(max);
});
const boundModel = computed<string | number | boolean | (string | number | boolean)[] | undefined>({
  get: () => model.value as string | number | boolean | (string | number | boolean)[] | undefined,
  set: (value) => {
    const max = maxCount.value;
    model.value =
      props.multiple && max !== undefined && Array.isArray(value) ? value.slice(0, max) : value;
  },
});
/** `USelectMenu` 没有 root 槽位，根节点即 `base`，宽度等类名需走 `class` 透传。 */
const resolvedUi = computed(() => resolveUi({}, props.ui));

/** 语义色 → 字面量类名（避免 Tailwind 动态拼接漏产）。 */
const DOT_CLASS: Record<string, string> = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  info: "bg-info",
  neutral: "bg-inverted",
};

function dotClass(color?: string): string {
  return (color && DOT_CLASS[color]) || "bg-inverted";
}

/** 仅当确有带色选项时才注入 leading，避免空插槽撑出额外间距。 */
const hasDots = computed(() =>
  options.value.some((option) => Boolean((option as { color?: string }).color)),
);
</script>

<template>
  <USelectMenu
    v-model="boundModel"
    :items="options"
    label-key="label"
    value-key="value"
    :multiple="multiple"
    :placeholder="placeholder ?? uiConfig.form.selectPlaceholder"
    :disabled="disabled"
    :size="size"
    :color="color"
    :variant="variant"
    :ui="resolvedUi"
    :class="props.class"
  >
    <template v-if="$slots['item-leading'] || (showDot && hasDots)" #item-leading="slotProps">
      <slot name="item-leading" v-bind="slotProps">
        <span
          v-if="showDot && slotProps.item?.color"
          class="size-2 shrink-0 rounded-full"
          :class="dotClass(slotProps.item.color)"
          aria-hidden="true"
        />
      </slot>
    </template>
    <template v-if="$slots.item" #item="slotProps">
      <slot name="item" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-label']" #item-label="slotProps">
      <slot name="item-label" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-trailing']" #item-trailing="slotProps">
      <slot name="item-trailing" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-description']" #item-description="slotProps">
      <slot name="item-description" v-bind="slotProps" />
    </template>
    <template v-if="$slots.empty" #empty="slotProps">
      <slot name="empty" v-bind="slotProps" />
    </template>
  </USelectMenu>
</template>
