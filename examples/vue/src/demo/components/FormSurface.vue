<script setup lang="ts">
/** 独立表单页主卡片：带主题氛围光与图标的分区标题，区别于列表页的数据面板。 */
withDefaults(
  defineProps<{
    eyebrow?: string;
    title: string;
    description?: string;
    icon?: string;
    hue?: number;
  }>(),
  { hue: 243 },
);

defineSlots<{
  extra?: () => unknown;
  default?: () => unknown;
}>();
</script>

<template>
  <section
    data-slot="form-surface"
    class="relative isolate overflow-hidden rounded-2xl border border-default bg-default"
    :style="{ '--accent-h': hue }"
  >
    <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <div class="page-glow absolute inset-x-0 top-0 h-32" />
      <div class="absolute -right-14 -top-16 size-48 rounded-full bg-primary/10 blur-3xl" />
    </div>

    <header
      class="relative flex flex-wrap items-start justify-between gap-3 border-b border-default/70 px-4 py-4 sm:px-5 sm:py-5"
    >
      <div class="flex min-w-0 items-start gap-3">
        <span v-if="icon" class="accent-tile grid size-10 shrink-0 place-items-center rounded-xl">
          <UIcon :name="icon" class="size-5" />
        </span>
        <div class="min-w-0">
          <p v-if="eyebrow" class="text-11 font-medium tracking-wider text-dimmed">
            {{ eyebrow }}
          </p>
          <h2 class="text-sm font-semibold text-highlighted">{{ title }}</h2>
          <p v-if="description" class="mt-0.5 text-xs leading-relaxed text-muted">
            {{ description }}
          </p>
        </div>
      </div>
      <div v-if="$slots.extra" class="flex shrink-0 items-center gap-2">
        <slot name="extra" />
      </div>
    </header>

    <div class="relative p-5 sm:p-6">
      <slot />
    </div>
  </section>
</template>
