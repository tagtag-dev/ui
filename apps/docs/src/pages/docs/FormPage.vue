<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import {
  AmountInput,
  Cropper,
  DictSelect,
  FileUpload,
  Form,
  FormDialog,
  FormItem,
  NumberRangeInput,
  PhoneInput,
  RemoteSelect,
  SchemaForm,
  SearchForm,
  useSearchState,
  type CropImageOutput,
  type FormFieldSchema,
  type NumberRange,
} from "@tagjs/ui";
import ApiTable from "@/components/ApiTable.vue";
import DemoCard from "@/components/DemoCard.vue";
import DocsCallout from "@/components/DocsCallout.vue";
import DocsSection from "@/components/DocsSection.vue";
import PageTitle from "@/components/PageTitle.vue";
import { vueSfc } from "@/lib/snippet";

const basic = reactive({
  name: "林可",
  email: "linke@tagtag.cn",
  role: "admin",
  notify: true,
});

const {
  draft: searchDraft,
  applied: searchApplied,
  dirty: searchDirty,
  submit: submitSearch,
  reset: resetSearch,
} = useSearchState({
  initialFilters: { keyword: "", status: "all", owner: "" },
  normalize: (filters) => ({ ...filters, keyword: filters.keyword.trim() }),
});

const searchStatusLabels: Record<string, string> = {
  all: "全部",
  running: "运行中",
  stopped: "已停用",
};
const searchStatusLabel = computed(
  () => searchStatusLabels[searchApplied.value.status] ?? searchApplied.value.status,
);
const searchExpanded = ref(false);

const amount = ref<number | null>(1280);
const range = ref<NumberRange>({ min: 100, max: 800 });
const remote = ref<unknown>("east");
const remoteItems = [
  { label: "华东区", value: "east" },
  { label: "华南区", value: "south" },
  { label: "华北区", value: "north" },
];
const file = ref<File | null>(null);
const cropFile = ref<File | null>(null);
const cropperSrc = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#6366f1"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="sans-serif" font-size="28">TagTag UI</text></svg>',
)}`;
const cropperResult = ref<CropImageOutput | null>(null);

function onCropperConfirm(result: CropImageOutput): void {
  cropperResult.value = result;
}

function demoUpload(
  _file: File,
  context: { onProgress: (percent: number) => void; signal: AbortSignal },
): Promise<void> {
  return new Promise((resolve, reject) => {
    let percent = 0;
    const timer = window.setInterval(() => {
      if (context.signal.aborted) {
        window.clearInterval(timer);
        reject(new Error("已取消"));
        return;
      }
      percent = Math.min(100, percent + 25);
      context.onProgress(percent);
      if (percent === 100) {
        window.clearInterval(timer);
        resolve();
      }
    }, 180);
  });
}

const phone = ref("13800138000");
const dictStatus = ref<unknown>("active");
const dictTags = ref<unknown[]>(["approval"]);
const dictStatusOptions = [
  { label: "运行中", value: "active", color: "success" },
  { label: "待审核", value: "pending", color: "warning" },
  { label: "已停用", value: "disabled", color: "neutral" },
];
const dictTagOptions = [
  { label: "审批", value: "approval", color: "info" },
  { label: "采购", value: "purchase", color: "primary" },
  { label: "财务", value: "finance", color: "success" },
];

const schemaState = reactive({
  title: "季度目标",
  owner: "林可",
  urgent: true,
  amount: 0,
  priority: "normal",
  progress: 40,
  labels: ["审批", "采购"] as string[],
  score: 4,
  startDate: "2026-12-11",
  startTime: "09:00",
  startAt: "2026-12-11T09:00",
  color: "#2563eb",
  region: "east",
  reason: "",
});
const schemaFields: FormFieldSchema[] = [
  { name: "title", label: "标题", placeholder: "请输入标题", required: true },
  {
    name: "owner",
    label: "负责人",
    widget: "select",
    options: [
      { label: "林可", value: "林可" },
      { label: "周然", value: "周然" },
    ],
  },
  {
    name: "priority",
    label: "优先级",
    widget: "radio",
    options: [
      { label: "普通", value: "normal" },
      { label: "高", value: "high" },
    ],
  },
  { name: "progress", label: "完成度", widget: "slider", props: { min: 0, max: 100, step: 5 } },
  { name: "labels", label: "标签", widget: "tags", placeholder: "输入后回车" },
  { name: "score", label: "评分", widget: "rating" },
  { name: "startDate", label: "开始日期", widget: "date" },
  { name: "startTime", label: "开始时间", widget: "time" },
  { name: "startAt", label: "开始时刻", widget: "datetime" },
  { name: "color", label: "主题色", widget: "color" },
  {
    name: "region",
    label: "所属区域",
    widget: "remote",
    props: {
      items: remoteItems,
      labelKey: "label",
      valueKey: "value",
      placeholder: "选择区域",
    },
  },
  {
    name: "reason",
    label: "加急原因",
    placeholder: "优先级为高时填写",
    visible: (state) => state.priority === "high",
  },
  { name: "amount", label: "预算", widget: "amount" },
  { name: "urgent", label: "加急", widget: "switch" },
];

const dialogOpen = ref(false);
const dialogState = reactive({ name: "", remark: "" });

function onSubmit(): void {
  dialogOpen.value = false;
}

function validateName(state: Record<string, unknown>): { name: string; message: string }[] {
  const name = typeof state.name === "string" ? state.name.trim() : "";
  return name ? [] : [{ name: "name", message: "请输入姓名" }];
}

const formCode = vueSfc(
  `<Form :state="state" :columns="2" :validate="validate" submit-label="保存" @submit="save">
  <FormItem name="name" label="姓名" required>
    <UInput v-model="state.name" placeholder="请输入姓名" class="w-full" />
  </FormItem>
  <FormItem name="email" label="邮箱" description="用于接收系统通知">
    <UInput v-model="state.email" type="email" placeholder="name@company.com" class="w-full" />
  </FormItem>
  <FormItem name="role" label="角色">
    <USelect v-model="state.role" :items="['admin', 'editor', 'viewer']" class="w-full" />
  </FormItem>
  <FormItem name="notify" label="邮件通知">
    <USwitch v-model="state.notify" />
  </FormItem>
