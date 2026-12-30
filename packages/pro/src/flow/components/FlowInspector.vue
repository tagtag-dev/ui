<script setup lang="ts">
import { computed } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UFormField from "@nuxt/ui/components/FormField.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import USelectMenu from "@nuxt/ui/components/SelectMenu.vue";
import UTextarea from "@nuxt/ui/components/Textarea.vue";
import {
  FLOW_APPROVAL_MODES,
  flowNodeToneClasses,
  getFlowNodeDefinition,
  hasFlowInput,
  hasFlowOutput,
} from "../registry";
import { FLOW_ASSIGNEE_RULE_TYPES, assigneeRuleNeedsValue } from "../runtime/assignee";
import type {
  FlowAssigneeRule,
  FlowAssigneeRuleType,
  FlowEdge,
  FlowFieldAccess,
  FlowFormBinding,
  FlowNode,
  FlowNodeDefinition,
} from "../types";

const props = defineProps<{
  node: FlowNode | null;
  edge: FlowEdge | null;
  nodes?: FlowNode[];
  upstream?: FlowNode | null;
  downstream?: FlowNode | null;
  definition?: FlowNodeDefinition;
  forms?: Array<{
    value: string;
    label?: string;
    fields?: Array<{ name: string; label?: string }>;
  }>;
}>();

const emit = defineEmits<{
  "update-node": [patch: Partial<Omit<FlowNode, "key">>, tag: string];
  "update-edge": [patch: Partial<Pick<FlowEdge, "label" | "condition">>, tag: string];
  "reconnect-edge": [patch: { from?: string; to?: string }];
  remove: [];
  duplicate: [];
}>();

const resolvedDefinition = computed<FlowNodeDefinition | undefined>(() => {
  if (props.definition) return props.definition;
  return props.node ? getFlowNodeDefinition(props.node.type) : undefined;
});

const isHumanNode = computed(() => props.node?.type === "approval" || props.node?.type === "task");
const isCondition = computed(() => props.node?.type === "condition");
const isService = computed(() => props.node?.type === "service");
const serviceHandler = computed(() => {
  const handler = props.node?.props?.handler;
  return typeof handler === "string" ? handler : "";
});

function setServiceHandler(value: unknown): void {
  if (!props.node) return;
  const handler = String(value ?? "").trim();
  const next: Record<string, unknown> = { ...props.node.props };
  if (handler) next.handler = handler;
  else delete next.handler;
  updateNode({ props: Object.keys(next).length > 0 ? next : undefined }, "serviceHandler");
}

function updateNode(patch: Partial<Omit<FlowNode, "key">>, field: string): void {
  if (!props.node) return;
  emit("update-node", patch, `node:${props.node.key}:${field}`);
}

function updateCustomNode(patch: Partial<Omit<FlowNode, "key">>, field = "custom"): void {
  updateNode(patch, field);
}

function updateEdge(patch: Partial<Pick<FlowEdge, "label" | "condition">>, field: string): void {
  if (!props.edge) return;
  emit("update-edge", patch, `edge:${props.edge.key}:${field}`);
}

function edgeNodeOptions(kind: "source" | "target"): Array<{ label: string; value: string }> {
  const current = props.edge;
  return (props.nodes ?? [])
    .filter((node) => {
      if (kind === "source") {
        if (!hasFlowOutput(node.type)) return false;
        return !current || node.key !== current.to;
      }
      if (!hasFlowInput(node.type)) return false;
      return !current || node.key !== current.from;
    })
    .map((node) => ({ label: `${node.label} · ${node.key}`, value: node.key }));
}

const sourceOptions = computed(() => edgeNodeOptions("source"));
const targetOptions = computed(() => edgeNodeOptions("target"));

function setEdgeSource(value: unknown): void {
  const from = String(value ?? "");
  if (!props.edge || !from || from === props.edge.from) return;
  emit("reconnect-edge", { from });
}

function setEdgeTarget(value: unknown): void {
  const to = String(value ?? "");
  if (!props.edge || !to || to === props.edge.to) return;
  emit("reconnect-edge", { to });
}

const FIELD_ACCESS_OPTIONS: Array<{ label: string; value: FlowFieldAccess | "" }> = [
  { label: "继承默认", value: "" },
  { label: "可见", value: "visible" },
  { label: "只读", value: "readonly" },
  { label: "必填", value: "required" },
  { label: "隐藏", value: "hidden" },
];

