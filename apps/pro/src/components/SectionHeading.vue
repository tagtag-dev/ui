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
      <p class="vz-mono text-10 font-medium tracking-[0.18em] text-primary uppercase">
        {{ eyebrow }}
      </p>
      <h2 class="mt-1.5 text-lg font-semibold tracking-[-0.03em] text-highlighted">{{ title }}</h2>
      <p v-if="description" class="mt-1 text-xs leading-5 text-muted">{{ description }}</p>
    </div>
    <div class="ml-auto flex flex-wrap items-center gap-2">
      <slot />
    </div>
  </div>
</template>