</Form>`,
  `import { reactive } from "vue";
import { Form, FormItem } from "@tagjs/ui";

const state = reactive({
  name: "林可",
  email: "linke@tagtag.cn",
  role: "admin",
  notify: true,
});

function validate(state: Record<string, unknown>) {
  const name = typeof state.name === "string" ? state.name.trim() : "";
  return name ? [] : [{ name: "name", message: "请输入姓名" }];
}

function save(): void {
  // 提交由宿主接管
}`,
);

const searchCode = vueSfc(
  `<SearchForm v-model:expanded="expanded" @submit="submit" @reset="reset">
  <UInput
    v-model="draft.keyword"
    icon="i-lucide-search"
    placeholder="搜索名称或编号"
    size="sm"
  />
  <USelect
    v-model="draft.status"
    :items="[
      { label: '全部状态', value: 'all' },
      { label: '运行中', value: 'running' },
      { label: '已停用', value: 'stopped' },
    ]"
    size="sm"
  />
  <template #advanced>
    <UInput v-model="draft.owner" placeholder="按负责人筛选" size="sm" />
  </template>
  <template #actions>
    <UBadge v-if="dirty" color="warning" variant="soft" size="sm">有未应用的修改</UBadge>
  </template>
</SearchForm>`,
  `import { ref } from "vue";
import { SearchForm, useSearchState } from "@tagjs/ui";

function fetchList(filters: Record<string, unknown>): void {
  // 取数由宿主实现
}

const expanded = ref(false);
const { draft, dirty, submit, reset } = useSearchState({
  initialFilters: { keyword: "", status: "all", owner: "" },
  normalize: (filters) => ({ ...filters, keyword: filters.keyword.trim() }),
  onSubmit: (filters) => fetchList(filters),
});`,
);

const dialogCode = vueSfc(
  `<UButton label="打开表单弹窗" @click="open = true" />
