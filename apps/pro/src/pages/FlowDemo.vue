<script setup lang="ts">
import { computed, nextTick, onMounted, shallowRef, watch } from "vue";
import {
  FlowDesigner,
  FlowRuntimePanel,
  addSignTask,
  batchCompleteFlowTasks,
  cancelFlowInstance,
  claimTask,
  completeFlowTask,
  createFlowSchema,
  delegateTask,
  getActiveNodeKeys,
  parseFlowInstance,
  parseFlowSchema,
  serializeFlowInstanceToString,
  serializeFlowSchemaToString,
  startFlowInstance,
  transferTask,
  validateFlowSchema,
  type CompleteTaskOptions,
  type FlowInstance,
  type FlowRuntimeOverlay,
  type FlowSchemaV1,
} from "@tagjs/pro/flow";
import { createFormSchema, type FormSchemaV1 } from "@tagjs/pro/designer";
import SlideDeck from "@/components/SlideDeck.vue";
import SlideSection from "@/components/SlideSection.vue";
import DeckPoster from "@/components/DeckPoster.vue";
import StageFrame from "@/components/StageFrame.vue";
import StatGrid from "@/components/StatGrid.vue";
import StepList from "@/components/StepList.vue";
import CodeCard from "@/components/CodeCard.vue";
import InstallBar from "@/components/InstallBar.vue";

const sampleSchema = createFlowSchema({
  id: "leave-flow-v2",
  title: "请假审批流程",
  nodes: [
    { key: "n1", type: "start", label: "发起申请", description: "员工提交请假单", x: 40, y: 200 },
    {
      key: "n2",
      type: "approval",
      label: "直属主管审批",
      description: "主管与总监会签",
      x: 256,
      y: 200,
      assignees: [
        { type: "user", value: "manager" },
        { type: "user", value: "director" },
      ],
      approvalMode: "all",
      formId: "leave-request",
      formBinding: {
        mode: "edit",
        fieldPermissions: { applicant: "readonly", reason: "required" },
      },
    },
    {
      key: "n3",
      type: "condition",
      label: "天数 > 3？",
      description: "按请假天数分流",
      x: 472,
      y: 200,
      expression: "days > 3",
    },
    {
      key: "n4",
      type: "fork",
      label: "并行审批",
      description: "人事与财务同时审批",
      x: 688,
      y: 120,
    },
    {
      key: "n5",
      type: "approval",
      label: "人事审批",
      description: "处理人：hr",
      x: 904,
      y: 20,
      assignees: [{ type: "user", value: "hr" }],
      formId: "leave-request",
    },
    {
      key: "n6",
      type: "approval",
      label: "财务审批",
      description: "处理人：finance",
      x: 904,
      y: 220,
      assignees: [{ type: "user", value: "finance" }],
      formId: "leave-request",
    },
    {
      key: "n7",
      type: "join",
      label: "并行汇聚",
      description: "等待两路审批完成",
      x: 1120,
      y: 120,
    },
    { key: "n8", type: "cc", label: "抄送行政", description: "知会行政备案", x: 1336, y: 120 },
    { key: "n9", type: "end", label: "结束", description: "流程归档", x: 1552, y: 120 },
    { key: "n10", type: "end", label: "结束", description: "直接归档", x: 688, y: 340 },
  ],
  edges: [
    { key: "e1", from: "n1", to: "n2" },
    { key: "e2", from: "n2", to: "n3" },
    { key: "e3", from: "n3", to: "n4", label: "是", condition: "days > 3" },
    { key: "e4", from: "n4", to: "n5" },
    { key: "e5", from: "n4", to: "n6" },
    { key: "e6", from: "n5", to: "n7" },
    { key: "e7", from: "n6", to: "n7" },
    { key: "e8", from: "n7", to: "n8" },
    { key: "e9", from: "n8", to: "n9" },
    { key: "e10", from: "n3", to: "n10", label: "否" },
  ],
});

const leaveFormSchema = createFormSchema({
  id: "leave-request",
  title: "请假申请",
  fields: [
    { key: "f1", name: "applicant", widget: "input", label: "申请人", span: 12, required: true },
    {
      key: "f2",
      name: "days",
      widget: "number",
      label: "请假天数",
      span: 12,
      rules: { min: 0.5, max: 30 },
    },
    { key: "f3", name: "reason", widget: "textarea", label: "请假事由", span: 24, required: true },
  ],
});

