import { vueSfc } from "@/lib/snippet";

export const dragTreeCode = vueSfc(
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

export const listCode = vueSfc(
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

export const mediaCode = vueSfc(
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

export const detailCode = vueSfc(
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

export const processCode = vueSfc(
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

export const metricsCode = vueSfc(
  `<Statistic label="累计申请" :value="26841" icon="i-lucide-file-text" trend="up" />
<Statistic label="通过率" :value="92.6" suffix="%" tone="success" trend="up" />
<CountTo :value="12800" prefix="¥" />
<Progress :model-value="68" label="季度目标完成度" color="primary" />`,
  `import { CountTo, Progress, Statistic } from "@tagjs/ui";`,
);

export const chartCode = vueSfc(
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

export const inspectCode = vueSfc(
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

export const kanbanCode = vueSfc(
  `<Kanban v-model:columns="columns" @move="onMove" />`,
  `import { ref } from "vue";
import { Kanban, type KanbanColumn, type KanbanMoveEvent } from "@tagjs/ui";

const columns = ref<KanbanColumn[]>([
  {
    id: "todo",
    title: "待处理",
    items: [
      { id: "a", title: "审批流分析", description: "整理审批节点", tags: ["高优"] },
      { id: "b", title: "报表中心" },
    ],
  },
  {
    id: "done",
    title: "已完成",
    items: [{ id: "c", title: "消息聚合" }],
  },
]);

function onMove(event: KanbanMoveEvent): void {
  console.log(event.item.id, event.from, "→", event.to, event.index);
}`,
);

export const diffCode = vueSfc(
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
