<script setup lang="ts">
/** 我的应用：rows（分栏版）与 grid（门户版）共用一份数据与交互。 */
import { hueFromString } from "@tagjs/core";
import { EmptyState, LoadingSkeleton } from "@tagjs/ui";
import type { PortalApp } from "../../data/portal";

const props = withDefaults(
  defineProps<{
    apps: PortalApp[];
    favorites: string[];
    variant?: "rows" | "grid";
    loading?: boolean;
  }>(),
  { variant: "rows", loading: false },
);

const emit = defineEmits<{ open: [app: PortalApp]; toggleFavorite: [id: string]; browse: [] }>();

function isFavorite(id: string): boolean {
  return props.favorites.includes(id);
}

function appHue(code: string): string {
  return String(hueFromString(code));
}

function appIcon(icon: string): string {
  return icon.startsWith("i-") ? icon : `i-lucide-${icon}`;
}
</script>

<template>
  <div v-if="variant === 'grid'">
    <LoadingSkeleton v-if="loading" variant="stats" :rows="4" />
    <EmptyState
      v-else-if="!apps.length"
      icon="i-lucide-layout-grid"
      title="还没有加入应用"
      description="加入业务应用后，这里会成为你进入系统的第一入口"
      action-label="去应用中心"
      @action="emit('browse')"
    />
    <div v-else class="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
      <div
        v-for="app in apps"
        :key="app.id"
        class="group relative h-full rounded-xl border border-default bg-default transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
        :style="{ '--accent-h': appHue(app.code) }"
      >
        <button
          type="button"
          class="flex h-full w-full items-start gap-3 rounded-xl p-4 pe-10 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          @click="emit('open', app)"
        >
          <span
            class="accent-tile grid size-10 shrink-0 place-items-center rounded-lg transition-transform duration-200 group-hover:scale-105"
          >
            <UIcon :name="appIcon(app.icon)" class="size-5" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-medium text-highlighted">{{ app.name }}</span>
            <span class="mt-0.5 line-clamp-2 block text-xs leading-5 text-muted">
              {{ app.description }}
            </span>
            <span class="mt-2 flex items-center gap-2.5 text-11 text-dimmed tabular-nums">
              <span class="inline-flex items-center gap-1">
                <UIcon name="i-lucide-git-branch" class="size-3" />
                {{ app.assetCounts.process }}
              </span>
              <span class="inline-flex items-center gap-1">
                <UIcon name="i-lucide-clipboard-list" class="size-3" />
                {{ app.assetCounts.form }}
              </span>
              <span class="inline-flex items-center gap-1">
                <UIcon name="i-lucide-chart-column" class="size-3" />
                {{ app.assetCounts.report }}
              </span>
            </span>
          </span>
        </button>

        <span
          v-if="isFavorite(app.id)"
          class="pointer-events-none absolute bottom-3 right-3 rounded bg-primary/10 px-1 text-9 font-medium text-primary"
        >
          常用
        </span>

        <button
          type="button"
          class="absolute right-2 top-2 rounded-md p-1.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          :class="
            isFavorite(app.id)
              ? 'text-warning opacity-100'
              : 'text-dimmed opacity-100 hover:text-default focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100'
          "
          :aria-label="isFavorite(app.id) ? `取消常用 ${app.name}` : `设为常用 ${app.name}`"
          :aria-pressed="isFavorite(app.id)"
          @click.stop="emit('toggleFavorite', app.id)"
        >
          <UIcon
            name="i-lucide-star"
            class="size-4"
            :style="isFavorite(app.id) ? { fill: 'currentColor' } : undefined"
          />
        </button>
      </div>
    </div>
  </div>

  <template v-else>
    <LoadingSkeleton v-if="loading" variant="list" :rows="3" />
    <EmptyState
      v-else-if="!apps.length"
      inline
      icon="i-lucide-layout-grid"
      title="还没有加入应用"
      action-label="去应用中心"
      @action="emit('browse')"
    />
    <ul v-else class="divide-y divide-default">
      <li v-for="app in apps" :key="app.id">
        <div
          class="flex w-full items-center gap-2.5 px-4 py-2.5 transition-colors hover:bg-elevated/50"
        >
          <button
            type="button"
            class="flex min-w-0 flex-1 items-center gap-2.5 text-left"
            @click="emit('open', app)"
          >
            <span
              class="accent-tile flex size-7 shrink-0 items-center justify-center rounded-md text-xs font-medium"
              :style="{ '--accent-h': appHue(app.code) }"
            >
              <UIcon :name="appIcon(app.icon)" class="size-4" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm text-highlighted">{{ app.name }}</span>
              <span class="block truncate text-xs text-muted">
                流程 {{ app.assetCounts.process }} · 表单 {{ app.assetCounts.form }} · 报表
                {{ app.assetCounts.report }}
              </span>
            </span>
          </button>
          <button
            type="button"
            class="shrink-0 rounded p-1 transition-colors hover:bg-elevated"
            :class="isFavorite(app.id) ? 'text-warning' : 'text-dimmed hover:text-highlighted'"
            :aria-label="isFavorite(app.id) ? '取消常用' : '设为常用'"
            :aria-pressed="isFavorite(app.id)"
            @click="emit('toggleFavorite', app.id)"
          >
            <UIcon
              name="i-lucide-star"
              class="size-4"
              :style="isFavorite(app.id) ? { fill: 'currentColor' } : undefined"
            />
          </button>
        </div>
      </li>
    </ul>
  </template>
</template>
