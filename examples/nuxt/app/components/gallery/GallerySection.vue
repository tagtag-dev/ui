<script setup lang="ts">
defineProps<{ title: string; description?: string; name?: string }>();
</script>

<template>
  <section
    :id="name"
    class="scroll-mt-6 overflow-hidden rounded-xl border border-default/80 bg-default"
  >
    <header
      class="flex items-start gap-3 border-b border-default/60 bg-elevated/20 px-4 py-3 sm:px-5"
    >
      <span class="mt-1 h-4 w-1 shrink-0 rounded-full bg-primary/50" aria-hidden="true" />
      <div class="min-w-0">
        <h2 class="text-sm font-semibold tracking-tight text-highlighted">{{ title }}</h2>
        <p v-if="description" class="mt-0.5 text-xs leading-relaxed text-muted">
          {{ description }}
        </p>
      </div>
    </header>
    <div class="p-4 sm:p-5">
      <slot />
    </div>
  </section>
</template>
