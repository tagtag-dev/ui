<script setup lang="ts">
import { PageShell } from "@tagjs/ui";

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
  <PageShell
    :title="title"
    :description="description"
    :ui="{
      title: 'text-3xl leading-[1.12] tracking-[-0.03em] sm:text-4xl',
      description: 'mt-2.5 max-w-3xl text-base leading-[1.75]',
      wrapper: 'gap-5',
    }"
  >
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