<FormDialog
  v-model:open="open"
  title="新建成员"
  subtitle="邀请一位同事加入团队"
  :state="state"
  :validate="validate"
  submit-label="发送邀请"
  @submit="submit"
>
  <FormItem name="name" label="姓名" required>
    <UInput v-model="state.name" placeholder="请输入姓名" class="w-full" />
  </FormItem>
  <FormItem name="remark" label="备注">
    <UInput v-model="state.remark" placeholder="可选" class="w-full" />
  </FormItem>
</FormDialog>`,
  `import { reactive, ref } from "vue";
import { FormDialog, FormItem } from "@tagjs/ui";

const open = ref(false);
const state = reactive({ name: "", remark: "" });

function validate(state: Record<string, unknown>) {
  const name = typeof state.name === "string" ? state.name.trim() : "";
  return name ? [] : [{ name: "name", message: "请输入姓名" }];
}

function submit(): void {
  open.value = false;
}`,
);

const numericCode = vueSfc(
  `<AmountInput v-model="amount" :precision="2" currency="¥" />
<NumberRangeInput v-model="range" />`,
  `import { ref } from "vue";
import { AmountInput, NumberRangeInput, type NumberRange } from "@tagjs/ui";

const amount = ref<number | null>(1280);
const range = ref<NumberRange>({ min: 100, max: 800 });`,
);

const pickersCode = vueSfc(
  `<RemoteSelect v-model="region" :items="items" label-key="label" value-key="value" />
<FileUpload
  v-model="file"
  accept=".pdf,.png"
  :max-size="5 * 1024 * 1024"
  paste
  :upload="upload"
/>`,
  `import { ref } from "vue";
import { FileUpload, RemoteSelect } from "@tagjs/ui";

const region = ref<unknown>("east");
const items = [
  { label: "华东区", value: "east" },
  { label: "华南区", value: "south" },
  { label: "华北区", value: "north" },
];
const file = ref<File | null>(null);

// 支持进度上报与 AbortSignal；失败后组件会展示重试按钮
async function upload(file: File, { onProgress, signal }: { onProgress: (percent: number) => void; signal: AbortSignal }) {
  const form = new FormData();
  form.append("file", file);
  await fetch("/api/upload", { method: "POST", body: form, signal });
  onProgress(100);
}`,
);

const cropCode = vueSfc(
  `<FileUpload
  v-model="file"
  accept="image/*"
  :crop="{ aspectRatio: 16 / 9, outputWidth: 1280 }"
  @crop="onCrop"
  @crop-cancel="onCancel"
/>`,
  `import { ref } from "vue";
import { FileUpload } from "@tagjs/ui";

const file = ref<File | null>(null);
function onCrop(cropped: File, source: File) {
  // cropped 为按裁剪框导出的新 File，source 为原图
  console.log(cropped.name, source.name);
}`,
);

const cropperCode = vueSfc(
  `<Cropper
  src="/cover.png"
  :aspect-ratio="4 / 3"
  :frame-width="320"
  :output-width="480"
  @confirm="onConfirm"
/>`,
  `import { ref } from "vue";
import { Cropper, type CropImageOutput } from "@tagjs/ui";

const result = ref<CropImageOutput | null>(null);
function onConfirm(output: CropImageOutput) {
  // output.dataUrl / output.blob / output.width / output.height
  result.value = output;
}`,
);

const contactCode = vueSfc(
  `<PhoneInput v-model="phone" placeholder="请输入手机号" />
<DictSelect v-model="status" :dict="statusOptions" placeholder="选择状态" />
<DictSelect v-model="tags" :dict="tagOptions" multiple :max="2" placeholder="最多选两项" />`,
  `import { ref } from "vue";
import { DictSelect, PhoneInput } from "@tagjs/ui";

