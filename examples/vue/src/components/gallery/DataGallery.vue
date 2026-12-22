<script setup lang="ts">
import { ref, shallowRef } from "vue";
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
  Kanban,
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
  type KanbanColumn,
  type KanbanMoveEvent,
  type StepItem,
  type TimelineItem,
  type TreeNode,
} from "@tagjs/ui";
import * as echarts from "echarts/core";
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, LegendComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsOption } from "echarts";
import { Chart } from "@tagjs/ui/chart";
import GallerySection from "./GallerySection.vue";

echarts.use([
  BarChart,
  LineChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  CanvasRenderer,
]);

const treeSelected = ref<unknown>("b-1");
const treeChecked = ref<unknown[]>(["b-1"]);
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
const stepVerticalValue = ref<string | number>(2);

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

const kanbanColumns = ref<KanbanColumn[]>([
  {
    id: "backlog",
    title: "待处理",
    color: "#64748b",
    items: [
      {
        id: "task-1",
        title: "接入结算审批流",
        description: "补充财务复核节点与预算校验",
        tags: ["流程"],
      },
      { id: "task-2", title: "优化批量导入模板", tags: ["体验"] },
    ],
  },
  {
    id: "doing",
    title: "进行中",
    color: "#f59e0b",
    limit: 2,
    items: [
      {
        id: "task-3",
        title: "消息聚合灰度",
        description: "先向 10% 租户开放",
        tags: ["消息", "灰度"],
      },
    ],
  },
  {
    id: "done",
    title: "已完成",
    items: [{ id: "task-4", title: "权限中心上线", tags: ["权限"] }],
  },
]);
const kanbanLastMove = ref("拖动卡片试试列内排序与跨列流转");

function onKanbanMove(event: KanbanMoveEvent): void {
  kanbanLastMove.value = `卡片「${event.item.title}」：${event.from} → ${event.to}`;
}

const jsonSample = {
  instanceId: "WF-2026-0481",
  status: "running",
  applicant: { name: "林可", department: "研发中心" },
  nodes: ["提交申请", "部门审批", "财务复核"],
  metrics: { duration: 1.8, approved: true },
};

const members: AvatarGroupItem[] = [
  { id: "lin", name: "林可" },
  { id: "zhou", name: "周然" },
  { id: "chen", name: "陈默" },
  { id: "han", name: "韩梅梅" },
  { id: "wang", name: "王强" },
  { id: "zhao", name: "赵敏" },
];

const calendarDate = shallowRef<CalendarDate | null>(new CalendarDate(2026, 12, 19));
const calendarMin = new CalendarDate(2026, 12, 1);
const calendarMax = new CalendarDate(2027, 1, 31);

function isCalendarDisabled(date: CalendarDate): boolean {
  return date.month === 12 && (date.day === 24 || date.day === 25);
}

const demoImage = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs><rect width="480" height="300" fill="url(#g)"/><text x="240" y="160" font-family="sans-serif" font-size="30" fill="#ffffff" text-anchor="middle">TAGTAG</text></svg>',
)}`;
const previewOpen = ref(false);

const listSelected = ref<string | number>("req-0481");
const listItems = [
  { id: "req-0481", title: "季度采购预算审批", description: "研发中心 · 林可" },
  { id: "req-0482", title: "账号权限变更", description: "安全中心 · 周然" },
  { id: "req-0483", title: "数据导出申请", description: "运营中心 · 韩梅梅" },
];
const logSelected = ref<string | number>();
const logs = Array.from({ length: 500 }, (_, index) => ({
  id: index + 1,
  name: `任务日志 #${index + 1}`,
}));

function asListRow(item: unknown): { title: string; description: string } {
  return item as { title: string; description: string };
}

function asLogRow(item: unknown): { name: string } {
  return item as { name: string };
}

const diffBefore = `port: 3000
host: "localhost"
logLevel: "info"`;
const diffAfter = `port: 8080
host: "0.0.0.0"
logLevel: "debug"`;
</script>