const BINDING_MODE_OPTIONS: Array<{ label: string; value: "" | "create" | "edit" | "readonly" }> = [
  { label: "继承节点", value: "" },
  { label: "新建", value: "create" },
  { label: "编辑", value: "edit" },
  { label: "只读", value: "readonly" },
];

const approvalMode = computed(() => props.node?.approvalMode ?? "any");

const assigneeRules = computed<FlowAssigneeRule[]>(() => {
  const node = props.node;
  if (!node) return [];
  return node.assignees ?? [];
});

function writeRules(rules: FlowAssigneeRule[]): void {
  updateNode({ assignees: rules }, "assignees");
}

function addRule(): void {
  writeRules([...assigneeRules.value, { type: "user", value: "" }]);
}

function updateRule(index: number, patch: Partial<FlowAssigneeRule>): void {
  const rules = assigneeRules.value.map((rule, idx) =>
    idx === index ? { ...rule, ...patch } : rule,
  );
  writeRules(rules);
}

function removeRule(index: number): void {
  writeRules(assigneeRules.value.filter((_, idx) => idx !== index));
}

function ruleTypeValue(index: number): FlowAssigneeRuleType {
  return assigneeRules.value[index]?.type ?? "user";
}

function rulePlaceholder(type: FlowAssigneeRuleType): string {
  switch (type) {
    case "user":
      return "账号，多个用逗号";
    case "role":
      return "角色标识";
    case "dept":
      return "部门标识";
    case "formField":
      return "表单字段路径，如 applicant.id";
    case "expression":
      return "表达式，如 ownerIds";
    default:
      return "";
  }
}

function setApprovalMode(value: unknown): void {
  const mode = value === "all" || value === "sequential" ? value : "any";
  updateNode({ approvalMode: mode }, "approvalMode");
}

function setDueInMinutes(value: unknown): void {
  const minutes = Number(value);
  updateNode(
    { dueInMinutes: Number.isFinite(minutes) && minutes > 0 ? Math.round(minutes) : undefined },
    "dueInMinutes",
  );
}

const formBinding = computed<FlowFormBinding>(() => props.node?.formBinding ?? {});
const fieldPermissions = computed<Record<string, FlowFieldAccess>>(
  () => formBinding.value.fieldPermissions ?? {},
);
const hasFormOptions = computed(() => (props.forms?.length ?? 0) > 0);
const formOptions = computed(() => {
  const list = [
    { label: "未绑定表单", value: "" },
    ...(props.forms ?? []).map((form) => ({
      label: form.label ? `${form.label}（${form.value}）` : form.value,
      value: form.value,
    })),
  ];
  const current = props.node?.formId ?? "";
  if (current && !list.some((item) => item.value === current)) {
    list.push({ label: `${current}（当前）`, value: current });
  }
  return list;
});
const bindingFormOptions = computed(() => {
  const list = [
    { label: "继承节点表单", value: "" },
    ...(props.forms ?? []).map((form) => ({
      label: form.label ? `${form.label}（${form.value}）` : form.value,
      value: form.value,
    })),
  ];
  const current = formBinding.value.formId ?? "";
  if (current && !list.some((item) => item.value === current)) {
    list.push({ label: `${current}（当前）`, value: current });
  }
  return list;
});

const bindingFormId = computed(() => formBinding.value.formId ?? props.node?.formId ?? "");
const bindingFields = computed<Array<{ name: string; label: string }>>(() => {
  const formId = bindingFormId.value;
  const form = props.forms?.find((item) => item.value === formId);
  const list: Array<{ name: string; label: string }> = [];
  const seen = new Set<string>();
  for (const field of form?.fields ?? []) {
    if (!field.name || seen.has(field.name)) continue;
    seen.add(field.name);
    list.push({ name: field.name, label: field.label ?? field.name });
  }
  for (const name of Object.keys(fieldPermissions.value)) {
    if (seen.has(name)) continue;
    seen.add(name);
    list.push({ name, label: name });
  }
  return list;
});

function writeBinding(patch: Partial<FlowFormBinding>): void {
  const next: FlowFormBinding = { ...formBinding.value, ...patch };
  if (next.mode === undefined) delete next.mode;
  if (next.fieldPermissions && Object.keys(next.fieldPermissions).length === 0) {
    delete next.fieldPermissions;
  }
  if (next.formId === undefined) delete next.formId;
  updateNode({ formBinding: next }, "formBinding");
}