const phone = ref("13800138000");
const status = ref<unknown>("active");
const tags = ref<unknown[]>(["approval"]);
const statusOptions = [
  { label: "运行中", value: "active", color: "success" },
  { label: "待审核", value: "pending", color: "warning" },
  { label: "已停用", value: "disabled", color: "neutral" },
];
const tagOptions = [
  { label: "审批", value: "approval", color: "info" },
  { label: "采购", value: "purchase", color: "primary" },
  { label: "财务", value: "finance", color: "success" },
];`,
);

const schemaCode = vueSfc(
  `<SchemaForm
  :state="state"
  :fields="fields"
  :columns="2"
  submit-label="提交"
  @submit="onSubmit"
/>`,
  `import { reactive } from "vue";
import { SchemaForm, type FormFieldSchema } from "@tagjs/ui";

const state = reactive({
  title: "季度目标",
  owner: "林可",
  priority: "normal",
  progress: 40,
  reason: "",
  amount: 0,
});

const fields: FormFieldSchema[] = [
  { name: "title", label: "标题", placeholder: "请输入标题", required: true },
  {
    name: "owner",
    label: "负责人",
    widget: "select",
    options: [
      { label: "林可", value: "林可" },
      { label: "周然", value: "周然" },
    ],
  },
  {
    name: "priority",
    label: "优先级",
    widget: "radio",
    options: [
      { label: "普通", value: "normal" },
      { label: "高", value: "high" },
    ],
  },
  { name: "progress", label: "完成度", widget: "slider", props: { min: 0, max: 100, step: 5 } },
  {
    name: "reason",
    label: "加急原因",
    placeholder: "优先级为高时填写",
    visible: (state) => state.priority === "high",
  },
  { name: "amount", label: "预算", widget: "amount" },
];

