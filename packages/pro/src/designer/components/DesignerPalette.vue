<script setup lang="ts">
import { computed, ref } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import type { WidgetDefinition } from "../registry";

const props = defineProps<{
  groups: Array<{ key: string; label: string; widgets: WidgetDefinition[] }>;
  hint?: string;
}>();

const emit = defineEmits<{
  add: [widget: string];
  "drag-start": [widget: string];
  "drag-end": [];
}>();

const query = ref("");
const total = computed(() => props.groups.reduce((sum, group) => sum + group.widgets.length, 0));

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
  <div class="flex h-full flex-col gap-3">
    <div>
      <div class="mb-2 flex items-center justify-between gap-2">
        <p class="text-11 font-semibold tracking-[0.08em] text-dimmed uppercase">组件库</p>
        <span class="rounded-full bg-elevated px-1.5 py-0.5 text-10 font-medium text-dimmed">
          {{ total }}
        </span>
      </div>
      <UInput
        v-model="query"
        icon="i-lucide-search"
        placeholder="搜索组件"
        size="sm"
        class="w-full"
      />
    </div>

    <div
      class="grid min-h-0 flex-1 grid-cols-3 content-start gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-4 @min-[620px]:block @min-[620px]:space-y-4"
    >
      <div
        v-for="group in filteredGroups"
        :key="group.key"
        class="contents @min-[620px]:block @min-[620px]:space-y-1.5"
      >
        <div class="hidden items-center gap-1.5 px-0.5 @min-[620px]:flex">
          <p class="text-10 font-semibold tracking-[0.1em] text-dimmed uppercase">
            {{ group.label }}
          </p>
          <span class="h-px flex-1 bg-default" />
          <span class="text-10 text-dimmed">{{ group.widgets.length }}</span>
        </div>
        <div class="contents @min-[620px]:grid @min-[620px]:grid-cols-2 @min-[620px]:gap-1.5">
          <button
            v-for="widget in group.widgets"
            :key="widget.widget"
            type="button"
            draggable="true"
            :title="`拖拽或点击添加${widget.label}`"
            class="group relative flex cursor-grab flex-col gap-1.5 rounded-xl border border-transparent bg-elevated/40 p-2 text-left transition hover:-translate-y-0.5 hover:border-primary/25 hover:bg-primary/5 hover:shadow-sm active:cursor-grabbing"
            @click="emit('add', widget.widget)"
            @dragstart="onDragStart($event, widget.widget)"
            @dragend="emit('drag-end')"
          >
            <span
              class="flex size-7 items-center justify-center rounded-lg bg-default text-muted ring-1 ring-default transition-colors group-hover:text-primary group-hover:ring-primary/25"
            >
              <UIcon :name="widget.icon ?? 'i-lucide-square-plus'" class="size-4" />
            </span>
            <span class="w-full truncate text-11 font-medium text-highlighted">
              {{ widget.label }}
            </span>
            <span
              class="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-primary/10 text-primary opacity-0 transition-opacity group-hover:opacity-100"
              aria-hidden="true"
            >
              <UIcon name="i-lucide-plus" class="size-3" />
            </span>
          </button>
        </div>
      </div>

      <p
        v-if="filteredGroups.length === 0"
        class="col-span-full flex flex-col items-center gap-2 rounded-xl border border-dashed border-default px-3 py-8 text-center"
      >
        <UIcon name="i-lucide-search-x" class="size-5 text-dimmed" />
        <span class="text-xs text-muted">没有匹配的组件</span>
        <span class="text-11 text-dimmed">换个关键词试试</span>
      </p>
    </div>

    <p
      class="flex items-start gap-1.5 rounded-lg bg-elevated/50 px-2 py-1.5 text-11 leading-4 text-dimmed"
    >
      <UIcon name="i-lucide-info" class="mt-0.5 size-3 shrink-0" />
      拖到画布任意位置；{{ hint ?? "点击会追加到表单末尾。" }}
    </p>
  </div>
</template>
