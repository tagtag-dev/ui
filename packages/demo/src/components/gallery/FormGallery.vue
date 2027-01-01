<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import {
  AmountInput,
  AutoComplete,
  Cascader,
  ColorInput,
  CountdownButton,
  Cropper,
  DateInput,
  DateRangeInput,
  DateTimeInput,
  DateTimeRangeInput,
  FileUpload,
  Form,
  FormDialog,
  FormDrawer,
  FormItem,
  MonthPicker,
  NumberRangeInput,
  PasswordInput,
  PinInput,
  RemoteSelect,
  SchemaForm,
  SearchForm,
  TimeInput,
  Transfer,
  TreeSelect,
  TreeTransfer,
  VirtualSelect,
  YearPicker,
  useSearchState,
  type AutoCompleteItem,
  type CascaderOption,
  type CascaderValue,
  type CropImageOutput,
  type DateRange,
  type DateRangePreset,
  type FormFieldSchema,
  type FormSubmitEvent,
  type NumberRange,
  type TransferItem,
  type TransferKey,
  type TreeNode,
} from "@tagjs/ui";
import GallerySection from "./GallerySection.vue";

const basic = reactive({ name: "林可", email: "linke@tagtag.cn", role: "admin", notify: true });
const basicSubmitting = ref(false);
const basicSaved = ref("");

function nowLabel(): string {
  return new Date().toLocaleTimeString("zh-CN", { hour12: false });
}

async function submitBasic(event: FormSubmitEvent): Promise<void> {
  basicSubmitting.value = true;
  await new Promise((resolve) => setTimeout(resolve, 300));
  basicSubmitting.value = false;
  basicSaved.value = `${String(event.data.name ?? "")} · ${nowLabel()}`;
}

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
const joinedAfter = ref("2026-12-01");
const joinedMonth = ref("2026-12");
const joinedQuarter = ref("2026-Q4");
const joinedYear = ref("2026");
const region = ref<CascaderValue[]>(["zhejiang", "hangzhou", "xihu"]);
const regionAny = ref<CascaderValue[]>(["zhejiang"]);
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
      { label: "宁波", value: "ningbo", children: [{ label: "鄞州区", value: "yinzhou" }] },
    ],
  },
  {
    label: "江苏",
    value: "jiangsu",
    children: [
      { label: "南京", value: "nanjing", children: [{ label: "鼓楼区", value: "gulou" }] },
    ],
  },
];
const brandColor = ref("#2563eb");
const secret = ref("Tagtag@2026");
const remote = ref<unknown>("east");
const remoteItems = [
  { label: "华东区", value: "east" },
  { label: "华南区", value: "south" },
  { label: "华北区", value: "north" },
];
const file = ref<File | null>(null);
const files = ref<File[] | null>(null);

async function uploadDemo(
  file: File,
  context: { onProgress: (percent: number) => void; signal: AbortSignal },
): Promise<unknown> {
  for (let percent = 20; percent <= 100; percent += 20) {
    await new Promise((resolve) => setTimeout(resolve, 120));
    if (context.signal.aborted) throw new Error("已取消");
    context.onProgress(percent);
  }
  return { url: `https://cdn.example.com/${file.name}` };
}

