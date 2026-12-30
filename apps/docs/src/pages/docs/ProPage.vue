<script setup lang="ts">
import { computed, ref } from "vue";
import {
  FormDesigner,
  SchemaRenderer,
  createFormSchema,
  serializeFormSchemaToString,
  type FormSchemaV1,
} from "@tagjs/pro/designer";
import {
  FlowApprovalPanel,
  FlowDesigner,
  FlowProgress,
  FlowRuntimePanel,
  FlowTaskList,
  FlowTimeline,
  addSignTask,
  batchCompleteFlowTasks,
  cancelFlowInstance,
  claimTask,
  completeFlowTask,
  createFlowSchema,
  delegateTask,
  serializeFlowSchemaToString,
  startFlowInstance,
  transferTask,
  type CompleteTaskOptions,
  type FlowInstance,
  type FlowSchemaV1,
  type FlowTask,
} from "@tagjs/pro/flow";
import ApiTable from "@/components/ApiTable.vue";
import CodeBlock from "@/components/CodeBlock.vue";
import DemoCard from "@/components/DemoCard.vue";
import DocsCallout from "@/components/DocsCallout.vue";
import DocsSection from "@/components/DocsSection.vue";
import PageTitle from "@/components/PageTitle.vue";
import { PRO_API_COMPONENTS } from "@/data/pro-api.generated";
import type { ApiComponent } from "@/data/api.generated";
import { vueSfc } from "@/lib/snippet";

const formSchema = createFormSchema({
  id: "docs-leave",
  title: "请假申请",
  fields: [
    {
      key: "f1",
      name: "applicant",
      widget: "input",
      label: "申请人",
      placeholder: "请输入姓名",
      span: 12,
      required: true,
    },
    {
      key: "f2",
      name: "department",
      widget: "select",
      label: "所属部门",
      span: 12,
      options: [
        { label: "产品研发", value: "rd" },
        { label: "市场运营", value: "marketing" },
        { label: "职能支持", value: "support" },
      ],
    },
    {
      key: "f3",
      name: "days",
      widget: "number",
      label: "请假天数",
      span: 12,
      help: "按 0.5 天为单位",
      rules: { min: 0.5, max: 30 },
    },
    {
      key: "f4",
      name: "reason",
      widget: "textarea",
      label: "请假事由",
      span: 24,
      required: true,
    },
  ],
});

const flowSchema = createFlowSchema({
  id: "docs-leave-flow",
  title: "请假审批流程",
  nodes: [
    { key: "n1", type: "start", label: "发起申请", description: "员工提交请假单", x: 40, y: 140 },
    {
      key: "n2",
      type: "approval",
      label: "直属主管审批",
      description: "审批人：manager",
      x: 240,
      y: 140,
      assignees: [{ type: "user", value: "manager" }],
      approvalMode: "any",
      formId: "docs-leave",
      formBinding: {
        mode: "edit",
        fieldPermissions: { department: "readonly", reason: "required" },
      },
    },
    {
      key: "n3",
      type: "condition",
      label: "天数 > 3？",
      description: "按请假天数分流",
      x: 440,
      y: 140,
      expression: "days > 3",
    },
    {
      key: "n4",
      type: "approval",
      label: "人事审批",
      description: "审批人：hr",
      x: 640,
      y: 40,
      assignees: [{ type: "user", value: "hr" }],
      formId: "docs-leave",
    },
    { key: "n5", type: "end", label: "结束", description: "直接归档", x: 640, y: 240 },
  ],
  edges: [
    { key: "e1", from: "n1", to: "n2" },
    { key: "e2", from: "n2", to: "n3" },
    { key: "e3", from: "n3", to: "n4", label: "是" },
    { key: "e4", from: "n3", to: "n5", label: "否" },
    { key: "e5", from: "n4", to: "n5" },
  ],
});

const flowForms = [
  {
    value: formSchema.id ?? "docs-leave",
    label: formSchema.title,
    fields: formSchema.fields.map((field) => ({ name: field.name, label: field.label })),
  },
];

const latestForm = ref<FormSchemaV1>(formSchema);
const latestFlow = ref<FlowSchemaV1>(flowSchema);
const exportedForm = ref(serializeFormSchemaToString(formSchema));
const exportedFlow = ref(serializeFlowSchemaToString(flowSchema));

