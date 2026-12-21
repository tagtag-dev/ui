<script setup lang="ts">
import { onMounted, ref } from "vue";
import type { EChartsOption } from "echarts";
import {
  AvatarGroup,
  Calendar,
  CalendarDate,
  CountTo,
  Descriptions,
  DiffViewer,
  Image,
  ImagePreview,
  JsonViewer,
  List,
  Progress,
  QrCode,
  Statistic,
  Steps,
  Timeline,
  Tree,
  VirtualList,
  type AvatarGroupItem,
  type DescriptionsItem,
  type StepItem,
  type TimelineItem,
  type TreeNode,
} from "@tagjs/ui";
import { Chart, registerChartModules } from "@tagjs/ui/chart";
import ApiTable from "@/components/ApiTable.vue";
import DemoCard from "@/components/DemoCard.vue";
import DocsCallout from "@/components/DocsCallout.vue";
import DocsSection from "@/components/DocsSection.vue";
import PageTitle from "@/components/PageTitle.vue";
import { vueSfc } from "@/lib/snippet";

// 按路由懒加载 echarts 子包，登记到共享注册表；Chart 挂载时统一 use()。
const chartReady = ref(false);

onMounted(async () => {
  const [charts, components, renderers] = await Promise.all([
    import("echarts/charts"),
    import("echarts/components"),
    import("echarts/renderers"),
  ]);
  registerChartModules([
    charts.BarChart,
    charts.LineChart,
    components.GridComponent,
    components.LegendComponent,
    components.TooltipComponent,
    renderers.CanvasRenderer,
  ]);
  chartReady.value = true;
});

const treeSelected = ref<unknown>("b-1");
const treeItems: TreeNode[] = [
  {
    label: "研发中心",
    icon: "i-lucide-building-2",
    defaultExpanded: true,
    children: [
      {
        label: "前端组",
        children: [
          { label: "组件库", value: "b-1" },
          { label: "管理后台", value: "b-2" },
        ],
      },
      { label: "后端组", children: [{ label: "工作流引擎", value: "b-3" }] },
    ],
  },
  { label: "产品中心", icon: "i-lucide-building-2" },
];

const dragTreeSelected = ref<unknown>();
const dragTreeItems = ref<TreeNode[]>([
  {
    label: "需求池",
    defaultExpanded: true,
    children: [{ label: "需求评审" }, { label: "排期" }],
  },
  { label: "开发中", children: [{ label: "接口联调" }] },
  { label: "已完成" },
]);

const descriptionItems: DescriptionsItem[] = [
  { label: "实例编号", value: "WF-2026-0481", mono: true },
  { label: "当前节点", value: "部门审批" },
  { label: "发起人", value: "林可" },
  { label: "创建时间", value: "2026-12-10 09:24" },
  { label: "备注", value: "季度采购预算审批，涉及三个业务部门。", span: 2 },
];

const timelineItems: TimelineItem[] = [
  {
    date: "09:20",
    title: "提交申请",
    description: "林可 发起采购申请",
    icon: "i-lucide-file-plus",
  },
  {
    date: "09:24",
    title: "部门审批",
    description: "等待 研发中心 负责人处理",
    icon: "i-lucide-user-check",
  },
  { date: "10:02", title: "财务复核", icon: "i-lucide-receipt" },
];
const timelineValue = ref<string | number>("09:24");

const stepItems: StepItem[] = [
  { value: 1, title: "填写信息", description: "基础信息与附件" },
  { value: 2, title: "部门审批", description: "直属主管审核" },
  { value: 3, title: "完成", description: "流程归档" },
];
const stepValue = ref<string | number>(2);