function onSubmit(): void {
  // 提交由宿主接管
}`,
);

const apiRows = [
  {
    prop: "fields",
    type: "FormFieldSchema[]",
    description: "SchemaForm 字段声明：控件、选项、校验、条件显隐与插槽。",
  },
  {
    prop: "state",
    type: "Record<string, unknown>",
    description: "表单状态对象，字段通过 name 读写，由宿主持有。",
  },
  {
    prop: "required",
    type: "boolean",
    default: "false",
    description: "字段必填：渲染星号；无自定义 validate 时自动执行非空校验。",
  },
  {
    prop: "validate",
    type: "(value, state) => string | Promise<string>",
    description: "字段级校验，返回错误文案则拦截提交，优先于 required。",
  },
  { prop: "columns", type: "1 | 2 | 3", default: "1", description: "栅格列数，响应式收敛。" },
  { prop: "submit-label", type: "string", description: "提交按钮文案，缺省读取 uiConfig。" },
  { prop: "submit", type: "event", description: "校验通过后触发；异步提交由宿主控制 loading。" },
  {
    prop: "visible",
    type: "(state) => boolean",
    description: "字段级条件显隐，仅作用于当前字段。",
  },
];

const related = [
  { label: "数据展示：表格与筛选联动", to: "/docs/components/data", icon: "i-lucide-chart-column" },
  {
    label: "反馈：弹窗与异步确认",
    to: "/docs/components/feedback",
    icon: "i-lucide-message-square",
  },
  { label: "主题与令牌：表单密度", to: "/docs/theming", icon: "i-lucide-palette" },
];
</script>

<template>
  <PageTitle
    title="表单"
    description="表单容器、查询条、声明式字段与专用输入控件，共用一套栅格、校验与文案配置。"
    action-to="/docs/components/data"
    action-label="下一组：数据展示"
  />

  <div class="mt-8 space-y-12">
    <DocsSection
      title="概述"
      description="表单层由三部分组成：布局容器（Form / FormItem）、查询条（SearchForm / useSearchState）与声明式渲染（SchemaForm）。三者可以混用，但边界清晰：容器管布局，查询条管草稿与应用态，SchemaForm 管配置驱动的字段。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <DocsCallout title="适用场景" tone="success">
          <ul class="list-disc space-y-1 pl-4">
            <li>后台的新增 / 编辑表单，需要统一的标签、校验与操作区。</li>
            <li>列表页筛选条，要求「草稿」与「已应用」条件分离。</li>
            <li>字段数量多、由后端配置或权限动态生成的表单。</li>
          </ul>
        </DocsCallout>
        <DocsCallout title="不适用场景" tone="warning">
          <ul class="list-disc space-y-1 pl-4">
            <li>营销页、落地页等需要完全自由排版的视觉页面。</li>
            <li>跨多页的复杂向导，应自行管理步骤与草稿持久化。</li>
            <li>数据请求本身：组件只负责渲染与校验，取数与提交由宿主完成。</li>
          </ul>
        </DocsCallout>
      </div>
      <DocsCallout title="设计约定" tone="neutral">
        表单状态始终由宿主持有，组件不隐式创建副本；提交前的 loading、错误提示与成功反馈由页面控制。
        文案（提交、重置、取消）默认从 <code>uiConfig</code> 读取，可逐项覆盖。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="基础表单"
      description="Form 负责栅格、校验汇总与底部操作区；FormItem 负责标签、帮助文案与错误位。示例用插槽直接组合原生控件，适合字段少、交互特殊的表单。"
    >
      <DemoCard
        title="Form / FormItem"
        description="两列栅格在窄屏自动收敛为单列；必填星号、帮助文案与错误位由 FormItem 渲染，示例通过 validate 在提交时校验姓名。"
        :code="formCode"
        lang="vue"
        filename="BasicForm.vue"
      >
        <Form
          :state="basic"
          :columns="2"
          :validate="validateName"
          submit-label="保存"
          @submit="() => {}"
        >
          <FormItem name="name" label="姓名" required>
            <UInput v-model="basic.name" placeholder="请输入姓名" class="w-full" />
          </FormItem>
          <FormItem name="email" label="邮箱" description="用于接收系统通知">
            <UInput
              v-model="basic.email"
              type="email"
              placeholder="name@company.com"
              class="w-full"
            />
          </FormItem>
          <FormItem name="role" label="角色">
            <USelect v-model="basic.role" :items="['admin', 'editor', 'viewer']" class="w-full" />
          </FormItem>
          <FormItem name="notify" label="邮件通知">
            <USwitch v-model="basic.notify" />
          </FormItem>
        </Form>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="查询条"
      description="列表页的筛选条件分为「草稿」与「已应用」两份状态：用户编辑草稿不会立即触发取数，点击查询后才提交；dirty 用于提示存在未应用的修改。"
    >
      <DemoCard
        title="SearchForm / useSearchState"
        description="SearchForm 只负责布局与高级筛选折叠，状态机由 useSearchState 提供，normalize 可在提交前统一清洗条件。"
        :code="searchCode"
        lang="vue"
        filename="SearchForm.vue"
      >
        <SearchForm v-model:expanded="searchExpanded" @submit="submitSearch" @reset="resetSearch">
          <UInput
            v-model="searchDraft.keyword"
            icon="i-lucide-search"
            placeholder="搜索名称或编号"
            size="sm"
            class="w-64"
            aria-label="关键字"
          />
          <USelect
            v-model="searchDraft.status"
            :items="[
              { label: '全部状态', value: 'all' },
              { label: '运行中', value: 'running' },
              { label: '已停用', value: 'stopped' },
            ]"
            size="sm"
            class="w-32"
            aria-label="状态"
          />
          <template #advanced>
            <UInput
              v-model="searchDraft.owner"
              icon="i-lucide-user"
              placeholder="按负责人筛选"
              size="sm"
              class="w-40"
              aria-label="负责人"
            />
          </template>
          <template #actions>
            <UBadge v-if="searchDirty" color="warning" variant="soft" size="sm">
              有未应用的修改
            </UBadge>
          </template>
        </SearchForm>
        <p class="mt-2 text-xs text-muted">
          已应用：关键字「{{ searchApplied.keyword || "全部" }}」 · 状态「{{ searchStatusLabel }}」
          · 负责人「{{ searchApplied.owner || "不限" }}」 · 高级筛选{{
            searchExpanded ? "已展开" : "已收起"
          }}
        </p>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="弹窗表单"
      description="新增、编辑等需要保持列表上下文的场景使用弹窗表单。FormDialog 把 open、draft、提交生命周期收进一层，关闭前的确认交给 before-close。"
    >
      <DemoCard
        title="FormDialog"
        description="弹窗 + 表单 + 异步提交；提交成功后由宿主关闭，失败时保留输入并展示错误。"
        :code="dialogCode"
        lang="vue"
        filename="FormDialog.vue"
      >
        <UButton label="打开表单弹窗" icon="i-lucide-square-pen" @click="dialogOpen = true" />
        <FormDialog
          v-model:open="dialogOpen"
          title="新建成员"
          subtitle="邀请一位同事加入团队"
          :state="dialogState"
          :validate="validateName"
          submit-label="发送邀请"
          @submit="onSubmit"
        >
          <FormItem name="name" label="姓名" required>
            <UInput v-model="dialogState.name" placeholder="请输入姓名" class="w-full" />
          </FormItem>
          <FormItem name="remark" label="备注">
            <UInput v-model="dialogState.remark" placeholder="可选" class="w-full" />
          </FormItem>
        </FormDialog>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="专用输入控件"
      description="金额、数值区间、远程选择与文件上传各自封装了格式化、约束与错误提示，避免在业务页面重复实现。"
    >
      <DemoCard
        title="AmountInput / NumberRangeInput"
        description="金额自动千分位并按 precision 收敛；数值区间用 { min, max } 双向绑定，任一端可留空。"
        :code="numericCode"
        lang="vue"
        filename="Numeric.vue"
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <p class="mb-1.5 text-xs font-medium text-muted">预算金额</p>
            <AmountInput v-model="amount" :precision="2" currency="¥" class="w-full" />
          </div>
          <div>
            <p class="mb-1.5 text-xs font-medium text-muted">数值区间</p>
            <NumberRangeInput v-model="range" class="w-full" />
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="RemoteSelect / FileUpload"
        description="RemoteSelect 不传 loader 时退化为静态选项选择；FileUpload 统一大小、数量与类型约束，支持拖拽粘贴、上传进度与失败重试。"
        :code="pickersCode"
        lang="vue"
        filename="Pickers.vue"
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <p class="mb-1.5 text-xs font-medium text-muted">所属区域</p>
            <RemoteSelect
              v-model="remote"
              :items="remoteItems"
              label-key="label"
              value-key="value"
              placeholder="选择区域"
              class="w-full"
            />
          </div>
          <div>
            <FileUpload
              v-model="file"
              label="上传附件"
              description="支持 PDF / 图片，可拖拽、粘贴，单个文件不超过 5MB"
              accept=".pdf,.png,.jpg"
              :max-size="5 * 1024 * 1024"
              :upload="demoUpload"
              class="w-full"
            />
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="FileUpload 图片裁剪"
        description="选择图片后进入裁剪对话框：拖动调整位置、滑块缩放，确认后一次性提交裁剪结果；取消则保留原值。"
        :code="cropCode"
        lang="vue"
        filename="CropUpload.vue"
      >
        <FileUpload
          v-model="cropFile"
          label="上传封面图"
          description="选择图片后先裁剪为 16:9，再提交上传"
          accept="image/*"
          :crop="{ aspectRatio: 16 / 9, outputWidth: 1280 }"
          class="w-full"
        />
        <p v-if="cropFile" class="mt-2 text-xs text-muted">
          已提交：{{ cropFile.name }}（{{ Math.round(cropFile.size / 1024) }} KB）
        </p>
      </DemoCard>

      <DemoCard
        title="Cropper 独立裁剪"
        description="不依赖上传流程的独立裁剪器：传入图片地址即可拖拽平移、滑块缩放、重置并导出 data URL / Blob。"
        :code="cropperCode"
        lang="vue"
        filename="CropperDemo.vue"
      >
        <div class="grid items-start gap-4 sm:grid-cols-2">
          <Cropper
            :src="cropperSrc"
            alt="示例图片"
            :aspect-ratio="4 / 3"
            :output-width="480"
            class="w-full"
            @confirm="onCropperConfirm"
          />
          <div class="space-y-2">
            <p class="text-xs font-medium text-muted">裁剪结果</p>
            <img
              v-if="cropperResult"
              :src="cropperResult.dataUrl"
              alt="裁剪结果"
              class="w-full rounded-lg border border-default"
            />
            <p v-else class="text-xs text-dimmed">点击「应用裁剪」后在此预览输出。</p>
            <p v-if="cropperResult" class="text-xs text-muted">
              {{ cropperResult.width }} × {{ cropperResult.height }}
            </p>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="PhoneInput / DictSelect"
        description="PhoneInput 对外始终绑定纯数字并在失焦后按 3-4-4 分组；DictSelect 可由选项数组或注册字典驱动，带语义色圆点并支持多选上限。"
        :code="contactCode"
        lang="vue"
        filename="Contact.vue"
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <p class="mb-1.5 text-xs font-medium text-muted">手机号</p>
            <PhoneInput v-model="phone" placeholder="请输入手机号" class="w-full" />
            <p class="mt-1.5 text-xs text-dimmed">绑定值：{{ phone }}</p>
          </div>
          <div class="space-y-3">
            <div>
              <p class="mb-1.5 text-xs font-medium text-muted">任务状态</p>
              <DictSelect
                v-model="dictStatus"
                :dict="dictStatusOptions"
                placeholder="选择状态"
                class="w-full"
              />
            </div>
            <div>
              <p class="mb-1.5 text-xs font-medium text-muted">业务标签（最多 2 项）</p>
              <DictSelect
                v-model="dictTags"
                :dict="dictTagOptions"
                multiple
                :max="2"
                placeholder="选择标签"
                class="w-full"
              />
            </div>
          </div>
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="声明式表单"
      description="字段较多或由配置生成时，用 SchemaForm 声明 fields：一份配置同时决定控件类型、选项、校验与条件显隐。required 在提交时自动校验非空，复杂单元格仍可通过字段插槽接管。"
    >
      <DemoCard
        title="SchemaForm"
        description="文本、数字、日期/时间、单选、滑块、标签、评分、远程选择与条件显示都由 fields 描述。"
        :code="schemaCode"
        lang="vue"
        filename="SchemaForm.vue"
      >
        <SchemaForm
          :state="schemaState"
          :fields="schemaFields"
          :columns="2"
          submit-label="提交"
          @submit="() => {}"
        />
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="API 参考"
      description="以下为 Form / SchemaForm 的常用属性；事件与插槽按组件命名透传，未知属性会落到内部 Nuxt UI 原语。"
    >
      <ApiTable title="Form / SchemaForm 常用属性" :rows="apiRows" />
    </DocsSection>

    <DocsSection title="无障碍与键盘">
      <div class="docs-prose space-y-3">
        <p>
          每个 <code>FormItem</code> 会把标签与控件通过 <code>for</code> /
          <code>aria-describedby</code> 关联，帮助文案与错误信息对读屏可见。
        </p>
        <ul class="list-disc space-y-1 pl-5">
          <li>在输入框内按 <kbd>Enter</kbd> 触发默认提交，按 <kbd>Esc</kbd> 关闭弹窗表单。</li>
          <li>弹窗打开后焦点收敛在弹窗内，关闭后回到触发按钮。</li>
          <li>查询条的重置只还原草稿，不改变已应用条件，避免误清空列表。</li>
          <li>禁用态使用原生 <code>disabled</code>，不依赖颜色表达不可用。</li>
        </ul>
      </div>
    </DocsSection>

    <DocsSection title="相关">
      <div class="grid gap-3 sm:grid-cols-3">
        <UButton
          v-for="item in related"
          :key="item.to"
          :to="item.to"
          :icon="item.icon"
          :label="item.label"
          color="neutral"
          variant="soft"
          class="justify-start"
        />
      </div>
    </DocsSection>
  </div>
</template>
