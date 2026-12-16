<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import {
  FlowDesigner,
  cancelFlowInstance,
  completeFlowTask,
  createFlowSchema,
  getCurrentNode,
  getPendingTask,
  isFlowFinished,
  parseFlowInstance,
  serializeFlowInstanceToString,
  serializeFlowSchemaToString,
  startFlowInstance,
  validateFlowSchema,
  type FlowInstance,
  type FlowRuntimeOverlay,
  type FlowSchemaV1,
} from "@tagjs/pro/flow";

const sampleSchema = createFlowSchema({
  id: "leave-flow",
  title: "请假审批流程",
  nodes: [
    { key: "n1", type: "start", label: "发起申请", description: "员工提交请假单", x: 40, y: 200 },
    {
      key: "n2",
      type: "approval",
      label: "直属主管审批",
      description: "审批人：manager",
      x: 240,
      y: 200,
      assignee: "manager",
      formId: "leave-request",
    },
    {
      key: "n3",
      type: "condition",
      label: "天数 > 3？",
      description: "按请假天数分流",
      x: 440,
      y: 200,
      expression: "days > 3",
    },
    {
      key: "n4",
      type: "approval",
      label: "人事审批",
      description: "审批人：hr",
      x: 640,
      y: 80,
      assignee: "hr",
      formId: "leave-request",
    },
    { key: "n5", type: "cc", label: "抄送行政", description: "知会行政备案", x: 840, y: 80 },
    { key: "n6", type: "end", label: "结束", description: "流程归档", x: 1040, y: 80 },
    { key: "n7", type: "end", label: "结束", description: "直接归档", x: 640, y: 340 },
  ],
  edges: [
    { key: "e1", from: "n1", to: "n2" },
    { key: "e2", from: "n2", to: "n3" },
    { key: "e3", from: "n3", to: "n4", label: "是" },
    { key: "e4", from: "n4", to: "n5" },
    { key: "e5", from: "n5", to: "n6" },
    { key: "e6", from: "n3", to: "n7", label: "否" },
  ],
});

const resetKey = ref(0);
const latest = ref<FlowSchemaV1>(sampleSchema);
const schemaJson = ref(serializeFlowSchemaToString(sampleSchema));
const copied = ref(false);

const issues = computed(() => validateFlowSchema(latest.value));
const nodeCount = computed(() => latest.value.nodes.length);
const edgeCount = computed(() => latest.value.edges.length);

const runtimeSchema = ref<FlowSchemaV1 | null>(null);
const instance = ref<FlowInstance | null>(null);
const daysInput = ref("5");
const runtimeError = ref("");

const pendingTask = computed(() => (instance.value ? getPendingTask(instance.value) : undefined));
const currentNode = computed(() =>
  instance.value && runtimeSchema.value
    ? getCurrentNode(instance.value, runtimeSchema.value)
    : undefined,
);
const finished = computed(() => (instance.value ? isFlowFinished(instance.value) : false));
const history = computed(() => (instance.value ? [...instance.value.history].reverse() : []));

const runtimeOverlay = computed<FlowRuntimeOverlay | undefined>(() => {
  if (!instance.value) return undefined;
  const issueKeys = [
    ...new Set(
      instance.value.issues
        .map((issue) => issue.nodeKey)
        .filter((key): key is string => Boolean(key)),
    ),
  ];
  return {
    activeKey: instance.value.currentNodeKey,
    completedKeys: instance.value.completedNodeKeys,
    issueKeys,
  };
});

const rejectTarget = computed(() => {
  if (!instance.value || !runtimeSchema.value || !instance.value.currentNodeKey) return undefined;
  const schema = runtimeSchema.value;
  const visited = new Set<string>([instance.value.currentNodeKey]);
  let frontier = [instance.value.currentNodeKey];
  while (frontier.length > 0) {
    const upcoming: string[] = [];
    for (const key of frontier) {
      for (const edge of schema.edges) {
        if (edge.to !== key || visited.has(edge.from)) continue;
        visited.add(edge.from);
        const node = schema.nodes.find((item) => item.key === edge.from);
        if (node && (node.type === "task" || node.type === "approval")) return node.key;
        upcoming.push(edge.from);
      }
    }
    frontier = upcoming;
  }
  return undefined;
});

const rejectLabel = computed(() => (rejectTarget.value ? "驳回上一审批" : "拒绝并取消"));

const STORAGE_KEY = "tagjs-pro-flow-instance";

watch(instance, (value) => {
  try {
    if (!value) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, serializeFlowInstanceToString(value));
  } catch {
    // 隐私模式下 localStorage 不可写，忽略即可。
  }
});

