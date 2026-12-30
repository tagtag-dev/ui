<script setup lang="ts">
interface StepItem {
  icon?: string;
  title: string;
  description: string;
}

defineProps<{ items: StepItem[] }>();
</script>

<template>
  <ol class="grid gap-4 sm:grid-cols-3 sm:gap-5">
    <li v-for="(step, index) in items" :key="step.title" class="flex items-start gap-2.5">
      <span
        class="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border border-primary/25 bg-primary/8 font-mono text-10 font-semibold text-primary tabular-nums"
      >
        {{ String(index + 1).padStart(2, "0") }}
      </span>
      <div class="min-w-0">
        <p class="text-13 font-semibold text-highlighted">{{ step.title }}</p>
        <p class="mt-0.5 text-xs leading-5 text-muted">{{ step.description }}</p>
      </div>
    </li>
  </ol>
</template>
