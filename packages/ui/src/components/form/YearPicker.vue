<script setup lang="ts">
/**
 * 年份选择：`DateInput` 的年粒度封装，对外绑定 `YYYY`。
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

const {
  class: klass,
  min,
  max,
  placeholder,
  size = "md",
  color,
  variant,
  disabled = false,
  readonly = false,
  clearable = true,
  name,
  id,
  ui,
} = defineProps<{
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
}>();
</script>

<template>
  <DateInput
    v-model="model"
    granularity="year"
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
    :class="klass"
  />
</template>
