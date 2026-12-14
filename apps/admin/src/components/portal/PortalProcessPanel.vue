<script setup lang="ts">
/** 发起中心：最近发起 / 快捷发起，list 与 chips 两种形态。 */
import { LoadingSkeleton } from "@tagtag/ui";
import type { PortalProcess } from "../../demo/portal";

withDefaults(
  defineProps<{
    entries: PortalProcess[];
    mode: "recent" | "quick";
    variant?: "list" | "chips";
    loading?: boolean;
  }>(),
  { variant: "list", loading: false },
);

const emit = defineEmits<{ start: [entry: PortalProcess] }>();

function leadingIcon(entry: PortalProcess, mode: "recent" | "quick"): string {
  if (mode === "recent") return "i-lucide-clock-3";
  return entry.favorite ? "i-lucide-star" : "i-lucide-file-plus-2";
}
</script>

<template>
  <div v-if="variant === 'chips'" class="p-3 sm:p-4">
    <div v-if="loading" class="flex flex-wrap gap-2">
      <span
        v-for="i in 5"
        :key="i"
        class="h-9 w-40 animate-pulse rounded-full border border-default bg-elevated/60"
      />
    </div>
    <div v-else class="flex flex-wrap gap-2">
      <button
        v-for="entry in entries"
        :key="entry.key"
        type="button"
        class="group inline-flex items-center gap-2 rounded-full border border-default bg-default py-1.5 pl-3 pr-2.5 text-sm transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        @click="emit('start', entry)"
      >
        <UIcon
          :name="leadingIcon(entry, mode)"
          class="size-3.5 shrink-0"
          :class="entry.favorite ? 'text-primary' : 'text-dimmed'"
        />
        <span class="max-w-52 truncate text-highlighted group-hover:text-primary">
          {{ entry.name }}
        </span>
        <span
          v-if="entry.myRunning"
          class="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-1.5 text-10 font-medium text-primary tabular-nums"
        >
          {{ entry.myRunning }} 进行中
        </span>
        <UIcon
          name="i-lucide-arrow-up-right"
          class="size-3.5 shrink-0 text-dimmed transition-colors group-hover:text-primary"
        />
      </button>
    </div>
  </div>

  <template v-else>
    <LoadingSkeleton v-if="loading" variant="list" :rows="3" />
    <ul v-else class="divide-y divide-default">
      <li v-for="entry in entries" :key="entry.key">
        <button
          type="button"
          class="flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-elevated/50"
          @click="emit('start', entry)"
        >
          <UIcon
            :name="leadingIcon(entry, mode)"
            class="size-3.5 shrink-0"
            :class="
              mode === 'recent' ? 'text-primary' : entry.favorite ? 'text-primary' : 'text-dimmed'
            "
          />
          <span class="min-w-0 flex-1 truncate text-sm text-highlighted">{{ entry.name }}</span>
          <span
            v-if="mode === 'quick' && entry.myRunning"
            class="inline-flex shrink-0 items-center gap-1 text-xs text-dimmed tabular-nums"
          >
            <span class="size-1.5 rounded-full bg-primary" />
            进行中 {{ entry.myRunning }}
          </span>
          <UIcon v-else name="i-lucide-arrow-right" class="size-3.5 shrink-0 text-dimmed" />
        </button>
      </li>
    </ul>
  </template>
</template>
