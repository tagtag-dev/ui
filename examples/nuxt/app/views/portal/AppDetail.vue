<script setup lang="ts">
/** 应用详情 —— 独立路由页面，展示资产统计并支持常用切换与进入。 */
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hueFromString, useTagTag } from "@tagjs/core";
import { DataPanel, EmptyState, PageShell, StatStrip } from "@tagjs/ui";
import type { StatItem } from "@tagjs/ui";
import DetailHero from "../../components/DetailHero.vue";
import { usePortalStore } from "../../stores/portal";

const message = useTagTag().messages;

const route = useRoute();
const router = useRouter();
const portal = usePortalStore();

const appId = computed(() => {
  const raw = route.params.id;
  return Array.isArray(raw) ? raw[0] : (raw ?? "");
});
const app = computed(() => portal.apps.find((item) => item.id === appId.value));
const favorite = computed(() => (app.value ? portal.isFavorite(app.value.id) : false));
const appHue = computed(() => hueFromString(app.value?.code || app.value?.id || "app"));

function iconName(icon?: string): string {
  if (!icon) return "i-lucide-app-window";
  return icon.startsWith("i-") ? icon : `i-lucide-${icon}`;
}

const appIcon = computed(() => iconName(app.value?.icon));
const totalAssets = computed(() => {
  const counts = app.value?.assetCounts;
  if (!counts) return 0;
  return counts.process + counts.form + counts.report;
});

const stats = computed<StatItem[]>(() => {
  const current = app.value;
  if (!current) return [];
  return [
    {
      label: "流程数",
      value: current.assetCounts.process,
      hint: "可发起与审批的流程",
      tone: "primary",
      icon: "i-lucide-git-branch",
    },
    {
      label: "表单数",
      value: current.assetCounts.form,
      hint: "业务表单模板",
      icon: "i-lucide-clipboard-list",
    },
    {
      label: "报表数",
      value: current.assetCounts.report,
      hint: "分析看板与报表",
      icon: "i-lucide-chart-column",
    },
    {
      label: "资产合计",
      value: totalAssets.value,
      hint: favorite.value ? "已设为常用应用" : "尚未设为常用",
      tone: favorite.value ? "success" : "default",
      icon: "i-lucide-layers",
    },
  ];
});

const shares = computed(() => {
  const current = app.value;
  if (!current) return [];
  const total = totalAssets.value || 1;
  const rows = [
    {
      label: "流程",
      value: current.assetCounts.process,
      icon: "i-lucide-git-branch",
      bar: "bg-primary",
    },
    {
      label: "表单",
      value: current.assetCounts.form,
      icon: "i-lucide-clipboard-list",
      bar: "bg-success",
    },
    {
      label: "报表",
      value: current.assetCounts.report,
      icon: "i-lucide-chart-column",
      bar: "bg-warning",
    },
  ];
  return rows.map((row) => ({
    ...row,
    percent: Math.round((row.value / total) * 100),
  }));
});

function goBack(): void {
  void router.push("/portal/apps");
}

function toggleFavorite(): void {
  const current = app.value;
  if (!current) return;
  portal.toggleFavorite(current.id);
  message.success(
    portal.isFavorite(current.id)
      ? `已将「${current.name}」设为常用`
      : `已取消常用「${current.name}」`,
  );
}

function enterApp(): void {
  const current = app.value;
  if (!current) return;
  message.success(`已打开「${current.name}」（演示）`);
}
</script>

