<script setup lang="ts">
/**
 * 验证码 / 短码输入：对外用字符串双向绑定，内部包装 `UPinInput`。
 *
 * <p>`UPinInput` 的模型是字符数组，这里统一转成字符串，并在填满时抛出 `complete`。
 */
import { computed } from "vue";
import type { ClassValue, ControlColor, ControlSize, InputVariant, UIProp } from "../../ui";

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    /** 输入位数，默认 6。 */
    length?: number;
    type?: "text" | "number";
    /** 以圆点遮蔽输入内容（密码 / 敏感验证码）。 */
    mask?: boolean;
    otp?: boolean;
    placeholder?: string;
    disabled?: boolean;
    autofocus?: boolean;
    highlight?: boolean;
    /** 每 N 位插入分隔符，或指定位置数组。 */
    separator?: number | number[];
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    name?: string;
    id?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    length: 6,
    type: "text",
    mask: false,
    otp: false,
    placeholder: undefined,
    disabled: false,
    autofocus: false,
    highlight: false,
    separator: undefined,
    size: "md",
    color: undefined,
    variant: undefined,
    name: undefined,
    id: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  complete: [value: string];
}>();

const chars = computed(() =>
  Array.from(model.value)
    .slice(0, props.length)
    .map((char) => (props.type === "number" ? Number(char) : char)),
);

function handleUpdate(value: unknown): void {
  const next = Array.isArray(value)
    ? value.map((entry) => (entry === undefined || entry === null ? "" : String(entry))).join("")
    : "";
  const changed = next !== model.value;
  model.value = next;
  if (changed && next.length >= props.length) emit("complete", next);
}
</script>

<template>
  <UPinInput
    :id="id"
    :model-value="chars"
    :type="type"
    :length="length"
    :mask="mask"
    :otp="otp"
    :placeholder="placeholder"
    :disabled="disabled"
    :autofocus="autofocus"
    :highlight="highlight"
    :separator="separator"
    :name="name"
    :size="size"
    :color="color"
    :variant="variant"
    :ui="ui"
    :class="props.class"
    @update:model-value="handleUpdate"
  >
    <template v-if="$slots.separator" #separator="slotProps">
      <slot name="separator" v-bind="slotProps" />
    </template>
  </UPinInput>
</template>