function setBindingMode(value: unknown): void {
  const mode = value === "create" || value === "edit" || value === "readonly" ? value : undefined;
  writeBinding({ mode });
}

function setBindingFormId(value: unknown): void {
  const formId = String(value ?? "").trim();
  writeBinding({ formId: formId || undefined });
}

function setFieldPermission(name: string, access: unknown): void {
  const permissions = { ...fieldPermissions.value };
  if (
    access === "visible" ||
    access === "readonly" ||
    access === "required" ||
    access === "hidden"
  ) {
    permissions[name] = access;
  } else {
    delete permissions[name];
  }
  writeBinding({ fieldPermissions: permissions });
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
          :class="flowNodeToneClasses(node.type).badge"
        >
          <UIcon :name="resolvedDefinition?.icon ?? 'i-lucide-square'" class="size-4" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-highlighted">节点属性</p>
          <p class="truncate text-10 text-dimmed">
            {{ resolvedDefinition?.label ?? node.type }} · {{ node.key }}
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
        <UFormField v-if="isHumanNode" label="审批模式" size="sm" class="w-full">
          <USelectMenu
            :items="FLOW_APPROVAL_MODES"
            value-key="value"
            :model-value="approvalMode"
            size="sm"
            class="w-full"
            @update:model-value="setApprovalMode"
          />
        </UFormField>
        <UFormField v-if="isHumanNode" label="处理人规则" size="sm" class="w-full">
          <div class="space-y-1.5">
            <div
              v-if="assigneeRules.length === 0"
              class="rounded-lg bg-default/60 px-2.5 py-2 text-11 text-dimmed"
            >
              未配置处理人，将生成无人待办。
            </div>
            <div
              v-for="(rule, index) in assigneeRules"
              :key="index"
              class="space-y-1 rounded-lg bg-default/60 p-1.5"
            >
              <div class="flex items-center gap-1">
                <USelectMenu
                  :items="FLOW_ASSIGNEE_RULE_TYPES"
                  value-key="value"
                  :model-value="rule.type"
                  size="xs"
                  class="min-w-0 flex-1"
                  @update:model-value="
                    (value) => updateRule(index, { type: value as FlowAssigneeRuleType })
                  "
                />
                <UButton
                  icon="i-lucide-trash-2"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  aria-label="删除处理人规则"
                  @click="removeRule(index)"
                />
              </div>
              <UInput
                v-if="assigneeRuleNeedsValue(ruleTypeValue(index))"
                :model-value="rule.value ?? ''"
                size="xs"
                class="w-full"
                :placeholder="rulePlaceholder(ruleTypeValue(index))"
                @update:model-value="(value) => updateRule(index, { value: String(value ?? '') })"
              />
            </div>
            <UButton
              icon="i-lucide-plus"
              label="添加处理人规则"
              color="neutral"
              variant="soft"
              size="xs"
              block
              @click="addRule"
            />
          </div>
        </UFormField>
        <UFormField v-if="isHumanNode" label="处理时限（分钟）" size="sm" class="w-full">
          <UInput
            type="number"
            :model-value="node.dueInMinutes ? String(node.dueInMinutes) : ''"
            size="sm"
            class="w-full"
            placeholder="留空表示不限时"
            @update:model-value="setDueInMinutes"
          />
        </UFormField>
        <UFormField v-if="isHumanNode" label="绑定表单 ID" size="sm" class="w-full">
          <USelectMenu
            v-if="hasFormOptions"
            :items="formOptions"
            value-key="value"
            :model-value="node.formId ?? ''"
            size="sm"
            class="w-full"
            @update:model-value="(value) => updateNode({ formId: String(value ?? '') }, 'formId')"
          />
          <UInput
            v-else
            :model-value="node.formId ?? ''"
            size="sm"
            class="w-full"
            placeholder="对应表单 Schema id"
            @update:model-value="(value) => updateNode({ formId: String(value ?? '') }, 'formId')"
          />
        </UFormField>
        <UFormField v-if="isHumanNode" label="表单模式" size="sm" class="w-full">
          <USelectMenu
            :items="BINDING_MODE_OPTIONS"
            value-key="value"
            :model-value="formBinding.mode ?? ''"
            size="sm"
            class="w-full"
            @update:model-value="setBindingMode"
          />
        </UFormField>
        <UFormField v-if="isHumanNode" label="绑定表单（覆盖）" size="sm" class="w-full">
          <USelectMenu
            v-if="hasFormOptions"
            :items="bindingFormOptions"
            value-key="value"
            :model-value="formBinding.formId ?? ''"
            size="sm"
            class="w-full"
            @update:model-value="setBindingFormId"
          />
          <UInput
            v-else
            :model-value="formBinding.formId ?? ''"
            size="sm"
            class="w-full"
            placeholder="留空继承节点表单 ID"
            @update:model-value="setBindingFormId"
          />
        </UFormField>
        <UFormField
          v-if="isHumanNode && bindingFields.length > 0"
          label="字段权限"
          size="sm"
          class="w-full"
        >
          <div class="space-y-1.5">
            <div v-for="field in bindingFields" :key="field.name" class="flex items-center gap-1.5">
              <span class="min-w-0 flex-1 truncate text-11 text-muted" :title="field.name">
                {{ field.label }}
              </span>
              <div class="w-24 shrink-0">
                <USelectMenu
                  :items="FIELD_ACCESS_OPTIONS"
                  value-key="value"
                  :model-value="fieldPermissions[field.name] ?? ''"
                  size="xs"
                  class="w-full"
                  @update:model-value="(value) => setFieldPermission(field.name, value)"
                />
              </div>
            </div>
          </div>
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
        <UFormField v-if="isService" label="服务执行器标识" size="sm" class="w-full">
          <UInput
            :model-value="serviceHandler"
            size="sm"
            class="w-full"
            placeholder="留空使用节点 key"
            @update:model-value="setServiceHandler"
          />
          <template #hint>
            <span class="text-10 text-dimmed"> 运行态通过 services[handler] 注入前端执行函数 </span>
          </template>
        </UFormField>

        <slot
          name="inspector"
          :node="node"
          :definition="resolvedDefinition"
          :update="updateCustomNode"
        >
          <component
            :is="resolvedDefinition?.inspector"
            v-if="resolvedDefinition?.inspector"
            :node="node"
            :definition="resolvedDefinition"
            @update="updateCustomNode"
          />
        </slot>

        <div
          class="flex items-center gap-2 rounded-lg bg-default/60 px-2.5 py-2 text-10 text-dimmed"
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
          <p class="truncate text-10 text-dimmed">{{ edge.key }}</p>
        </div>
      </div>

      <div class="mt-3 flex items-center gap-1.5 rounded-lg bg-default/60 px-2.5 py-2 text-10">
        <span class="truncate text-muted">{{ upstream?.label ?? edge.from }}</span>
        <UIcon name="i-lucide-arrow-right" class="size-3 shrink-0 text-dimmed" />
        <span class="truncate text-highlighted">{{ downstream?.label ?? edge.to }}</span>
      </div>

      <div class="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
        <UFormField v-if="sourceOptions.length > 0" label="起点节点" size="sm" class="w-full">
          <USelectMenu
            :items="sourceOptions"
            value-key="value"
            :model-value="edge.from"
            size="sm"
            class="w-full"
            @update:model-value="setEdgeSource"
          />
        </UFormField>
        <UFormField v-if="targetOptions.length > 0" label="终点节点" size="sm" class="w-full">
          <USelectMenu
            :items="targetOptions"
            value-key="value"
            :model-value="edge.to"
            size="sm"
            class="w-full"
            @update:model-value="setEdgeTarget"
          />
        </UFormField>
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
        class="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-primary/10 to-primary/5 text-primary ring-1 ring-primary/15"
      >
        <UIcon name="i-lucide-mouse-pointer-click" class="size-5" />
      </span>
      <div class="space-y-1">
        <p class="text-sm font-semibold text-highlighted">选中节点或连线</p>
        <p class="text-11 leading-5 text-muted">属性会显示在这里，改完立即同步到画布。</p>
      </div>
      <div class="w-full space-y-1.5 rounded-xl bg-default/60 p-3 text-left">
        <p class="flex items-center gap-1.5 text-10 text-muted">
          <UIcon name="i-lucide-link" class="size-3.5 shrink-0 text-dimmed" />
          点击右侧圆点开始连线
        </p>
        <p class="flex items-center gap-1.5 text-10 text-muted">
          <UIcon name="i-lucide-copy" class="size-3.5 shrink-0 text-dimmed" />
          ⌘/Ctrl + D 复制节点
        </p>
        <p class="flex items-center gap-1.5 text-10 text-muted">
          <UIcon name="i-lucide-layout-dashboard" class="size-3.5 shrink-0 text-dimmed" />
          顶部「自动布局」一键整理
        </p>
      </div>
    </div>
  </aside>
</template>
