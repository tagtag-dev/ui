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
  <div class="title-shell">
    <PageShell
      :title="title"
      :description="description"
      :ui="{
        title: 'text-3xl font-semibold leading-[1.12] tracking-[-0.04em] sm:text-4xl',
        description: 'mt-3 max-w-3xl text-base leading-[1.8] text-muted',
        wrapper: 'gap-5',
      }"
    >
      <template v-if="actionTo || $slots.actions" #actions>
        <div class="flex flex-wrap items-center gap-2">
          <UButton
            v-if="actionTo"
            :to="actionTo"
            :label="actionLabel"
            :icon="actionIcon"
            color="neutral"
            variant="outline"
            size="sm"
            class="rounded-none"
          />
          <slot name="actions" />
        </div>
      </template>
    </PageShell>
  </div>
</template>

<style scoped>
.title-shell {
  padding-bottom: 1.75rem;
  border-bottom: 1px solid var(--vz-line);
}

.title-shell :deep([data-slot="actions"] a),
.title-shell :deep([data-slot="actions"] button) {
  border-radius: 0;
}
</style>
