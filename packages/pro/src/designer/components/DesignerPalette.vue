<script setup lang="ts">
import { computed, ref } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import type { WidgetDefinition } from "../registry";

const props = defineProps<{
  groups: Array<{ key: string; label: string; widgets: WidgetDefinition[] }>;
}>();

const emit = defineEmits<{
  add: [widget: string];
  "drag-start": [widget: string];
  "drag-end": [];
}>();

const query = ref("");

const filteredGroups = computed(() => {
  const keyword = query.value.trim().toLowerCase();
  if (!keyword) return props.groups;
  return props.groups
    .map((group) => ({
      ...group,
      widgets: group.widgets.filter((widget) => {
        return (
          widget.label.toLowerCase().includes(keyword) ||
          widget.widget.toLowerCase().includes(keyword) ||
          group.label.toLowerCase().includes(keyword)
        );
      }),
    }))
    .filter((group) => group.widgets.length > 0);
});

function onDragStart(event: DragEvent, widget: string): void {
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "copy";
    event.dataTransfer.setData("text/plain", widget);
  }
  emit("drag-start", widget);
}
</script>

<template>
  <div class="space-y-3">
    <UInput
      v-model="query"
      icon="i-lucide-search"
      placeholder="搜索组件"
      size="sm"
      class="w-full"
    />
    <p v-if="filteredGroups.length === 0" class="px-1 py-4 text-center text-xs text-dimmed">
      没有匹配的组件
    </p>
    <div v-for="group in filteredGroups" :key="group.key" class="space-y-1">
      <p class="px-1 text-[11px] font-medium text-dimmed">{{ group.label }}</p>
      <UButton
        v-for="widget in group.widgets"
        :key="widget.widget"
        :icon="widget.icon ?? 'i-lucide-square-plus'"
        :label="widget.label"
        color="neutral"
        variant="ghost"
        size="sm"
        block
        draggable="true"
        class="justify-start"
        @click="emit('add', widget.widget)"
        @dragstart="onDragStart($event, widget.widget)"
        @dragend="emit('drag-end')"
      />
    </div>
    <p v-if="query && filteredGroups.length > 0" class="px-1 text-[11px] text-dimmed">
      <UIcon name="i-lucide-info" class="mr-1 inline size-3" />
      点击组件也可添加到画布末尾
    </p>
  </div>
</template>