const formCode = vueSfc(
  `<FormDesigner
  :initial-schema="schema"
  @change="onChange"
  @export="onExport"
/>`,
  `import { createFormSchema, FormDesigner, type FormSchemaV1 } from "@tagjs/pro/designer";

const schema = createFormSchema({
  id: "leave-request",
  title: "请假申请",
  fields: [
    { key: "f1", name: "applicant", widget: "input", label: "申请人", span: 24, required: true },
    { key: "f2", name: "days", widget: "number", label: "请假天数", span: 12, rules: { min: 0.5, max: 30 } },
    { key: "f3", name: "reason", widget: "textarea", label: "请假事由", span: 24 },
  ],
});

function onChange(schema: FormSchemaV1): void {
  // 自动保存或同步到后端
}

function onExport(json: string): void {
  // 导出 JSON Schema
}`,
);

const flowCode = vueSfc(
  `<FlowDesigner
  :initial-schema="schema"
  @change="onChange"
  @export="onExport"
/>`,
  `import { createFlowSchema, FlowDesigner, type FlowSchemaV1 } from "@tagjs/pro/flow";

const schema = createFlowSchema({
  id: "leave-flow",
  title: "请假审批流程",
  nodes: [
    { key: "n1", type: "start", label: "发起申请", x: 40, y: 140 },
    { key: "n2", type: "approval", label: "主管审批", x: 240, y: 140, assignees: [{ type: "user", value: "manager" }], approvalMode: "any" },
    { key: "n3", type: "condition", label: "天数 > 3？", x: 440, y: 140, expression: "days > 3" },
    { key: "n4", type: "end", label: "结束", x: 640, y: 140 },
  ],
  edges: [
    { key: "e1", from: "n1", to: "n2" },
    { key: "e2", from: "n2", to: "n3" },
    { key: "e3", from: "n3", to: "n4", label: "通过" },
  ],
});

function onChange(schema: FlowSchemaV1): void {
  // 保存流程定义
}

function onExport(json: string): void {
  // 导出流程 JSON
}`,
);

const formStats = computed(
  () => `${latestForm.value.fields.length} 个顶层字段 · ${exportedForm.value.length} 字节 Schema`,
);

const flowStats = computed(
  () => `${latestFlow.value.nodes.length} 个节点 · ${latestFlow.value.edges.length} 条连线`,
);

const rendererData = ref<Record<string, unknown>>({});

const runtimeInstance = ref<FlowInstance | null>(null);
const runtimeError = ref("");
const runtimeSelectedKey = ref("");
const runtimeFormSchemas: Record<string, FormSchemaV1> = {
  [formSchema.id ?? "docs-leave"]: formSchema,
};

const runtimeOpenTasks = computed(() => {
  const tasks = runtimeInstance.value?.tasks ?? [];
  return tasks.filter((task) => task.status === "pending" || task.status === "claimed");
});

const runtimeFocusTask = computed<FlowTask | null>(() => {
  const tasks = runtimeOpenTasks.value;
  return tasks.find((task) => task.key === runtimeSelectedKey.value) ?? tasks[0] ?? null;
});

const runtimeFocusFormSchema = computed<FormSchemaV1 | null>(() => {
  const task = runtimeFocusTask.value;
  const node = task ? flowSchema.nodes.find((item) => item.key === task.nodeKey) : undefined;
  const formId = node?.formBinding?.formId ?? node?.formId;
  return formId ? (runtimeFormSchemas[formId] ?? null) : null;
});

function startDocsRuntime(): void {
  runtimeError.value = "";
  runtimeSelectedKey.value = "";
  runtimeInstance.value = startFlowInstance(flowSchema, {
    variables: { days: 2 },
  });
}

function applyRuntime(update: (current: FlowInstance) => FlowInstance): void {
  if (!runtimeInstance.value) return;
  runtimeError.value = "";
  try {
    runtimeInstance.value = update(runtimeInstance.value);
  } catch (error) {
    runtimeError.value = error instanceof Error ? error.message : String(error);
  }
}

