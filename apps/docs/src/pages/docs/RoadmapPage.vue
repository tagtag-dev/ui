<script setup lang="ts">
import { StatStrip, StatusDot, Timeline, type StatItem, type TimelineItem } from "@tagjs/ui";
import PageTitle from "@/components/PageTitle.vue";
import { SITE } from "@/config/site";

const milestones: TimelineItem[] = [
  {
    value: "0.1",
    date: "已完成",
    title: "基础能力",
    description:
      "外壳、设计系统、表单、表格、数据展示、反馈、布局、图表与主题令牌全部就位；本地化落地，内置 zh-CN / en-US 语言包。",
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
    date: "已完成",
    title: "v0.0.5 · Pro 开源与体积预算收紧",
    description:
      "@tagjs/pro 免费开源并随四包同步发布；API 参考自动生成，文档覆盖门禁纳入 pnpm check；构建启用 minify 并收紧组件体积预算。",
    icon: "i-lucide-circle-check",
  },
  {
    value: "0.6",
    date: "已完成",
    title: "v0.0.6 · P2 组件与完整示例",
    description:
      "公开组件补齐至 73 个（Pro 10 个），P2 收口 List / VirtualList / Calendar / Image / ImagePreview / AvatarGroup / Anchor / Affix / Tour / DiffViewer / Cropper；CLI 模板收敛为三个轻量模板，新增 tagtag example 按发布标签拉取仓库完整示例；admin 与 Nuxt 的新增、编辑与详情页独立化。",
    icon: "i-lucide-circle-check",
  },
  {
    value: "0.7",
    date: "已完成",
    title: "v0.0.7 / v0.0.8 · 兼容门面收口与示例拍平",
    description:
      "移除历史兼容门面与 Pro 许可证遗留，统一运行时上下文；Core / UI / Pro 边界输入与浏览器 API 加固。完整示例去 demo 中间层并按业务域分组，新增示例构建冒烟与发布流程校验。",
    icon: "i-lucide-circle-check",
  },
  {
    value: "0.8",
    date: "当前版本",
    title: `v${SITE.version} · 通用组件补齐`,
    description:
      "公开组件补齐至 99 个（Pro 10 个）：日期时间、树形 / 穿梭 / 级联 / 虚拟下拉、看板、通知、右键菜单与命令面板；DataTable 新增合计行、列宽拖拽、行拖拽排序与无依赖 xlsx 导出；CLI 依赖升级至最新稳定版。",
    icon: "i-lucide-circle-check",
  },
];

const columns = [
  {
    title: "已完成",
    tone: "done" as const,
    icon: "i-lucide-check",
    description: "已交付并进入稳定维护的能力与版本节点",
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
      "0.0.5 Pro 开源发布与体积预算收紧",
      "0.0.6 P2 组件收口与完整示例拉取",
      "0.0.7 兼容门面收口与运行时加固",
      "0.0.8 示例目录拍平与发布流程",
      "0.1.0 通用组件补齐与 DataTable 增强",
      "组件补齐（List / VirtualList / Calendar / Image / Anchor / Affix 等）",
      "P2 收口（Tour / DiffViewer / Cropper）",
      "CLI 模板收敛与 tagtag example",
      "API 参考自动生成与文档覆盖门禁",
    ],
  },
  {
    title: "进行中",
    tone: "run" as const,
    icon: "i-lucide-loader",
    description: "当前迭代持续推进",
    items: ["按 issue 反馈修复缺陷、同步文档与示例"],
  },
  {
    title: "计划中",
    tone: "idle" as const,
    icon: "i-lucide-clock",
    description: "已排期、尚未开始的能力",
    items: ["CLI 升级脚本", "按需新增通用组件与增强"],
  },
];

const progressStats: StatItem[] = [
  {
    label: "当前版本",
    value: `v${SITE.version}`,
    hint: "四包同步发布",
    icon: "i-lucide-tag",
    tone: "primary",
  },
  {
    label: "已完成",
    value: `${columns[0].items.length} 项`,
    hint: "能力与版本节点",
    icon: "i-lucide-circle-check",
    tone: "success",
  },
  {
    label: "进行中",
    value: `${columns[1].items.length} 项`,
    icon: "i-lucide-loader",
    tone: "primary",
  },
  {
    label: "计划中",
    value: `${columns[2].items.length} 项`,
    hint: "按需排期",
    icon: "i-lucide-clock",
  },
];

