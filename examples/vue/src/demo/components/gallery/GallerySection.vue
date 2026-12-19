<script setup lang="ts">
defineProps<{ title: string; description?: string; name?: string }>();
</script>

<template>
  <section :id="name" class="scroll-mt-6 rounded-lg border border-default bg-default">
    <header class="border-b border-default/60 px-4 py-2.5">
      <h2 class="text-sm font-medium text-highlighted">{{ title }}</h2>
      <p v-if="description" class="mt-0.5 text-xs text-muted">{{ description }}</p>
    </header>
    <div class="p-4">
      <slot />
    </div>
  </section>
</template>
