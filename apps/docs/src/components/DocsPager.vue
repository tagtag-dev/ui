<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { DOCS_NAV } from "@/config/nav";

interface PagerItem {
  label: string;
  to: string;
  icon: string;
}

const route = useRoute();

const flat = DOCS_NAV.flatMap((section) =>
  section.items.map((item) => ({ label: item.label, to: item.to, icon: item.icon })),
).filter((item): item is PagerItem => Boolean(item.to));

const index = computed(() => flat.findIndex((item) => item.to === route.path));
const prev = computed(() => (index.value > 0 ? flat[index.value - 1] : undefined));
const next = computed(() =>
  index.value >= 0 && index.value < flat.length - 1 ? flat[index.value + 1] : undefined,
);
</script>

<template>
  <nav
    v-if="prev || next"
    aria-label="上一篇 / 下一篇"
    class="flex flex-col gap-3 border-t border-default pt-6 sm:flex-row sm:justify-between"
  >
    <RouterLink
      v-if="prev"
      :to="prev.to"
      class="group flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-default bg-default p-4 transition-[border-color,background-color,box-shadow] hover:border-primary/40 hover:bg-elevated/40 hover:shadow-lg hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none"
    >
      <UIcon
        name="i-lucide-arrow-left"
        class="size-4 shrink-0 text-dimmed transition-colors group-hover:text-primary"
      />
      <span class="min-w-0">
        <span class="block text-11 text-dimmed">上一篇</span>
        <span class="mt-0.5 block truncate text-[15px] font-medium text-default">{{
          prev.label
        }}</span>
      </span>
    </RouterLink>
    <span v-else class="hidden flex-1 sm:block" />

    <RouterLink
      v-if="next"
      :to="next.to"
      class="group flex min-w-0 flex-1 items-center justify-end gap-3 rounded-2xl border border-default bg-default p-4 text-right transition-[border-color,background-color,box-shadow] hover:border-primary/40 hover:bg-elevated/40 hover:shadow-lg hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none"
    >
      <span class="min-w-0">
        <span class="block text-11 text-dimmed">下一篇</span>
        <span class="mt-0.5 block truncate text-[15px] font-medium text-default">{{
          next.label
        }}</span>
      </span>
      <UIcon
        name="i-lucide-arrow-right"
        class="size-4 shrink-0 text-dimmed transition-colors group-hover:text-primary"
      />
    </RouterLink>
  </nav>
</template>
