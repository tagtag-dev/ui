<script setup lang="ts">
/**
 * 表单字段：`UFormField` 的统一入口。
 *
 * <p>补两点：栅格跨度（`span`）与一致的尺寸/朝向默认值；其余能力（label、help、
 * error、required、验证上下文）透传，字段控件放进默认插槽即可自动关联错误。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{
    name?: string;
    label?: string;
    description?: string;
    help?: string;
    hint?: string;
    error?: boolean | string;
    required?: boolean;
    size?: "sm" | "md" | "lg";
    orientation?: "vertical" | "horizontal";
    /** 在 `Form` 的栅格里跨列。 */
    span?: 1 | 2 | 3 | "full";
    errorPattern?: RegExp;
    eagerValidation?: boolean;
    validateOnInputDelay?: number;
    /** 逐槽位覆写 `UFormField`。 */
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    name: undefined,
    label: undefined,
    description: undefined,
    help: undefined,
    hint: undefined,
    error: undefined,
    required: false,
    size: "md",
    orientation: "vertical",
    span: 1,
    errorPattern: undefined,
    eagerValidation: false,
    validateOnInputDelay: undefined,
    ui: undefined,
  },
);

const spanClass = computed(() => {
  if (props.span === "full") return "sm:col-span-full";
  if (props.span === 2) return "sm:col-span-2";
  if (props.span === 3) return "sm:col-span-3";
  return "";
});

const resolvedUi = computed(() => resolveUi({ root: spanClass.value }, props.ui, props.class));
</script>

<template>
  <UFormField
    :name="name"
    :label="label"
    :description="description"
    :help="help"
    :hint="hint"
    :error="error"
    :required="required"
    :size="size"
    :orientation="orientation"
    :error-pattern="errorPattern"
    :eager-validation="eagerValidation"
    :validate-on-input-delay="validateOnInputDelay"
    :ui="resolvedUi"
  >
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <template v-if="$slots.hint" #hint><slot name="hint" /></template>
    <template v-if="$slots.description" #description><slot name="description" /></template>
    <template v-if="$slots.help" #help><slot name="help" /></template>
    <template v-if="$slots.error" #error><slot name="error" /></template>
    <slot :error="error" />
  </UFormField>
</template>
