<script setup lang="ts">
defineProps<{
  eyebrow: string;
  title: string;
  description?: string;
}>();
</script>

<template>
  <div class="mb-4 flex flex-wrap items-end gap-x-4 gap-y-2">
    <div class="min-w-0">
      <p class="text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
        {{ eyebrow }}
      </p>
      <h2 class="mt-1 text-lg font-semibold tracking-tight text-highlighted">{{ title }}</h2>
      <p v-if="description" class="mt-0.5 text-xs text-muted">{{ description }}</p>
    </div>
    <div class="ml-auto flex flex-wrap items-center gap-2">
      <slot />
    </div>
  </div>
</template>
