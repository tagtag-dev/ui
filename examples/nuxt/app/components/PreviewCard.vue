<script setup lang="ts">
/** 表单页右侧实时预览卡片：统一主题氛围底与轻量描边。 */
withDefaults(defineProps<{ label?: string }>(), { label: "实时预览" });

defineSlots<{
  extra?: () => unknown;
  default?: () => unknown;
}>();
</script>

<template>
  <section
    data-slot="preview-card"
    class="relative isolate overflow-hidden rounded-2xl border border-default bg-default"
  >
    <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <div class="page-glow absolute inset-x-0 top-0 h-28" />
      <div class="absolute -right-12 -top-14 size-40 rounded-full bg-primary/10 blur-3xl" />
    </div>

    <header class="relative flex items-center justify-between gap-3 px-4 pt-4">
      <p class="text-11 font-medium tracking-wider text-dimmed">{{ label }}</p>
      <slot name="extra" />
    </header>

    <div class="relative p-4 pt-3">
      <slot />
    </div>
  </section>
</template>
