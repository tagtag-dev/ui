<script setup lang="ts">
import { computed } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UFormField from "@nuxt/ui/components/FormField.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UTextarea from "@nuxt/ui/components/Textarea.vue";
import type { FlowEdge, FlowNode, FlowNodeDefinition, FlowNodeType } from "../types";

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

const TONE: Record<FlowNodeType, string> = {
  start: "bg-success/10 text-success ring-success/20",
  end: "bg-elevated text-muted ring-default",
  task: "bg-primary/10 text-primary ring-primary/20",
  approval: "bg-primary/10 text-primary ring-primary/20",
  condition: "bg-warning/10 text-warning ring-warning/20",
  cc: "bg-info/10 text-info ring-info/20",
  service: "bg-success/10 text-success ring-success/20",
};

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
  <aside
    class="flex h-full flex-col rounded-2xl border border-default bg-elevated/20 p-3"
    data-flow-inspector
  >
    <template v-if="node">
      <div class="flex items-start gap-2.5">
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-lg ring-1"
          :class="TONE[node.type]"
        >
          <UIcon :name="definition?.icon ?? 'i-lucide-square'" class="size-4" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-highlighted">节点属性</p>
          <p class="truncate text-[10px] text-dimmed">
            {{ definition?.label ?? node.type }} · {{ node.key }}
          </p>
        </div>
      </div>

      <div class="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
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

        <div
          class="flex items-center gap-2 rounded-lg bg-default/60 px-2.5 py-2 text-[10px] text-dimmed"
        >
          <UIcon name="i-lucide-move" class="size-3.5 shrink-0" />
          位置
          <span class="font-mono text-muted">x {{ Math.round(node.x) }}</span>
          <span class="font-mono text-muted">y {{ Math.round(node.y) }}</span>
          <span class="ml-auto">Alt + 方向键可微调</span>
        </div>
      </div>

      <div class="mt-3 flex gap-1.5 border-t border-default/70 pt-3">
        <UButton
          icon="i-lucide-copy-plus"
          label="复制节点"
          color="neutral"
          variant="soft"
          size="xs"
          block
          @click="emit('duplicate')"
        />
        <UButton
          icon="i-lucide-trash-2"
          label="删除"
          color="error"
          variant="soft"
          size="xs"
          block
          @click="emit('remove')"
        />
      </div>
    </template>

    <template v-else-if="edge">
      <div class="flex items-start gap-2.5">
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-elevated text-muted ring-1 ring-default"
        >
          <UIcon name="i-lucide-spline" class="size-4" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-highlighted">连线属性</p>
          <p class="truncate text-[10px] text-dimmed">{{ edge.key }}</p>
        </div>
      </div>

      <div class="mt-3 flex items-center gap-1.5 rounded-lg bg-default/60 px-2.5 py-2 text-[10px]">
        <span class="truncate text-muted">{{ upstream?.label ?? edge.from }}</span>
        <UIcon name="i-lucide-arrow-right" class="size-3 shrink-0 text-dimmed" />
        <span class="truncate text-highlighted">{{ downstream?.label ?? edge.to }}</span>
      </div>

      <div class="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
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

      <div class="mt-3 border-t border-default/70 pt-3">
        <UButton
          icon="i-lucide-trash-2"
          label="删除连线"
          color="error"
          variant="soft"
          size="xs"
          block
          @click="emit('remove')"
        />
      </div>
    </template>

    <div
      v-else
      class="flex h-full flex-col items-center justify-center gap-4 px-3 py-8 text-center"
    >
      <span
        class="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-primary/12 to-primary/5 text-primary ring-1 ring-primary/15"
      >
        <UIcon name="i-lucide-mouse-pointer-click" class="size-5" />
      </span>
      <div class="space-y-1">
        <p class="text-sm font-semibold text-highlighted">选中节点或连线</p>
        <p class="text-[11px] leading-5 text-muted">属性会显示在这里，改完立即同步到画布。</p>
      </div>
      <div class="w-full space-y-1.5 rounded-xl bg-default/60 p-3 text-left">
        <p class="flex items-center gap-1.5 text-[10px] text-muted">
          <UIcon name="i-lucide-link" class="size-3.5 shrink-0 text-dimmed" />
          点击右侧圆点开始连线
        </p>
        <p class="flex items-center gap-1.5 text-[10px] text-muted">
          <UIcon name="i-lucide-copy" class="size-3.5 shrink-0 text-dimmed" />
          ⌘/Ctrl + D 复制节点
        </p>
        <p class="flex items-center gap-1.5 text-[10px] text-muted">
          <UIcon name="i-lucide-layout-dashboard" class="size-3.5 shrink-0 text-dimmed" />
          顶部「自动布局」一键整理
        </p>
      </div>
    </div>
  </aside>
</template>