const chartLoading = ref(false);
const chartEmpty = ref(false);
const chartOption: EChartsOption = {
  tooltip: { trigger: "axis" },
  legend: { top: 0, right: 0 },
  grid: { left: 8, right: 8, top: 40, bottom: 8, outerBoundsMode: "same" },
  xAxis: {
    type: "category",
    boundaryGap: true,
    data: ["1月", "2月", "3月", "4月", "5月", "6月"],
  },
  yAxis: { type: "value" },
  series: [
    {
      name: "申请量",
      type: "bar",
      barMaxWidth: 26,
      itemStyle: { borderRadius: [4, 4, 0, 0] },
      data: [820, 932, 901, 934, 1290, 1330],
    },
    {
      name: "通过量",
      type: "line",
      smooth: true,
      symbolSize: 6,
      data: [620, 732, 701, 734, 1090, 1130],
    },
  ],
};

const qrValue = "https://tagtag.cn/portal/apps/wf-2026-0481";
const qrExpired = ref(false);

const jsonSample = {
  instanceId: "WF-2026-0481",
  status: "running",
  applicant: { name: "林可", department: "研发中心" },
  nodes: ["提交申请", "部门审批", "财务复核"],
  metrics: { duration: 1.8, approved: true },
};

const listSelected = ref<string | number>();
const listItems = [
  { id: "req-0481", title: "季度采购预算审批", status: "审批中" },
  { id: "req-0482", title: "新员工权限开通", status: "待提交" },
  { id: "req-0483", title: "海外差旅报销", status: "已完成" },
];

const virtualSelected = ref<string | number>();
const virtualItems = Array.from({ length: 500 }, (_, index) => ({
  id: `log-${index + 1}`,
  name: `任务日志 #${index + 1}`,
}));

const calendarValue = ref<CalendarDate | null>(new CalendarDate(2026, 12, 19));

const avatarItems: AvatarGroupItem[] = [
  { id: "u1", name: "林可" },
  { id: "u2", name: "周然" },
  { id: "u3", name: "陈默" },
  { id: "u4", name: "苏晚" },
  { id: "u5", name: "顾北" },
];
const previewOpen = ref(false);
const sampleImage = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#6366f1"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="sans-serif" font-size="28">TagTag UI</text></svg>',
)}`;

const dragTreeCode = vueSfc(
  `<Tree
  v-model="selected"
  :items="items"
  draggable
  @reorder="items = $event"
/>`,
  `import { ref } from "vue";
import { Tree, type TreeNode } from "@tagjs/ui";

const selected = ref<unknown>();
const items = ref<TreeNode[]>([
  { label: "需求池", children: [{ label: "需求评审" }, { label: "排期" }] },
  { label: "开发中", children: [{ label: "接口联调" }] },
]);`,
);

const listCode = vueSfc(
  `<List v-model="selected" :items="items" item-key="id" selectable>
  <template #default="{ item }">
    <span class="flex-1">{{ item.title }}</span>
  </template>
</List>

<VirtualList
  v-model="virtualSelected"
  :items="logs"
  item-key="id"
  selectable
  :height="220"
/>`,
  `import { ref } from "vue";
import { List, VirtualList } from "@tagjs/ui";

const selected = ref<string | number>();
const items = [{ id: "req-0481", title: "季度采购预算审批" }];
const virtualSelected = ref<string | number>();
const logs = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  name: "任务日志 #" + (i + 1),
}));`,
);

const mediaCode = vueSfc(
  `<Calendar v-model="date" />

<Image :src="src" alt="示例图片" :width="240" :height="135" preview />
<ImagePreview v-model:open="open" :src="src" alt="示例图片" />
<AvatarGroup :items="members" :max="3" />`,
  `import { ref } from "vue";
import {
  AvatarGroup,
  Calendar,
  CalendarDate,
  Image,
  ImagePreview,
  type AvatarGroupItem,
} from "@tagjs/ui";

const date = ref<CalendarDate | null>(new CalendarDate(2026, 12, 19));
const open = ref(false);
const src = "/images/demo.png";
const members: AvatarGroupItem[] = [
  { id: "u1", name: "林可" },
  { id: "u2", name: "周然" },
  { id: "u3", name: "陈默" },
];`,
);

const detailCode = vueSfc(
  `<Tree v-model="selected" :items="tree" searchable checkable />
