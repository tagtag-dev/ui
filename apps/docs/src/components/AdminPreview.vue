<script setup lang="ts">
import { BrandTile, StatusDot } from "@tagjs/ui";
import type { StatItem } from "@tagjs/ui";

const adminStats: StatItem[] = [
  { label: "总用户", value: "1,284", icon: "i-lucide-users", tone: "primary" },
  { label: "活跃会话", value: "326", icon: "i-lucide-activity", tone: "success" },
  { label: "角色变更", value: "18", icon: "i-lucide-shield-check" },
  { label: "异常告警", value: "3", icon: "i-lucide-shield-alert", tone: "warning" },
];

const trendBase = [
  { day: "六", value: 248 },
  { day: "日", value: 214 },
  { day: "一", value: 302 },
  { day: "二", value: 318 },
  { day: "三", value: 286 },
  { day: "四", value: 331 },
  { day: "五", value: 326 },
];
const trendPeak = Math.max(...trendBase.map((point) => point.value));
const trendFloor = Math.min(...trendBase.map((point) => point.value));
const adminTrend = trendBase.map((point) => ({
  ...point,
  pct: 20 + Math.round(((point.value - trendFloor) / (trendPeak - trendFloor || 1)) * 80),
}));

const adminNav = [
  {
    title: "概览",
    items: [{ label: "数据看板", icon: "i-lucide-layout-dashboard", active: true }],
  },
  {
    title: "身份与权限",
    items: [
      { label: "用户管理", icon: "i-lucide-users", active: false },
      { label: "角色权限", icon: "i-lucide-shield", active: false },
      { label: "组织架构", icon: "i-lucide-network", active: false },
    ],
  },
  {
    title: "组件",
    items: [
      { label: "设计系统", icon: "i-lucide-panels-top-left", active: false },
      { label: "数据展示", icon: "i-lucide-database", active: false },
    ],
  },
];

const adminActivity = [
  {
    icon: "i-lucide-user-plus",
    title: "新增用户",
    description: "「李雷」加入 前端组",
    time: "2 分钟前",
  },
  {
    icon: "i-lucide-key-round",
    title: "权限变更",
    description: "「运营管理员」范围更新",
    time: "18 分钟前",
  },
  {
    icon: "i-lucide-shield-check",
    title: "角色授权",
    description: "「财务审计」导出权限已更新",
    time: "1 小时前",
  },
];

const adminStatus = [
  { label: "API 服务", detail: "p99 128ms", value: "正常", tone: "done" as const },
  { label: "数据库", detail: "连接池 42%", value: "正常", tone: "done" as const },
  { label: "定时任务", detail: "12:00 已执行", value: "3 待处理", tone: "warn" as const },
];

const TONE_CLASS: Record<string, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
};

function statToneClass(tone?: StatItem["tone"]): string {
  return (tone ? TONE_CLASS[tone] : undefined) ?? "bg-elevated text-muted";
}
</script>