function runtimeActor(taskKey: string): string | undefined {
  const task = runtimeInstance.value?.tasks.find((item) => item.key === taskKey);
  return task?.owner ?? task?.assignee ?? task?.candidates?.[0];
}

function onRuntimeComplete(taskKey: string, options: CompleteTaskOptions): void {
  applyRuntime((current) => completeFlowTask(current, flowSchema, taskKey, options));
}

function onRuntimeBatch(taskKeys: string[], options: CompleteTaskOptions): void {
  if (!runtimeInstance.value) return;
  runtimeError.value = "";
  const result = batchCompleteFlowTasks(runtimeInstance.value, flowSchema, taskKeys, options);
  runtimeInstance.value = result.instance;
  const failed = result.results.filter((item) => !item.ok);
  if (failed.length > 0) {
    runtimeError.value = failed.map((item) => item.error ?? item.taskKey).join("；");
  }
}

function onRuntimeClaim(taskKey: string): void {
  const operator = runtimeActor(taskKey);
  applyRuntime((current) => claimTask(current, taskKey, operator ? { operator } : {}));
}

function onRuntimeTransfer(taskKey: string, to: string): void {
  applyRuntime((current) => transferTask(current, taskKey, { to }));
}

function onRuntimeDelegate(taskKey: string, to: string): void {
  applyRuntime((current) => delegateTask(current, taskKey, { to }));
}

function onRuntimeAddSign(taskKey: string, to: string): void {
  applyRuntime((current) => addSignTask(current, flowSchema, taskKey, { to }));
}

function onRuntimeCancel(): void {
  if (runtimeInstance.value) {
    runtimeInstance.value = cancelFlowInstance(runtimeInstance.value, "文档示例取消");
  }
}

function onRuntimeTaskAction(action: "approve" | "reject" | "claim", task: FlowTask): void {
  if (action === "claim") onRuntimeClaim(task.key);
  else onRuntimeComplete(task.key, { outcome: action });
}

function onRuntimeApprovalSubmit(payload: {
  taskKey: string;
  outcome: CompleteTaskOptions["outcome"];
  comment?: string;
  formData?: Record<string, unknown>;
  rejectTo?: string;
}): void {
  const { taskKey, ...rest } = payload;
  onRuntimeComplete(taskKey, rest);
}

const runtimePanelCode = vueSfc(
  `<FlowRuntimePanel
  :instance="instance"
  :schema="flowSchema"
  :form-schemas="formSchemas"
  @complete="onComplete"
  @batch-complete="onBatchComplete"
  @claim="onClaim"
  @transfer="onTransfer"
  @delegate="onDelegate"
  @add-sign="onAddSign"
  @cancel="onCancel"
/>`,
  `import { FlowRuntimePanel, completeFlowTask, type CompleteTaskOptions } from "@tagjs/pro/flow";

function onComplete(taskKey: string, options: CompleteTaskOptions): void {
  instance.value = completeFlowTask(instance.value, flowSchema, taskKey, options);
}`,
);

const runtimePartsCode = vueSfc(
  `<FlowProgress :schema="flowSchema" :instance="instance" />
<FlowTaskList :tasks="instance.tasks" @action="onTaskAction" />
<FlowApprovalPanel :task="task" :schema="flowSchema" :form-schema="formSchema" @submit="onSubmit" />
<FlowTimeline :instance="instance" reverse />`,
  `import {
  FlowApprovalPanel,
  FlowProgress,
  FlowTaskList,
  FlowTimeline,
} from "@tagjs/pro/flow";`,
);

const rendererCode = vueSfc(
  `<SchemaRenderer
  :schema="schema"
  :initial-state="{ applicant: '林可', department: 'rd', days: 2 }"
  submit-label="提交申请"
  show-reset
  @submit="onSubmit"
  @change="onChange"
/>`,
  `import { ref } from "vue";
import { SchemaRenderer, type FormSchemaV1 } from "@tagjs/pro/designer";

const schema = /* 由 FormDesigner 导出或 createFormSchema 生成的 FormSchemaV1 */;
const submitted = ref<Record<string, unknown>>({});

function onSubmit(data: Record<string, unknown>): void {
  submitted.value = data;
}

function onChange(state: Record<string, unknown>): void {
  // 实时同步草稿
}`,
);

