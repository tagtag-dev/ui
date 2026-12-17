<script setup lang="ts">
import { computed } from "vue";
import { useAuthStore } from "@tagjs/core";
import { DataPanel, PageShell, StatStrip, StatusDot, Timeline } from "@tagjs/ui";
import type { StatItem, TimelineItem } from "@tagjs/ui";

const auth = useAuthStore();

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 6) return "夜深了";
  if (hour < 12) return "早上好";
  if (hour < 18) return "下午好";
  return "晚上好";
});

const today = computed(() => {
  const now = new Date();
  const weekday = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][now.getDay()];
  return `${now.getFullYear()} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日 · ${weekday}`;
});

const stats = computed<StatItem[]>(() => [
  {
    label: "总用户",
    value: "1,284",
    hint: "较上月 +12.4%",
    icon: "i-lucide-users",
    tone: "primary",
  },
  {
    label: "活跃会话",
    value: "326",
    hint: "近 24 小时 +4.1%",
    icon: "i-lucide-activity",
    tone: "success",
  },
  { label: "角色变更", value: 18, hint: "本季度新增 2 个", icon: "i-lucide-shield-check" },
  {
    label: "异常告警",
    value: 3,
    hint: "待处理，较昨日 -2",
    icon: "i-lucide-shield-alert",
    tone: "warning",
  },
]);

const quickActions = [
  {
    label: "新增用户",
    icon: "i-lucide-user-plus",
    to: { path: "/admin/users", query: { action: "create" } },
  },
  { label: "角色权限", icon: "i-lucide-shield", to: "/admin/roles" },
  { label: "系统设置", icon: "i-lucide-settings-2", to: "/admin/settings" },
];

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const trendValues = [248, 214, 302, 318, 286, 331, 326];
const trendNow = new Date();
const trend = trendValues.map((value, index) => {
  const date = new Date(trendNow);
  date.setDate(trendNow.getDate() - (trendValues.length - 1 - index));
  return { day: WEEKDAYS[date.getDay()] ?? "", value, pct: 0 };
});

const trendPeak = Math.max(...trend.map((point) => point.value));
const trendFloor = Math.min(...trend.map((point) => point.value));
for (const point of trend) {
  const ratio = (point.value - trendFloor) / (trendPeak - trendFloor || 1);
  point.pct = 18 + Math.round(ratio * 82);
}
const trendAverage = Math.round(trend.reduce((sum, point) => sum + point.value, 0) / trend.length);
const trendTotal = trend.reduce((sum, point) => sum + point.value, 0);
const trendSummary = computed(
  () => `近 7 日活跃会话：${trend.map((point) => `${point.day} ${point.value}`).join("，")}`,
);

const activities: TimelineItem[] = [
  {
    icon: "i-lucide-user-plus",
    title: "新增用户",
    description: "「李雷」被加入 平台研发中心 / 前端组",
    date: "2 分钟前",
  },
  {
    icon: "i-lucide-key-round",
    title: "权限变更",
    description: "角色「运营管理员」新增数据权限范围",
    date: "18 分钟前",
  },
  {
    icon: "i-lucide-shield-check",
    title: "角色授权变更",
    description: "已为「财务审计」角色补充报表导出权限",
    date: "1 小时前",
  },
  {
    icon: "i-lucide-database",
    title: "系统备份",
    description: "每日全量备份已完成",
    date: "3 小时前",
  },
];

interface SystemStatus {
  label: string;
  detail: string;
  value: string;
  tone: "done" | "warn";
}

const systemStatus: SystemStatus[] = [
  { label: "API 服务", detail: "p99 128ms", value: "正常", tone: "done" },
  { label: "数据库", detail: "连接池 42%", value: "正常", tone: "done" },
  { label: "消息队列", detail: "积压 0", value: "正常", tone: "done" },
  { label: "定时任务", detail: "最近一次 12:00", value: "3 个待处理", tone: "warn" },
];

