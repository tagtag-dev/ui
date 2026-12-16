<script setup lang="ts">
import { computed } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UFormField from "@nuxt/ui/components/FormField.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UTextarea from "@nuxt/ui/components/Textarea.vue";
import type { FlowEdge, FlowNode, FlowNodeDefinition } from "../types";

const props = defineProps<{
  node: FlowNode | null;
  edge: FlowEdge | null;
  upstream?: FlowNode | null;
  downstream?: FlowNode | null;
  definition?: FlowNodeDefinition;
}>();

const emit = defineEmits<{
  "update-node": [patch: Partial<Omit<FlowNode, "key">>, tag: string];
  "update-edge": [patch: Partial<Pick<FlowEdge, "label" | "condition">>, tag: string];
  remove: [];
  duplicate: [];
}>();

const isHumanNode = computed(() => props.node?.type === "approval" || props.node?.type === "task");
const isCondition = computed(() => props.node?.type === "condition");

function updateNode(patch: Partial<Omit<FlowNode, "key">>, field: string): void {
  if (!props.node) return;
  emit("update-node", patch, `node:${props.node.key}:${field}`);
}

function updateEdge(patch: Partial<Pick<FlowEdge, "label" | "condition">>, field: string): void {
  if (!props.edge) return;
  emit("update-edge", patch, `edge:${props.edge.key}:${field}`);
}
</script>

<template>
  <aside class="rounded-xl border border-default bg-default p-3" data-flow-inspector>
    <template v-if="node">
      <div class="mb-3 flex items-center gap-2">
        <span class="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <UIcon :name="definition?.icon ?? 'i-lucide-square'" class="size-4" />
        </span>
        <div class="min-w-0">
          <p class="text-xs font-semibold text-highlighted">节点属性</p>
          <p class="truncate text-[11px] text-dimmed">
            {{ definition?.label ?? node.type }} · {{ node.key }}
          </p>
        </div>
      </div>

      <div class="space-y-2.5">
        <UFormField label="标题" size="sm" class="w-full">
          <UInput
            :model-value="node.label"
            size="sm"
            class="w-full"
            @update:model-value="(value) => updateNode({ label: String(value ?? '') }, 'label')"
          />
        </UFormField>
        <UFormField label="说明" size="sm" class="w-full">
          <UTextarea
            :model-value="node.description ?? ''"
            :rows="2"
            size="sm"
            class="w-full"
            placeholder="展示在节点卡片上的补充说明"
            @update:model-value="
              (value) => updateNode({ description: String(value ?? '') }, 'description')
            "
          />
        </UFormField>
        <UFormField v-if="isHumanNode" label="处理人 / 角色" size="sm" class="w-full">
          <UInput
            :model-value="node.assignee ?? ''"
            size="sm"
            class="w-full"
            placeholder="如 manager 或 hr"
            @update:model-value="
              (value) => updateNode({ assignee: String(value ?? '') }, 'assignee')
            "
          />
        </UFormField>
        <UFormField v-if="isHumanNode" label="绑定表单 ID" size="sm" class="w-full">
          <UInput
            :model-value="node.formId ?? ''"
            size="sm"
            class="w-full"
            placeholder="对应表单 Schema id"
            @update:model-value="(value) => updateNode({ formId: String(value ?? '') }, 'formId')"
          />
        </UFormField>
        <UFormField v-if="isCondition" label="条件表达式" size="sm" class="w-full">
          <UTextarea
            :model-value="node.expression ?? ''"
            :rows="2"
            size="sm"
            class="w-full"
            placeholder="如 days > 3"
            @update:model-value="
              (value) => updateNode({ expression: String(value ?? '') }, 'expression')
            "
          />
        </UFormField>
        <p class="text-[11px] text-dimmed">
          位置：x {{ Math.round(node.x) }} · y {{ Math.round(node.y) }}
        </p>
      </div>

      <div class="mt-3 flex gap-1.5 border-t border-default pt-3">
        <UButton
          icon="i-lucide-copy-plus"
          label="复制"
          color="neutral"
          variant="soft"
          size="xs"
          @click="emit('duplicate')"
        />
        <UButton
          icon="i-lucide-trash-2"
          label="删除"
          color="error"
          variant="ghost"
          size="xs"
          @click="emit('remove')"
        />
      </div>
    </template>

    <template v-else-if="edge">
      <div class="mb-3 flex items-center gap-2">
        <span class="flex size-7 items-center justify-center rounded-lg bg-elevated text-muted">
          <UIcon name="i-lucide-spline" class="size-4" />
        </span>
        <div class="min-w-0">
          <p class="text-xs font-semibold text-highlighted">连线属性</p>
          <p class="truncate text-[11px] text-dimmed">{{ edge.key }}</p>
        </div>
      </div>

      <p class="mb-2 truncate rounded-lg bg-elevated/60 px-2 py-1.5 text-[11px] text-muted">
        {{ upstream?.label ?? edge.from }} → {{ downstream?.label ?? edge.to }}
      </p>

      <div class="space-y-2.5">
        <UFormField label="标签" size="sm" class="w-full">
          <UInput
            :model-value="edge.label ?? ''"
            size="sm"
            class="w-full"
            placeholder="如 通过 / 驳回"
            @update:model-value="(value) => updateEdge({ label: String(value ?? '') }, 'label')"
          />
        </UFormField>
        <UFormField label="分支条件" size="sm" class="w-full">
          <UTextarea
            :model-value="edge.condition ?? ''"
            :rows="2"
            size="sm"
            class="w-full"
            placeholder="如 days > 3"
            @update:model-value="
              (value) => updateEdge({ condition: String(value ?? '') }, 'condition')
            "
          />
        </UFormField>
      </div>

      <div class="mt-3 border-t border-default pt-3">
        <UButton
          icon="i-lucide-trash-2"
          label="删除连线"
          color="error"
          variant="ghost"
          size="xs"
          @click="emit('remove')"
        />
      </div>
    </template>

    <div v-else class="flex flex-col items-center gap-2 py-8 text-center">
      <UIcon name="i-lucide-mouse-pointer-click" class="size-6 text-dimmed" />
      <p class="text-xs text-muted">选中节点或连线后</p>
      <p class="text-[11px] text-dimmed">在这里编辑属性</p>
    </div>
  </aside>
</template>