const cropImage = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs><rect width="480" height="360" fill="url(#g)"/><circle cx="240" cy="150" r="70" fill="#ffffff" fill-opacity="0.25"/><text x="240" y="290" font-family="sans-serif" font-size="26" fill="#ffffff" text-anchor="middle">TAGTAG COVER</text></svg>',
)}`;
const cropResult = ref("");

function onCrop(output: CropImageOutput): void {
  cropResult.value = `${output.width} × ${output.height}`;
}

const joinedRange = ref<DateRange>({ start: "2026-12-01", end: "2026-12-31" });
const joinedPresets: DateRangePreset[] = [
  { label: "近 7 天", start: "2026-12-16", end: "2026-12-22" },
  { label: "本月", start: "2026-12-01", end: "2026-12-31" },
];
const reminderAt = ref("2026-12-25T10:15");
const spaceReminder = ref("2026-12-25 10:15");
const auditRange = ref<DateRange>({ start: "2026-12-22T09:00", end: "2026-12-22T18:00" });
const reminderTime = ref("09:30");
const month = ref("2026-12");
const year = ref("2026");

const orgTree: TreeNode[] = [
  {
    label: "研发中心",
    value: "rd",
    children: [
      { label: "前端组", value: "fe" },
      { label: "后端组", value: "be" },
    ],
  },
  {
    label: "产品中心",
    value: "pd",
    children: [{ label: "设计组", value: "design" }],
  },
];
const deptNode = ref<unknown>("fe");
const deptNodes = ref<unknown[]>(["fe"]);
const remoteLoaded = ref<unknown>("east");

async function loadRemote(query: string): Promise<unknown[]> {
  await new Promise((resolve) => setTimeout(resolve, 150));
  const keyword = query.trim();
  return remoteItems.filter((item) => item.label.includes(keyword));
}

const virtualRemote = ref<unknown[]>(["user-1", "user-12"]);

async function loadVirtual(query: string): Promise<unknown[]> {
  await new Promise((resolve) => setTimeout(resolve, 150));
  const keyword = query.trim();
  return virtualUsers.filter((item) => item.label.includes(keyword)).slice(0, 80);
}
const movedDepts = ref<TransferKey[]>(["fe"]);
const memberScope = ref<TransferKey[]>(["lin"]);
const memberItems: TransferItem[] = [
  { label: "林可", value: "lin", description: "研发中心 · 前端组" },
  { label: "周然", value: "zhou", description: "产品中心 · 设计组" },
  { label: "陈默", value: "chen", description: "研发中心 · 后端组", disabled: true },
  { label: "韩梅梅", value: "han", description: "运营中心" },
];

const assignee = ref("");
const assigneePool: AutoCompleteItem[] = [
  { label: "林可", value: "林可", description: "研发中心 · 前端组" },
  { label: "周然", value: "周然", description: "产品中心 · 设计组" },
  { label: "陈默", value: "陈默", description: "研发中心 · 后端组" },
];
async function loadAssignee(query: string): Promise<AutoCompleteItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const keyword = query.trim();
  return assigneePool.filter((item) =>
    typeof item === "string" ? item.includes(keyword) : item.label.includes(keyword),
  );
}

const virtualUsers = Array.from({ length: 500 }, (_, index) => ({
  label: `成员 ${String(index + 1).padStart(3, "0")}`,
  value: `user-${index + 1}`,
}));
const virtualUser = ref<unknown>("user-12");

const otp = ref("");
const otpComplete = ref("");
const lastSent = ref("");

async function sendCode(): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return true;
}

const drawerFormOpen = ref(false);
const drawerState = reactive({ name: "林可", dept: "fe" });
const drawerSaved = ref("");

async function submitDrawerForm(event: FormSubmitEvent): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  drawerSaved.value = `${String(event.data.name ?? "")} · ${nowLabel()}`;
}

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
  quantity: 2,
  remark: "季度采购预算审批",
  agree: true,
  attachment: null as File | null,
  phone: "13800000000",
  level: "normal",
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
  {
    name: "progress",
    label: "完成度",
    widget: "slider",
    props: { min: 0, max: 100, step: 5 },
  },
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
  { name: "quantity", label: "数量", widget: "number", props: { min: 1, max: 99 } },
  { name: "remark", label: "说明", widget: "textarea", placeholder: "补充说明" },
  { name: "agree", label: "同意条款", widget: "checkbox" },
  { name: "attachment", label: "附件", widget: "file" },
  { name: "phone", label: "手机号", widget: "phone" },
  {
    name: "level",
    label: "字典项",
    widget: "dict",
    dict: [
      { label: "普通", value: "normal" },
      { label: "紧急", value: "urgent" },
    ],
  },
  { name: "amount", label: "预算", widget: "amount" },
  { name: "urgent", label: "加急", widget: "switch" },
];

const dialogOpen = ref(false);
const dialogState = reactive({ name: "", remark: "" });
const dialogInvited = ref("");

async function submitInvite(event: FormSubmitEvent): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  dialogInvited.value = String(event.data.name ?? "").trim();
}

function validateName(state: Record<string, unknown>): { name: string; message: string }[] {
  const name = typeof state.name === "string" ? state.name.trim() : "";
  return name ? [] : [{ name: "name", message: "请输入姓名" }];
}

const schemaResult = ref("");

function onSchemaSubmit(event: FormSubmitEvent): void {
  const title = String(event.data.title ?? "").trim() || "（空）";
  schemaResult.value = `已提交 · 标题「${title}」 · ${nowLabel()}`;
}
</script>

<template>
  <div class="space-y-5">
    <GallerySection
      title="Form 表单容器"
      description="统一栅格、校验、提交 loading 与底部操作；示例通过 validate 在提交时校验姓名必填，提交期间按钮展示 loading。"
    >
      <Form
        :state="basic"
        :columns="2"
        :validate="validateName"
        :loading="basicSubmitting"
        submit-label="保存"
        @submit="submitBasic"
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
      <p v-if="basicSaved" class="mt-2 text-xs text-success">已保存 · {{ basicSaved }}</p>
    </GallerySection>

    <GallerySection
      title="SearchForm 查询表单"
      description="行内筛选条，容器与控件密度对齐用户管理的搜索栏；配合 useSearchState 区分草稿与已应用条件。"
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
        已应用条件：关键字「{{ searchApplied.keyword || "全部" }}」 · 状态「{{
          searchStatusLabel
        }}」 · 负责人「{{ searchApplied.owner || "不限" }}」 · 高级筛选{{
          searchExpanded ? "已展开" : "已收起"
        }}
      </p>
    </GallerySection>

    <GallerySection title="AmountInput 金额输入" description="千分位展示、币种前缀与数值收敛。">
      <AmountInput v-model="amount" :precision="2" currency="¥" class="w-full max-w-sm" />
    </GallerySection>

    <GallerySection
      title="NumberRangeInput 数值区间"
      description="两个输入框 + 分隔符，绑定 { min, max }。"
    >
      <NumberRangeInput v-model="range" class="w-full max-w-md" />
    </GallerySection>

    <GallerySection
      title="DateInput 日期输入"
      description="对外绑定字符串，支持 min / max 约束与一键清空；granularity 切换日 / 月 / 季 / 年粒度（输出 YYYY-MM-DD、YYYY-MM、YYYY-Qn、YYYY）。"
    >
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <DateInput v-model="joinedAfter" max="2026-12-31" aria-label="入职日期" class="w-full" />
          <p class="mt-1.5 text-xs text-muted">日：{{ joinedAfter || "（未选择）" }}</p>
        </div>
        <div>
          <DateInput
            v-model="joinedMonth"
            granularity="month"
            aria-label="入职月份"
            class="w-full"
          />
          <p class="mt-1.5 text-xs text-muted">月：{{ joinedMonth || "（未选择）" }}</p>
        </div>
        <div>
          <DateInput
            v-model="joinedQuarter"
            granularity="quarter"
            aria-label="入职季度"
            class="w-full"
          />
          <p class="mt-1.5 text-xs text-muted">季：{{ joinedQuarter || "（未选择）" }}</p>
        </div>
        <div>
          <DateInput v-model="joinedYear" granularity="year" aria-label="入职年份" class="w-full" />
          <p class="mt-1.5 text-xs text-muted">年：{{ joinedYear || "（未选择）" }}</p>
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="DateRangeInput 日期区间"
      description="绑定 { start, end }，可传 presets 快捷区间；起止日期互相约束。"
    >
      <DateRangeInput v-model="joinedRange" :presets="joinedPresets" class="w-full max-w-lg" />
      <p class="mt-2 text-xs text-muted">
        绑定值：{{ joinedRange.start || "（未选择）" }} ~ {{ joinedRange.end || "（未选择）" }}
      </p>
    </GallerySection>

    <GallerySection
      title="DateTimeInput 日期时间输入"
      description='默认输出 YYYY-MM-DDTHH:mm，format="space" 输出空格分隔；弹层内日历选日期、时/分列选时间，互不影响。'
    >
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <DateTimeInput v-model="reminderAt" class="w-full" />
          <p class="mt-1.5 text-xs text-muted">默认（T 分隔）：{{ reminderAt || "（未选择）" }}</p>
        </div>
        <div>
          <DateTimeInput v-model="spaceReminder" format="space" class="w-full" />
          <p class="mt-1.5 text-xs text-muted">
            format=&quot;space&quot;：{{ spaceReminder || "（未选择）" }}
          </p>
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="DateTimeRangeInput 日期时间区间"
      description="精确到分钟的起止时刻，适合日志审计等时间窗筛选。"
    >
      <DateTimeRangeInput v-model="auditRange" class="w-full max-w-lg" />
      <p class="mt-2 text-xs text-muted">
        绑定值：{{ auditRange.start || "（未选择）" }} ~ {{ auditRange.end || "（未选择）" }}
      </p>
    </GallerySection>

    <GallerySection
      title="TimeInput 时间输入"
      description="绑定 HH:mm 字符串，支持 min / max 与清空。"
    >
      <TimeInput v-model="reminderTime" class="w-full max-w-xs" />
      <p class="mt-2 text-xs text-muted">绑定值：{{ reminderTime || "（未选择）" }}</p>
    </GallerySection>

    <GallerySection
      title="MonthPicker / YearPicker 月年选择"
      description="日期输入的月 / 年粒度轻量封装，分别绑定 YYYY-MM 与 YYYY。"
    >
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <MonthPicker v-model="month" class="w-full" />
          <p class="mt-1.5 text-xs text-muted">月份：{{ month || "（未选择）" }}</p>
        </div>
        <div>
          <YearPicker v-model="year" class="w-full" />
          <p class="mt-1.5 text-xs text-muted">年份：{{ year || "（未选择）" }}</p>
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="Cascader 级联选择"
      description="多列逐级面板，绑定由各级 value 组成的路径数组；默认选到末级才提交，change-on-select 允许任意一级直接选中。"
    >
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <Cascader v-model="region" :options="regionOptions" class="w-full" />
          <p class="mt-1.5 text-xs text-muted">
            末级提交：{{ region.join(" / ") || "（未选择）" }}
          </p>
        </div>
        <div>
          <Cascader v-model="regionAny" :options="regionOptions" change-on-select class="w-full" />
          <p class="mt-1.5 text-xs text-muted">
            任意级可选：{{ regionAny.join(" / ") || "（未选择）" }}
          </p>
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="ColorInput 颜色输入"
      description="直接输入或打开取色器与预设色板，支持一键清空。"
    >
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <ColorInput v-model="brandColor" class="w-full" />
          <p class="mt-1.5 text-xs text-muted">绑定值：{{ brandColor || "（未选择）" }}</p>
        </div>
        <div>
          <ColorInput :model-value="brandColor" disabled class="w-full" />
          <p class="mt-1.5 text-xs text-muted">禁用态</p>
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="PasswordInput 密码输入"
      description="明文切换按钮不触发表单提交，可选强度条按长度、大小写、数字与符号评定。"
    >
      <PasswordInput v-model="secret" show-strength class="w-full max-w-md" />
    </GallerySection>

    <GallerySection
      title="PinInput 验证码输入"
      description="按位输入并自动跳格，完成时抛出 complete；支持掩码与 otp 自动填充提示。"
    >
      <PinInput v-model="otp" :length="6" otp @complete="otpComplete = $event" />
      <p class="mt-2 text-xs text-muted">
        绑定值：{{ otp || "（未输入）" }} · 完成事件：{{ otpComplete || "（未触发）" }}
      </p>
    </GallerySection>

    <GallerySection
      title="AutoComplete 自动补全"
      description="传入 loader(query) 开启远程建议：内置防抖、过期响应丢弃与刷新保留输入。"
    >
      <AutoComplete
        v-model="assignee"
        :loader="loadAssignee"
        placeholder="输入姓名搜索负责人"
        clearable
        class="w-full max-w-md"
      />
      <p class="mt-2 text-xs text-muted">绑定值：{{ assignee || "（未输入）" }}</p>
    </GallerySection>

    <GallerySection
      title="VirtualSelect 虚拟滚动下拉"
      description="大数据量选项仅渲染可视区域，支持远程搜索与多选。"
    >
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <VirtualSelect
            v-model="virtualUser"
            :items="virtualUsers"
            placeholder="从 500 位成员中选择"
            class="w-full"
          />
          <p class="mt-1.5 text-xs text-muted">静态单选：{{ virtualUser || "（未选择）" }}</p>
        </div>
        <div>
          <VirtualSelect
            v-model="virtualRemote"
            :loader="loadVirtual"
            multiple
            placeholder="远程搜索并多选成员"
            class="w-full"
          />
          <p class="mt-1.5 text-xs text-muted">
            远程多选：{{ virtualRemote.join("、") || "（未选择）" }}
          </p>
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="TreeSelect 树形选择"
      description="以树形弹层选择层级节点，支持搜索、清空与多选 / 复选模式。"
    >
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <TreeSelect
            v-model="deptNode"
            :items="orgTree"
            placeholder="选择所属部门"
            class="w-full"
          />
          <p class="mt-1.5 text-xs text-muted">单选：{{ deptNode || "（未选择）" }}</p>
        </div>
        <div>
          <TreeSelect
            v-model="deptNodes"
            :items="orgTree"
            multiple
            checkable
            placeholder="复选多个部门"
            class="w-full"
          />
          <p class="mt-1.5 text-xs text-muted">多选：{{ deptNodes.join("、") || "（未选择）" }}</p>
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="TreeTransfer 树形穿梭"
      description="左右穿梭树形节点，父子联动勾选并支持两侧搜索。"
    >
      <TreeTransfer
        v-model="movedDepts"
        :items="orgTree"
        :titles="['可选部门', '已选部门']"
        class="w-full"
      />
      <p class="mt-2 text-xs text-muted">已选：{{ movedDepts.join("、") || "（无）" }}</p>
    </GallerySection>

    <GallerySection
      title="Transfer 穿梭框"
      description="扁平条目左右穿梭，支持描述、禁用项与两侧搜索。"
    >
      <Transfer
        v-model="memberScope"
        :items="memberItems"
        :titles="['候选成员', '已选成员']"
        class="w-full"
      />
      <p class="mt-2 text-xs text-muted">已选：{{ memberScope.join("、") || "（无）" }}</p>
    </GallerySection>

    <GallerySection
      title="CountdownButton 倒计时按钮"
      description="点击先执行 beforeSend（异步校验），通过后开始倒计时并抛出 send，结束抛出 finish。"
    >
      <div class="flex flex-wrap items-center gap-3">
        <CountdownButton
          :seconds="30"
          :before-send="sendCode"
          label="获取验证码"
          icon="i-lucide-smartphone"
          @send="lastSent = '验证码已发送'"
          @finish="lastSent = '倒计时结束，可重新发送'"
        />
        <span class="text-xs text-muted">{{ lastSent || "尚未发送" }}</span>
      </div>
    </GallerySection>

    <GallerySection
      title="RemoteSelect 远程选择"
      description="不传 loader 时退化为静态选项选择；传入 loader(query) 时按搜索词异步加载并丢弃过期响应。"
    >
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <RemoteSelect
            v-model="remote"
            :items="remoteItems"
            label-key="label"
            value-key="value"
            placeholder="静态选项：选择区域"
            class="w-full"
          />
          <p class="mt-1.5 text-xs text-muted">静态：{{ remote || "（未选择）" }}</p>
        </div>
        <div>
          <RemoteSelect
            v-model="remoteLoaded"
            :loader="loadRemote"
            label-key="label"
            value-key="value"
            placeholder="远程搜索：输入华东 / 华南"
            class="w-full"
          />
          <p class="mt-1.5 text-xs text-muted">远程：{{ remoteLoaded || "（未选择）" }}</p>
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="FileUpload 文件上传"
      description="大小 / 数量约束与统一错误提示；支持多选与自定义 upload 执行器，展示进度与失败重试。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <FileUpload
          v-model="file"
          label="上传附件"
          description="支持 PDF / 图片，单个文件不超过 5MB"
          accept=".pdf,.png,.jpg"
          :max-size="5 * 1024 * 1024"
          class="w-full"
        />
        <FileUpload
          v-model="files"
          multiple
          :max-files="3"
          :upload="uploadDemo"
          label="批量上传（带进度）"
          description="最多 3 个文件，上传失败可重试"
          accept=".pdf,.png,.jpg"
          :max-size="5 * 1024 * 1024"
          class="w-full"
        />
      </div>
    </GallerySection>

    <GallerySection
      title="Cropper 图片裁剪"
      description="拖拽平移 + 滑块缩放，按宽高比导出 data URL、Blob 与尺寸；服务端渲染时不加载图片。"
    >
      <div class="flex flex-wrap items-start gap-4">
        <Cropper
          :src="cropImage"
          :aspect-ratio="4 / 3"
          :frame-width="320"
          :output-width="480"
          @confirm="onCrop"
        />
        <p class="text-xs text-muted">最近导出：{{ cropResult || "（尚未裁剪）" }}</p>
      </div>
    </GallerySection>

    <GallerySection
      title="SchemaForm 声明式表单"
      description="一份 fields 配置渲染整张表单：文本、数字、文本域、日期/时间、下拉/远程/字典、单选/复选、滑块、标签、评分、金额、文件、手机号、开关与条件显示；required 提交时自动校验非空。"
    >
      <SchemaForm
        :state="schemaState"
        :fields="schemaFields"
        :columns="2"
        submit-label="提交"
        @submit="onSchemaSubmit"
      />
      <p v-if="schemaResult" class="mt-2 text-xs text-success">{{ schemaResult }}</p>
    </GallerySection>

    <GallerySection
      title="FormDrawer 表单抽屉"
      description="Drawer + Form，与 FormDialog 共享提交生命周期，适合字段较多或需要保留列表上下文的侧边编辑。"
    >
      <UButton
        label="打开表单抽屉"
        icon="i-lucide-panel-right"
        color="neutral"
        variant="soft"
        @click="drawerFormOpen = true"
      />
      <FormDrawer
        v-model:open="drawerFormOpen"
        title="编辑成员"
        subtitle="侧边表单抽屉"
        :state="drawerState"
        :on-submit="submitDrawerForm"
        submit-label="保存"
      >
        <FormItem name="name" label="姓名" required>
          <UInput v-model="drawerState.name" placeholder="请输入姓名" class="w-full" />
        </FormItem>
        <FormItem name="dept" label="部门">
          <USelect
            v-model="drawerState.dept"
            :items="[
              { label: '前端组', value: 'fe' },
              { label: '后端组', value: 'be' },
              { label: '设计组', value: 'design' },
            ]"
            class="w-full"
          />
        </FormItem>
      </FormDrawer>
      <p v-if="drawerSaved" class="mt-2 text-xs text-success">已保存 · {{ drawerSaved }}</p>
    </GallerySection>

    <GallerySection title="FormDialog 表单弹窗" description="弹窗 + 表单 + 异步提交生命周期。">
      <UButton label="打开表单弹窗" icon="i-lucide-square-pen" @click="dialogOpen = true" />
      <FormDialog
        v-model:open="dialogOpen"
        title="新建成员"
        subtitle="邀请一位同事加入团队"
        :state="dialogState"
        :validate="validateName"
        :on-submit="submitInvite"
        submit-label="发送邀请"
      >
        <FormItem name="name" label="姓名" required>
          <UInput v-model="dialogState.name" placeholder="请输入姓名" class="w-full" />
        </FormItem>
        <FormItem name="remark" label="备注">
          <UInput v-model="dialogState.remark" placeholder="可选" class="w-full" />
        </FormItem>
      </FormDialog>
      <p v-if="dialogInvited" class="mt-2 text-xs text-success">
        已向「{{ dialogInvited }}」发送邀请
      </p>
    </GallerySection>
  </div>
</template>