const formSchemas: Record<string, FormSchemaV1> = { "leave-request": leaveFormSchema };

const DRAFT_STORAGE_KEY = "tagjs-pro-flow-draft";

function readDraft(): FlowSchemaV1 | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? parseFlowSchema(raw) : null;
  } catch {
    return null;
  }
}

function writeDraft(schema: FlowSchemaV1): void {
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, serializeFlowSchemaToString(schema));
  } catch {
    // 隐私模式下 localStorage 不可写，忽略即可。
  }
}

const resetKey = shallowRef(0);
const designerRef = shallowRef<InstanceType<typeof FlowDesigner> | null>(null);
const initialSchema = shallowRef<FlowSchemaV1>(readDraft() ?? sampleSchema);
const latest = shallowRef<FlowSchemaV1>(initialSchema.value);
const schemaJson = shallowRef(serializeFlowSchemaToString(initialSchema.value));

const issues = computed(() => validateFlowSchema(latest.value));
const nodeCount = computed(() => latest.value.nodes.length);
const edgeCount = computed(() => latest.value.edges.length);

const runtimeSchema = shallowRef<FlowSchemaV1 | null>(null);
const instance = shallowRef<FlowInstance | null>(null);
const daysInput = shallowRef("5");
const runtimeError = shallowRef("");

const instanceStatusLabel = computed(() => {
  if (!instance.value) return "就绪";
  if (instance.value.status === "completed") return "已完成";
  if (instance.value.status === "cancelled") return "已取消";
  return "进行中";
});
const isInstanceLive = computed(
  () =>
    instance.value !== null &&
    instance.value.status !== "completed" &&
    instance.value.status !== "cancelled",
);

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
    activeKeys: getActiveNodeKeys(instance.value),
    completedKeys: instance.value.completedNodeKeys,
    issueKeys,
  };
});

const STORAGE_KEY = "tagjs-pro-flow-instance";

watch(instance, (value) => {
  try {
    if (!value) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, serializeFlowInstanceToString(value));
  } catch {
    // 隐私模式下 localStorage 不可写，忽略即可。
  }
});

function fitDesignerView(): void {
  nextTick(() => {
    requestAnimationFrame(() => {
      if (!designerRef.value) return;
      // 桌面首屏以可读缩放聚焦审批主链路，完整全图可通过工具栏「适应画布」查看。
      if (window.innerWidth >= 1024) designerRef.value.focusNode("n3", 0.72);
      else designerRef.value.fitView();
    });
  });
}

