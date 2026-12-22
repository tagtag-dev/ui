<script setup lang="ts">
/**
 * 月份选择：`DateInput` 的月粒度封装，对外绑定 `YYYY-MM`。
 */
import {
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type InputVariant,
  type UIProp,
} from "../../ui";
import DateInput from "./DateInput.vue";

const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    min?: string | Date;
    max?: string | Date;
    placeholder?: string;
    size?: ControlSize;
    color?: ControlColor;
    variant?: InputVariant;
    disabled?: boolean;
    readonly?: boolean;
    clearable?: boolean;
    name?: string;
    id?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    min: undefined,
    max: undefined,
    placeholder: undefined,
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
</script>

<template>
  <DateInput
    v-model="model"
    granularity="month"
    :min="min"
    :max="max"
    :placeholder="placeholder"
    :size="size"
    :color="color"
    :variant="variant"
    :disabled="disabled"
    :readonly="readonly"
    :clearable="clearable"
    :name="name"
    :id="id"
    :ui="ui"
    :class="props.class"
  />
</template>
