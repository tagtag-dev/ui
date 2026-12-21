<script setup lang="ts">
/** 详情页头部主视觉：图标 / 头像、标题、状态徽标与操作区统一收口。 */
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
  visual?: () => unknown;
  badges?: () => unknown;
  meta?: () => unknown;
  actions?: () => unknown;
  footer?: () => unknown;
}>();
</script>

<template>
  <section
    data-slot="detail-hero"
    class="relative isolate overflow-hidden rounded-2xl border border-default bg-default"
    :style="{ '--accent-h': hue }"
  >
    <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <div class="page-glow absolute inset-x-0 top-0 h-44" />
      <div class="absolute -right-16 -top-24 size-64 rounded-full bg-primary/10 blur-3xl" />
      <div class="absolute -bottom-28 left-1/3 size-56 rounded-full bg-primary/5 blur-3xl" />
    </div>

    <div class="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex min-w-0 items-start gap-4">
        <slot name="visual">
          <span
            v-if="icon"
            class="accent-tile grid size-14 shrink-0 place-items-center rounded-2xl"
          >
            <UIcon :name="icon" class="size-7" />
          </span>
        </slot>
        <div class="min-w-0 flex-1">
          <p v-if="eyebrow" class="text-11 font-medium tracking-wider text-dimmed">
            {{ eyebrow }}
          </p>
          <h2 class="mt-0.5 text-xl font-semibold tracking-tight text-highlighted sm:text-2xl">
            {{ title }}
          </h2>
          <p v-if="description" class="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            {{ description }}
          </p>
          <div v-if="$slots.badges" class="mt-3 flex flex-wrap items-center gap-2">
            <slot name="badges" />
          </div>
          <div
            v-if="$slots.meta"
            class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted"
          >
            <slot name="meta" />
          </div>
        </div>
      </div>

      <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center gap-2">
        <slot name="actions" />
      </div>
    </div>

    <div v-if="$slots.footer" class="border-t border-default/60 bg-elevated/30 px-5 py-3.5 sm:px-6">
      <slot name="footer" />
    </div>
  </section>
</template>
