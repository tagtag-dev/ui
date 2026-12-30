<script setup lang="ts">
import { computed, shallowRef } from "vue";
import {
  FormDesigner,
  SchemaRenderer,
  builtInWidgets,
  createFormSchema,
  leafFields,
  parseFormSchema,
  serializeFormSchemaToString,
  toSubmitData,
  validateFormSchema,
  type FormSchemaV1,
} from "@tagjs/pro/designer";
import SlideDeck from "@/components/SlideDeck.vue";
import SlideSection from "@/components/SlideSection.vue";
import DeckPoster from "@/components/DeckPoster.vue";
import StageFrame from "@/components/StageFrame.vue";
import StatGrid from "@/components/StatGrid.vue";
import StepList from "@/components/StepList.vue";
import CodeCard from "@/components/CodeCard.vue";
import InstallBar from "@/components/InstallBar.vue";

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

const DRAFT_STORAGE_KEY = "tagjs-pro-form-draft";

function readDraft(): FormSchemaV1 | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? parseFormSchema(raw) : null;
  } catch {
    return null;
  }
}

function writeDraft(schema: FormSchemaV1): void {
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, serializeFormSchemaToString(schema));
  } catch {
    // 隐私模式下 localStorage 不可写，忽略即可。
  }
}

const resetKey = shallowRef(0);
const initialSchema = shallowRef<FormSchemaV1>(readDraft() ?? sampleSchema);
const latest = shallowRef<FormSchemaV1>(initialSchema.value);
const schemaJson = shallowRef(serializeFormSchemaToString(initialSchema.value));
const runtimeMessage = shallowRef("");

const runtimeInitialState: Record<string, unknown> = {
  applicant: "张三",
  leaveType: "annual",
  startDate: "2026-12-20",
  endDate: "2026-12-21",
  reason: "家中有事，申请年假两天。",
};
const runtimeState = shallowRef<Record<string, unknown>>({ ...runtimeInitialState });
const runtimePayload = computed(() => toSubmitData(latest.value, runtimeState.value));
const visibleFieldCount = computed(() => Object.keys(runtimePayload.value).length);
const visibleStateJson = computed(() => JSON.stringify(runtimePayload.value, null, 2));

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
  schemaJson.value = serializeFormSchemaToString(sampleSchema);
  runtimeState.value = { ...runtimeInitialState };
  runtimeMessage.value = "";
}

function onRuntimeChange(state: Record<string, unknown>): void {
  runtimeState.value = state;
}

function onRuntimeReset(): void {
  runtimeState.value = { ...runtimeInitialState };
  runtimeMessage.value = "";
}

function onRuntimeSubmit(data: Record<string, unknown>): void {
  runtimeMessage.value = `校验通过并已提交 ${Object.keys(data).length} 个可见字段。`;
}

const integrationPoints = [
  "设计态与运行态共用同一份 Schema，导出自动剥离设计期 key。",
  "声明式 visible / disabled 规则在渲染前编译为函数，无 eval 开销。",
  "支持通过 registerWidget 注册业务自定义物料并扩展属性面板。",
];

const snippet = `import { FormDesigner } from "@tagjs/pro/designer";

<FormDesigner
  :initial-schema="schema"
  @change="onChange"
  @export="onExport"
/>`;
</script>

