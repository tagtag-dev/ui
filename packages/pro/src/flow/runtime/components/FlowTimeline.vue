<script setup lang="ts">
import { computed } from "vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import type { FlowHistoryEntry, FlowInstance } from "../types";

const props = withDefaults(
  defineProps<{
    instance?: FlowInstance | null;
    entries?: FlowHistoryEntry[];
    title?: string;
    /** 倒序展示（最新在最上）。 */
    reverse?: boolean;
    limit?: number;
  }>(),
  {
    instance: null,
    entries: undefined,
    title: "审批时间线",
    reverse: false,
    limit: undefined,
  },
);

const ICONS: Record<FlowHistoryEntry["type"], string> = {
  start: "i-lucide-play",
  enter: "i-lucide-user-round",
  auto: "i-lucide-zap",
  complete: "i-lucide-circle-check",
  reject: "i-lucide-undo-2",
  end: "i-lucide-flag",
  cancel: "i-lucide-circle-x",
  error: "i-lucide-triangle-alert",
  claim: "i-lucide-hand",
  transfer: "i-lucide-arrow-right-left",
  delegate: "i-lucide-user-round-check",
  addSign: "i-lucide-user-plus",
  withdraw: "i-lucide-rotate-ccw",
  expire: "i-lucide-timer-off",
  cc: "i-lucide-send",
  "cc-read": "i-lucide-mail-open",
};

const TONES: Record<FlowHistoryEntry["type"], string> = {
  start: "bg-primary/10 text-primary ring-primary/20",
  enter: "bg-primary/10 text-primary ring-primary/20",
  auto: "bg-info/10 text-info ring-info/20",
  complete: "bg-success/10 text-success ring-success/20",
  reject: "bg-warning/10 text-warning ring-warning/20",
  end: "bg-success/10 text-success ring-success/20",
  cancel: "bg-muted/10 text-muted ring-default",
  error: "bg-error/10 text-error ring-error/20",
  claim: "bg-info/10 text-info ring-info/20",
  transfer: "bg-info/10 text-info ring-info/20",
  delegate: "bg-info/10 text-info ring-info/20",
  addSign: "bg-info/10 text-info ring-info/20",
  withdraw: "bg-warning/10 text-warning ring-warning/20",
  expire: "bg-warning/10 text-warning ring-warning/20",
  cc: "bg-primary/10 text-primary ring-primary/20",
  "cc-read": "bg-success/10 text-success ring-success/20",
};

const list = computed(() => {
  const source = props.entries ?? props.instance?.history ?? [];
  const ordered = props.reverse ? [...source].reverse() : source;
  return props.limit !== undefined ? ordered.slice(0, props.limit) : ordered;
});

function formatTime(at: number): string {
  return new Date(at).toLocaleString("zh-CN", { hour12: false });
}
</script>

<template>
  <section
    class="flex min-w-0 flex-col rounded-2xl border border-default bg-default p-3 sm:p-4"
    data-flow-timeline
  >
    <header class="flex items-center justify-between gap-2">
      <p class="text-sm font-semibold text-highlighted">{{ title }}</p>
      <span class="text-11 text-dimmed">{{ list.length }} 条记录</span>
    </header>

    <div
      v-if="list.length === 0"
      class="mt-6 flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-default px-4 py-8 text-center"
    >
      <UIcon name="i-lucide-history" class="size-5 text-dimmed" />
      <p class="text-xs text-muted">暂无运行记录</p>
    </div>

    <ol v-else class="mt-4 space-y-3">
      <li
        v-for="(entry, index) in list"
        :key="`${entry.at}-${index}`"
        class="flex gap-2.5"
        data-flow-timeline-entry
      >
        <span
          class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg ring-1"
          :class="TONES[entry.type]"
        >
          <UIcon :name="ICONS[entry.type]" class="size-3.5" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-xs leading-5 text-highlighted">{{ entry.message }}</p>
          <p class="mt-0.5 flex items-center gap-1.5 text-10 text-dimmed">
            <span>{{ formatTime(entry.at) }}</span>
            <template v-if="entry.nodeKey">
              <span class="size-0.5 rounded-full bg-current" />
              <span class="font-mono">{{ entry.nodeKey }}</span>
            </template>
          </p>
        </div>
      </li>
    </ol>
  </section>
</template>
