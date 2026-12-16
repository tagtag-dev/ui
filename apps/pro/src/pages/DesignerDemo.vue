<script setup lang="ts">
import { computed, ref } from "vue";
import {
  FormDesigner,
  SchemaRenderer,
  builtInWidgets,
  createFormSchema,
  serializeFormSchemaToString,
  validateFormSchema,
  type FormSchemaV1,
} from "@tagjs/pro/designer";

const sampleSchema = createFormSchema({
  id: "leave-request",
  title: "请假申请",
  columns: 2,
  fields: [
    {
      key: "f1",
      name: "applicant",
      widget: "input",
      label: "申请人",
      placeholder: "请输入姓名",
      required: true,
    },
    {
      key: "f2",
      name: "department",
      widget: "select",
      label: "所属部门",
      options: [
        { label: "产品研发", value: "rd" },
        { label: "市场运营", value: "marketing" },
        { label: "职能支持", value: "support" },
      ],
    },
    {
      key: "f3",
      name: "leaveType",
      widget: "select",
      label: "请假类型",
      required: true,
      options: [
        { label: "年假", value: "annual" },
        { label: "事假", value: "personal" },
        { label: "病假", value: "sick" },
      ],
    },
    {
      key: "f4",
      name: "startDate",
      widget: "date",
      label: "开始日期",
      required: true,
    },
    {
      key: "f5",
      name: "endDate",
      widget: "date",
      label: "结束日期",
      required: true,
    },
    {
      key: "f6",
      name: "days",
      widget: "number",
      label: "请假天数",
      help: "按 0.5 天为单位",
      rules: { min: 0.5, max: 30 },
    },
    {
      key: "f7",
      name: "reason",
      widget: "textarea",
      label: "请假事由",
      span: "full",
      required: true,
      rules: { maxLength: 200 },
    },
    {
      key: "f8",
      name: "certificate",
      widget: "input",
      label: "病假证明编号",
      span: "full",
      help: "仅请假类型为病假时显示",
      visible: { field: "leaveType", op: "eq", value: "sick" },
    },
    {
      key: "f9",
      name: "urgent",
      widget: "switch",
      label: "加急审批",
      description: "会同时通知直属主管与 HR",
    },
  ],
});

const resetKey = ref(0);
const latest = ref<FormSchemaV1>(sampleSchema);
const schemaJson = ref(serializeFormSchemaToString(sampleSchema));
const copied = ref(false);
const runtimeMessage = ref("");

const runtimeInitialState = {
  applicant: "张三",
  leaveType: "annual",
  startDate: "2026-12-20",
  endDate: "2026-12-21",
  reason: "家中有事，申请年假两天。",
};

const issues = computed(() => validateFormSchema(latest.value));
const fieldCount = computed(() => latest.value.fields.length);
const widgetCount = builtInWidgets.length;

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

const snippet = `import { FormDesigner } from "@tagjs/pro/designer";

<FormDesigner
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
          <UIcon name="i-lucide-blocks" class="size-5" />
        </span>
        <div class="min-w-0">
          <p class="text-sm font-semibold text-highlighted">TagTag Pro</p>
          <p class="truncate text-xs text-muted">低代码通用拖拽 · 表单设计器</p>
        </div>
        <div class="ml-auto flex items-center gap-2">
          <UBadge color="primary" variant="soft" size="sm">MIT</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">Schema v1</UBadge>
          <UButton
            icon="i-lucide-workflow"
            label="流程设计器"
            color="neutral"
            variant="ghost"
            size="sm"
            to="/flow"
          />
          <UButton
            icon="i-lucide-github"
            label="源码"
            color="neutral"
            variant="ghost"
            size="sm"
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
            拖拽生成表单 Schema
          </h1>
          <p class="mt-3 text-base leading-7 text-muted">
            左侧搜索或拖入物料，画布直接预览真实控件；右侧编辑选项、校验规则与显示条件，设计态产出纯
            JSON，运行态交给
            <code class="rounded bg-elevated px-1.5 py-0.5 font-mono text-[13px] text-highlighted">
              SchemaForm
            </code>
            渲染。条件显示、校验规则都会被编译成函数，不存在第二套运行时。
          </p>
          <div class="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <div>
              <p class="font-semibold text-highlighted">{{ widgetCount }}</p>
              <p class="text-xs text-muted">内置物料</p>
            </div>
            <div>
              <p class="font-semibold text-highlighted">{{ fieldCount }}</p>
              <p class="text-xs text-muted">当前字段</p>
            </div>
            <div>
              <p class="font-semibold text-highlighted">0</p>
              <p class="text-xs text-muted">额外运行时依赖</p>
            </div>
            <div>
              <p class="font-semibold text-highlighted">JSON</p>
              <p class="text-xs text-muted">唯一协议</p>
            </div>
          </div>
        </section>

        <section
          class="mt-8 rounded-2xl border border-default bg-default p-3 shadow-sm sm:mt-10 sm:p-5"
        >
          <div class="mb-3 flex flex-wrap items-center gap-2 sm:mb-4">
            <h2 class="text-sm font-semibold text-highlighted">设计器实例</h2>
            <p class="text-xs text-muted">示例：请假申请（含条件字段与校验规则）</p>
            <div class="ml-auto flex items-center gap-2">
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
            </div>
          </div>

          <FormDesigner
            :key="resetKey"
            :initial-schema="sampleSchema"
            @change="onChange"
            @export="onExport"
          />
        </section>

        <section class="mt-6 rounded-2xl border border-default bg-default p-4 shadow-sm sm:p-5">
          <div class="mb-4 flex flex-wrap items-center gap-2">
            <UIcon name="i-lucide-play" class="size-4 text-primary" />
            <h2 class="text-sm font-semibold text-highlighted">运行态渲染</h2>
            <p class="text-xs text-muted">直接消费上方 Schema：条件、校验与列数自动生效</p>
          </div>
          <SchemaRenderer
            :schema="latest"
            :initial-state="runtimeInitialState"
            submit-label="提交申请"
            show-reset
            @submit="onRuntimeSubmit"
            @reset="runtimeMessage = ''"
          />
          <p v-if="runtimeMessage" class="mt-3 text-xs text-primary">{{ runtimeMessage }}</p>
        </section>

        <div class="mt-6 grid gap-6 lg:grid-cols-2">
          <section class="min-w-0 rounded-2xl border border-default bg-default p-4 sm:p-5">
            <div class="mb-3 flex items-center gap-2">
              <UIcon name="i-lucide-code-2" class="size-4 text-primary" />
              <h2 class="text-sm font-semibold text-highlighted">导出的 Schema</h2>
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
          </section>
        </div>

        <p class="mt-8 text-center text-xs text-dimmed">
          提示：选中字段后可用 Alt + ↑/↓ 排序、⌘/Ctrl + Z
          撤销；切换到「预览」点击「校验预览」可验证必填与规则，把「请假类型」改为病假还能看到条件字段出现。
        </p>
      </UContainer>
    </main>
  </div>
</template>
