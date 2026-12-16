<script setup lang="ts">
import UIcon from "@nuxt/ui/components/Icon.vue";
import { FLOW_NODE_DEFINITIONS } from "../registry";
import type { FlowNodeType } from "../types";

const emit = defineEmits<{
  add: [type: FlowNodeType];
}>();

function onDragStart(event: DragEvent, type: FlowNodeType): void {
  if (!event.dataTransfer) return;
  event.dataTransfer.effectAllowed = "copy";
  event.dataTransfer.setData("application/x-tag-flow-node", type);
}
</script>

<template>
  <aside class="rounded-xl border border-default bg-default p-3">
    <h3 class="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">节点</h3>
    <div class="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
      <button
        v-for="definition in FLOW_NODE_DEFINITIONS"
        :key="definition.type"
        type="button"
        draggable="true"
        :data-flow-palette="definition.type"
        class="group flex min-w-0 items-center gap-2 rounded-lg border border-transparent px-1.5 py-1.5 text-left transition-colors hover:border-default hover:bg-elevated/60"
        @click="emit('add', definition.type)"
        @dragstart="onDragStart($event, definition.type)"
      >
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-elevated text-muted transition-colors group-hover:text-primary"
        >
          <UIcon :name="definition.icon" class="size-4" />
        </span>
        <span class="min-w-0">
          <span class="block truncate text-xs font-medium text-highlighted">
            {{ definition.label }}
          </span>
          <span class="block truncate text-[11px] text-dimmed">{{ definition.description }}</span>
        </span>
      </button>
    </div>
    <p class="mt-3 hidden text-[11px] leading-5 text-dimmed lg:block">
      拖入画布，或点击追加。<br />
      点击节点右侧圆点，再点目标节点左侧圆点即可连线。
    </p>
  </aside>
</template>
