<script setup lang="ts">
/**
 * 时间线：`UTimeline` 的薄封装。
 *
 * <p>保留原语的值模型、朝向与反向排列；补充 `ui` / `class` 收敛与
 * indicator / wrapper / date / title / description 插槽转发。
 */
import { computed } from "vue";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type TimelineItem,
  type UIProp,
} from "../../ui";

const model = defineModel<string | number>();

const props = withDefaults(
  defineProps<{
    items: TimelineItem[];
    size?: ControlSize;
    color?: ControlColor;
    orientation?: "vertical" | "horizontal";
    valueKey?: string;
    reverse?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    size: "md",
    color: "primary",
    orientation: "vertical",
    valueKey: "value",
    reverse: false,
    ui: undefined,
  },
);

const emit = defineEmits<{
  select: [event: Event, item: TimelineItem];
}>();

const resolvedUi = computed(() => resolveUi({}, props.ui, props.class));

function handleSelect(event: Event, item: TimelineItem): void {
  emit("select", event, item);
}
</script>

<template>
  <UTimeline
    v-model="model"
    :items="items"
    :size="size"
    :color="color"
    :orientation="orientation"
    :value-key="valueKey"
    :reverse="reverse"
    :ui="resolvedUi"
    @select="handleSelect"
  >
    <template v-if="$slots.indicator" #indicator="slotProps">
      <slot name="indicator" v-bind="slotProps" />
    </template>
    <template v-if="$slots.wrapper" #wrapper="slotProps">
      <slot name="wrapper" v-bind="slotProps" />
    </template>
    <template v-if="$slots.date" #date="slotProps">
      <slot name="date" v-bind="slotProps" />
    </template>
    <template v-if="$slots.title" #title="slotProps">
      <slot name="title" v-bind="slotProps" />
    </template>
    <template v-if="$slots.description" #description="slotProps">
      <slot name="description" v-bind="slotProps" />
    </template>
  </UTimeline>
</template>
