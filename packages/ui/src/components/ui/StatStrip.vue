<script setup lang="ts">
/** 指标条：`UCard` 的二次封装，一横行数字、竖线分隔，不做成一排卡片。 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type StatItem, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{ items: StatItem[]; loading?: boolean; ui?: UIProp; class?: ClassValue }>(),
  { loading: false },
);

const toneClass: Record<string, string> = {
  default: "text-highlighted",
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
};

const resolvedToneClass = (tone?: string): string =>
  toneClass[tone ?? "default"] ?? toneClass.default;

const resolvedUi = computed(() => resolveUi({ body: "p-0 sm:p-0" }, props.ui, props.class));
</script>

<template>
  <UCard :ui="resolvedUi">
    <div
      data-slot="stats"
      class="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-px bg-accented"
    >
      <div
        v-for="(item, i) in items"
        :key="i"
        class="flex min-w-0 items-center gap-3 bg-default px-4 py-3"
      >
        <UIcon
          v-if="item.icon"
          :name="item.icon"
          class="size-4 shrink-0"
          :class="
            item.tone && item.tone !== 'default' ? resolvedToneClass(item.tone) : 'text-dimmed'
          "
        />
        <div class="min-w-0">
          <p class="truncate text-xs text-muted">{{ item.label }}</p>
          <p
            class="mt-0.5 truncate text-lg font-semibold leading-tight tabular-nums"
            :class="resolvedToneClass(item.tone)"
          >
            <USkeleton v-if="loading" class="h-5 w-12" />
            <template v-else>{{ item.value }}</template>
          </p>
          <p v-if="item.hint" class="mt-0.5 truncate text-11 text-dimmed">{{ item.hint }}</p>
        </div>
      </div>
    </div>
  </UCard>
</template>