<template>
  <PageShell
    title="应用详情"
    :description="app ? `查看「${app.name}」的资产统计与使用入口。` : '查看应用的资产统计与说明。'"
    size="sm"
    back
    @back="goBack"
  >
    <template v-if="app">
      <DetailHero
        eyebrow="业务应用"
        :title="app.name"
        :description="app.description"
        :icon="appIcon"
        :hue="appHue"
      >
        <template #badges>
          <UBadge :color="favorite ? 'warning' : 'neutral'" variant="soft" size="sm">
            {{ favorite ? "常用应用" : "普通应用" }}
          </UBadge>
          <UBadge color="neutral" variant="soft" size="sm">
            <span class="font-mono tabular-nums">{{ app.code }}</span>
          </UBadge>
        </template>
        <template #meta>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-layers" class="size-3.5 text-dimmed" />
            共 {{ totalAssets }} 项资产
          </span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-star" class="size-3.5 text-dimmed" />
            {{ favorite ? "已在首页优先展示" : "设为常用后首页优先展示" }}
          </span>
        </template>
        <template #actions>
          <UButton
            :icon="favorite ? 'i-lucide-star' : 'i-lucide-star-off'"
            :label="favorite ? '取消常用' : '设为常用'"
            :color="favorite ? 'warning' : 'neutral'"
            variant="soft"
            size="sm"
            @click="toggleFavorite"
          />
          <UButton icon="i-lucide-arrow-up-right" label="进入应用" size="sm" @click="enterApp" />
        </template>
      </DetailHero>

      <StatStrip :items="stats" />

      <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div class="space-y-4">
          <DataPanel title="应用说明" description="业务范围与主要用途" padding="md">
            <div
              class="flex items-start gap-3 rounded-xl border border-default/60 bg-elevated/40 p-4"
            >
              <span
                class="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"
              >
                <UIcon name="i-lucide-file-text" class="size-4" />
              </span>
              <div class="min-w-0">
                <p class="text-xs font-medium text-highlighted">应用定位</p>
                <p class="mt-1 text-sm leading-7 text-default">{{ app.description }}</p>
              </div>
            </div>
          </DataPanel>

          <DataPanel title="资产构成" description="流程、表单与报表的数量分布" padding="md">
            <div class="space-y-4">
              <div v-for="row in shares" :key="row.label">
                <div class="flex items-center justify-between gap-3 text-xs">
                  <span class="flex items-center gap-1.5 text-muted">
                    <UIcon :name="row.icon" class="size-3.5 text-dimmed" />
                    {{ row.label }}
                  </span>
                  <span class="tabular-nums text-default">
                    {{ row.value }} 项
                    <span class="text-dimmed">· {{ row.percent }}%</span>
                  </span>
                </div>
                <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-elevated">
                  <div
                    class="h-full rounded-full transition-[width] duration-slow"
                    :class="row.bar"
                    :style="{ width: `${row.percent}%` }"
                  />
                </div>
              </div>
            </div>
          </DataPanel>
        </div>

        <aside class="space-y-4 xl:sticky xl:top-4">
          <DataPanel title="应用信息" description="标识与当前状态" padding="md">
            <dl class="space-y-3 text-xs">
              <div class="flex items-center justify-between gap-3">
                <dt class="flex items-center gap-1.5 text-muted">
                  <UIcon name="i-lucide-hash" class="size-3.5 text-dimmed" />
                  应用编码
                </dt>
                <dd class="font-mono text-12 text-default">{{ app.code }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3 border-t border-default/60 pt-3">
                <dt class="flex items-center gap-1.5 text-muted">
                  <UIcon name="i-lucide-star" class="size-3.5 text-dimmed" />
                  常用状态
                </dt>
                <dd>
                  <UBadge :color="favorite ? 'warning' : 'neutral'" variant="soft" size="sm">
                    {{ favorite ? "已设为常用" : "未设为常用" }}
                  </UBadge>
                </dd>
              </div>
              <div class="flex items-center justify-between gap-3 border-t border-default/60 pt-3">
                <dt class="flex items-center gap-1.5 text-muted">
                  <UIcon name="i-lucide-layers" class="size-3.5 text-dimmed" />
                  资产合计
                </dt>
                <dd class="tabular-nums text-default">{{ totalAssets }} 项</dd>
              </div>
            </dl>
          </DataPanel>

          <section class="rounded-2xl border border-default bg-elevated/20 p-4">
            <p class="flex items-center gap-1.5 text-xs font-medium text-highlighted">
              <UIcon name="i-lucide-compass" class="size-4 text-primary" />
              使用提示
            </p>
            <ul class="mt-3 space-y-2 text-xs leading-relaxed text-muted">
              <li class="flex gap-2">
                <span class="mt-1.5 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                设为常用后，应用会优先展示在门户首页。
              </li>
              <li class="flex gap-2">
                <span class="mt-1.5 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                进入应用后可访问其下全部流程、表单与报表。
              </li>
              <li class="flex gap-2">
                <span class="mt-1.5 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                资产数量随应用配置实时变化。
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </template>

    <section v-else class="rounded-2xl border border-dashed border-default bg-elevated/20 p-6">
      <EmptyState
        icon="i-lucide-app-window"
        title="应用不存在"
        description="该应用可能已下架，返回应用中心重新选择"
        action-label="返回应用中心"
        @action="goBack"
      />
    </section>
  </PageShell>
</template>
