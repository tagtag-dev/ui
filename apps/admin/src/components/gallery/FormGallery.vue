<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import {
  AmountInput,
  FileUpload,
  Form,
  FormDialog,
  FormItem,
  NumberRangeInput,
  RemoteSelect,
  SchemaForm,
  SearchForm,
  useSearchState,
  type FormFieldSchema,
  type NumberRange,
} from "@tagtag/ui";
import GallerySection from "./GallerySection.vue";

const basic = reactive({ name: "林可", email: "linke@tagtag.cn", role: "admin", notify: true });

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

function onSchemaSubmit(): void {
  void 0;
}
</script>

<template>
  <div class="space-y-4">
    <GallerySection
      title="Form 表单容器"
      description="统一栅格、校验、提交 loading 与底部操作；示例通过 validate 在提交时校验姓名必填。"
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
      <AmountInput v-model="amount" :precision="2" currency="¥" class="w-full" />
    </GallerySection>

    <GallerySection
      title="NumberRangeInput 数值区间"
      description="两个输入框 + 分隔符，绑定 { min, max }。"
    >
      <NumberRangeInput v-model="range" class="w-full" />
    </GallerySection>

    <GallerySection title="RemoteSelect 远程选择" description="不传 loader 时退化为静态选项选择。">
      <RemoteSelect
        v-model="remote"
        :items="remoteItems"
        label-key="label"
        value-key="value"
        placeholder="选择区域"
        class="w-full"
      />
    </GallerySection>

    <GallerySection title="FileUpload 文件上传" description="大小 / 数量约束与统一错误提示。">
      <FileUpload
        v-model="file"
        label="上传附件"
        description="支持 PDF / 图片，单个文件不超过 5MB"
        accept=".pdf,.png,.jpg"
        :max-size="5 * 1024 * 1024"
        class="w-full"
      />
    </GallerySection>

    <GallerySection
      title="SchemaForm 声明式表单"
      description="一份 fields 配置渲染整张表单：文本、数字、日期/时间、单选、滑块、标签、评分、远程选择与条件显示；required 提交时自动校验非空。"
    >
      <SchemaForm
        :state="schemaState"
        :fields="schemaFields"
        :columns="2"
        submit-label="提交"
        @submit="onSchemaSubmit"
      />
    </GallerySection>

    <GallerySection title="FormDialog 表单弹窗" description="弹窗 + 表单 + 异步提交生命周期。">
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
    </GallerySection>
  </div>
</template>
