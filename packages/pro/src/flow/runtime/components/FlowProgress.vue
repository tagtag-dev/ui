<script setup lang="ts">
import { computed, nextTick, onMounted, watch, useTemplateRef } from "vue";
import FlowCanvas from "../../components/FlowCanvas.vue";
import type { FlowInstance } from "../types";
import type { FlowRuntimeOverlay, FlowSchemaV1 } from "../../types";
import { buildFlowRuntimeOverlay } from "../view";

const {
  instance = null,
  runtime,
  height = "420px",
  autoFit = true,
  schema,
} = defineProps<{
  schema: FlowSchemaV1;
  instance?: FlowInstance | null;
  runtime?: FlowRuntimeOverlay;
  height?: string;
  /** 挂载与实例切换时自动适应画布，默认开启。 */
  autoFit?: boolean;
}>();

const canvas = useTemplateRef<InstanceType<typeof FlowCanvas> | null>("canvas");

const overlay = computed<FlowRuntimeOverlay | undefined>(() => {
  if (runtime) return runtime;
  return instance ? buildFlowRuntimeOverlay(instance) : undefined;
});

function fit(): void {
  if (!autoFit) return;
  nextTick(() => canvas.value?.fitView());
}

onMounted(fit);
watch(() => schema, fit);
watch(() => instance?.id, fit);
watch(
  () => instance?.updatedAt,
  () => {
    if (autoFit) nextTick(() => canvas.value?.fitView());
  },
);
</script>

<template>
  <div class="relative" data-flow-progress>
    <FlowCanvas
      ref="canvas"
      :schema="schema"
      :selection="null"
      :runtime="overlay"
      :readonly="true"
      :height="height"
    />
  </div>
</template>
