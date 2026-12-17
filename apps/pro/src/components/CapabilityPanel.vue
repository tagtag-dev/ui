<script setup lang="ts">
interface CapabilityItem {
  icon: string;
  title: string;
  description: string;
}

defineProps<{
  title: string;
  badge: string;
  items: CapabilityItem[];
  footnote?: string;
}>();
</script>

<template>
  <aside class="rounded-2xl border border-default bg-default p-4 shadow-sm">
    <div class="flex items-center justify-between gap-2">
      <p class="text-xs font-semibold tracking-tight text-highlighted">{{ title }}</p>
      <UBadge color="neutral" variant="soft" size="sm">{{ badge }}</UBadge>
    </div>

    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div
        v-for="item in items"
        :key="item.title"
        class="rounded-xl border border-default/70 bg-elevated/30 p-3"
      >
        <span class="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <UIcon :name="item.icon" class="size-3.5" />
        </span>
        <p class="mt-2 text-xs font-medium text-highlighted">{{ item.title }}</p>
        <p class="mt-0.5 text-[11px] leading-4 text-muted">{{ item.description }}</p>
      </div>
    </div>

    <p v-if="footnote" class="mt-3 flex items-start gap-1.5 text-[11px] leading-4 text-dimmed">
      <UIcon name="i-lucide-info" class="mt-0.5 size-3 shrink-0" />
      {{ footnote }}
    </p>
  </aside>
</template>
