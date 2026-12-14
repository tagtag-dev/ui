<script setup lang="ts">
defineProps<{ left: string; right: string }>();
</script>

<template>
  <span class="flex items-center gap-1.5">
    <UIcon name="i-lucide-sparkles" class="size-3.5" />{{ left }}
  </span>
  <span class="flex items-center gap-1.5">
    <UIcon name="i-lucide-shield-check" class="size-3.5" />{{ right }}
  </span>
</template>