onMounted(() => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const restored = parseFlowInstance(raw);
    if (restored.schemaId !== sampleSchema.id) return;
    runtimeSchema.value = latest.value;
    instance.value = restored;
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
  }
});

const statusMeta = computed(() => {
  const status = instance.value?.status;
  if (!status) return { label: "未启动", color: "neutral" as const };
  if (status === "running") return { label: "进行中", color: "primary" as const };
  if (status === "completed") return { label: "已完成", color: "success" as const };
  return { label: "已取消", color: "warning" as const };
});

const historyIcon: Record<string, string> = {
  start: "i-lucide-play",
  auto: "i-lucide-zap",
  enter: "i-lucide-user-round",
  complete: "i-lucide-circle-check",
  end: "i-lucide-flag",
  cancel: "i-lucide-circle-x",
  error: "i-lucide-triangle-alert",
};

function startRuntime(): void {
  runtimeError.value = "";
  try {
    runtimeSchema.value = latest.value;
    instance.value = startFlowInstance(latest.value, {
      variables: { days: Number(daysInput.value) || 0 },
    });
  } catch (error) {
    instance.value = null;
    runtimeError.value = error instanceof Error ? error.message : String(error);
  }
}

function resolveTask(outcome: "approve" | "reject"): void {
  if (!instance.value || !runtimeSchema.value || !pendingTask.value) return;
  runtimeError.value = "";
  try {
    instance.value = completeFlowTask(instance.value, runtimeSchema.value, pendingTask.value.key, {
      outcome,
      ...(outcome === "reject" && rejectTarget.value ? { rejectTo: rejectTarget.value } : {}),
    });
  } catch (error) {
    runtimeError.value = error instanceof Error ? error.message : String(error);
  }
}

function stopRuntime(): void {
  if (!instance.value) return;
  instance.value = cancelFlowInstance(instance.value, "演示手动取消");
}

function formatTime(at: number): string {
  return new Date(at).toLocaleTimeString("zh-CN", { hour12: false });
}

function onChange(schema: FlowSchemaV1): void {
  latest.value = schema;
  schemaJson.value = serializeFlowSchemaToString(schema);
}

function onExport(json: string): void {
  schemaJson.value = json;
}

function reset(): void {
  resetKey.value += 1;
  latest.value = sampleSchema;
  schemaJson.value = serializeFlowSchemaToString(sampleSchema);
  instance.value = null;
  runtimeSchema.value = null;
  runtimeError.value = "";
}

async function copyJson(): Promise<void> {
  try {
    await navigator.clipboard.writeText(schemaJson.value);
    copied.value = true;
    window.setTimeout(() => {
      copied.value = false;
    }, 1600);
  } catch {
    copied.value = false;
  }
}

const snippet = `import { FlowDesigner } from "@tagjs/pro/flow";

<FlowDesigner
  :initial-schema="schema"
  @change="onChange"
  @export="onExport"
/>`;
</script>

