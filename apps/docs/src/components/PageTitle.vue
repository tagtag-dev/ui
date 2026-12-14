<script setup lang="ts">
import { PageShell } from "@tagtag/ui";

withDefaults(
  defineProps<{
    title: string;
    description?: string;
    actionTo?: string;
    actionLabel?: string;
    actionIcon?: string;
  }>(),
  {
    description: undefined,
    actionTo: undefined,
    actionLabel: undefined,
    actionIcon: "i-lucide-arrow-right",
  },
);
</script>

<template>
  <PageShell :title="title" :description="description">
    <template v-if="actionTo" #actions>
      <UButton
        :to="actionTo"
        :label="actionLabel"
        :icon="actionIcon"
        color="neutral"
        variant="soft"
        size="sm"
      />
    </template>
    <slot />
  </PageShell>
</template>