onMounted(() => {
  fitDesignerView();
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

watch(resetKey, fitDesignerView);

const capabilities = [
  {
    icon: "i-lucide-workflow",
    title: "节点编排",
    description: "开始、审批、条件、并行分支 / 汇聚、抄送、结束自由组合。",
  },
  {
    icon: "i-lucide-git-branch",
    title: "条件分支",
    description: "表达式驱动分流，连线条件可编辑并校验语法与默认分支。",
  },
  {
    icon: "i-lucide-user-check",
    title: "审批协同",
    description: "或签 / 会签 / 依次审批，处理人规则、认领转办与加签。",
  },
  {
    icon: "i-lucide-play-circle",
    title: "运行态引擎",
    description: "多令牌并行推进、建实例、推待办、驳回与取消。",
  },
  {
    icon: "i-lucide-database",
    title: "JSON 持久化",
    description: "Schema、实例快照与流程定义版本均可直接存取。",
  },
  {
    icon: "i-lucide-smartphone",
    title: "移动端适配",
    description: "窄屏单列排布，触摸平移、拖动节点与双指缩放。",
  },
];

const steps = [
  {
    icon: "i-lucide-mouse-pointer-2",
    title: "放入节点",
    description: "从物料面板拖入或点击节点卡片",
  },
  {
    icon: "i-lucide-link",
    title: "连接流程",
    description: "拖动节点圆点，按分支条件连线",
  },
  {
    icon: "i-lucide-layout-dashboard",
    title: "自动布局",
    description: "一键整理节点位置，保持画布整洁",
  },
];

const runtimeHints = [
  {
    icon: "i-lucide-git-branch",
    title: "条件分流",
    description: "天数 > 3 进入并行审批，否则直接归档。",
  },
  {
    icon: "i-lucide-users",
    title: "会签与并行",
    description: "主管与总监会签，人事 / 财务两路并行汇聚。",
  },
  {
    icon: "i-lucide-workflow",
    title: "自动推进",
    description: "抄送与结束节点自动通过，实例可 JSON 持久化。",
  },
];

const stats = computed(() => [
  {
    label: "流程节点",
    value: nodeCount.value,
    icon: "i-lucide-workflow",
    tone: "primary" as const,
  },
  {
    label: "连线",
    value: edgeCount.value,
    icon: "i-lucide-waypoints",
    tone: "info" as const,
  },
  {
    label: "校验问题",
    value: issues.value.length,
    icon: "i-lucide-shield-alert",
    tone: "warning" as const,
  },
  {
    label: "运行协议",
    value: "JSON",
    icon: "i-lucide-braces",
    tone: "success" as const,
  },
]);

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

function applyInstance(
  update: (current: FlowInstance, schema: FlowSchemaV1) => FlowInstance,
): void {
  if (!instance.value || !runtimeSchema.value) return;
  runtimeError.value = "";
  try {
    instance.value = update(instance.value, runtimeSchema.value);
  } catch (error) {
    runtimeError.value = error instanceof Error ? error.message : String(error);
  }
}

function actorForTask(taskKey: string): string | undefined {
  const task = instance.value?.tasks.find((item) => item.key === taskKey);
  return task?.owner ?? task?.assignee ?? task?.candidates?.[0];
}

function resolveComplete(taskKey: string, options: CompleteTaskOptions): void {
  applyInstance((current, schema) => completeFlowTask(current, schema, taskKey, options));
}

function resolveBatch(taskKeys: string[], options: CompleteTaskOptions): void {
  if (!instance.value || !runtimeSchema.value) return;
  runtimeError.value = "";
  const result = batchCompleteFlowTasks(instance.value, runtimeSchema.value, taskKeys, options);
  instance.value = result.instance;
  const failed = result.results.filter((item) => !item.ok);
  if (failed.length > 0) {
    runtimeError.value = failed.map((item) => item.error ?? item.taskKey).join("；");
  }
}

function resolveClaim(taskKey: string): void {
  const operator = actorForTask(taskKey);
  applyInstance((current) => claimTask(current, taskKey, operator ? { operator } : {}));
}

function resolveTransfer(taskKey: string, to: string): void {
  applyInstance((current) => transferTask(current, taskKey, { to }));
}

function resolveDelegate(taskKey: string, to: string): void {
  applyInstance((current) => delegateTask(current, taskKey, { to }));
}

function resolveAddSign(taskKey: string, to: string): void {
  applyInstance((current, schema) => addSignTask(current, schema, taskKey, { to }));
}

function stopRuntime(): void {
  if (!instance.value) return;
  instance.value = cancelFlowInstance(instance.value, "演示手动取消");
}

function onChange(schema: FlowSchemaV1): void {
  latest.value = schema;
  schemaJson.value = serializeFlowSchemaToString(schema);
  writeDraft(schema);
}

function onExport(json: string): void {
  schemaJson.value = json;
}

function reset(): void {
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // 忽略隐私模式下的存储异常。
  }
  resetKey.value += 1;
  initialSchema.value = sampleSchema;
  latest.value = sampleSchema;
  schemaJson.value = serializeFlowSchemaToString(sampleSchema);
  instance.value = null;
  runtimeSchema.value = null;
  runtimeError.value = "";
}

const integrationPoints = [
  "节点与连线引用强绑定，导入自动归一化并剔除非法连线。",
  "运行态仅依赖 Flow Schema：startFlowInstance 建实例，completeFlowTask 推待办。",
  "实例快照支持 v1 / v2 版本迁移，可直接 JSON 序列化存储。",
];

const snippet = `import { FlowDesigner } from "@tagjs/pro/flow";

<FlowDesigner
  :initial-schema="schema"
  @change="onChange"
  @export="onExport"
/>`;
</script>

<template>
  <SlideDeck
    :total="4"
    label="流程设计器"
    :chapters="['产品概览', '在线设计器', '运行态引擎', '产物与接入']"
  >
    <main id="deck-main" class="relative">
      <!-- 01 封面 -->
      <SlideSection :index="1" eyebrow="FLOW DESIGNER" title="企业级流程设计器" cover>
        <div class="pt-1 lg:pt-3">
          <div class="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div class="min-w-0 lg:col-span-5">
              <span class="biz-eyebrow">Flow Designer · BPM Runtime</span>
              <h1
                class="mt-5 text-4xl leading-[1.06] font-semibold tracking-[-0.045em] text-balance text-highlighted sm:text-5xl xl:text-6xl"
              >
                可视化编排<br />
                <span class="text-primary">审批流程</span>与规则
              </h1>
              <p class="mt-5 max-w-xl text-base leading-[1.8] text-pretty text-muted">
                审批、条件分支、并行网关、抄送与处理人规则自由组合。同一份 Flow JSON
                既驱动画布设计器，也直接驱动多令牌运行态引擎。
              </p>

              <div class="mt-7 flex flex-wrap items-center gap-3">
                <a href="#designer" class="vz-btn vz-btn-primary">
                  立即体验流程设计
                  <UIcon name="i-lucide-arrow-right" class="size-4" aria-hidden="true" />
                </a>
                <a href="#runtime" class="vz-btn vz-btn-secondary">运行一个审批实例</a>
              </div>

              <div class="mt-8">
                <StatGrid :items="stats" />
              </div>
            </div>

            <div class="min-w-0 lg:col-span-7">
              <DeckPoster variant="flow" />
              <div class="mt-6">
                <StepList :items="steps" />
              </div>
            </div>
          </div>

          <div
            class="mt-8 grid grid-cols-1 gap-5 border-t border-default pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-default"
          >
            <div
              v-for="item in capabilities.slice(0, 4)"
              :key="item.title"
              class="min-w-0 lg:px-5 lg:first:pl-0 lg:last:pr-0"
            >
              <div class="flex items-center gap-2.5">
                <span class="biz-icon-box size-8 rounded-none">
                  <UIcon :name="item.icon" class="size-4" aria-hidden="true" />
                </span>
                <p class="text-sm font-semibold text-highlighted">{{ item.title }}</p>
              </div>
              <p class="mt-2 text-xs leading-5 text-muted">{{ item.description }}</p>
            </div>
          </div>
        </div>
      </SlideSection>

      <!-- 02 设计器 -->
      <SlideSection
        id="designer"
        :index="2"
        eyebrow="LIVE PLAYGROUND"
        title="在线流程设计器"
        description="示例：请假审批流，涵盖会签、条件分支、并行网关（fork / join）与字段级权限。"
        wide
      >
        <template #actions>
          <UBadge
            v-if="issues.length === 0"
            color="success"
            variant="outline"
            size="sm"
            icon="i-lucide-circle-check"
            class="rounded-none"
          >
            Flow 校验通过
          </UBadge>
          <UBadge
            v-else
            color="warning"
            variant="outline"
            size="sm"
            icon="i-lucide-circle-alert"
            class="rounded-none"
          >
            {{ issues.length }} 个问题
          </UBadge>
          <UButton
            icon="i-lucide-rotate-ccw"
            label="重置为示例"
            color="neutral"
            variant="outline"
            size="sm"
            class="rounded-none"
            title="清除本地草稿并恢复示例流程"
            @click="reset"
          />
        </template>

        <FlowDesigner
          :key="resetKey"
          ref="designerRef"
          class="pro-deck-designer"
          :initial-schema="initialSchema"
          :runtime="runtimeOverlay"
          @change="onChange"
          @export="onExport"
        />

        <div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
          <span class="inline-flex items-center gap-1.5">
            <UIcon
              name="i-lucide-mouse-pointer-2"
              class="size-3.5 text-dimmed"
              aria-hidden="true"
            />
            首屏聚焦审批主链路，点「适应画布」查看全图
          </span>
          <span class="inline-flex items-center gap-1.5">
            <kbd class="biz-kbd">Alt + 方向键</kbd>
            微调位置
          </span>
          <span class="inline-flex items-center gap-1.5">
            <kbd class="biz-kbd">⌘/Ctrl + Z</kbd>
            撤销
          </span>
          <a
            href="#runtime"
            class="ml-auto inline-flex items-center gap-1 rounded-none font-medium text-primary hover:underline"
          >
            前往运行态验证
            <UIcon name="i-lucide-arrow-down" class="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </SlideSection>

      <!-- 03 运行态 -->
      <SlideSection
        id="runtime"
        :index="3"
        eyebrow="RUNTIME ENGINE"
        title="运行态审批引擎"
        description="按当前画布 Schema 启动真实实例，体验条件分流、并行汇聚与审批操作。"
        wide
      >
        <template #actions>
          <label class="flex items-center gap-2 text-xs font-medium text-muted">
            请假天数
            <UInput
              v-model="daysInput"
              type="number"
              name="days"
              autocomplete="off"
              min="1"
              max="30"
              size="sm"
              class="w-20"
              :ui="{ base: 'rounded-none' }"
              @keyup.enter="startRuntime"
            />
          </label>
          <UButton
            icon="i-lucide-play"
            :label="instance ? '重新启动' : '启动流程'"
            size="sm"
            color="primary"
            class="rounded-none"
            @click="startRuntime"
          />
        </template>

        <StageFrame
          title="流程运行控制台"
          :subtitle="
            instance
              ? '实例进度与待办任务实时更新，操作会自动持久化到本地快照'
              : '设置请假天数后启动实例，体验分支路由与多人审批协同'
          "
          :icon="instance ? 'i-lucide-activity' : 'i-lucide-play-circle'"
          :status="instanceStatusLabel"
          :live="isInstanceLive"
        >
          <template #meta>
            <span
              class="rounded-none border border-default px-2 py-0.5 font-mono text-10 text-muted"
            >
              days = {{ Number(daysInput) || 0 }}
            </span>
          </template>

          <div v-if="!instance" class="flex flex-col items-center py-6 text-center sm:py-8">
            <span class="biz-icon-box size-12 rounded-none">
              <UIcon name="i-lucide-play" class="size-5" aria-hidden="true" />
            </span>
            <h3 class="mt-4 text-base font-semibold text-highlighted">启动一个请假审批实例</h3>
            <p class="mx-auto mt-2 max-w-xl text-sm leading-6 text-pretty text-muted">
              天数大于 3
              进入人事与财务并行审批，汇聚后归档；否则直接结束。每一步处理记录都会实时写入实例历史。
            </p>
            <button type="button" class="vz-btn vz-btn-primary mt-5" @click="startRuntime">
              <UIcon name="i-lucide-play" class="size-4" aria-hidden="true" />
              以 {{ daysInput || 5 }} 天请假启动流程
            </button>
            <div class="mt-7 grid w-full max-w-4xl gap-4 text-left sm:grid-cols-3">
              <div
                v-for="item in runtimeHints"
                :key="item.title"
                class="biz-panel-sm rounded-none border border-default bg-muted/40 p-4"
              >
                <div class="flex items-center gap-2">
                  <UIcon :name="item.icon" class="size-4 text-primary" aria-hidden="true" />
                  <p class="text-xs font-semibold text-highlighted">{{ item.title }}</p>
                </div>
                <p class="mt-2 text-xs leading-5 text-muted">{{ item.description }}</p>
              </div>
            </div>
          </div>

          <div v-else class="pro-runtime-scroll -m-1 p-1">
            <FlowRuntimePanel
              :instance="instance"
              :schema="runtimeSchema ?? latest"
              :form-schemas="formSchemas"
              :error="runtimeError"
              @complete="resolveComplete"
              @batch-complete="resolveBatch"
              @claim="resolveClaim"
              @transfer="resolveTransfer"
              @delegate="resolveDelegate"
              @add-sign="resolveAddSign"
              @cancel="stopRuntime"
            />
          </div>
        </StageFrame>
      </SlideSection>

      <!-- 04 产物与接入 -->
      <SlideSection
        :index="4"
        eyebrow="DEVELOPER EXPERIENCE"
        title="Flow 协议与集成方式"
        description="Schema 与实例快照均为纯 JSON，可直接持久化到数据库或跨端同步。"
        wide
      >
        <div class="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <div class="min-w-0 lg:col-span-6">
            <CodeCard
              title="leave-flow.schema.json"
              icon="i-lucide-file-json"
              language="JSON"
              :code="schemaJson"
              copyable
            />
          </div>

          <div class="flex min-w-0 flex-col gap-4 lg:col-span-6">
            <InstallBar />

            <CodeCard
              title="集成示例.vue"
              icon="i-lucide-code-2"
              language="Vue 3"
              :code="snippet"
            />

            <div class="biz-panel border border-default bg-default p-4">
              <p class="vz-mono mb-2.5 text-11 font-medium tracking-wider text-dimmed uppercase">
                集成要点
              </p>
              <ul class="space-y-2 text-xs text-muted">
                <li v-for="text in integrationPoints" :key="text" class="flex items-start gap-2">
                  <UIcon
                    name="i-lucide-circle-check"
                    class="mt-0.5 size-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span class="leading-5">{{ text }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </SlideSection>
    </main>
  </SlideDeck>
</template>
