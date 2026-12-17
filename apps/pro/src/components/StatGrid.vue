<script setup lang="ts">
interface StatItem {
  label: string;
  value: string | number;
  icon: string;
  tone?: "primary" | "success" | "info" | "warning";
}

const props = defineProps<{ items: StatItem[] }>();

const toneClass: Record<NonNullable<StatItem["tone"]>, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  info: "bg-info/10 text-info",
  warning: "bg-warning/10 text-warning",
};

function toneOf(item: StatItem): string {
  return toneClass[item.tone ?? "primary"];
}
</script>

<template>
  <div
    class="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-default bg-default shadow-xs sm:grid-cols-4"
  >
    <div
      v-for="item in props.items"
      :key="item.label"
      class="flex items-center gap-3 bg-default px-4 py-4"
    >
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-xl"
        :class="toneOf(item)"
      >
        <UIcon :name="item.icon" class="size-4" />
      </span>
      <div class="min-w-0">
        <p class="truncate text-xl font-semibold tracking-tight text-highlighted">
          {{ item.value }}
        </p>
        <p class="truncate text-[11px] text-muted">{{ item.label }}</p>
      </div>
    </div>
  </div>
</template>
