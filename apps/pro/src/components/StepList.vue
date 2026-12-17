<script setup lang="ts">
interface StepItem {
  icon: string;
  title: string;
  description: string;
}

defineProps<{ items: StepItem[] }>();
</script>

<template>
  <ol class="grid gap-2 sm:grid-cols-3">
    <li
      v-for="(step, index) in items"
      :key="step.title"
      class="relative flex items-center gap-3 rounded-xl border border-default bg-default px-3.5 py-3 shadow-xs"
    >
      <span
        class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary"
      >
        {{ String(index + 1).padStart(2, "0") }}
      </span>
      <div class="min-w-0">
        <p class="flex items-center gap-1.5 text-xs font-medium text-highlighted">
          <UIcon :name="step.icon" class="size-3.5 text-dimmed" />
          {{ step.title }}
        </p>
        <p class="mt-0.5 truncate text-[11px] text-muted">{{ step.description }}</p>
      </div>
      <UIcon
        v-if="index < items.length - 1"
        name="i-lucide-chevron-right"
        class="ml-auto hidden size-4 shrink-0 text-dimmed sm:block"
      />
    </li>
  </ol>
</template>
