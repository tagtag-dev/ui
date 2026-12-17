<script setup lang="ts">
/**
 * 手机号输入：`UInput` 之上补充国家码前缀、纯数字收敛与失焦分组展示。
 *
 * <p>对外始终以纯数字字符串双向绑定（不含国家码）；输入过程只保留数字并按
 * `maxlength` 截断，失焦后按 3-4-4 分组展示。校验辅助函数 `isChinaMobile`
 * 单独导出，供表单 `validate` 复用。
 */
import { computed, ref, useSlots, watch } from "vue";
import { uiConfig } from "../../config";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type InputVariant,
  type UIProp,
} from "../../ui";
import { digitsOnly, formatChinaPhone } from "./phone";

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    /** 国家/地区码，展示为 `+{countryCode}`，默认 `86`。 */
    countryCode?: string;
    /** 是否展示国家码前缀，默认 true。 */
    showCountryCode?: boolean;
    /** 最多保留的位数，默认 11。 */
    maxlength?: number;
    /** 失焦后是否按 3-4-4 分组展示，默认 true。 */
    format?: boolean;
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
    countryCode: "86",
    showCountryCode: true,
    maxlength: 11,
    format: true,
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
const resolvedUi = computed(() => resolveUi({}, props.ui, props.class));

/**
 * 国家码前缀内嵌在 `UInput` 的 leading 槽里，而 Nuxt UI 的 `ps-*` 只按图标宽度预留，
 * 文案前缀（如 `+86`）比图标宽，会压住首个字符。这里按前缀字符数动态补足左内边距，
 * 留出前缀宽度与一个呼吸间距；自定义 leading 或隐藏前缀时交还原生行为。
 */
const slots = useSlots();
const prefix = computed(() => `+${props.countryCode}`);
const inputStyle = computed(() => {
  if (!props.showCountryCode || slots.leading) return undefined;
  return { paddingInlineStart: `calc(${prefix.value.length}ch + 1.25rem)` };
});

function display(value: string | null | undefined): string {
  return props.format ? formatChinaPhone(value) : digitsOnly(value, props.maxlength);
}

const text = ref(display(model.value));

watch(
  () => model.value,
  (value) => {
    if (!focused.value) text.value = display(value);
  },
);

watch(
  () => props.format,
  () => {
    if (!focused.value) text.value = display(model.value);
  },
);

function handleFocus(): void {
  focused.value = true;
  text.value = digitsOnly(model.value, props.maxlength);
}

function handleInput(value: string | number | null | undefined): void {
  const next = digitsOnly(value, props.maxlength);
  text.value = next;
  model.value = next;
}

function handleBlur(): void {
  focused.value = false;
  text.value = display(model.value);
}
</script>

<template>
  <UInput
    :model-value="text"
    type="tel"
    inputmode="tel"
    autocomplete="tel"
    :name="name"
    :id="id"
    :placeholder="placeholder ?? uiConfig.form.phonePlaceholder"
    :size="size"
    :color="color"
    :variant="variant"
    :disabled="disabled"
    :readonly="readonly"
    :ui="resolvedUi"
    :style="inputStyle"
    @update:model-value="handleInput"
    @focus="handleFocus"
    @blur="handleBlur"
  >
    <template v-if="showCountryCode || $slots.leading" #leading>
      <slot name="leading">
        <span class="tabular-nums text-muted">+{{ countryCode }}</span>
      </slot>
    </template>
    <template v-if="$slots.trailing" #trailing>
      <slot name="trailing" />
    </template>
  </UInput>
</template>
