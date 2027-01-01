import { vueSfc } from "@/lib/snippet";

export const formCode = vueSfc(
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
import { Form, FormItem, type FormSubmitEvent } from "@tagjs/ui";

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

function save(event: FormSubmitEvent): void {
  // event.data 为校验通过后的表单状态
  console.log(event.data);
}`,
);

export const searchCode = vueSfc(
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

export const dialogCode = vueSfc(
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
import { FormDialog, FormItem, type FormSubmitEvent } from "@tagjs/ui";

const open = ref(false);
const state = reactive({ name: "", remark: "" });

function validate(state: Record<string, unknown>) {
  const name = typeof state.name === "string" ? state.name.trim() : "";
  return name ? [] : [{ name: "name", message: "请输入姓名" }];
}

function submit(event: FormSubmitEvent): void {
  // event.data 为校验通过后的表单状态
  console.log(event.data);
  open.value = false;
}`,
);

export const numericCode = vueSfc(
  `<AmountInput v-model="amount" :precision="2" currency="¥" />
<NumberRangeInput v-model="range" />`,
  `import { ref } from "vue";
import { AmountInput, NumberRangeInput, type NumberRange } from "@tagjs/ui";

const amount = ref<number | null>(1280);
const range = ref<NumberRange>({ min: 100, max: 800 });`,
);

export const dateCode = vueSfc(
  `<DateInput v-model="joinedAfter" :max="today" class="w-full" />`,
  `import { computed, ref } from "vue";
import { DateInput } from "@tagjs/ui";

const joinedAfter = ref("");
const today = computed(() => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return \`\${now.getFullYear()}-\${month}-\${day}\`;
});`,
);

