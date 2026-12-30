<script setup lang="ts">
import { computed, ref } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import { flowNodeToneClasses, getFlowNodeDefinitions } from "../registry";
import type { FlowNodeType } from "../types";

const emit = defineEmits<{
  add: [type: FlowNodeType];
}>();

const definitions = computed(() => getFlowNodeDefinitions({ paletteOnly: true }));
const query = ref("");
const filteredDefinitions = computed(() => {
  const keyword = query.value.trim().toLowerCase();
  if (!keyword) return definitions.value;
  return definitions.value.filter(
    (definition) =>
      definition.label.toLowerCase().includes(keyword) ||
      definition.type.toLowerCase().includes(keyword) ||
      (definition.description ?? "").toLowerCase().includes(keyword),
  );
});

function onDragStart(event: DragEvent, type: FlowNodeType): void {
  if (!event.dataTransfer) return;
  event.dataTransfer.effectAllowed = "copy";
  event.dataTransfer.setData("application/x-tag-flow-node", type);
}
</script>

<template>
  <aside class="flex h-full flex-col gap-3 rounded-2xl border border-default bg-elevated/20 p-3">
    <div class="flex items-center justify-between gap-2">
      <div>
        <p class="text-11 font-semibold tracking-[0.08em] text-dimmed uppercase">节点</p>
        <p class="mt-0.5 text-10 text-dimmed">
          <span class="pointer-coarse:hidden">拖入画布，或点击追加</span>
          <span class="pointer-coarse:inline hidden">点击添加到画布</span>
        </p>
      </div>
      <span class="rounded-full bg-default px-1.5 py-0.5 text-10 font-medium text-dimmed">
        {{ filteredDefinitions.length }}
      </span>
    </div>

    <UInput
      v-model="query"
      icon="i-lucide-search"
      placeholder="搜索节点"
      size="sm"
      class="w-full"
    />

    <div
      class="flex min-h-0 flex-1 gap-1.5 overflow-x-auto pb-1 @min-[620px]:grid @min-[620px]:grid-cols-1 @min-[620px]:content-start @min-[620px]:gap-1 @min-[620px]:overflow-x-hidden @min-[620px]:overflow-y-auto @min-[620px]:pb-0 @min-[620px]:pr-0.5"
      data-flow-palette-list
    >
      <button
        v-for="definition in filteredDefinitions"
        :key="definition.type"
        type="button"
        draggable="true"
        :data-flow-palette="definition.type"
        class="group flex w-40 shrink-0 cursor-grab items-center gap-2.5 rounded-xl border border-transparent bg-default/60 p-2 text-left transition hover:-translate-y-px hover:border-primary/25 hover:bg-default hover:shadow-sm active:cursor-grabbing @min-[620px]:w-full @min-[620px]:shrink"
        @click="emit('add', definition.type)"
        @dragstart="onDragStart($event, definition.type)"
      >
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 transition-transform group-hover:scale-105"
          :class="flowNodeToneClasses(definition.type).badge"
        >
          <UIcon :name="definition.icon" class="size-4" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate text-xs font-semibold text-highlighted">
            {{ definition.label }}
          </span>
          <span class="block truncate text-10 text-dimmed">{{ definition.description }}</span>
        </span>
        <UIcon
          name="i-lucide-plus"
          class="size-3.5 shrink-0 text-dimmed opacity-0 transition-opacity group-hover:opacity-100"
        />
      </button>
      <p
        v-if="filteredDefinitions.length === 0"
        class="flex w-full flex-col items-center gap-1.5 rounded-xl border border-dashed border-default px-3 py-6 text-center @min-[620px]:w-auto"
      >
        <UIcon name="i-lucide-search-x" class="size-5 text-dimmed" />
        <span class="text-xs text-muted">没有匹配的节点</span>
        <span class="text-11 text-dimmed">换个关键词试试</span>
      </p>
    </div>

    <div class="space-y-1.5 rounded-xl bg-default/60 p-2.5">
      <p class="flex items-start gap-1.5 text-10 leading-4 text-dimmed">
        <UIcon name="i-lucide-link" class="mt-0.5 size-3 shrink-0" />
        点击节点右侧圆点，再点目标节点左侧圆点即可连线。
      </p>
      <p class="pointer-coarse:hidden flex items-start gap-1.5 text-10 leading-4 text-dimmed">
        <UIcon name="i-lucide-keyboard" class="mt-0.5 size-3 shrink-0" />
        Delete 删除选中，Alt + 方向键微调位置。
      </p>
    </div>
  </aside>
</template>