const nonGoals = [
  "富文本 / 代码编辑器",
  "Map 适配",
  "Pro 行业模板",
  "主题市场",
  "全量 a11y",
  "键盘专项",
  "RTL",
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

  <div class="mt-8 space-y-10">
    <Timeline :items="milestones" />

    <section class="docs-anchor space-y-4">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
            当前进度
          </h2>
          <p class="mt-1 text-sm leading-relaxed text-muted">
            按状态汇总已落地能力与后续安排；版本节奏以上方时间线为准。
          </p>
        </div>
        <StatusDot :label="`${columns[0].items.length} 项已完成`" tone="done" variant="pill" />
      </div>

      <StatStrip :items="progressStats" />

      <article class="rounded-none border border-default bg-default p-5">
        <div class="flex items-center gap-3">
          <span
            class="grid size-9 shrink-0 place-items-center rounded-none bg-success/10 text-success"
          >
            <UIcon name="i-lucide-circle-check" class="size-4.5" />
          </span>
          <div class="min-w-0">
            <h3 class="text-sm font-semibold text-highlighted">已完成</h3>
            <p class="mt-0.5 text-xs text-muted">{{ columns[0].description }}</p>
          </div>
          <span
            class="ml-auto rounded-full bg-elevated px-2.5 py-1 text-xs font-medium tabular-nums text-muted"
          >
            {{ columns[0].items.length }}
          </span>
        </div>
        <ul class="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
          <li
            v-for="item in columns[0].items"
            :key="item"
            class="flex items-start gap-2.5 text-sm leading-relaxed text-muted"
          >
            <span
              class="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-success/10 text-success"
            >
              <UIcon name="i-lucide-check" class="size-3" />
            </span>
            <span>{{ item }}</span>
          </li>
        </ul>
      </article>

      <div class="grid gap-4 md:grid-cols-2">
        <article
          v-for="column in columns.slice(1)"
          :key="column.title"
          class="flex flex-col rounded-none border p-5"
          :class="
            column.tone === 'run' ? 'border-primary/25 bg-primary/5' : 'border-default bg-default'
          "
        >
          <div class="flex items-center gap-2.5">
            <span
              class="grid size-8 shrink-0 place-items-center rounded-none"
              :class="
                column.tone === 'run' ? 'bg-primary/10 text-primary' : 'bg-elevated text-muted'
              "
            >
              <UIcon :name="column.icon" class="size-4" />
            </span>
            <div class="min-w-0">
              <h3 class="text-sm font-semibold text-highlighted">{{ column.title }}</h3>
              <p class="mt-0.5 text-xs text-muted">{{ column.description }}</p>
            </div>
            <StatusDot
              :label="`${column.items.length} 项`"
              :tone="column.tone"
              class="ml-auto self-start"
            />
          </div>
          <ul class="mt-4 space-y-2.5">
            <li
              v-for="item in column.items"
              :key="item"
              class="flex items-start gap-2 text-sm leading-relaxed text-muted"
            >
              <UIcon
                :name="column.tone === 'run' ? 'i-lucide-arrow-right' : 'i-lucide-clock'"
                class="mt-0.5 size-3.5 shrink-0"
                :class="column.tone === 'run' ? 'text-primary' : 'text-dimmed'"
              />
              <span>{{ item }}</span>
            </li>
          </ul>
        </article>
      </div>

      <div
        class="flex flex-col gap-3 rounded-none border border-dashed border-default bg-elevated/30 p-4 sm:flex-row sm:items-start"
      >
        <span class="grid size-8 shrink-0 place-items-center rounded-none bg-default text-dimmed">
          <UIcon name="i-lucide-circle-slash" class="size-4" />
        </span>
        <div class="min-w-0">
          <h3 class="text-sm font-medium text-highlighted">明确不排期</h3>
          <p class="mt-1 text-sm leading-relaxed text-muted">
            以下方向不再投入维护成本，避免对路线图产生偏差预期。
          </p>
          <div class="mt-3 flex flex-wrap gap-1.5">
            <span
              v-for="item in nonGoals"
              :key="item"
              class="rounded-md border border-default bg-default px-2 py-1 text-xs text-muted"
            >
              {{ item }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        反馈与贡献
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        组件缺口、API 设计与文档问题都可以直接提 issue。新增组件请先在
        <code class="rounded-sm bg-elevated px-1 py-0.5 text-xs">packages/ui</code>
        中确认是否已有 Nuxt UI 原语可复用，再按封装约定提交。
      </p>
    </section>
  </div>
</template>
