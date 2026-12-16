<script setup lang="ts">
import { DataPanel, Grid, StatusDot, Timeline, type TimelineItem } from "@tagjs/ui";
import PageTitle from "@/components/PageTitle.vue";
import { SITE } from "@/config/site";

const milestones: TimelineItem[] = [
  {
    value: "0.1",
    date: "当前版本",
    title: `v${SITE.version} · 基础能力`,
    description:
      "外壳、设计系统、表单、表格、数据展示、反馈、布局、图表与主题令牌全部就位；本地化落地，Pro 增强组件按免费开源方向建设。",
    icon: "i-lucide-circle-check",
  },
  {
    value: "0.2",
    date: "已完成",
    title: "文档与示例完善",
    description:
      "六大组件域的 API 表、交互示例与可复制代码已完成；文档站、全局搜索、深链与响应式目录同步上线。",
    icon: "i-lucide-pen-line",
  },
  {
    value: "0.3",
    date: "已完成",
    title: "无障碍与体验打磨",
    description:
      "明暗两套对比度按 WCAG AA 校准，移动端导航补齐 44px 触达、抽屉焦点陷阱与 aria-modal；关键交互组件通过 axe 结构冒烟，Chart 与 DataTable 建立 Playwright 截图基线并接入 CI。",
    icon: "i-lucide-accessibility",
  },
  {
    value: "0.4",
    date: "已完成",
    title: "工程化与发布",
    description:
      "CLI 重写为 blank / vue / nuxt / vue-full / nuxt-full 多模板并内置 init 与 doctor；新增 @tagjs/ui/vue 的 createTagTagApp 与 Nuxt 4 静态集成示例；三个应用统一为 Cloudflare Workers 静态资源部署，CI 覆盖 check / test / build / pack / e2e / visual。",
    icon: "i-lucide-shield-check",
  },
  {
    value: "0.5",
    date: "规划中",
    title: "Pro 免费开源增强与生态",
    description:
      "建设 @tagjs/pro 免费开源增强组件：通用低代码拖拽设计器（表单 / 流程设计器）等，后续基于这些组件构建 BPM 等业务系统；同步完善 CLI 升级脚本与行业模板。",
    icon: "i-lucide-sparkles",
  },
];

const columns = [
  {
    title: "已完成",
    tone: "done" as const,
    icon: "i-lucide-check",
    items: [
      "Nuxt UI 语义令牌封装",
      "外壳与六大组件分类",
      "主题预设与持久化",
      "API 表与可复制示例",
      "i18n 与语言包切换",
      "CLI 多模板与 doctor",
      "createTagTagApp 一键接入",
      "Nuxt 4 静态集成示例",
      "命令面板与文档搜索",
      "关键组件 axe 无障碍冒烟",
      "抽屉焦点陷阱与读屏回归",
      "Chart / DataTable 视觉基线",
      "主题面板键盘滚动与边界状态",
      "Cloudflare 三站部署",
      "0.0.2 三包同步发布",
      "0.0.3 五模板 CLI 与跨平台修复",
      "0.0.4 独立项目渲染修复",
    ],
  },
  {
    title: "进行中",
    tone: "run" as const,
    icon: "i-lucide-loader",
    items: ["组件补齐与文档完善"],
  },
  {
    title: "计划中",
    tone: "idle" as const,
    icon: "i-lucide-clock",
    items: [
      "低代码通用拖拽设计器",
      "Pro 免费开源增强组件",
      "基于 Pro 的 BPM 系统",
      "CLI 升级脚本",
      "行业模板与白标",
    ],
  },
];
</script>

<template>
  <PageTitle
    title="路线图"
    description="TAGTAG UI 的版本节奏与正在进行的工作；路线图会随实际落地调整，以仓库发布记录为准。"
    action-to="/docs/components"
    action-label="返回组件总览"
    action-icon="i-lucide-arrow-left"
  />

  <div class="mt-6 space-y-8">
    <Timeline :items="milestones" />

    <section class="space-y-3">
      <h2 class="text-base font-semibold tracking-tight text-highlighted">当前进度</h2>
      <Grid :columns="1" :md="3" :gap="4">
        <DataPanel v-for="column in columns" :key="column.title" padding="md">
          <div class="flex items-center gap-2">
            <span class="grid size-7 place-items-center rounded-lg bg-elevated text-muted">
              <UIcon :name="column.icon" class="size-4" />
            </span>
            <h3 class="text-sm font-semibold text-highlighted">{{ column.title }}</h3>
            <StatusDot :label="`${column.items.length} 项`" :tone="column.tone" class="ml-auto" />
          </div>
          <ul class="mt-3 space-y-2">
            <li
              v-for="item in column.items"
              :key="item"
              class="flex items-start gap-2 text-sm text-muted"
            >
              <UIcon name="i-lucide-dot" class="mt-0.5 size-4 shrink-0 text-dimmed" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </DataPanel>
      </Grid>
    </section>

    <section class="space-y-3">
      <h2 class="text-base font-semibold tracking-tight text-highlighted">反馈与贡献</h2>
      <p class="text-sm leading-relaxed text-muted">
        组件缺口、API 设计与文档问题都可以直接提 issue。新增组件请先在
        <code class="rounded bg-elevated px-1 py-0.5 text-xs">packages/ui</code>
        中确认是否已有 Nuxt UI 原语可复用，再按封装约定提交。
      </p>
    </section>
  </div>
</template>
