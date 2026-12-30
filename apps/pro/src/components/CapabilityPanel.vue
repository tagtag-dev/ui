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
  <div>
    <div class="mb-3.5 flex items-center justify-between">
      <p class="text-xs font-semibold tracking-wide text-highlighted">{{ title }}</p>
      <span
        class="rounded-md border border-default bg-muted px-2 py-0.5 font-mono text-10 text-muted"
      >
        {{ badge }}
      </span>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      <div v-for="item in items" :key="item.title" class="biz-bento p-3.5">
        <div class="flex items-center gap-2.5">
          <span class="biz-icon-box size-7 rounded-md">
            <UIcon :name="item.icon" class="size-3.5" />
          </span>
          <p class="text-13 font-semibold text-highlighted">{{ item.title }}</p>
        </div>
        <p class="mt-2 text-xs leading-5 text-muted">{{ item.description }}</p>
      </div>
    </div>

    <p v-if="footnote" class="mt-3 flex items-center gap-1.5 text-11 text-dimmed">
      <UIcon name="i-lucide-info" class="size-3 shrink-0" />
      {{ footnote }}
    </p>
  </div>
</template>