const advancedDesignerCode = `<script setup lang="ts">
import {
  DesignerCanvas,
  DesignerCondition,
  DesignerInspector,
  DesignerPalette,
} from "@tagjs/pro/designer";
${"</" + "script>"}

<template>
  <div class="grid grid-cols-[14rem_1fr_18rem]">
    <DesignerPalette :groups="paletteGroups" @add="addWidget" @drag-start="startDrag" />
    <DesignerCanvas
      :fields="draft.fields"
      :selected-key="selectedKey"
      :drop-target="dropTarget"
      mode="design"
      @select="selectField"
      @remove="removeField"
      @duplicate="duplicateField"
      @drop-at="dropField"
    />
    <DesignerInspector
      :field="selectedField"
      :fields="flatFields"
      :siblings="siblings"
      :parent="parentField"
      :prop-fields="propFields"
      :field-count="flatFields.length"
      :container-count="containerCount"
      @update="updateField"
      @remove="removeField"
      @duplicate="duplicateField"
      @select="selectField"
    />
  </div>
  <DesignerCondition
    label="条件显隐"
    :rule="selectedField?.rule"
    :siblings="siblings"
    :self-key="selectedField?.key ?? ''"
    @update="updateRule"
  />
</template>`;

const advancedFlowCode = `<script setup lang="ts">
import { FlowCanvas, FlowInspector, FlowPalette } from "@tagjs/pro/flow";
${"</" + "script>"}

<template>
  <div class="grid grid-cols-[14rem_1fr_18rem]">
    <FlowPalette @add="addNode" />
    <FlowCanvas
      :schema="draft"
      :selection="selection"
      :runtime="runtime"
      @select-node="selectNode"
      @select-edge="selectEdge"
      @move-node="moveNode"
      @connect="connectNodes"
      @add-node="addNodeAt"
    />
    <FlowInspector
      :node="selectedNode"
      :edge="selectedEdge"
      :definition="definition"
      @update-node="updateNode"
      @update-edge="updateEdge"
      @remove="removeSelection"
      @duplicate="duplicateSelection"
    />
  </div>
</template>`;

function propRows(component: ApiComponent) {
  return component.props.map((item) => ({
    prop: item.optional ? `${item.name}?` : item.name,
    type: item.type || "—",
    default: item.default,
    description: item.description || "—",
  }));
}
</script>

