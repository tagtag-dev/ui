<script setup lang="ts">
/** 页面骨架：标题行 → 可选页签 → 内容，全站页面统一从这里开始。 */
import type { ClassValue, PageTabItem, UIProp } from "../../ui";
import PageHeader from "./PageHeader.vue";
import PageTabs from "./PageTabs.vue";

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    tabs?: PageTabItem[];
    tab?: string;
    back?: boolean;
    size?: "md" | "sm";
    /** 透传给 `PageHeader` 的标题层级，页面级默认 h1。 */
    level?: "h1" | "h2" | "h3";
    /** 透传给内部 `PageHeader` 的 `ui`。 */
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  { size: "md", back: false, level: "h1" },
);

const emit = defineEmits<{
  back: [];
  "update:tab": [value: string];
}>();

defineSlots<{
  /** 页面主体内容。 */
  default?: () => unknown;
  /** 标题行下方的附加信息。 */
  meta?: () => unknown;
  /** 标题行右侧操作区。 */
  actions?: () => unknown;
}>();
</script>

<template>
  <div
    data-slot="root"
    class="animate-page-enter flex flex-col gap-4 motion-reduce:animate-none"
    :class="props.class"
  >
    <PageHeader
      :title="title"
      :description="description"
      :back="back"
      :size="size"
      :level="level"
      :ui="ui"
      @back="emit('back')"
    >
      <template v-if="$slots.meta" #meta><slot name="meta" /></template>
      <template v-if="$slots.actions" #actions><slot name="actions" /></template>
    </PageHeader>

    <PageTabs
      v-if="tabs?.length"
      :items="tabs"
      :model-value="tab ?? tabs[0]?.key"
      @update:model-value="emit('update:tab', $event)"
    />

    <slot />
  </div>
</template>
