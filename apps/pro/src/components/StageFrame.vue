<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    icon?: string;
    /** 右上角实时状态文案；非运行中可传 Ready 等中性状态。 */
    status?: string;
    /** 是否点亮绿色 Live 指示点。 */
    live?: boolean;
  }>(),
  {
    subtitle: "",
    icon: "i-lucide-monitor",
    status: "Live",
    live: true,
  },
);
</script>

<template>
  <section class="pro-stage min-w-0">
    <div class="pro-stage-bar flex flex-wrap items-center gap-3 px-4 py-2.5 sm:px-5">
      <span class="biz-icon-box size-8 rounded-none">
        <UIcon :name="icon" class="size-4" aria-hidden="true" />
      </span>
      <div class="min-w-0">
        <h3 class="text-13 font-semibold text-highlighted">{{ title }}</h3>
        <p v-if="subtitle" class="mt-0.5 truncate text-11 text-muted" :title="subtitle">
          {{ subtitle }}
        </p>
      </div>
      <div class="ml-auto flex flex-wrap items-center gap-3">
        <slot name="meta" />
        <span class="flex items-center gap-2 text-11 font-medium text-muted">
          <span class="biz-live-dot" :class="live ? '' : 'biz-live-dot-idle'" aria-hidden="true" />
          {{ status }}
        </span>
      </div>
    </div>
    <div class="p-4 sm:p-5">
      <slot />
    </div>
  </section>
</template>