<template>
  <div class="relative mx-auto w-full max-w-[680px]">
    <p class="sr-only">
      界面预览：TAGTAG Admin 数据看板，展示总用户、活跃会话、角色变更与异常告警指标，以及近 7
      日活跃趋势、最近动态和系统状态。
    </p>
    <div
      class="pointer-events-none absolute -inset-4 rounded-[2rem] bg-primary/5 blur-2xl"
      aria-hidden="true"
    />
    <div
      class="relative overflow-hidden rounded-2xl border border-default bg-default shadow-xl docs-ring-glow"
      aria-hidden="true"
    >
      <div class="flex items-center gap-2 border-b border-default bg-elevated/30 px-3.5 py-2.5">
        <span class="flex gap-1.5" aria-hidden="true">
          <span class="size-2.5 rounded-full bg-error/70" />
          <span class="size-2.5 rounded-full bg-warning/70" />
          <span class="size-2.5 rounded-full bg-success/70" />
        </span>
        <span class="ml-1 font-mono text-[11px] text-dimmed">tagtag / admin</span>
        <span class="ml-auto inline-flex items-center gap-1.5 text-[11px] text-muted">
          <span class="size-1.5 rounded-full bg-success" />
          运行中
        </span>
      </div>

      <div class="grid sm:grid-cols-[9.5rem_minmax(0,1fr)]">
        <aside class="hidden flex-col border-r border-default bg-elevated/20 p-2.5 sm:flex">
          <div class="flex items-center gap-2 px-1.5 pb-2.5">
            <BrandTile size="sm" :lift="false" />
            <span class="min-w-0">
              <span class="block truncate text-[12px] leading-tight font-semibold text-highlighted">
                TAGTAG Admin
              </span>
              <span class="block truncate text-[10px] leading-tight text-dimmed">
                企业级管理后台
              </span>
            </span>
          </div>
          <nav class="space-y-3">
            <div v-for="group in adminNav" :key="group.title">
              <p class="px-1.5 pb-1 text-[10px] font-medium tracking-wide text-dimmed">
                {{ group.title }}
              </p>
              <div class="space-y-0.5">
                <div
                  v-for="item in group.items"
                  :key="item.label"
                  class="flex h-7 items-center gap-2 rounded-md px-1.5 text-[12px]"
                  :class="item.active ? 'bg-primary/10 font-medium text-primary' : 'text-muted'"
                >
                  <UIcon :name="item.icon" class="size-3.5 shrink-0" />
                  <span class="truncate">{{ item.label }}</span>
                  <span v-if="item.active" class="ml-auto size-1.5 rounded-full bg-primary" />
                </div>
              </div>
            </div>
          </nav>
          <div
            class="mt-auto flex h-8 items-center gap-2 rounded-md border border-dashed border-default px-2 text-[11px] text-dimmed"
          >
            <UIcon name="i-lucide-settings-2" class="size-3.5" />
            系统设置
          </div>
        </aside>

        <div class="min-w-0">
          <div class="flex h-10 items-center gap-2 border-b border-default px-3">
            <UIcon name="i-lucide-panel-left" class="size-4 text-dimmed sm:hidden" />
            <div class="flex items-center gap-1 text-[11px] text-dimmed">
              <span>概览</span>
              <UIcon name="i-lucide-chevron-right" class="size-3" />
              <span class="font-medium text-default">数据看板</span>
            </div>
            <div class="ml-auto flex items-center gap-2.5 text-dimmed">
              <span
                class="hidden h-6 items-center gap-1.5 rounded-md border border-default px-2 text-[10px] md:inline-flex"
              >
                <UIcon name="i-lucide-search" class="size-3" />
                搜索页面
                <span class="font-mono">⌘K</span>
              </span>
              <span class="relative inline-flex">
                <UIcon name="i-lucide-bell" class="size-4" />
                <span
                  class="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-error ring-2 ring-default"
                />
              </span>
              <span class="flex items-center gap-1.5">
                <span
                  class="grid size-6 place-items-center rounded-full bg-primary/15 text-[10px] font-semibold text-primary"
                >
                  管
                </span>
                <span class="hidden text-[11px] text-muted lg:inline">系统管理员</span>
              </span>
            </div>
          </div>

          <div class="space-y-3 p-3">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="truncate text-[15px] leading-tight font-semibold text-highlighted">
                  早上好，系统管理员
                </p>
                <p class="mt-1 truncate text-[11px] text-dimmed">
                  平台运营概览 · 今日 12 条待办 · 3 个流程待审批
                </p>
              </div>
              <div class="hidden shrink-0 items-center gap-1.5 md:flex">
                <span
                  class="inline-flex h-7 items-center gap-1.5 rounded-md bg-primary px-2.5 text-[11px] font-medium text-white dark:bg-[var(--ui-color-primary-600)]"
                >
                  <UIcon name="i-lucide-user-plus" class="size-3.5" />
                  新增用户
                </span>
                <span
                  class="inline-flex h-7 items-center gap-1.5 rounded-md bg-elevated px-2.5 text-[11px] text-default"
                >
                  <UIcon name="i-lucide-shield" class="size-3.5" />
                  角色权限
                </span>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div
                v-for="stat in adminStats"
                :key="stat.label"
                class="flex items-center gap-2.5 rounded-lg border border-default px-2.5 py-2"
              >
                <span
                  class="grid size-7 shrink-0 place-items-center rounded-md"
                  :class="statToneClass(stat.tone)"
                >
                  <UIcon :name="stat.icon" class="size-4" />
                </span>
                <span class="min-w-0">
                  <span class="block truncate text-[10px] leading-tight text-dimmed">
                    {{ stat.label }}
                  </span>
                  <span
                    class="block truncate text-[16px] leading-tight font-semibold text-highlighted"
                  >
                    {{ stat.value }}
                  </span>
                </span>
              </div>
            </div>

            <section class="rounded-lg border border-default">
              <div class="flex items-center justify-between px-3 py-2">
                <div>
                  <p class="text-[12px] font-medium text-highlighted">近 7 日活跃</p>
                  <p class="text-[10px] text-dimmed">每日登录会话数</p>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-[10px] text-dimmed">日均 289</span>
                  <span
                    class="rounded bg-success/10 px-1.5 py-0.5 text-[10px] font-medium text-success"
                  >
                    +8.2%
                  </span>
                </div>
              </div>
              <div class="flex items-end gap-2 px-3 pt-1 pb-2.5">
                <div
                  v-for="(point, index) in adminTrend"
                  :key="point.day"
                  class="flex min-w-0 flex-1 flex-col items-center gap-1.5"
                >
                  <div class="flex h-14 w-full items-end rounded bg-elevated/50 p-0.5">
                    <div
                      class="w-full rounded-t-sm"
                      :class="index === adminTrend.length - 1 ? 'bg-primary' : 'bg-primary/25'"
                      :style="{ height: `${point.pct}%` }"
                    />
                  </div>
                  <span
                    class="text-[10px] leading-none"
                    :class="
                      index === adminTrend.length - 1 ? 'font-medium text-default' : 'text-dimmed'
                    "
                  >
                    {{ point.day }}
                  </span>
                </div>
              </div>
            </section>

            <div class="hidden grid-cols-2 gap-2 sm:grid">
              <section class="rounded-lg border border-default">
                <div class="px-3 py-2 text-[12px] font-medium text-highlighted">最近动态</div>
                <ul class="divide-y divide-default">
                  <li
                    v-for="item in adminActivity"
                    :key="item.title"
                    class="flex items-start gap-2 px-3 py-2"
                  >
                    <span
                      class="mt-0.5 grid size-5 shrink-0 place-items-center rounded bg-primary/10 text-primary"
                    >
                      <UIcon :name="item.icon" class="size-3" />
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block truncate text-[11px] text-default">
                        {{ item.title }}
                      </span>
                      <span class="block truncate text-[10px] text-dimmed">
                        {{ item.description }}
                      </span>
                    </span>
                    <span class="shrink-0 text-[10px] text-dimmed">{{ item.time }}</span>
                  </li>
                </ul>
              </section>
              <section class="rounded-lg border border-default">
                <div class="px-3 py-2 text-[12px] font-medium text-highlighted">系统状态</div>
                <ul class="divide-y divide-default">
                  <li
                    v-for="item in adminStatus"
                    :key="item.label"
                    class="flex items-center justify-between gap-2 px-3 py-2"
                  >
                    <span class="min-w-0">
                      <span class="block truncate text-[11px] text-default">
                        {{ item.label }}
                      </span>
                      <span class="block truncate text-[10px] text-dimmed">
                        {{ item.detail }}
                      </span>
                    </span>
                    <StatusDot :label="item.value" :tone="item.tone" class="text-[10px]" />
                  </li>
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