const todos = [
  {
    label: "待审批的账号申请",
    hint: "身份与权限",
    count: 5,
    tone: "primary",
    icon: "i-lucide-user-check",
    to: "/admin/users",
  },
  {
    label: "待处理的安全告警",
    hint: "系统安全",
    count: 3,
    tone: "warning",
    icon: "i-lucide-shield-alert",
    to: "/admin/settings",
  },
  {
    label: "待完成的角色授权",
    hint: "权限治理",
    count: 2,
    tone: "neutral",
    icon: "i-lucide-shield-check",
    to: "/admin/roles",
  },
] as const;
</script>

<template>
  <PageShell
    :title="`${greeting}，${auth.displayName}`"
    :description="`这里是平台运营概览 · ${today}`"
    size="sm"
  >
    <template #actions>
      <UButton
        v-for="action in quickActions"
        :key="action.label"
        :to="action.to"
        :icon="action.icon"
        :label="action.label"
        color="neutral"
        variant="soft"
        size="sm"
      />
    </template>

    <StatStrip :items="stats" />

    <div class="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div class="space-y-4">
        <DataPanel title="近 7 日活跃" description="每日登录会话数" padding="md">
          <template #actions>
            <span class="text-xs text-muted">日均 {{ trendAverage }}</span>
            <UBadge color="success" variant="soft" size="sm">+8.2%</UBadge>
          </template>

          <div class="flex items-end gap-2" role="img" :aria-label="trendSummary">
            <div
              v-for="(point, index) in trend"
              :key="point.day"
              class="flex min-w-0 flex-1 flex-col items-center gap-2"
            >
              <div class="flex h-32 w-full items-end rounded-md bg-elevated/40 p-1">
                <div
                  class="min-h-2 w-full rounded-t-sm transition-colors"
                  :class="
                    index === trend.length - 1 ? 'bg-primary' : 'bg-primary/25 hover:bg-primary/50'
                  "
                  :style="{ height: `${point.pct}%` }"
                  :title="`${point.day} · ${point.value} 会话`"
                />
              </div>
              <span
                class="text-11"
                :class="index === trend.length - 1 ? 'font-medium text-default' : 'text-dimmed'"
              >
                {{ point.day }}
              </span>
            </div>
          </div>

          <p class="mt-3 border-t border-default pt-3 text-11 text-dimmed">
            近 7 日累计 {{ trendTotal }} 次会话，单日峰值 {{ trendPeak }} 次。
          </p>
        </DataPanel>

        <DataPanel title="最近动态" description="全站操作审计的实时摘要" padding="md">
          <template #actions>
            <UBadge color="neutral" variant="soft" size="sm">实时</UBadge>
          </template>
          <Timeline :items="activities" size="sm" />
        </DataPanel>
      </div>

      <div class="space-y-4">
        <DataPanel title="系统状态" description="核心服务与后台任务" padding="md">
          <ul class="space-y-2">
            <li
              v-for="item in systemStatus"
              :key="item.label"
              class="flex items-center justify-between gap-3 rounded-lg border border-default/60 px-3 py-2.5"
            >
              <div class="min-w-0">
                <p class="truncate text-sm text-default">{{ item.label }}</p>
                <p class="truncate text-11 text-dimmed">{{ item.detail }}</p>
              </div>
              <StatusDot :label="item.value" :tone="item.tone" />
            </li>
          </ul>
        </DataPanel>

        <DataPanel title="运营待办" description="需要管理员跟进的事项" padding="md">
          <div class="space-y-1.5">
            <UButton
              v-for="todo in todos"
              :key="todo.label"
              :to="todo.to"
              color="neutral"
              variant="ghost"
              block
              class="justify-between"
            >
              <span class="flex min-w-0 items-center gap-2">
                <UIcon :name="todo.icon" class="size-4 shrink-0 text-dimmed" />
                <span class="min-w-0 text-left">
                  <span class="block truncate text-sm text-default">{{ todo.label }}</span>
                  <span class="block truncate text-11 text-dimmed">{{ todo.hint }}</span>
                </span>
              </span>
              <UBadge :color="todo.tone" variant="soft" size="sm">{{ todo.count }}</UBadge>
            </UButton>
          </div>
        </DataPanel>
      </div>
    </div>
  </PageShell>
</template>