<template>
  <div class="min-h-dvh bg-elevated/20">
    <header class="border-b border-default bg-default/80 backdrop-blur">
      <UContainer class="flex h-16 items-center gap-3">
        <span class="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UIcon name="i-lucide-workflow" class="size-5" />
        </span>
        <div class="min-w-0">
          <p class="text-sm font-semibold text-highlighted">TagTag Pro</p>
          <p class="truncate text-xs text-muted">低代码通用拖拽 · 流程设计器</p>
        </div>
        <div class="ml-auto flex items-center gap-2">
          <UBadge color="primary" variant="soft" size="sm">MIT</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">Flow v1</UBadge>
          <UButton
            icon="i-lucide-layout-template"
            label="表单设计器"
            color="neutral"
            variant="ghost"
            size="sm"
            to="/"
          />
          <UButton
            icon="i-lucide-github"
            color="neutral"
            variant="ghost"
            size="sm"
            aria-label="源码"
            to="https://github.com/tagtag-dev/ui"
            target="_blank"
          />
        </div>
      </UContainer>
    </header>

    <main>
      <UContainer class="py-10 sm:py-14">
        <section class="max-w-3xl">
          <UBadge color="primary" variant="soft" size="sm">
            <UIcon name="i-lucide-sparkles" class="mr-1 size-3.5" />
            免费开源增强层
          </UBadge>
          <h1 class="mt-4 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">
            拖拽编排审批流程
          </h1>
          <p class="mt-3 text-base leading-7 text-muted">
            开始、审批、条件分支、抄送与结束节点自由组合；节点位置、连线与分支条件都落在同一份 Flow
            Schema 里。设计态可导入导出 JSON，运行态引擎直接按这份协议推进实例，无需额外转换。
          </p>
          <div class="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <div>
              <p class="font-semibold text-highlighted">{{ nodeCount }}</p>
              <p class="text-xs text-muted">流程节点</p>
            </div>
            <div>
              <p class="font-semibold text-highlighted">{{ edgeCount }}</p>
              <p class="text-xs text-muted">连线</p>
            </div>
            <div>
              <p class="font-semibold text-highlighted">{{ issues.length }}</p>
              <p class="text-xs text-muted">校验问题</p>
            </div>
            <div>
              <p class="font-semibold text-highlighted">运行态</p>
              <p class="text-xs text-muted">按 Schema 推进</p>
            </div>
          </div>
        </section>

        <section
          class="mt-8 rounded-2xl border border-default bg-default p-3 shadow-sm sm:mt-10 sm:p-5"
        >
          <div class="mb-3 flex flex-wrap items-center gap-2 sm:mb-4">
            <h2 class="text-sm font-semibold text-highlighted">设计器实例</h2>
            <p class="text-xs text-muted">示例：请假审批（含条件分支与抄送）</p>
            <div class="ml-auto flex items-center gap-2">
              <UBadge
                v-if="issues.length === 0"
                color="success"
                variant="soft"
                size="sm"
                icon="i-lucide-circle-check"
              >
                Flow 校验通过
              </UBadge>
              <UBadge v-else color="warning" variant="soft" size="sm" icon="i-lucide-circle-alert">
                {{ issues.length }} 个问题
              </UBadge>
              <UButton
                icon="i-lucide-rotate-ccw"
                label="重置示例"
                color="neutral"
                variant="ghost"
                size="sm"
                @click="reset"
              />
            </div>
          </div>

          <FlowDesigner
            :key="resetKey"
            :initial-schema="sampleSchema"
            :runtime="runtimeOverlay"
            @change="onChange"
            @export="onExport"
          />
        </section>

        <div class="mt-6 grid gap-6 lg:grid-cols-2">
          <section class="min-w-0 rounded-2xl border border-default bg-default p-4 sm:p-5">
            <div class="mb-3 flex items-center gap-2">
              <UIcon name="i-lucide-code-2" class="size-4 text-primary" />
              <h2 class="text-sm font-semibold text-highlighted">导出的 Flow Schema</h2>
              <UButton
                class="ml-auto"
                :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
                :label="copied ? '已复制' : '复制 JSON'"
                color="neutral"
                variant="soft"
                size="xs"
                @click="copyJson"
              />
            </div>
            <pre
              class="max-h-96 overflow-auto rounded-xl bg-elevated/60 p-3 font-mono text-[12px] leading-5 text-muted"
            ><code>{{ schemaJson }}</code></pre>
          </section>

          <section class="min-w-0 rounded-2xl border border-default bg-default p-4 sm:p-5">
            <div class="mb-3 flex items-center gap-2">
              <UIcon name="i-lucide-layers" class="size-4 text-primary" />
              <h2 class="text-sm font-semibold text-highlighted">接入方式</h2>
            </div>
            <pre
              class="overflow-auto rounded-xl bg-elevated/60 p-3 font-mono text-[12px] leading-5 text-muted"
            ><code>{{ snippet }}</code></pre>
            <ul class="mt-4 space-y-2 text-sm text-muted">
              <li class="flex gap-2">
                <UIcon name="i-lucide-circle-check" class="mt-0.5 size-4 shrink-0 text-primary" />
                节点 key 与连线引用绑定，导入时自动归一化并丢弃非法连线。
              </li>
              <li class="flex gap-2">
                <UIcon name="i-lucide-circle-check" class="mt-0.5 size-4 shrink-0 text-primary" />
                连线条件与节点表达式保留为纯文本，运行态引擎可按需解析。
              </li>
              <li class="flex gap-2">
                <UIcon name="i-lucide-circle-check" class="mt-0.5 size-4 shrink-0 text-primary" />
                运行态只依赖 Flow Schema：`startFlowInstance` 建实例，`completeFlowTask` 推进待办。
              </li>
              <li class="flex gap-2">
                <UIcon name="i-lucide-circle-check" class="mt-0.5 size-4 shrink-0 text-primary" />
                条件分支按表达式求值，抄送 / 服务节点自动通过，实例可直接 JSON 持久化。
              </li>
            </ul>
          </section>
        </div>

        <section class="mt-6 rounded-2xl border border-default bg-default p-4 sm:p-5">
          <div class="mb-4 flex flex-wrap items-end gap-3">
            <div>
              <h2 class="text-sm font-semibold text-highlighted">运行态引擎</h2>
              <p class="mt-0.5 text-xs text-muted">
                按当前画布 Schema 启动实例，模拟审批推进与条件分流；实例自动保存在本地。
              </p>
            </div>
            <div class="ml-auto flex flex-wrap items-center gap-2">
              <label class="flex items-center gap-2 text-xs text-muted">
                请假天数
                <UInput v-model="daysInput" type="number" min="1" max="30" size="sm" class="w-20" />
              </label>
              <UButton
                icon="i-lucide-play"
                label="启动流程"
                size="sm"
                color="primary"
                @click="startRuntime"
              />
            </div>
          </div>

          <div
            v-if="!instance"
            class="rounded-xl border border-dashed border-default px-4 py-10 text-center text-sm text-muted"
          >
            点击「启动流程」创建实例；天数大于 3 时会进入人事审批，否则直接归档。
          </div>

          <div v-else class="grid gap-4 lg:grid-cols-2">
            <div class="min-w-0 rounded-xl border border-default bg-elevated/30 p-4">
              <div class="flex flex-wrap items-center gap-2">
                <UBadge :color="statusMeta.color" variant="soft" size="sm">
                  {{ statusMeta.label }}
                </UBadge>
                <span class="text-xs text-muted">实例 {{ instance.id }}</span>
                <UButton
                  v-if="!finished"
                  class="ml-auto"
                  icon="i-lucide-circle-x"
                  label="取消"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  @click="stopRuntime"
                />
              </div>

              <dl class="mt-4 space-y-2 text-sm">
                <div class="flex items-center justify-between gap-3">
                  <dt class="text-muted">当前节点</dt>
                  <dd class="font-medium text-highlighted">{{ currentNode?.label ?? "—" }}</dd>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <dt class="text-muted">已完成</dt>
                  <dd class="text-highlighted">{{ instance.completedNodeKeys.length }} 个节点</dd>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <dt class="text-muted">请假天数</dt>
                  <dd class="text-highlighted">{{ instance.variables.days ?? "—" }}</dd>
                </div>
              </dl>

              <div
                v-if="pendingTask"
                class="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-3"
              >
                <p class="text-xs text-muted">待办 · {{ pendingTask.assignee ?? "未指派" }}</p>
                <p class="mt-1 text-sm font-medium text-highlighted">{{ pendingTask.label }}</p>
                <div class="mt-3 flex gap-2">
                  <UButton
                    icon="i-lucide-check"
                    label="通过"
                    size="xs"
                    color="primary"
                    @click="resolveTask('approve')"
                  />
                  <UButton
                    icon="i-lucide-undo-2"
                    :label="rejectLabel"
                    size="xs"
                    color="error"
                    variant="soft"
                    @click="resolveTask('reject')"
                  />
                </div>
              </div>

              <p v-else-if="finished" class="mt-4 rounded-lg bg-elevated/60 p-3 text-sm text-muted">
                {{ instance.status === "completed" ? "流程已完成，无待办。" : "流程已取消。" }}
              </p>

              <p v-if="runtimeError" class="mt-3 text-xs text-error">{{ runtimeError }}</p>

              <ul v-if="instance.issues.length" class="mt-3 space-y-1 text-xs text-warning">
                <li v-for="(issue, index) in instance.issues" :key="index" class="flex gap-1.5">
                  <UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-3.5 shrink-0" />
                  {{ issue.message }}
                </li>
              </ul>
            </div>

            <div class="min-w-0 rounded-xl border border-default bg-elevated/30 p-4">
              <p class="text-xs font-medium text-muted">运行轨迹</p>
              <ol class="mt-3 space-y-2.5">
                <li v-for="(entry, index) in history" :key="index" class="flex gap-2 text-sm">
                  <UIcon
                    :name="historyIcon[entry.type] ?? 'i-lucide-circle'"
                    class="mt-0.5 size-4 shrink-0 text-primary"
                  />
                  <div class="min-w-0">
                    <p class="text-highlighted">{{ entry.message }}</p>
                    <p class="text-[11px] text-dimmed">{{ formatTime(entry.at) }}</p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        <p class="mt-8 text-center text-xs text-dimmed">
          提示：从左侧拖入节点；点击节点右侧圆点再点目标左侧圆点连线；Delete 删除选中，Alt +
          方向键微调位置，⌘/Ctrl + Z 撤销。
        </p>
      </UContainer>
    </main>
  </div>
</template>
