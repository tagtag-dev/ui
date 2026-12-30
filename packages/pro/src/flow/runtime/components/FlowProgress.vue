<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import FlowCanvas from "../../components/FlowCanvas.vue";
import type { FlowInstance } from "../types";
import type { FlowRuntimeOverlay, FlowSchemaV1 } from "../../types";
import { buildFlowRuntimeOverlay } from "../view";

const props = withDefaults(
  defineProps<{
    schema: FlowSchemaV1;
    instance?: FlowInstance | null;
    runtime?: FlowRuntimeOverlay;
    height?: string;
    /** 挂载与实例切换时自动适应画布，默认开启。 */
    autoFit?: boolean;
  }>(),
  {
    instance: null,
    runtime: undefined,
    height: "420px",
    autoFit: true,
  },
);

const canvas = ref<InstanceType<typeof FlowCanvas> | null>(null);

const overlay = computed<FlowRuntimeOverlay | undefined>(() => {
  if (props.runtime) return props.runtime;
  return props.instance ? buildFlowRuntimeOverlay(props.instance) : undefined;
});

function fit(): void {
  if (!props.autoFit) return;
  nextTick(() => canvas.value?.fitView());
}

onMounted(fit);
watch(() => props.schema, fit);
watch(() => props.instance?.id, fit);
watch(
  () => props.instance?.updatedAt,
  () => {
    if (props.autoFit) nextTick(() => canvas.value?.fitView());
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
