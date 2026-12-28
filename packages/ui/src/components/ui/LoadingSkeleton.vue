<script setup lang="ts">
/** 统一加载骨架：stats / table / cards / detail / list。 */
import { computed } from "vue";
import { uiConfig } from "../../config";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{
    rows?: number;
    variant?: "stats" | "table" | "cards" | "detail" | "list";
    /** 读屏播报的加载文案，默认取 i18n。 */
    label?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  { rows: 4, variant: "table", label: undefined, ui: undefined },
);

const resolvedUi = computed(() => resolveUi({ root: "" }, props.ui, props.class));
const statusLabel = computed(() => props.label ?? uiConfig.skeleton.loading);
const resolvedRows = computed(() => {
  const rows = props.rows;
  if (!Number.isFinite(rows)) return 4;
  if (rows <= 0) return 0;
  return Math.min(200, Math.floor(rows));
});
</script>

<template>
  <div data-slot="root" role="status" aria-live="polite" aria-busy="true" :class="resolvedUi.root">
    <span class="sr-only">{{ statusLabel }}</span>
    <div
      v-if="variant === 'stats'"
      aria-hidden="true"
      class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <div
        v-for="i in resolvedRows"
        :key="i"
        class="rounded-xl border border-default bg-default p-4"
      >
        <div class="h-3 w-1/2 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="mt-4 h-7 w-1/3 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="mt-3 h-2.5 w-2/3 bg-muted motion-safe:animate-pulse rounded-sm" />
      </div>
    </div>

    <div v-else-if="variant === 'cards'" aria-hidden="true" class="space-y-3">
      <div
        v-for="i in resolvedRows"
        :key="i"
        class="rounded-xl border border-default bg-default p-4"
      >
        <div class="h-3 w-2/5 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="mt-3 h-3 w-4/5 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="mt-2 h-3 w-1/3 bg-muted motion-safe:animate-pulse rounded-sm" />
      </div>
    </div>

    <div v-else-if="variant === 'detail'" aria-hidden="true" class="space-y-4">
      <div class="rounded-xl border border-default bg-default p-5">
        <div class="h-6 w-1/3 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="mt-4 h-3 w-2/3 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="mt-2 h-3 w-1/2 bg-muted motion-safe:animate-pulse rounded-sm" />
      </div>
      <div
        v-for="i in resolvedRows"
        :key="i"
        class="h-32 rounded-xl border border-default bg-default p-5"
      >
        <div class="h-4 w-1/4 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="mt-4 h-3 w-3/4 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="mt-2 h-3 w-1/2 bg-muted motion-safe:animate-pulse rounded-sm" />
      </div>
    </div>

    <div v-else-if="variant === 'list'" aria-hidden="true" class="divide-y divide-default">
      <div v-for="i in resolvedRows" :key="i" class="flex items-center gap-3 px-4 py-2.5">
        <div class="h-4 w-1/4 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="h-4 flex-1 bg-muted motion-safe:animate-pulse rounded-sm" />
      </div>
    </div>

    <div v-else aria-hidden="true" class="rounded-xl border border-default bg-default p-4">
      <div class="h-4 w-1/3 bg-muted motion-safe:animate-pulse rounded-sm" />
      <div
        v-for="i in resolvedRows"
        :key="i"
        class="mt-3 flex items-center gap-4 border-t border-default pt-3"
      >
        <div class="h-4 w-1/4 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="h-4 flex-1 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="h-4 w-20 bg-muted motion-safe:animate-pulse rounded-sm" />
        <div class="h-4 w-16 bg-muted motion-safe:animate-pulse rounded-sm" />
      </div>
    </div>
  </div>
</template>
