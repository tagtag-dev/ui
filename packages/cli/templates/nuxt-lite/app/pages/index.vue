<script setup lang="ts">
import { computed } from "vue";
import { PageShell } from "@tagjs/ui";
import { storeToRefs } from "pinia";
import { useAdminDemoStore } from "~/stores/admin";

definePageMeta({ layout: "admin", title: "概览" });

const auth = useAuthStore();
const { departments, menus, users } = storeToRefs(useAdminDemoStore());

const stats = computed(() => {
  const disabledCount = users.value.filter((user) => user.status === "disabled").length;
  return [
    {
      label: "用户总数",
      value: String(users.value.length),
      trend: `含 ${disabledCount} 个停用账号`,
      icon: "i-lucide-users",
    },
    {
      label: "部门数量",
      value: String(departments.value.length),
      trend: "含上下级组织架构",
      icon: "i-lucide-network",
    },
    {
      label: "菜单项",
      value: String(menus.value.length),
      trend: "目录 / 菜单 / 按钮",
      icon: "i-lucide-menu",
    },
    {
      label: "本周待办",
      value: "3",
      trend: "接入真实接口后自动统计",
      icon: "i-lucide-list-checks",
    },
  ];
});

const activities: Array<{
  title: string;
  user: string;
  time: string;
  status: string;
  tone: "primary" | "success" | "warning" | "neutral";
}> = [
  {
    title: "更新了「用户管理」的权限点",
    user: "林一",
    time: "2 分钟前",
    status: "已生效",
    tone: "success",
  },
  {
    title: "新增了「平台研发」下的前端组",
    user: "陈默",
    time: "18 分钟前",
    status: "待确认",
    tone: "warning",
  },
  {
    title: "调整了菜单排序与可见性",
    user: "苏禾",
    time: "1 小时前",
    status: "已生效",
    tone: "success",
  },
  {
    title: "归档了 3 个过期菜单项",
    user: "系统",
    time: "昨天 21:40",
    status: "已完成",
    tone: "neutral",
  },
];

const tasks = [
  { label: "接入登录接口", value: 80 },
  { label: "完善用户管理", value: 60 },
  { label: "补充部门与菜单", value: 45 },
];

const entries = [
  { label: "用户管理", to: "/users", icon: "i-lucide-users" },
  { label: "部门管理", to: "/departments", icon: "i-lucide-network" },
  { label: "菜单管理", to: "/menus", icon: "i-lucide-menu" },
  { label: "系统设置", to: "/settings", icon: "i-lucide-settings" },
];
</script>

<template>
  <PageShell
    title="概览"
    :description="`欢迎回来，${auth.displayName}。左侧导航已接好登录与五个后台模块。`"
  >
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <UCard v-for="item in stats" :key="item.label">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-sm text-muted">{{ item.label }}</p>
            <p class="mt-1 text-2xl font-semibold text-highlighted">{{ item.value }}</p>
          </div>
          <span class="accent-tile grid size-9 shrink-0 place-items-center rounded-lg">
            <UIcon :name="item.icon" class="size-5" />
          </span>
        </div>
        <p class="mt-3 text-xs text-muted">{{ item.trend }}</p>
      </UCard>
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      <UCard class="lg:col-span-2">
        <template #header>
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="font-medium text-highlighted">最近动态</p>
              <p class="text-xs text-muted">演示数据，接入接口后替换即可</p>
            </div>
            <UBadge color="neutral" variant="subtle" label="实时" />
          </div>
        </template>
        <ul class="divide-y divide-default">
          <li
            v-for="item in activities"
            :key="item.title"
            class="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
          >
            <div class="flex min-w-0 items-center gap-3">
              <span
                class="grid size-9 shrink-0 place-items-center rounded-full bg-elevated text-xs font-semibold text-highlighted"
              >
                {{ item.user.slice(0, 2) }}
              </span>
              <div class="min-w-0">
                <p class="truncate text-sm text-highlighted">{{ item.title }}</p>
                <p class="text-xs text-muted">{{ item.user }} · {{ item.time }}</p>
              </div>
            </div>
            <UBadge :color="item.tone" variant="subtle" :label="item.status" />
          </li>
        </ul>
      </UCard>

      <div class="flex flex-col gap-4">
        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <p class="font-medium text-highlighted">本周任务</p>
              <span class="text-xs text-muted">{{ tasks.length }} 项</span>
            </div>
          </template>
          <ul class="space-y-3">
            <li v-for="task in tasks" :key="task.label">
              <div class="mb-1 flex items-center justify-between text-sm">
                <span class="text-muted">{{ task.label }}</span>
                <span class="text-highlighted">{{ task.value }}%</span>
              </div>
              <div class="h-1.5 overflow-hidden rounded-full bg-elevated">
                <div class="h-full rounded-full bg-primary" :style="{ width: `${task.value}%` }" />
              </div>
            </li>
          </ul>
        </UCard>

        <UCard>
          <template #header>
            <p class="font-medium text-highlighted">快捷入口</p>
          </template>
          <div class="grid grid-cols-2 gap-2">
            <UButton
              v-for="entry in entries"
              :key="entry.to"
              :to="entry.to"
              color="neutral"
              variant="subtle"
              :icon="entry.icon"
              :label="entry.label"
              block
              class="justify-start"
            />
          </div>
        </UCard>
      </div>
    </div>
  </PageShell>
</template>