<Descriptions
  title="流程信息"
  description="按分组展示关键字段"
  :items="items"
  :columns="2"
  bordered
/>`,
  `import { ref } from "vue";
import { Descriptions, Tree, type DescriptionsItem, type TreeNode } from "@tagjs/ui";

const selected = ref<unknown>("b-1");
const tree: TreeNode[] = [
  {
    label: "研发中心",
    icon: "i-lucide-building-2",
    defaultExpanded: true,
    children: [
      {
        label: "前端组",
        children: [
          { label: "组件库", value: "b-1" },
          { label: "管理后台", value: "b-2" },
        ],
      },
      { label: "后端组", children: [{ label: "工作流引擎", value: "b-3" }] },
    ],
  },
  { label: "产品中心", icon: "i-lucide-building-2" },
];

const items: DescriptionsItem[] = [
  { label: "实例编号", value: "WF-2026-0481", mono: true },
  { label: "当前节点", value: "部门审批" },
  { label: "发起人", value: "林可" },
  { label: "创建时间", value: "2026-12-10 09:24" },
  { label: "备注", value: "季度采购预算审批，涉及三个业务部门。", span: 2 },
];`,
);

const processCode = vueSfc(
  `<Timeline v-model="current" :items="items" />
<Steps v-model="step" :items="steps" />`,
  `import { ref } from "vue";
import { Steps, Timeline, type StepItem, type TimelineItem } from "@tagjs/ui";

const current = ref<string | number>("09:24");
const items: TimelineItem[] = [
  {
    date: "09:20",
    title: "提交申请",
    description: "林可 发起采购申请",
    icon: "i-lucide-file-plus",
  },
  {
    date: "09:24",
    title: "部门审批",
    description: "等待 研发中心 负责人处理",
    icon: "i-lucide-user-check",
  },
  { date: "10:02", title: "财务复核", icon: "i-lucide-receipt" },
];

const step = ref<string | number>(2);
const steps: StepItem[] = [
  { value: 1, title: "填写信息", description: "基础信息与附件" },
  { value: 2, title: "部门审批", description: "直属主管审核" },
  { value: 3, title: "完成", description: "流程归档" },
];`,
);

const metricsCode = vueSfc(
  `<Statistic label="累计申请" :value="26841" icon="i-lucide-file-text" trend="up" />
<Statistic label="通过率" :value="92.6" suffix="%" tone="success" trend="up" />
<CountTo :value="12800" prefix="¥" />
<Progress :model-value="68" label="季度目标完成度" color="primary" />`,
  `import { CountTo, Progress, Statistic } from "@tagjs/ui";`,
);

const chartCode = vueSfc(
  `<Chart :option="option" :height="300" />`,
  `import { Chart, registerChartModules } from "@tagjs/ui/chart";
import type { EChartsOption } from "echarts";
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, LegendComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

// 只注册实际用到的图表与组件，构建产物更小
registerChartModules([
  BarChart,
  LineChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  CanvasRenderer,
]);

const option: EChartsOption = {
  tooltip: { trigger: "axis" },
  legend: { top: 0, right: 0 },
  grid: { left: 8, right: 8, top: 40, bottom: 8, outerBoundsMode: "same" },
  xAxis: {
    type: "category",
    boundaryGap: true,
    data: ["1月", "2月", "3月", "4月", "5月", "6月"],
  },
  yAxis: { type: "value" },
  series: [
    {
      name: "申请量",
      type: "bar",
      barMaxWidth: 26,
      itemStyle: { borderRadius: [4, 4, 0, 0] },
      data: [820, 932, 901, 934, 1290, 1330],
    },
    {
      name: "通过量",
      type: "line",
      smooth: true,
      symbolSize: 6,
      data: [620, 732, 701, 734, 1090, 1130],
    },
  ],
};`,
);

const inspectCode = vueSfc(
  `<QrCode :value="url" :size="160" downloadable />
