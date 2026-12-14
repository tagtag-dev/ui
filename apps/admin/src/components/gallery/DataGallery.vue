<script setup lang="ts">
import { ref } from "vue";
import {
  CountTo,
  Descriptions,
  JsonViewer,
  Progress,
  QrCode,
  Statistic,
  Steps,
  Timeline,
  Tree,
  type DescriptionsItem,
  type StepItem,
  type TimelineItem,
  type TreeNode,
} from "@tagtag/ui";
import * as echarts from "echarts/core";
import { BarChart, LineChart } from "echarts/charts";
import { GridComponent, LegendComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsOption } from "echarts";
import { Chart } from "@tagtag/ui/chart";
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
</script>

<template>
  <div class="space-y-4">
    <GallerySection title="Tree 树形选择" description="层级数据、选中与展开双向绑定。">
      <div class="max-w-sm rounded-lg border border-default p-2">
        <Tree v-model="treeSelected" :items="treeItems" />
      </div>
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

    <GallerySection title="Timeline 时间线" description="垂直 / 水平，支持反向与值模型。">
      <Timeline v-model="timelineValue" :items="timelineItems" />
    </GallerySection>

    <GallerySection title="Steps 步骤条" description="水平 / 垂直，支持线性推进。">
      <Steps v-model="stepValue" :items="stepItems" />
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
      <div class="max-w-xl space-y-4">
        <Progress :model-value="68" label="季度目标完成度" color="primary" />
        <Progress :model-value="92" label="审批通过率" color="success" />
        <Progress :model-value="35" label="预算消耗" color="warning" :max="120" />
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
        <QrCode :value="qrValue" :size="160" downloadable />
        <div class="flex flex-col items-start gap-3">
          <QrCode :value="qrValue" :size="160" :expired="qrExpired" @refresh="qrExpired = false" />
          <UButton
            size="xs"
            color="neutral"
            variant="soft"
            label="模拟过期"
            @click="qrExpired = true"
          />
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="JsonViewer 结构查看"
      description="任意 JSON 值折叠展示，可复制、可限制高度。"
    >
      <JsonViewer :value="jsonSample" root-label="workflow" :default-expanded-depth="2" />
    </GallerySection>
  </div>
</template>
