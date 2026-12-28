<script setup lang="ts">
import { ref } from "vue";
import { Tour } from "@tagjs/ui";
import DemoCard from "@/components/DemoCard.vue";
import DocsSection from "@/components/DocsSection.vue";
import { vueSfc } from "@/lib/snippet";

const tourOpen = ref(false);
const tourCurrent = ref(0);

const tourSteps = [
  {
    target: "#tour-demo-actions",
    title: "操作入口",
    description: "这里集中放置页面级操作，引导会高亮目标并自动翻转方位。",
    placement: "bottom" as const,
  },
  {
    target: "#tour-demo-search",
    title: "筛选条件",
    description: "第二步可以拦截下一步：beforeNext 返回 Promise，期间按钮显示加载态。",
    placement: "right" as const,
    beforeNext: async () => {
      await new Promise((resolve) => setTimeout(resolve, 200));
    },
  },
  {
    title: "完成引导",
    description: "没有 target 的步骤会居中展示，点击「完成」触发 finish 并关闭。",
  },
];

const tourCode = vueSfc(
  `<UButton label="开始引导" @click="start" />

<div class="flex gap-3">
  <div id="tour-actions">操作区</div>
  <div id="tour-search">筛选区</div>
</div>

<Tour
  v-model:open="open"
  v-model:current="current"
  :steps="steps"
  @finish="onFinish"
  @close="onClose"
/>`,
  `import { ref } from "vue";
import { Tour, type TourStep } from "@tagjs/ui";

const open = ref(false);
const current = ref(0);
const steps: TourStep[] = [
  {
    target: "#tour-actions",
    title: "操作入口",
    description: "集中放置页面级操作。",
    placement: "bottom",
  },
  {
    target: "#tour-search",
    title: "筛选条件",
    description: "beforeNext 返回 Promise 时按钮显示加载态。",
    placement: "right",
    beforeNext: async () => {
      await new Promise((resolve) => setTimeout(resolve, 200));
    },
  },
  {
    title: "完成引导",
    description: "没有 target 的步骤居中展示。",
  },
];

function start(): void {
  current.value = 0;
  open.value = true;
}

function onFinish(): void {
  // 引导完成后的回调，例如写入用户偏好
}

function onClose(): void {
  // 关闭回调：finish / skip / overlay / escape / action
}`,
);
</script>

<template>
  <DocsSection
    title="新手引导"
    description="Tour 用高亮目标与步骤卡片引导用户熟悉界面，支持遮罩、方位自动翻转、异步守卫、键盘左右切换与 Esc 关闭。"
  >
    <DemoCard
      title="Tour"
      description="目标用选择器或函数声明；空间不足时卡片会自动翻转方位，没有目标的步骤居中展示。"
      :code="tourCode"
      lang="vue"
      filename="Tour.vue"
    >
      <div class="space-y-4">
        <UButton
          label="开始引导"
          icon="i-lucide-compass"
          @click="
            tourCurrent = 0;
            tourOpen = true;
          "
        />
        <div class="flex flex-wrap items-center gap-3">
          <div id="tour-demo-actions" class="rounded-lg border border-default px-4 py-3 text-sm">
            操作区
          </div>
          <div id="tour-demo-search" class="rounded-lg border border-default px-4 py-3 text-sm">
            筛选区
          </div>
        </div>
        <Tour v-model:open="tourOpen" v-model:current="tourCurrent" :steps="tourSteps" />
      </div>
    </DemoCard>
  </DocsSection>
</template>
