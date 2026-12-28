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
} from "@tagjs/ui";

const stats: StatItem[] = [
  {
    label: "公开组件",
    value: "73",
    icon: "i-lucide-boxes",
    tone: "primary",
    hint: "全部支持按需导入",
  },
  { label: "单元用例", value: "910", icon: "i-lucide-flask-conical", hint: "Vitest + happy-dom" },
  { label: "行覆盖率", value: "92.1%", icon: "i-lucide-gauge", tone: "success", hint: "阈值 88%" },
  {
    label: "渲染模式",
    value: "SPA",
    icon: "i-lucide-layers",
    tone: "success",
    hint: "Nitro static",
  },
];

const members = [
  { id: "lin", name: "林清和", role: "前端架构" },
  { id: "zhao", name: "赵沐", role: "设计系统" },
  { id: "chen", name: "陈砚", role: "质量保障" },
  { id: "xu", name: "许知远", role: "平台工程" },
];

// 用 useState 固定首屏时间戳：客户端首次挂载后写入，刷新时保持同一会话内稳定。
const renderedAt = useState("tagtag-integration-rendered-at", () => new Date().toISOString());
const requestUrl = useRequestURL();
const uiVersion = useRuntimeConfig().public.uiVersion as string;

const runtime: KeyValueItem[] = [
  { label: "渲染策略", value: "客户端渲染 (SPA)", mono: true },
  { label: "构建目标", value: "Nitro · static", mono: true },
  { label: "请求地址", value: requestUrl.pathname, mono: true },
  {
    label: "首屏生成时间",
    value: new Date(renderedAt.value).toLocaleString("zh-CN", { hour12: false }),
  },
  { label: "@tagjs/ui", value: `${uiVersion} · Nuxt UI 原语二次封装`, span: true },
];

definePageMeta({ title: "TAGTAG UI × Nuxt 4 静态集成示例" });

useHead({
  meta: [
    {
      name: "description",
      content: "在真实 Nuxt 4 应用中集成 @tagjs/ui，验证自动导入、样式扫描与静态部署。",
    },
  ],
});
</script>

<template>
  <main class="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
    <PageShell
      title="TAGTAG UI × Nuxt 4"
      description="真实 Nuxt 应用：@nuxt/ui 提供原语与主题，@tagjs/ui 提供页面骨架与业务组件。"
    >
      <template #meta>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="success" variant="subtle" icon="i-lucide-layers" label="纯静态 SPA" />
          <UBadge color="neutral" variant="subtle" label="Nitro static" />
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
          rel="noopener noreferrer"
        />
      </template>

      <StatStrip :items="stats" />

      <div class="grid gap-4 lg:grid-cols-5">
        <DataPanel
          class="lg:col-span-3"
          title="首屏渲染快照"
          description="下方数值在客户端首屏挂载时生成，静态产物不依赖 Node 运行时。"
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

      <DataPanel title="运行告警" description="EmptyState 在静态构建与客户端渲染下保持一致的占位">
        <EmptyState
          icon="i-lucide-shield-check"
          title="当前没有告警"
          description="集成示例运行正常，静态产物已通过布局与语义检查。"
        />
      </DataPanel>

      <p class="text-xs text-muted">
        该示例以
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-12">ssr: false</code>
        与 Nitro static 构建，产物是纯静态文件，可直接托管到任意 CDN 或对象存储。
      </p>
    </PageShell>
  </main>
</template>
