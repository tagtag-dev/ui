<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ text: string }>();

const segments = computed(() => props.text.split("`"));
</script>

<template>
  <template v-for="(segment, index) in segments" :key="index">
    <code
      v-if="index % 2 === 1"
      class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em] text-highlighted"
      >{{ segment }}</code
    >
    <template v-else>{{ segment }}</template>
  </template>
</template>