<QrCode :value="url" :size="160" :expired="expired" @refresh="expired = false" />
<JsonViewer :value="json" root-label="workflow" :default-expanded-depth="2" />`,
  `import { ref } from "vue";
import { JsonViewer, QrCode } from "@tagjs/ui";

const url = "https://tagtag.cn/portal/apps/wf-2026-0481";
const expired = ref(false);
const json = {
  instanceId: "WF-2026-0481",
  status: "running",
  applicant: { name: "林可", department: "研发中心" },
  nodes: ["提交申请", "部门审批", "财务复核"],
  metrics: { duration: 1.8, approved: true },
};`,
);

const diffBefore = `port: 3000
host: "localhost"
logLevel: "info"
retry:
  count: 2
  backoff: 500`;

const diffAfter = `port: 8080
host: "localhost"
logLevel: "debug"
retry:
  count: 3
  backoff: 800
  jitter: true`;

const diffCode = vueSfc(
  `<DiffViewer
  title="config.yaml"
  :before="before"
  :after="after"
  max-height="240px"
/>

<DiffViewer
  title="config.yaml"
  mode="split"
  :before="before"
  :after="after"
  max-height="240px"
/>`,
  `import { DiffViewer } from "@tagjs/ui";

const before = \`port: 3000
host: "localhost"
logLevel: "info"\`;

const after = \`port: 8080
host: "localhost"
logLevel: "debug"\`;`,
);

const apiRows = [
  {
    prop: "items",
    type: "TreeNode[]",
    description: "Tree 节点：children、图标、禁用与展开初值。",
  },
  { prop: "model-value", type: "unknown", description: "Tree 选中节点的 value，双向绑定。" },
  {
    prop: "searchable / checkable",
    type: "boolean",
    default: "false",
    description: "Tree 显示搜索框（自动展开命中分支并抛 search）或展示勾选框（自动启用多选）。",
  },
  {
    prop: "loadData",
    type: "(item: TreeNode) => Promise<TreeNode[]>",
    description:
      "Tree 异步加载子节点：节点标记 lazy: true 或 leaf: false，展开时加载并抛 load / load-error。",
  },
  {
    prop: "items",
    type: "DescriptionsItem[]",
    description: "Descriptions 描述项：label、value、span、key（插槽名）。",
  },
  {
    prop: "bordered",
    type: "boolean",
    default: "false",
    description: "Descriptions 描边样式，项之间显示分隔线。",
  },
  { prop: "option", type: "EChartsOption", description: "图表配置，主题自动跟随明暗模式。" },
  {
    prop: "loading / empty",
    type: "boolean",
    description: "加载态与空数据态，可分别用 #loading / #empty 插槽覆盖。",
  },
  {
    prop: "errorText / retryText",
    type: "string",
    description: "错误态文案；初始化失败时自动展示重试，可用 #error 插槽覆盖并监听 error 事件。",
  },
];

const related = [
  {
    label: "设计系统：面板与指标条",
    to: "/docs/components/design-system",
    icon: "i-lucide-panels-top-left",
  },
  { label: "表单：查询条件联动", to: "/docs/components/form", icon: "i-lucide-square-pen" },
  { label: "架构：图表按需加载", to: "/docs/architecture", icon: "i-lucide-network" },
];
</script>

