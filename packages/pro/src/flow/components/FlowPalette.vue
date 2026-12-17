<script setup lang="ts">
import UIcon from "@nuxt/ui/components/Icon.vue";
import { FLOW_NODE_DEFINITIONS } from "../registry";
import type { FlowNodeType } from "../types";

const emit = defineEmits<{
  add: [type: FlowNodeType];
}>();

const TONE: Record<FlowNodeType, string> = {
  start: "bg-success/10 text-success ring-success/20",
  end: "bg-elevated text-muted ring-default",
  task: "bg-primary/10 text-primary ring-primary/20",
  approval: "bg-primary/10 text-primary ring-primary/20",
  condition: "bg-warning/10 text-warning ring-warning/20",
  cc: "bg-info/10 text-info ring-info/20",
  service: "bg-success/10 text-success ring-success/20",
};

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
        <p class="text-[11px] font-semibold tracking-[0.08em] text-dimmed uppercase">节点</p>
        <p class="mt-0.5 text-[10px] text-dimmed">拖入画布，或点击追加</p>
      </div>
      <span class="rounded-full bg-default px-1.5 py-0.5 text-[10px] font-medium text-dimmed">
        {{ FLOW_NODE_DEFINITIONS.length }}
      </span>
    </div>

    <div
      class="grid min-h-0 flex-1 grid-cols-2 content-start gap-1 overflow-y-auto pr-0.5 lg:grid-cols-1"
    >
      <button
        v-for="definition in FLOW_NODE_DEFINITIONS"
        :key="definition.type"
        type="button"
        draggable="true"
        :data-flow-palette="definition.type"
        class="group flex w-full cursor-grab items-center gap-2.5 rounded-xl border border-transparent bg-default/60 p-2 text-left transition-all hover:-translate-y-px hover:border-primary/25 hover:bg-default hover:shadow-sm active:cursor-grabbing"
        @click="emit('add', definition.type)"
        @dragstart="onDragStart($event, definition.type)"
      >
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 transition-transform group-hover:scale-105"
          :class="TONE[definition.type]"
        >
          <UIcon :name="definition.icon" class="size-4" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate text-xs font-semibold text-highlighted">
            {{ definition.label }}
          </span>
          <span class="block truncate text-[10px] text-dimmed">{{ definition.description }}</span>
        </span>
        <UIcon
          name="i-lucide-plus"
          class="size-3.5 shrink-0 text-dimmed opacity-0 transition-opacity group-hover:opacity-100"
        />
      </button>
    </div>

    <div class="space-y-1.5 rounded-xl bg-default/60 p-2.5">
      <p class="flex items-start gap-1.5 text-[10px] leading-4 text-dimmed">
        <UIcon name="i-lucide-link" class="mt-0.5 size-3 shrink-0" />
        点击节点右侧圆点，再点目标节点左侧圆点即可连线。
      </p>
      <p class="flex items-start gap-1.5 text-[10px] leading-4 text-dimmed">
        <UIcon name="i-lucide-keyboard" class="mt-0.5 size-3 shrink-0" />
        Delete 删除选中，Alt + 方向键微调位置。
      </p>
    </div>
  </aside>
</template>