<template>
  <SlideDeck
    :total="4"
    label="表单设计器"
    :chapters="['产品概览', '在线设计器', '运行态渲染', '产物与接入']"
  >
    <main id="deck-main" class="relative">
      <!-- 01 封面 -->
      <SlideSection :index="1" eyebrow="FORM DESIGNER" title="企业级表单设计器" cover>
        <div class="pt-1 lg:pt-3">
          <div class="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div class="min-w-0 lg:col-span-5">
              <span class="biz-eyebrow">Form Designer · Schema Driven</span>
              <h1
                class="mt-5 text-4xl leading-[1.06] font-semibold tracking-[-0.045em] text-balance text-highlighted sm:text-5xl xl:text-6xl"
              >
                拖拽构建<br />
                <span class="text-primary">企业级表单</span>引擎
              </h1>
              <p class="mt-5 max-w-xl text-base leading-[1.8] text-pretty text-muted">
                容器嵌套、24 栅格、条件显隐与校验规则一次编排完成。设计态输出纯 JSON，运行态由
                <code
                  class="rounded-none border border-default bg-elevated px-1.5 py-0.5 font-mono text-xs text-highlighted"
                  >SchemaRenderer</code
                >
                零转换直接渲染。
              </p>

              <div class="mt-7 flex flex-wrap items-center gap-3">
                <a href="#designer" class="vz-btn vz-btn-primary">
                  立即体验设计器
                  <UIcon name="i-lucide-arrow-right" class="size-4" aria-hidden="true" />
                </a>
                <a href="#runtime" class="vz-btn vz-btn-secondary">查看运行态效果</a>
              </div>

              <div class="mt-8">
                <StatGrid :items="stats" />
              </div>
            </div>

            <div class="min-w-0 lg:col-span-7">
              <DeckPoster variant="form" />
              <div class="mt-6">
                <StepList :items="steps" />
              </div>
            </div>
          </div>

          <!-- 底部核心能力通栏 -->
          <div
            class="mt-8 grid grid-cols-1 gap-5 border-t border-default pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-default"
          >
            <div
              v-for="item in capabilities"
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
        title="在线设计器"
        description="内置分栏、标签页与折叠面板示例，支持条件显隐、必填与长度校验。"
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
            Schema 校验通过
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
            title="清除本地草稿并恢复示例设计稿"
            @click="reset"
          />
        </template>

        <FormDesigner
          :key="resetKey"
          class="pro-deck-designer"
          :initial-schema="initialSchema"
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
            拖入物料到任意容器
          </span>
          <span class="inline-flex items-center gap-1.5">
            <kbd class="biz-kbd">Alt + ↑/↓</kbd>
            调整顺序
          </span>
          <span class="inline-flex items-center gap-1.5">
            <kbd class="biz-kbd">⌘/Ctrl + Z</kbd>
            撤销
          </span>
          <a
            href="#runtime"
            class="ml-auto inline-flex items-center gap-1 rounded-none font-medium text-primary hover:underline"
          >
            下方实时查看运行态
            <UIcon name="i-lucide-arrow-down" class="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </SlideSection>

      <!-- 03 运行态 -->
      <SlideSection
        id="runtime"
        :index="3"
        eyebrow="RUNTIME ENGINE"
        title="运行态渲染"
        description="与设计器共享同一份 Schema，左侧填写表单，右侧实时核对提交的可见字段与联动规则。"
        wide
      >
        <template #actions>
          <span class="biz-pill">
            <span class="size-1.5 rounded-none bg-primary" aria-hidden="true" />
            实时同步画布
          </span>
        </template>

        <div class="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <div class="min-w-0 lg:col-span-8">
            <StageFrame
              class="pro-stage-fit h-full"
              title="SchemaRenderer 运行实例"
              subtitle="生产环境同款渲染器，无需维护第二套表单模板"
              icon="i-lucide-layout-template"
            >
              <template #meta>
                <span
                  class="rounded-none border border-default px-2 py-0.5 font-mono text-10 text-muted"
                >
                  {{ fieldCount }} 个叶子字段
                </span>
              </template>

              <SchemaRenderer
                :schema="latest"
                :initial-state="runtimeInitialState"
                class="pro-runtime-form"
                submit-label="提交申请"
                show-reset
                @change="onRuntimeChange"
                @submit="onRuntimeSubmit"
                @reset="onRuntimeReset"
              />
            </StageFrame>
          </div>

          <aside
            class="biz-panel flex min-w-0 flex-col gap-3.5 border border-default bg-default p-4 sm:p-5 lg:col-span-4"
            aria-label="实时数据与规则说明"
          >
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <span class="biz-icon-box size-8 rounded-none">
                  <UIcon name="i-lucide-braces" class="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p class="text-13 font-semibold text-highlighted">可见数据快照</p>
                  <p class="text-11 text-muted">仅包含当前满足显隐条件的字段</p>
                </div>
              </div>
              <span
                class="vz-mono rounded-none border border-default bg-muted/50 px-2 py-0.5 text-10 text-muted tabular-nums"
              >
                {{ visibleFieldCount }} keys
              </span>
            </div>

            <div class="min-w-0 overflow-hidden rounded-none border border-default bg-muted/40">
              <pre
                class="max-h-[248px] overflow-auto p-3 font-mono text-11 leading-5 text-highlighted"
                >{{ visibleStateJson }}</pre>
            </div>

            <div
              class="rounded-none border border-primary/20 bg-primary/5 p-3 text-xs leading-5 text-muted"
            >
              <p class="flex items-center gap-1.5 font-semibold text-highlighted">
                <UIcon name="i-lucide-sparkles" class="size-3.5 text-primary" aria-hidden="true" />
                试试条件显隐联动
              </p>
              <p class="mt-1">
                把「请假类型」切换为<strong class="font-semibold text-highlighted">病假</strong
                >，再打开「补充说明」页签，即可看到动态出现的病假证明字段。
              </p>
            </div>

            <div
              v-if="runtimeMessage"
              role="status"
              aria-live="polite"
              class="flex items-start gap-2 rounded-none border border-success/25 bg-success/10 p-3 text-xs leading-5 text-success"
            >
              <UIcon
                name="i-lucide-circle-check"
                class="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{{ runtimeMessage }}</span>
            </div>
          </aside>
        </div>
      </SlideSection>

      <!-- 04 产物与接入 -->
      <SlideSection
        :index="4"
        eyebrow="DEVELOPER EXPERIENCE"
        title="导出产物与快速接入"
        description="纯 JSON 协议，前后端通用；五分钟即可嵌入现有 Vue 3 工程。"
        wide
      >
        <div class="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <div class="min-w-0 lg:col-span-6">
            <CodeCard
              title="leave-request.schema.json"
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