<template>
  <div class="space-y-5">
    <GallerySection
      title="Tree 树形选择"
      description="层级数据、选中与展开双向绑定；支持搜索过滤、勾选框多选与拖拽排序。"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="rounded-lg border border-default p-2">
          <Tree v-model="treeSelected" :items="treeItems" />
        </div>
        <div class="rounded-lg border border-default p-2">
          <Tree v-model="treeChecked" :items="treeItems" searchable checkable multiple />
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="Kanban 看板"
      description="按列组织卡片，支持同列与跨列拖拽；列可设置 limit 限制卡片上限与标题色点。"
    >
      <Kanban v-model:columns="kanbanColumns" @move="onKanbanMove" />
      <p class="mt-2 text-xs text-muted">{{ kanbanLastMove }}</p>
    </GallerySection>

    <GallerySection
      title="AvatarGroup 头像组"
      description="重叠展示成员，超出 max 折叠为 +N；每个头像可点击抛出条目与下标。"
    >
      <AvatarGroup :items="members" :max="4" />
    </GallerySection>

    <GallerySection
      title="Calendar 日历"
      description="月视图日期选择，绑定 CalendarDate；支持区间约束、自定义禁用与「回到今天」。"
    >
      <div class="max-w-xs">
        <Calendar
          v-model="calendarDate"
          :min="calendarMin"
          :max="calendarMax"
          :disabled-date="isCalendarDisabled"
        />
      </div>
      <p class="mt-2 text-xs text-muted">
        绑定值：{{ calendarDate ? calendarDate.toString() : "（未选择）" }} · 可选区间 2026-12-01 ~
        2027-01-31，12 月 24 / 25 日禁用
      </p>
    </GallerySection>

    <GallerySection
      title="Image / ImagePreview 图片与灯箱"
      description="统一加载 / 错误状态与 object-fit，开启 preview 后点击进入支持缩放、旋转与下载的灯箱。"
    >
      <div class="flex flex-wrap items-start gap-4">
        <Image :src="demoImage" alt="示例图片" :width="240" :height="150" preview />
        <div class="flex flex-col items-start gap-2">
          <UButton
            size="sm"
            color="neutral"
            variant="soft"
            label="打开预览灯箱"
            @click="previewOpen = true"
          />
          <span class="text-xs text-muted">也可直接点击左侧图片</span>
        </div>
      </div>
      <ImagePreview v-model:open="previewOpen" :src="demoImage" alt="示例图片" />
    </GallerySection>

    <GallerySection title="Descriptions 描述列表" description="带标题与跨列的详情信息展示。">
      <Descriptions
        title="流程信息"
        description="按分组展示关键字段"
        :items="descriptionItems"
        :columns="2"
        bordered
      />
    </GallerySection>

    <GallerySection
      title="List / VirtualList 列表"
      description="List 数据驱动 + 插槽自定义 + 三态 + 单选；VirtualList 固定行高，仅渲染视口附近条目，适合长清单。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <List v-model="listSelected" :items="listItems" item-key="id" selectable bordered>
          <template #default="{ item }">
            <div class="flex flex-1 flex-col">
              <span class="text-sm text-highlighted">{{ asListRow(item).title }}</span>
              <span class="text-xs text-muted">{{ asListRow(item).description }}</span>
            </div>
          </template>
        </List>
        <VirtualList
          v-model="logSelected"
          :items="logs"
          item-key="id"
          selectable
          :height="220"
          class="rounded-lg border border-default"
        >
          <template #default="{ item }">
            <span class="text-sm text-default">{{ asLogRow(item).name }}</span>
          </template>
        </VirtualList>
      </div>
      <p class="mt-2 text-xs text-muted">
        已选：{{ listSelected || "（无）" }} / {{ logSelected || "（无）" }}
      </p>
    </GallerySection>

    <GallerySection
      title="Timeline 时间线"
      description="垂直 / 水平，支持反向与值模型；水平态适合紧凑的阶段概览。"
    >
      <div class="space-y-6">
        <Timeline v-model="timelineValue" :items="timelineItems" />
        <Timeline :items="timelineItems" orientation="horizontal" reverse />
      </div>
    </GallerySection>

    <GallerySection title="Steps 步骤条" description="水平 / 垂直，支持线性推进。">
      <div class="space-y-6">
        <Steps v-model="stepValue" :items="stepItems" />
        <Steps v-model="stepVerticalValue" :items="stepItems" orientation="vertical" />
      </div>
    </GallerySection>

    <GallerySection
      title="Statistic 指标卡"
      description="数值复用 CountTo，语义色走 Nuxt UI 令牌。"
    >
      <div class="grid gap-4 sm:grid-cols-3">
        <Statistic label="累计申请" :value="26841" icon="i-lucide-file-text" trend="up" />
        <Statistic label="通过率" :value="92.6" suffix="%" tone="success" trend="up" />
        <Statistic label="平均耗时" :value="1.8" suffix="天" tone="warning" trend="down" />
      </div>
    </GallerySection>

    <GallerySection title="CountTo 数字滚动" description="从起点缓动到目标值，支持精度与前后缀。">
      <div class="flex flex-wrap items-baseline gap-8">
        <span class="text-2xl font-semibold text-highlighted">
          <CountTo :value="12800" prefix="¥" />
        </span>
        <span class="text-2xl font-semibold text-primary">
          <CountTo :value="98.5" suffix="%" :precision="1" />
        </span>
      </div>
    </GallerySection>

    <GallerySection title="Progress 进度条" description="水平 / 垂直，支持标题、百分比与语义色。">
      <div class="flex flex-wrap items-start gap-8">
        <div class="max-w-xl flex-1 space-y-4">
          <Progress :model-value="68" label="季度目标完成度" color="primary" />
          <Progress :model-value="92" label="审批通过率" color="success" />
          <Progress :model-value="35" label="预算消耗" color="warning" :max="120" />
        </div>
        <div class="flex h-40 items-end gap-6">
          <Progress :model-value="68" orientation="vertical" label="季度目标" color="primary" />
          <Progress :model-value="92" orientation="vertical" label="通过率" color="success" />
          <Progress :model-value="35" orientation="vertical" label="预算" color="warning" />
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="Chart 图表"
      description="ECharts 可选封装，主题跟随明暗模式与 Nuxt UI 语义色。"
    >
      <Chart :option="chartOption" :loading="chartLoading" :empty="chartEmpty" :height="300">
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
    </GallerySection>

    <GallerySection
      title="QrCode 二维码"
      description="uqr 编码 + 自绘 SVG，支持加载 / 过期 / 下载与自定义配色。"
    >
      <div class="flex flex-wrap items-start gap-6">
        <div class="flex flex-col items-center gap-2">
          <QrCode :value="qrValue" :size="160" downloadable />
          <span class="text-xs text-muted">可下载</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <QrCode :value="qrValue" :size="160" :expired="qrExpired" @refresh="qrExpired = false" />
          <UButton
            size="xs"
            color="neutral"
            variant="soft"
            label="模拟过期"
            @click="qrExpired = true"
          />
          <span class="text-xs text-muted">过期后点击刷新</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <QrCode :value="qrValue" :size="160" loading />
          <span class="text-xs text-muted">加载中</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <QrCode
            :value="qrValue"
            :size="160"
            foreground="#1d4ed8"
            background="#eff6ff"
            alt="自定义配色二维码"
          />
          <span class="text-xs text-muted">自定义配色</span>
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="JsonViewer 结构查看"
      description="任意 JSON 值折叠展示，可复制、可限制高度。"
    >
      <JsonViewer :value="jsonSample" root-label="workflow" :default-expanded-depth="2" />
    </GallerySection>

    <GallerySection
      title="DiffViewer 差异查看"
      description="内置 LCS 行级对比，支持统一 / 并排视图、行号与统计，可限制最大高度。"
    >
      <div class="space-y-4">
        <DiffViewer
          title="config.yaml"
          :before="diffBefore"
          :after="diffAfter"
          max-height="220px"
        />
        <DiffViewer
          title="config.yaml"
          mode="split"
          :before="diffBefore"
          :after="diffAfter"
          max-height="220px"
        />
      </div>
    </GallerySection>
  </div>
</template>
