<script setup lang="ts">
import { computed, ref } from "vue";
import {
  FormDesigner,
  SchemaRenderer,
  builtInWidgets,
  createFormSchema,
  leafFields,
  serializeFormSchemaToString,
  validateFormSchema,
  type FormSchemaV1,
} from "@tagjs/pro/designer";
import ProHeader from "@/components/ProHeader.vue";
import StatGrid from "@/components/StatGrid.vue";
import StepList from "@/components/StepList.vue";
import SectionHeading from "@/components/SectionHeading.vue";
import CapabilityPanel from "@/components/CapabilityPanel.vue";
import CodeCard from "@/components/CodeCard.vue";

const sampleSchema = createFormSchema({
  id: "leave-request",
  title: "请假申请",
  fields: [
    {
      key: "f1",
      name: "applicantGrid",
      widget: "grid",
      label: "申请人与部门",
      container: "grid",
      span: 24,
      children: [
        {
          key: "f2",
          name: "applicant",
          widget: "input",
          label: "申请人",
          placeholder: "请输入姓名",
          span: 12,
          required: true,
        },
        {
          key: "f3",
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
      ],
    },
    {
      key: "f4",
      name: "detailTabs",
      widget: "tabs",
      label: "申请详情",
      container: "tabs",
      span: 24,
      tabs: [
        { key: "basic", label: "基本信息" },
        { key: "extra", label: "补充说明" },
      ],
      children: [
        {
          key: "f5",
          name: "leaveType",
          widget: "select",
          label: "请假类型",
          span: 8,
          required: true,
          tab: "basic",
          options: [
            { label: "年假", value: "annual" },
            { label: "事假", value: "personal" },
            { label: "病假", value: "sick" },
          ],
        },
        {
          key: "f6",
          name: "startDate",
          widget: "date",
          label: "开始日期",
          span: 8,
          required: true,
          tab: "basic",
        },
        {
          key: "f7",
          name: "endDate",
          widget: "date",
          label: "结束日期",
          span: 8,
          required: true,
          tab: "basic",
        },
        {
          key: "f8",
          name: "days",
          widget: "number",
          label: "请假天数",
          span: 8,
          help: "按 0.5 天为单位",
          tab: "basic",
          rules: { min: 0.5, max: 30 },
        },
        {
          key: "f9",
          name: "reason",
          widget: "textarea",
          label: "请假事由",
          span: 24,
          required: true,
          tab: "basic",
          rules: { maxLength: 200 },
        },
        {
          key: "f10",
          name: "certificate",
          widget: "input",
          label: "病假证明编号",
          span: 24,
          help: "仅请假类型为病假时显示",
          tab: "extra",
          visible: { field: "leaveType", op: "eq", value: "sick" },
        },
      ],
    },
    {
      key: "f11",
      name: "advancedCollapse",
      widget: "collapse",
      label: "高级选项",
      container: "collapse",
      span: 24,
      collapsed: true,
      children: [
        {
          key: "f12",
          name: "urgent",
          widget: "switch",
          label: "加急审批",
          span: 24,
          description: "会同时通知直属主管与 HR",
        },
      ],
    },
  ],
});

const resetKey = ref(0);
const latest = ref<FormSchemaV1>(sampleSchema);
const schemaJson = ref(serializeFormSchemaToString(sampleSchema));
const runtimeMessage = ref("");

const runtimeInitialState = {
  applicant: "张三",
  leaveType: "annual",
  startDate: "2026-12-20",
  endDate: "2026-12-21",
  reason: "家中有事，申请年假两天。",
};

const issues = computed(() => validateFormSchema(latest.value));
const fieldCount = computed(() => leafFields(latest.value.fields).length);
const widgetCount = builtInWidgets.length;

const capabilities = [
  {
    icon: "i-lucide-layout-panel-top",
    title: "布局容器",
    description: "分组、分栏、标签页、折叠面板，可任意嵌套。",
  },
  {
    icon: "i-lucide-mouse-pointer-2",
    title: "拖拽编排",
    description: "物料拖入容器，支持跨容器移动与排序。",
  },
  {
    icon: "i-lucide-shield-check",
    title: "条件与校验",
    description: "visible 规则、必填、长度与异步校验。",
  },
  {
    icon: "i-lucide-braces",
    title: "Schema 协议",
    description: "导出纯 JSON，运行态零转换直接渲染。",
  },
];

const steps = [
  {
    icon: "i-lucide-layout-panel-top",
    title: "放入容器",
    description: "先用分组、分栏、标签页搭结构",
  },
  {
    icon: "i-lucide-mouse-pointer-2",
    title: "拖入字段",
    description: "物料可拖入任意容器并跨容器移动",
  },
  {
    icon: "i-lucide-sliders-horizontal",
    title: "调整属性",
    description: "栅格宽度、校验与显示条件实时生效",
  },
];

function countContainers(fields: FormSchemaV1["fields"]): number {
  return fields.reduce(
    (total, field) => total + (field.container ? 1 + countContainers(field.children ?? []) : 0),
    0,
  );
}

const containerCount = computed(() => countContainers(latest.value.fields));

const stats = computed(() => [
  { label: "内置物料", value: widgetCount, icon: "i-lucide-boxes", tone: "primary" as const },
  {
    label: "当前字段",
    value: fieldCount.value,
    icon: "i-lucide-list-tree",
    tone: "info" as const,
  },
  {
    label: "布局容器",
    value: containerCount.value,
    icon: "i-lucide-layout-panel-top",
    tone: "success" as const,
  },
  {
    label: "额外运行时依赖",
    value: 0,
    icon: "i-lucide-feather",
    tone: "warning" as const,
  },
]);

function onChange(schema: FormSchemaV1): void {
  latest.value = schema;
  schemaJson.value = serializeFormSchemaToString(schema);
}

function onExport(json: string): void {
  schemaJson.value = json;
}

function reset(): void {
  resetKey.value += 1;
  latest.value = sampleSchema;
  schemaJson.value = serializeFormSchemaToString(sampleSchema);
  runtimeMessage.value = "";
}

function onRuntimeSubmit(data: Record<string, unknown>): void {
  runtimeMessage.value = `运行态已提交 ${Object.keys(data).length} 个可见字段：${Object.keys(data).join("、")}`;
}

const snippet = `import { FormDesigner } from "@tagjs/pro/designer";

<FormDesigner
  :initial-schema="schema"
  @change="onChange"
  @export="onExport"
/>`;
</script>

<template>
  <div class="min-h-dvh bg-default">
    <ProHeader />

    <main class="relative overflow-hidden">
      <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 top-0 h-[440px]">
        <div
          class="absolute top-[-220px] left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
        />
        <div class="absolute top-16 right-[6%] size-48 rounded-full bg-info/10 blur-3xl" />
        <div class="absolute top-24 left-[8%] size-40 rounded-full bg-success/10 blur-3xl" />
      </div>

      <UContainer class="relative py-10 sm:py-14">
        <section
          class="grid items-start gap-8 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-10"
        >
          <div class="min-w-0">
            <span
              class="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-[11px] font-medium text-primary"
            >
              <UIcon name="i-lucide-sparkles" class="size-3.5" />
              免费开源 · MIT License
            </span>
            <h1
              class="mt-4 text-3xl font-semibold tracking-tight text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
            >
              拖拽生成
              <span class="bg-linear-to-r from-primary to-info bg-clip-text text-transparent">
                表单 Schema
              </span>
            </h1>
            <p class="mt-4 max-w-2xl text-base leading-7 text-muted">
              左侧搜索或拖入物料，先放分组 / 分栏 /
              标签页搭结构，再把字段拖进容器；右侧编辑栅格宽度、校验与显示条件。设计态产出纯
              JSON，运行态交给
              <code
                class="rounded bg-elevated px-1.5 py-0.5 font-mono text-[13px] text-highlighted"
              >
                SchemaForm
              </code>
              渲染，条件与校验被编译成函数，不存在第二套运行时。
            </p>
            <div class="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href="#designer"
                class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-medium text-inverted shadow-xs transition-colors hover:bg-primary/90"
              >
                打开设计器
                <UIcon name="i-lucide-arrow-down" class="size-4" />
              </a>
              <UButton
                icon="i-lucide-github"
                label="查看源码"
                color="neutral"
                variant="outline"
                to="https://github.com/tagtag-dev/ui"
                target="_blank"
              />
              <span class="text-[11px] text-dimmed">无需安装 · 打开即用</span>
            </div>
          </div>

          <CapabilityPanel
            title="设计能力"
            badge="Schema v1"
            :items="capabilities"
            footnote="设计态与运行态共用同一份 Schema，导出时自动剥离设计期 key。"
          />
        </section>

        <StatGrid class="mt-8" :items="stats" />
        <StepList class="mt-3" :items="steps" />

        <section id="designer" class="mt-12 scroll-mt-24">
          <SectionHeading
            eyebrow="01 · LIVE PLAYGROUND"
            title="设计器实例"
            description="示例：分栏 + 标签页 + 折叠面板，含条件字段与校验"
          >
            <UBadge
              v-if="issues.length === 0"
              color="success"
              variant="soft"
              size="sm"
              icon="i-lucide-circle-check"
            >
              Schema 校验通过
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
          </SectionHeading>

          <FormDesigner
            :key="resetKey"
            :initial-schema="sampleSchema"
            @change="onChange"
            @export="onExport"
          />

          <div
            class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-default bg-elevated/30 px-3 py-2 text-[11px] text-dimmed"
          >
            <span class="inline-flex items-center gap-1.5">
              <UIcon name="i-lucide-keyboard" class="size-3.5" />
              Alt + ↑/↓ 调整顺序
            </span>
            <span class="inline-flex items-center gap-1.5">
              <UIcon name="i-lucide-undo-2" class="size-3.5" />
              ⌘ / Ctrl + Z 撤销
            </span>
            <span class="inline-flex items-center gap-1.5">
              <UIcon name="i-lucide-play" class="size-3.5" />
              切到「预览」可校验必填与条件字段
            </span>
          </div>
        </section>

        <section class="mt-12">
          <SectionHeading
            eyebrow="02 · RUNTIME"
            title="运行态渲染"
            description="直接消费上方 Schema：条件、校验与 24 栅格自动生效"
          >
            <UBadge color="primary" variant="soft" size="sm" icon="i-lucide-radio">
              实时同步
            </UBadge>
          </SectionHeading>

          <div class="rounded-2xl border border-default bg-default p-4 shadow-xs sm:p-5">
            <SchemaRenderer
              :schema="latest"
              :initial-state="runtimeInitialState"
              submit-label="提交申请"
              show-reset
              @submit="onRuntimeSubmit"
              @reset="runtimeMessage = ''"
            />
            <p v-if="runtimeMessage" class="mt-3 text-xs text-primary">{{ runtimeMessage }}</p>
          </div>
        </section>

        <section class="mt-12">
          <SectionHeading
            eyebrow="03 · OUTPUT"
            title="产物与接入"
            description="导出即用：同一份 Schema 同时驱动设计态与运行态"
          />

          <div class="grid gap-4 lg:grid-cols-2">
            <CodeCard
              title="导出的 Schema"
              icon="i-lucide-code-2"
              language="JSON"
              :code="schemaJson"
              copyable
            />

            <CodeCard title="接入方式" icon="i-lucide-layers" language="TS" :code="snippet">
              <ul class="mt-4 space-y-2 text-sm text-muted">
                <li class="flex gap-2">
                  <UIcon name="i-lucide-circle-check" class="mt-0.5 size-4 shrink-0 text-primary" />
                  设计态与运行态共用同一份 Schema，导出时自动剥离设计期 key。
                </li>
                <li class="flex gap-2">
                  <UIcon name="i-lucide-circle-check" class="mt-0.5 size-4 shrink-0 text-primary" />
                  声明式 <code class="font-mono text-[13px]">visible</code> /
                  <code class="font-mono text-[13px]">disabled</code> 规则在渲染前编译为函数。
                </li>
                <li class="flex gap-2">
                  <UIcon name="i-lucide-circle-check" class="mt-0.5 size-4 shrink-0 text-primary" />
                  通过
                  <code class="font-mono text-[13px]">registerWidget</code> 注册业务物料即可扩展。
                </li>
              </ul>
            </CodeCard>
          </div>
        </section>

        <footer
          class="mt-12 flex flex-col items-center justify-between gap-3 border-t border-default/70 pt-6 text-xs text-muted sm:flex-row"
        >
          <p class="flex items-center gap-2">
            <UIcon name="i-lucide-boxes" class="size-4 text-primary" />
            TagTag Pro · MIT License
          </p>
          <div class="flex flex-wrap items-center justify-center gap-4">
            <RouterLink to="/flow" class="transition-colors hover:text-highlighted">
              流程设计器
            </RouterLink>
            <a
              href="https://github.com/tagtag-dev/ui"
              target="_blank"
              class="transition-colors hover:text-highlighted"
            >
              GitHub
            </a>
            <span class="text-dimmed">Vite+ · Vue 3 · Nuxt UI</span>
          </div>
        </footer>
      </UContainer>
    </main>
  </div>
</template>
