<script setup lang="ts">
/**
 * 字段栅格：`Descriptions` 的轻量预设（无标题 / 操作区），二者共用同一套渲染。
 * 需要标题、描边或更细的跨列控制时直接用 `Descriptions`。
 */
import { computed, useSlots } from "vue";
import {
  resolveUi,
  type ClassValue,
  type DescriptionsItem,
  type KeyValueItem,
  type UIProp,
} from "../../ui";
import Descriptions from "../data/Descriptions.vue";

const {
  class: klass,
  columns = 2,
  items: itemsProp,
  ui,
} = defineProps<{
  items: KeyValueItem[];
  columns?: 1 | 2 | 3;
  ui?: UIProp;
  class?: ClassValue;
}>();

const slots = useSlots();

const items = computed<DescriptionsItem[]>(() =>
  itemsProp.map((item) => ({
    key: item.label,
    label: item.label,
    value: item.value,
    mono: item.mono,
    span: item.span ? columns : undefined,
  })),
);

/** 只转发具名插槽；`default` 在此无渲染位置。 */
const slotNames = computed(() => Object.keys(slots).filter((name) => name !== "default"));

const resolvedUi = computed(() => resolveUi({}, ui));
</script>

<template>
  <Descriptions :items="items" :columns="columns" :ui="resolvedUi" :class="klass">
    <template v-for="name in slotNames" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Descriptions>
</template>
