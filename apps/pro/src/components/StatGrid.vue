<script setup lang="ts">
interface StatItem {
  label: string;
  value: string | number;
  icon?: string;
  tone?: "primary" | "success" | "info" | "warning";
}

defineProps<{ items: StatItem[] }>();
</script>

<template>
  <dl
    class="grid grid-cols-2 gap-x-4 gap-y-5 border-y border-default py-5 sm:grid-cols-4 sm:gap-x-0 sm:divide-x sm:divide-default sm:py-4"
  >
    <div
      v-for="item in items"
      :key="item.label"
      class="flex min-w-0 flex-col sm:px-4 sm:first:pl-0 sm:last:pr-0"
    >
      <dt class="vz-mono order-2 mt-1.5 text-10 font-medium tracking-wider text-dimmed uppercase">
        {{ item.label }}
      </dt>
      <dd class="biz-stat-value order-1 text-3xl font-semibold text-highlighted tabular-nums">
        {{ item.value }}
      </dd>
    </div>
  </dl>
</template>