export const pickersCode = vueSfc(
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

export const cropCode = vueSfc(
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

export const cropperCode = vueSfc(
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

export const contactCode = vueSfc(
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

export const drawerCode = vueSfc(
  `<UButton label="打开抽屉表单" @click="open = true" />
<FormDrawer
  v-model:open="open"
  title="编辑成员"
  subtitle="右侧抽屉保留列表上下文"
  :state="state"
  :validate="validate"
  submit-label="保存"
  @submit="submit"
>
  <FormItem name="name" label="姓名" required>
    <UInput v-model="state.name" placeholder="请输入姓名" class="w-full" />
  </FormItem>
  <FormItem name="remark" label="备注">
    <UInput v-model="state.remark" placeholder="可选" class="w-full" />
  </FormItem>
</FormDrawer>`,
  `import { reactive, ref } from "vue";
import { FormDrawer, FormItem, type FormSubmitEvent } from "@tagjs/ui";

const open = ref(false);
const state = reactive({ name: "", remark: "" });

function validate(state: Record<string, unknown>) {
  const name = typeof state.name === "string" ? state.name.trim() : "";
  return name ? [] : [{ name: "name", message: "请输入姓名" }];
}

function submit(event: FormSubmitEvent): void {
  // event.data 为校验通过后的表单状态
  console.log(event.data);
  open.value = false;
}`,
);

export const dateRangeCode = vueSfc(
  `<DateRangeInput v-model="range" :presets="presets" class="w-full" />`,
  `import { ref } from "vue";
import { DateRangeInput, type DateRange, type DateRangePreset } from "@tagjs/ui";

const range = ref<DateRange>({ start: "2026-12-01", end: "2026-12-15" });
const presets: DateRangePreset[] = [
  { label: "最近 7 天", start: "2026-12-09", end: "2026-12-15" },
  { label: "本月", start: "2026-12-01", end: "2026-12-31" },
];`,
);

export const timeCode = vueSfc(
  `<TimeInput v-model="time" class="w-full" />
<DateTimeInput v-model="dateTime" class="w-full" />
<DateTimeInput v-model="dateTimeSpace" format="space" class="w-full" />`,
  `import { ref } from "vue";
import { DateTimeInput, TimeInput } from "@tagjs/ui";

const time = ref("09:30");
const dateTime = ref("2026-12-11T09:00");
const dateTimeSpace = ref("2026-12-11 09:00");`,
);

export const treeSelectCode = vueSfc(
  `<TreeSelect
  v-model="department"
  :items="departments"
  placeholder="选择部门"
  checkable
  class="w-full"
/>`,
  `import { ref } from "vue";
import { TreeSelect, type TreeNode } from "@tagjs/ui";

const department = ref<unknown>(["frontend"]);
const departments: TreeNode[] = [
  {
    label: "研发中心",
    value: "rd",
    defaultExpanded: true,
    children: [
      { label: "前端组", value: "frontend" },
      { label: "后端组", value: "backend" },
    ],
  },
  { label: "产品中心", value: "product" },
];`,
);

export const transferCode = vueSfc(
  `<Transfer
  v-model="permissions"
  :items="permissionItems"
  :titles="['待选权限', '已选权限']"
  class="w-full"
/>`,
  `import { ref } from "vue";
import { Transfer, type TransferItem, type TransferKey } from "@tagjs/ui";

const permissions = ref<TransferKey[]>(["approve"]);
const permissionItems: TransferItem[] = [
  { label: "审批流程", value: "approve", description: "发起与处理审批" },
  { label: "成员管理", value: "member", description: "邀请与移除成员" },
  { label: "报表查看", value: "report", description: "查看统计报表" },
];`,
);

export const pinCode = vueSfc(
  `<PinInput v-model="code" :length="6" type="number" otp @complete="onComplete" />`,
  `import { ref } from "vue";
import { PinInput } from "@tagjs/ui";

const code = ref("");
function onComplete(value: string): void {
  // 6 位输入完成，可触发校验或提交
  console.log(value);
}`,
);

export const schemaCode = vueSfc(
  `<SchemaForm
  :state="state"
  :fields="fields"
  :columns="2"
  submit-label="提交"
  @submit="onSubmit"
/>`,
  `import { reactive } from "vue";
import { SchemaForm, type FormFieldSchema, type FormSubmitEvent } from "@tagjs/ui";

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

function onSubmit(event: FormSubmitEvent): void {
  // event.data 为校验通过后的表单状态
  console.log(event.data);
}`,
);

export const cascaderCode = vueSfc(
  `<Cascader
  v-model="region"
  :options="regionOptions"
  placeholder="请选择省 / 市 / 区"
  class="w-full"
/>`,
  `import { ref } from "vue";
import { Cascader, type CascaderOption, type CascaderValue } from "@tagjs/ui";

const region = ref<CascaderValue[]>(["zhejiang", "hangzhou", "xihu"]);
const regionOptions: CascaderOption[] = [
  {
    label: "浙江",
    value: "zhejiang",
    children: [
      {
        label: "杭州",
        value: "hangzhou",
        children: [
          { label: "西湖区", value: "xihu" },
          { label: "滨江区", value: "binjiang" },
        ],
      },
    ],
  },
];`,
);

export const colorCode = vueSfc(
  `<ColorInput v-model="brandColor" :presets="['#2563eb', '#7c3aed', '#16a34a']" class="w-full" />
<p class="mt-1.5 text-xs text-dimmed">当前颜色：{{ brandColor }}</p>`,
  `import { ref } from "vue";
import { ColorInput } from "@tagjs/ui";

const brandColor = ref("#2563eb");`,
);

export const passwordCode = vueSfc(
  `<PasswordInput v-model="password" show-strength class="w-full" />`,
  `import { ref } from "vue";
import { PasswordInput } from "@tagjs/ui";

const password = ref("TagTag@2026");`,
);

export const dateGranularityCode = vueSfc(
  `<MonthPicker v-model="month" :max="currentMonth" class="w-full" />
<YearPicker v-model="year" :min="2020" :max="2026" class="w-full" />
<DateInput v-model="quarter" granularity="quarter" class="w-full" />`,
  `import { ref } from "vue";
import { DateInput, MonthPicker, YearPicker } from "@tagjs/ui";

const month = ref("2026-12");
const year = ref("2026");
const quarter = ref("2026-Q4");
const currentMonth = "2026-12";`,
);

export const dateTimeRangeCode = vueSfc(
  `<DateTimeRangeInput
  v-model="range"
  format="space"
  :presets="presets"
  class="w-full"
/>`,
  `import { ref } from "vue";
import { DateTimeRangeInput, type DateRange, type DateRangePreset } from "@tagjs/ui";

const range = ref<DateRange>({
  start: "2026-12-01 00:00",
  end: "2026-12-31 23:59",
});
const presets: DateRangePreset[] = [
  { label: "今天", start: "2026-12-22 00:00", end: "2026-12-22 23:59" },
  { label: "本周", start: "2026-12-21 00:00", end: "2026-12-27 23:59" },
];`,
);

export const autoCompleteCode = vueSfc(
  `<AutoComplete
  v-model="keyword"
  :loader="searchMembers"
  :debounce="250"
  clearable
  placeholder="搜索成员姓名"
  class="w-full"
/>
<p class="mt-1.5 text-xs text-dimmed">当前值：{{ keyword || "（空）" }}</p>`,
  `import { ref } from "vue";
import { AutoComplete, type AutoCompleteItem } from "@tagjs/ui";

const keyword = ref("");

const members: AutoCompleteItem[] = [
  { label: "林可", value: "lin" },
  { label: "周然", value: "zhou" },
  { label: "陈晨", value: "chen" },
];

async function searchMembers(query: string): Promise<AutoCompleteItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return members.filter((item) => {
    const label = typeof item === "string" ? item : item.label;
    return label.includes(query);
  });
}`,
);

export const countdownCode = vueSfc(
  `<CountdownButton
  :seconds="60"
  :before-send="ensurePhone"
  @send="sendCode"
  @finish="onFinish"
/>`,
  `import { CountdownButton } from "@tagjs/ui";

async function ensurePhone(): Promise<boolean> {
  // 校验手机号 / 图形验证码，返回 false 则取消发送
  await new Promise((resolve) => setTimeout(resolve, 150));
  return true;
}

function sendCode(): void {
  // 发送验证码请求
}

function onFinish(): void {
  // 倒计时结束，可恢复文案或提示重发
}`,
);

export const treeTransferCode = vueSfc(
  `<TreeTransfer
  v-model="checked"
  :items="permissionTree"
  :titles="['可选权限', '已授权限']"
  searchable
/>`,
  `import { ref } from "vue";
import { TreeTransfer, type TransferKey, type TreeNode } from "@tagjs/ui";

const checked = ref<TransferKey[]>(["order.view"]);
const permissionTree: TreeNode[] = [
  {
    label: "订单中心",
    value: "order",
    children: [
      { label: "查看订单", value: "order.view" },
      { label: "导出订单", value: "order.export" },
    ],
  },
  {
    label: "系统设置",
    value: "system",
    children: [{ label: "成员管理", value: "system.member" }],
  },
];`,
);

export const virtualSelectCode = vueSfc(
  `<VirtualSelect
  v-model="owner"
  :loader="loadOwners"
  :debounce="250"
  placeholder="输入姓名搜索负责人"
  class="w-full"
/>`,
  `import { ref } from "vue";
import { VirtualSelect } from "@tagjs/ui";

const owner = ref<unknown>("u-1024");

async function loadOwners(query: string): Promise<unknown[]> {
  await new Promise((resolve) => setTimeout(resolve, 180));
  return Array.from({ length: 2000 }, (_, index) => ({
    label: \`成员 \${index + 1}\`,
    value: \`u-\${index + 1}\`,
  })).filter((item) => !query || item.label.includes(query));
}`,
);
