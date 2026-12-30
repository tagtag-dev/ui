<script setup lang="ts">
import { computed } from "vue";

type Tone = "info" | "success" | "warning" | "neutral";

const props = withDefaults(
  defineProps<{
    title: string;
    tone?: Tone;
    icon?: string;
  }>(),
  { tone: "info", icon: undefined },
);

const tones: Record<Tone, { box: string; label: string; icon: string }> = {
  info: {
    box: "border-info/25 bg-info/5",
    label: "text-info",
    icon: "i-lucide-info",
  },
  success: {
    box: "border-success/25 bg-success/5",
    label: "text-success",
    icon: "i-lucide-circle-check",
  },
  warning: {
    box: "border-warning/30 bg-warning/5",
    label: "text-warning",
    icon: "i-lucide-triangle-alert",
  },
  neutral: {
    box: "border-default bg-elevated/40",
    label: "text-highlighted",
    icon: "i-lucide-list-checks",
  },
};

const style = computed(() => tones[props.tone]);
const iconName = computed(() => props.icon ?? style.value.icon);
</script>

<template>
  <aside class="rounded-none border p-4" :class="style.box">
    <p class="flex items-center gap-1.5 text-sm font-medium" :class="style.label">
      <UIcon :name="iconName" class="size-4" />
      {{ title }}
    </p>
    <div class="docs-prose mt-1.5 text-sm">
      <slot />
    </div>
  </aside>
</template>
