<script setup lang="ts">
import {
  DataPanel,
  EmptyState,
  KeyValueGrid,
  PageShell,
  StatStrip,
  UserAvatar,
  type KeyValueItem,
  type StatItem,
} from "@tagtag/ui";

const stats: StatItem[] = [
  {
    label: "公开组件",
    value: "62",
    icon: "i-lucide-boxes",
    tone: "primary",
    hint: "全部支持按需导入",
  },
  { label: "单元用例", value: "452", icon: "i-lucide-flask-conical", hint: "Vitest + happy-dom" },
  { label: "行覆盖率", value: "71.1%", icon: "i-lucide-gauge", tone: "success", hint: "阈值 68%" },
  {
    label: "渲染模式",
    value: "SSR",
    icon: "i-lucide-server",
    tone: "warning",
    hint: "Nitro node-server",
  },
];

const members = [
  { id: "lin", name: "林清和", role: "前端架构" },
  { id: "zhao", name: "赵沐", role: "设计系统" },
  { id: "chen", name: "陈砚", role: "质量保障" },
  { id: "xu", name: "许知远", role: "平台工程" },
];

// 用 useState 固定首屏时间戳：服务端生成后随 payload 下发，避免 hydration 前后不一致。
const renderedAt = useState("nuxt-demo-rendered-at", () => new Date().toISOString());
const requestUrl = useRequestURL();

const runtime: KeyValueItem[] = [
  { label: "渲染策略", value: "服务端渲染 (SSR)", mono: true },
  { label: "服务端入口", value: "Nitro · node-server", mono: true },
  { label: "请求地址", value: requestUrl.pathname, mono: true },
  {
    label: "首屏生成时间",
    value: new Date(renderedAt.value).toLocaleString("zh-CN", { hour12: false }),
  },
  { label: "@tagtag/ui", value: "0.0.1 · Nuxt UI 原语二次封装", span: true },
];

useHead({
  title: "TAGTAG UI × Nuxt 4 SSR 集成示例",
  meta: [
    {
      name: "description",
      content: "在真实 Nuxt 4 应用中集成 @tagtag/ui，验证 SSR 渲染、样式扫描与首屏数据。",
    },
  ],
});
</script>

<template>
  <main class="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
    <PageShell
      title="TAGTAG UI × Nuxt 4"
      description="真实 Nuxt 应用：@nuxt/ui 提供原语与主题，@tagtag/ui 提供页面骨架与业务组件。"
    >
      <template #meta>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="success" variant="subtle" icon="i-lucide-server" label="SSR 已启用" />
          <UBadge color="neutral" variant="subtle" label="Nitro node-server" />
          <UBadge color="neutral" variant="subtle" label="显式导入" />
        </div>
      </template>

      <template #actions>
        <UButton
          to="https://github.com/tagtag-dev/ui"
          target="_blank"
          rel="noopener noreferrer"
          icon="i-lucide-github"
          color="neutral"
          variant="subtle"
          label="查看源码"
        />
        <UButton
          icon="i-lucide-book-open"
          label="阅读文档"
          to="https://ui.tagtag.cn"
          target="_blank"
        />
      </template>

      <StatStrip :items="stats" />

      <div class="grid gap-4 lg:grid-cols-5">
        <DataPanel
          class="lg:col-span-3"
          title="SSR 渲染快照"
          description="下方数值由服务端在首屏请求时生成，直接出现在返回的 HTML 中。"
        >
          <KeyValueGrid :items="runtime" :columns="2" />
        </DataPanel>

        <DataPanel
          class="lg:col-span-2"
          title="团队成员"
          description="UserAvatar 按身份键派生稳定色相"
        >
          <ul class="divide-y divide-default">
            <li
              v-for="member in members"
              :key="member.id"
              class="flex items-center gap-3 px-4 py-3 first:pt-3 last:pb-3"
            >
              <UserAvatar :id="member.id" :name="member.name" size="md" />
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-highlighted">{{ member.name }}</p>
                <p class="truncate text-xs text-muted">{{ member.role }}</p>
              </div>
            </li>
          </ul>
        </DataPanel>
      </div>

      <DataPanel title="运行告警" description="EmptyState 在服务端与客户端保持一致的占位渲染">
        <EmptyState
          icon="i-lucide-shield-check"
          title="当前没有告警"
          description="集成示例运行正常，SSR 输出已通过布局与语义检查。"
        />
      </DataPanel>

      <p class="text-xs text-muted">
        该页面由 Nuxt 3 服务端渲染后返回完整 HTML，可直接
        <code class="rounded bg-elevated px-1 py-0.5 font-mono text-11">curl</code>
        验证组件内容，不依赖客户端 JavaScript 才可见。
      </p>
    </PageShell>
  </main>
</template>