<template>
  <PageTitle
    title="数据展示"
    description="树、描述、时间线、步骤、指标、进度、二维码、JSON 与主题化图表，覆盖详情与看板场景。"
    action-to="/docs/components/feedback"
    action-label="下一组：反馈"
  />

  <div class="mt-8 space-y-12">
    <DocsSection
      title="概述"
      description="数据展示组件分为「结构」「过程」「指标」「查看」四类。选择时先判断信息是层级、流程还是数值，再决定用哪一种，避免一个页面里堆叠互相竞争的展示方式。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <DocsCallout title="适用场景" tone="success">
          <ul class="list-disc space-y-1 pl-4">
            <li>详情页用 Descriptions / KeyValueGrid 呈现字段。</li>
            <li>审批与任务用 Timeline / Steps 表达过程与当前节点。</li>
            <li>看板用 Statistic / Progress / Chart 表达趋势与完成度。</li>
          </ul>
        </DocsCallout>
        <DocsCallout title="选择建议" tone="info">
          <ul class="list-disc space-y-1 pl-4">
            <li>层级选择用 Tree；如果只是平铺分组，用列表或折叠面板更轻。</li>
            <li>流程只读用 Timeline，需要引导填写用 Steps。</li>
            <li>图表只表达一到两个结论，不做「所有指标都画一遍」。</li>
          </ul>
        </DocsCallout>
      </div>
      <DocsCallout title="性能约定" tone="neutral">
        图表依赖 ECharts，通过
        <code>@tagjs/ui/chart</code> 子入口按需引入；数据页按路由懒加载，
        <code>Chart</code> 在挂载时才加载 ECharts 内核，未进入首屏的图表不会拖慢页面。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="层级与详情"
      description="Tree 用于层级选择，Descriptions 用于详情字段。两者经常左右并排：左侧选对象，右侧看字段。"
    >
      <DemoCard
        title="Tree / Descriptions"
        description="Tree 支持搜索过滤、勾选多选与异步加载；Descriptions 支持标题、操作区、响应式列数与跨列。"
        :code="detailCode"
        lang="vue"
        filename="Detail.vue"
      >
        <div class="grid gap-5 lg:grid-cols-[16rem_1fr]">
          <div class="rounded-lg border border-default p-2">
            <Tree v-model="treeSelected" :items="treeItems" searchable />
          </div>
          <Descriptions
            title="流程信息"
            description="按分组展示关键字段"
            :items="descriptionItems"
            :columns="2"
            bordered
          />
        </div>
      </DemoCard>

      <DemoCard
        title="Tree 拖拽排序"
        description="开启 draggable 后，将节点拖到目标的上方 / 内部 / 下方即可调整层级；reorder 抛出新的树，直接回写 items 即可持久化。"
        :code="dragTreeCode"
        lang="vue"
        filename="DragTree.vue"
      >
        <div class="grid gap-4 lg:grid-cols-[18rem_1fr]">
          <div class="rounded-lg border border-default p-2">
            <Tree
              v-model="dragTreeSelected"
              :items="dragTreeItems"
              draggable
              @reorder="dragTreeItems = $event"
            />
          </div>
          <p class="text-sm text-muted">
            拖动「需求评审」「接口联调」等节点，观察层级与顺序变化；拖到自身后代或禁用节点会被拒绝。
          </p>
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="过程与步骤"
      description="Timeline 强调按时间发生的历史，Steps 强调还需要完成的阶段。两者都支持受控选中，便于和详情面板联动。"
    >
      <DemoCard
        title="Timeline / Steps"
        description="Timeline 支持 v-model 选中节点；Steps 用于线性推进，都可水平或垂直排列。"
        :code="processCode"
        lang="vue"
        filename="Progress.vue"
      >
        <div class="grid gap-6 lg:grid-cols-2">
          <Timeline v-model="timelineValue" :items="timelineItems" />
          <Steps v-model="stepValue" :items="stepItems" />
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="指标与进度"
      description="数值统一使用等宽数字，避免刷新时宽度跳动。CountTo 用于强调数字变化，但应尊重 reduced-motion；Progress 适合表达单一目标完成度。"
    >
      <DemoCard
        title="Statistic / CountTo / Progress"
        description="数值全部走 tabular-nums；CountTo 用 requestAnimationFrame 缓动并尊重 reduced-motion。"
        :code="metricsCode"
        lang="vue"
        filename="Metrics.vue"
      >
        <div class="grid gap-4 sm:grid-cols-3">
          <Statistic label="累计申请" :value="26841" icon="i-lucide-file-text" trend="up" />
          <Statistic label="通过率" :value="92.6" suffix="%" tone="success" trend="up" />
          <Statistic label="平均耗时" :value="1.8" suffix="天" tone="warning" trend="down" />
        </div>

        <div class="mt-5 flex flex-wrap items-baseline gap-8">
          <span class="text-2xl font-semibold text-highlighted">
            <CountTo :value="12800" prefix="¥" />
          </span>
          <span class="text-2xl font-semibold text-primary">
            <CountTo :value="98.5" suffix="%" :precision="1" />
          </span>
        </div>

        <div class="mt-5 grid gap-4 sm:grid-cols-3">
          <Progress :model-value="68" label="季度目标完成度" color="primary" />
          <Progress :model-value="92" label="审批通过率" color="success" />
          <Progress :model-value="35" label="预算消耗" color="warning" :max="120" />
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="图表"
      description="Chart 是 ECharts 的可选封装：主题跟随语义色与 html.dark，尺寸自适应容器，并内置加载、空数据与错误重试三态。使用时只传配置，不直接操作实例。"
    >
      <DemoCard
        title="Chart"
        description="主题跟随 Nuxt UI 语义色与 html.dark，支持自适应、懒加载与加载 / 空 / 错误重试。"
        :code="chartCode"
        lang="vue"
        filename="Chart.vue"
      >
        <Chart
          v-if="chartReady"
          :option="chartOption"
          :loading="chartLoading"
          :empty="chartEmpty"
          :height="300"
        >
          <template #toolbar>
            <UButton
              size="xs"
              color="neutral"
              variant="soft"
              :label="chartLoading ? '结束加载' : '模拟加载'"
              @click="chartLoading = !chartLoading"
            />
            <UButton
              size="xs"
              color="neutral"
              variant="soft"
              :label="chartEmpty ? '填充数据' : '清空数据'"
              @click="chartEmpty = !chartEmpty"
            />
          </template>
        </Chart>
        <div
          v-else
          class="h-[300px] w-full animate-pulse rounded-lg bg-elevated/60"
          role="status"
          aria-label="图表加载中"
        />
      </DemoCard>
      <DocsCallout title="图表可读性" tone="warning">
        不要把关键结论只放在颜色或悬浮提示里。需要无障碍与打印的场景，应同时提供数据表或一句文字摘要。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="二维码与结构查看"
      description="QrCode 用于分享入口与移动端跳转，JsonViewer 用于调试与接口预览。两者都只负责展示，不处理下载与请求。"
    >
      <DemoCard
        title="QrCode / JsonViewer"
        description="QrCode 用 uqr 编码并自绘 SVG，支持加载、过期与下载；JsonViewer 折叠展示任意 JSON 值。"
        :code="inspectCode"
        lang="vue"
        filename="Inspect.vue"
      >
        <div class="flex flex-wrap items-start gap-6">
          <QrCode :value="qrValue" :size="160" downloadable />
          <div class="flex flex-col items-start gap-3">
            <QrCode
              :value="qrValue"
              :size="160"
              :expired="qrExpired"
              @refresh="qrExpired = false"
            />
            <UButton
              size="xs"
              color="neutral"
              variant="soft"
              label="模拟过期"
              @click="qrExpired = true"
            />
          </div>
          <div class="min-w-0 flex-1">
            <JsonViewer :value="jsonSample" root-label="workflow" :default-expanded-depth="2" />
          </div>
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="列表、日历与媒体"
      description="List / VirtualList 统一列表结构、三态与受控选择；Calendar 提供月视图选择；Image / ImagePreview / AvatarGroup 覆盖图片与成员展示。"
    >
      <DemoCard
        title="List / VirtualList"
        description="List 面向常规数据量，VirtualList 只渲染可视区域，适合日志等长清单；两者共享 itemKey、选择与三态。"
        :code="listCode"
        lang="vue"
        filename="ListDemo.vue"
      >
        <div class="grid gap-5 lg:grid-cols-2">
          <List
            v-model="listSelected"
            :items="listItems"
            item-key="id"
            selectable
            title="待办审批"
            description="点击条目查看选中态"
          >
            <template #default="{ item, selected }">
              <span class="flex-1 truncate" :class="selected ? 'font-medium text-primary' : ''">
                {{ (item as { title: string }).title }}
              </span>
              <span class="shrink-0 text-xs text-muted">
                {{ (item as { status: string }).status }}
              </span>
            </template>
          </List>
          <VirtualList
            v-model="virtualSelected"
            :items="virtualItems"
            item-key="id"
            selectable
            :height="220"
          >
            <template #header>
              <p class="text-sm font-medium text-highlighted">任务日志（500 条）</p>
            </template>
            <template #default="{ item }">
              <span class="truncate">{{ (item as { name: string }).name }}</span>
            </template>
          </VirtualList>
        </div>
      </DemoCard>

      <DemoCard
        title="Calendar / Image / ImagePreview / AvatarGroup"
        description="Calendar 支持 locale、周起始与自定义禁用；Image 带加载 / 错误态并可点击灯箱；AvatarGroup 超出上限折叠。"
        :code="mediaCode"
        lang="vue"
        filename="MediaDemo.vue"
      >
        <div class="grid gap-6 lg:grid-cols-[auto_1fr]">
          <Calendar v-model="calendarValue" />
          <div class="flex flex-col gap-5">
            <div class="flex flex-wrap items-start gap-5">
              <Image :src="sampleImage" alt="示例图片" :width="240" :height="135" preview />
              <div class="flex flex-col gap-3">
                <AvatarGroup :items="avatarItems" :max="3" />
                <UButton
                  size="sm"
                  color="neutral"
                  variant="soft"
                  label="打开预览"
                  @click="previewOpen = true"
                />
              </div>
            </div>
            <ImagePreview v-model:open="previewOpen" :src="sampleImage" alt="示例图片" />
          </div>
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="差异对比"
      description="DiffViewer 逐行对比两段文本，内置 LCS 算法、行号与增删统计，支持统一视图与并排视图。"
    >
      <DemoCard
        title="DiffViewer"
        description="适合配置变更、审批对比与版本审计；max-height 控制滚动区域，行号与统计可关闭。"
        :code="diffCode"
        lang="vue"
        filename="DiffDemo.vue"
      >
        <div class="space-y-4">
          <DiffViewer title="config.yaml（统一视图）" :before="diffBefore" :after="diffAfter" />
          <DiffViewer
            title="config.yaml（并排视图）"
            mode="split"
            :before="diffBefore"
            :after="diffAfter"
          />
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="API 参考"
      description="以下为 Tree / Descriptions / Chart 的常用属性，完整类型从 @tagjs/ui 与 @tagjs/ui/chart 导出。"
    >
      <ApiTable title="常用属性（Tree / Descriptions / Chart）" :rows="apiRows" />
    </DocsSection>

    <DocsSection title="无障碍与键盘">
      <div class="docs-prose space-y-3">
        <p>
          数据展示组件以只读信息为主，重点在于让读屏用户获得与视觉一致的结构：树使用层级语义，
          描述列表使用定义列表，步骤与时间线按顺序朗读。
        </p>
        <ul class="list-disc space-y-1 pl-5">
          <li>Tree 节点可聚焦，方向键在兄弟与父子节点之间移动，Enter 选中。</li>
          <li>纯装饰的图标与趋势箭头标记为 <code>aria-hidden</code>，数值本身可被朗读。</li>
          <li>动画数字与进度在 <code>prefers-reduced-motion</code> 下直接呈现终值。</li>
          <li>二维码等图像节点提供可读的名称，不依赖二维码内容本身。</li>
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