<template>
  <PageTitle
    title="Pro 低代码"
    description="表单设计器与流程设计器：Schema 协议、拖拽编排、条件校验与运行态引擎，可按需引入独立子入口。"
    action-to="/docs/api"
    action-label="查看 UI API"
  />

  <div class="mt-8 space-y-10">
    <DocsSection
      title="概述"
      description="@tagjs/pro 是独立发布的增强包，提供 @tagjs/pro/designer 与 @tagjs/pro/flow 两个子入口。所有设计结果都序列化为纯 JSON Schema，运行态无需重新编译，可与业务后端直接交换。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <DocsCallout title="适用场景" tone="success">
          <ul class="list-disc space-y-1 pl-4">
            <li>后台需要可视化搭建表单，并导出可复用的 JSON Schema。</li>
            <li>审批、工单等流程需要拖拽编排节点、条件分支与审批人。</li>
            <li>希望设计器与运行态分离，运行态只依赖 Schema 与业务数据。</li>
          </ul>
        </DocsCallout>
        <DocsCallout title="接入前提" tone="warning">
          <ul class="list-disc space-y-1 pl-4">
            <li>宿主需使用 Vue 3 + Nuxt UI 语义令牌，设计器复用同一套主题。</li>
            <li>
              宿主样式在
              <code class="font-mono text-xs">@import "@tagjs/ui";</code>
              之后追加
              <code class="font-mono text-xs">@import "@tagjs/pro/styles.css";</code>
              ，Tailwind 才会扫描 Pro 组件使用的类名。
            </li>
            <li>
              拖拽画布依赖 Pointer Events，支持鼠标与触摸手势；键盘快捷键在焦点不在输入框时生效。
            </li>
          </ul>
        </DocsCallout>
      </div>
      <DocsCallout title="包结构" tone="neutral">
        <code class="font-mono text-xs">@tagjs/pro/designer</code> 负责表单
        Schema、字段操作与画布渲染；
        <code class="font-mono text-xs">@tagjs/pro/flow</code>
        提供流程节点、连线、自动布局与运行态引擎。
        两者共享 Nuxt UI 主题，但彼此不强制耦合，可按需单独引入。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="表单设计器"
      description="FormDesigner 内置物料面板、结构大纲、画布与属性面板，支持分组 / 分栏 / 标签页 / 折叠面板嵌套，以及条件显隐与长度校验。"
    >
      <DemoCard
        title="FormDesigner"
        description="拖入左侧物料或点击卡片即可添加字段；右上角可切换预览、导入导出 JSON。"
        :code="formCode"
        lang="vue"
        filename="FormDesignerDemo.vue"
        bare
      >
        <FormDesigner
          class="@min-[620px]:h-[640px]"
          :initial-schema="formSchema"
          @change="latestForm = $event"
          @export="exportedForm = $event"
        />
        <p class="mt-3 text-xs text-muted">{{ formStats }}</p>
      </DemoCard>
      <DocsCallout title="与运行态配合" tone="info">
        <code class="font-mono text-xs">SchemaRenderer</code> 直接消费设计器导出的
        <code class="font-mono text-xs">FormSchemaV1</code>
        ，负责字段渲染、校验、条件显隐与提交数据收集；编辑已有记录时可通过
        <code class="font-mono text-xs">initialState</code> 覆盖默认值。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="流程设计器"
      description="FlowDesigner 支持开始、审批、条件、并行分支 / 汇聚、抄送、任务、服务与结束节点，拖拽节点与圆点连线，内置自动布局、连线重连、撤销重做与 JSON 导入导出；属性面板可配置审批模式、处理人规则与表单字段权限。"
    >
      <DemoCard
        title="FlowDesigner"
        description="从物料面板拖入节点或点击添加，拖动节点圆点连线；运行态引擎可按 Schema 推演待办、条件分支与驳回。"
        :code="flowCode"
        lang="vue"
        filename="FlowDesignerDemo.vue"
        bare
      >
        <FlowDesigner
          class="@min-[620px]:h-[640px]"
          :initial-schema="flowSchema"
          :forms="flowForms"
          @change="latestFlow = $event"
          @export="exportedFlow = $event"
        />
        <p class="mt-3 text-xs text-muted">{{ flowStats }}</p>
      </DemoCard>
      <DocsCallout title="移动端与触摸" tone="info">
        窄屏下物料面板横向滚动、画布与属性面板单列堆叠；画布支持单指拖动节点与空白平移、双指捏合缩放、点按空白取消选择，连线圆点在触控设备上自动放大。运行态套件同样在窄屏单列排布并放大按钮与筛选触控区域。
      </DocsCallout>
      <DocsCallout title="运行态引擎" tone="info">
        使用
        <code class="font-mono text-xs">startFlowInstance</code> /
        <code class="font-mono text-xs">completeFlowTask</code> /
        <code class="font-mono text-xs">cancelFlowInstance</code>
        推进流程实例，支持多令牌并行、或签 / 会签 /
        依次审批、处理人解析、待办认领转办加签与抄送已读；
        <code class="font-mono text-xs">serializeFlowInstanceToString</code>
        可直接持久化到业务存储。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="运行态与扩展"
      description="SchemaRenderer 直接渲染设计器导出的 Schema；FlowRuntimePanel 组合只读进度图、待办列表、审批面板与时间线，也可按需单独使用 FlowProgress / FlowTaskList / FlowApprovalPanel / FlowTimeline。底层子组件 DesignerPalette / DesignerCanvas / DesignerInspector / DesignerCondition 与 FlowPalette / FlowCanvas / FlowInspector 暴露给需要自定义布局或工具栏的业务。"
    >
      <DocsCallout title="运行态组件套件" tone="info">
        把实例、流程 Schema 与表单字典交给
        <code class="font-mono text-xs">FlowRuntimePanel</code>
        ，进度图、待办筛选与批量处理、审批表单、审批时间线自动组合；事件交由业务调用引擎并持久化新实例。
      </DocsCallout>

      <div class="flex flex-wrap items-center gap-2">
        <UButton icon="i-lucide-play" label="启动示例流程" size="sm" @click="startDocsRuntime" />
        <UButton
          v-if="runtimeInstance"
          icon="i-lucide-rotate-ccw"
          label="重置运行态"
          color="neutral"
          variant="ghost"
          size="sm"
          @click="
            runtimeInstance = null;
            runtimeError = '';
          "
        />
        <span v-if="runtimeError" class="text-xs text-error">{{ runtimeError }}</span>
      </div>

      <DemoCard
        v-if="runtimeInstance"
        title="FlowRuntimePanel"
        description="一体化运行态面板：进度图 + 待办列表 + 审批面板 + 时间线 + 变量快照，事件回调给宿主更新实例。"
        :code="runtimePanelCode"
        lang="vue"
        filename="FlowRuntimePanelDemo.vue"
        bare
      >
        <FlowRuntimePanel
          :instance="runtimeInstance"
          :schema="flowSchema"
          :form-schemas="runtimeFormSchemas"
          :error="runtimeError"
          @complete="onRuntimeComplete"
          @batch-complete="onRuntimeBatch"
          @claim="onRuntimeClaim"
          @transfer="onRuntimeTransfer"
          @delegate="onRuntimeDelegate"
          @add-sign="onRuntimeAddSign"
          @cancel="onRuntimeCancel"
        />
      </DemoCard>
      <div
        v-else
        class="rounded-none border border-dashed border-default bg-default px-4 py-8 text-center text-sm text-muted"
      >
        点击「启动示例流程」创建实例，体验待办筛选、审批表单（字段权限自动生效）、转办加签与时间线。
      </div>

      <DemoCard
        v-if="runtimeInstance"
        title="子组件按需组合"
        description="需要自定义布局时可拆开使用 FlowProgress / FlowTaskList / FlowApprovalPanel / FlowTimeline。"
        :code="runtimePartsCode"
        lang="vue"
        filename="FlowRuntimePartsDemo.vue"
        bare
      >
        <div class="grid gap-3 lg:grid-cols-2">
          <FlowProgress :schema="flowSchema" :instance="runtimeInstance" height="240px" />
          <FlowTaskList
            :tasks="runtimeInstance.tasks"
            @action="onRuntimeTaskAction"
            @batch-action="onRuntimeBatch"
            @open="(task) => (runtimeSelectedKey = task.key)"
          />
          <FlowApprovalPanel
            :task="runtimeFocusTask"
            :schema="flowSchema"
            :form-schema="runtimeFocusFormSchema"
            @submit="onRuntimeApprovalSubmit"
            @claim="onRuntimeClaim"
            @transfer="(payload) => onRuntimeTransfer(payload.taskKey, payload.to)"
            @delegate="(payload) => onRuntimeDelegate(payload.taskKey, payload.to)"
            @add-sign="(payload) => onRuntimeAddSign(payload.taskKey, payload.to)"
          />
          <FlowTimeline :instance="runtimeInstance" reverse :limit="8" />
        </div>
      </DemoCard>

      <DemoCard
        title="SchemaRenderer 运行态"
        description="消费上面的请假申请 Schema：按 24 栅格渲染字段、执行必填与长度校验，提交后回传字段数据与完整表单状态。"
        :code="rendererCode"
        lang="vue"
        filename="SchemaRendererDemo.vue"
      >
        <SchemaRenderer
          :schema="formSchema"
          :initial-state="{ applicant: '林可', department: 'rd', days: 2 }"
          submit-label="提交申请"
          show-reset
          @submit="rendererData = $event"
        />
        <p v-if="Object.keys(rendererData).length" class="mt-3 text-xs text-muted">
          已提交字段：{{ Object.keys(rendererData).join("、") }}
        </p>
      </DemoCard>

      <p class="text-sm leading-relaxed text-muted">
        运行态组件与引擎配套：把 <code class="font-mono text-xs">FlowInstance</code>、流程 Schema
        与表单字典传给
        <code class="font-mono text-xs">FlowRuntimePanel</code>
        即可获得进度图、待办筛选与批量处理、审批表单（自动套用字段权限）、审批时间线；事件
        <code class="font-mono text-xs">complete</code> /
        <code class="font-mono text-xs">batch-complete</code> /
        <code class="font-mono text-xs">claim</code> /
        <code class="font-mono text-xs">transfer</code> /
        <code class="font-mono text-xs">delegate</code> /
        <code class="font-mono text-xs">add-sign</code> /
        <code class="font-mono text-xs">cancel</code>
        交给业务调用引擎并持久化新实例。
      </p>
      <p class="text-sm leading-relaxed text-muted">
        需要完全自定义设计器三栏布局、物料分组或属性面板时，可直接组合以下底层组件；完整的 props /
        emits 契约见下方 Pro API。
      </p>
      <CodeBlock :code="advancedDesignerCode" lang="vue" filename="CustomFormDesigner.vue" />
      <CodeBlock :code="advancedFlowCode" lang="vue" filename="CustomFlowDesigner.vue" />
    </DocsSection>

    <DocsSection
      title="Pro API"
      :description="`覆盖 ${PRO_API_COMPONENTS.length} 个 Pro 组件的 props / emits / slots 契约，同样由源码解析生成，pnpm check:api 会校验漂移。`"
    >
      <div class="space-y-6">
        <section
          v-for="component in PRO_API_COMPONENTS"
          :id="`pro-api-${component.name.toLowerCase()}`"
          :key="component.name"
          class="docs-anchor rounded-none border border-default bg-default p-5 sm:p-6"
        >
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h3 class="font-mono text-base font-semibold text-highlighted">
              {{ component.name }}
            </h3>
            <code class="min-w-0 max-w-full break-all text-11 text-dimmed">{{
              component.source
            }}</code>
          </div>

          <div class="mt-4 space-y-4">
            <ApiTable v-if="component.props.length" title="Props" :rows="propRows(component)" />

            <div v-if="component.emits.length" class="min-w-0 space-y-2">
              <h4
                class="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-dimmed uppercase"
              >
                <UIcon name="i-lucide-zap" class="size-3.5" />
                Emits
              </h4>
              <div class="overflow-x-auto rounded-none border border-default">
                <table class="w-full min-w-112 text-left text-sm">
                  <thead class="bg-elevated/60 text-xs text-muted">
                    <tr>
                      <th scope="col" class="px-3 py-2 font-medium">事件</th>
                      <th scope="col" class="px-3 py-2 font-medium">参数</th>
                      <th scope="col" class="px-3 py-2 font-medium">说明</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-default">
                    <tr v-for="item in component.emits" :key="item.name">
                      <td class="whitespace-nowrap px-3 py-2 font-mono text-xs text-highlighted">
                        {{ item.name }}
                      </td>
                      <td class="px-3 py-2 font-mono text-xs text-muted">
                        {{ item.type || "—" }}
                      </td>
                      <td class="px-3 py-2 text-xs text-muted">{{ item.description || "—" }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div v-if="component.slots.length" class="min-w-0 space-y-2">
              <h4
                class="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-dimmed uppercase"
              >
                <UIcon name="i-lucide-layers" class="size-3.5" />
                Slots
              </h4>
              <div class="overflow-x-auto rounded-none border border-default">
                <table class="w-full min-w-96 text-left text-sm">
                  <thead class="bg-elevated/60 text-xs text-muted">
                    <tr>
                      <th scope="col" class="px-3 py-2 font-medium">插槽</th>
                      <th scope="col" class="px-3 py-2 font-medium">说明</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-default">
                    <tr v-for="item in component.slots" :key="item.name">
                      <td class="whitespace-nowrap px-3 py-2 font-mono text-xs text-highlighted">
                        {{ item.name }}
                      </td>
                      <td class="px-3 py-2 text-xs text-muted">{{ item.description || "—" }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <p
              v-if="!component.props.length && !component.emits.length && !component.slots.length"
              class="text-xs text-muted"
            >
              无公开 props / emits / slots。
            </p>
          </div>
        </section>
      </div>
    </DocsSection>
  </div>
</template>
