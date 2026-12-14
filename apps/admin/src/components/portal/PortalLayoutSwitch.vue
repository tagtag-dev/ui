<script setup lang="ts">
/** 用户端版式切换：侧栏导航 ↔ 顶栏导航。 */
import type { PortalLayoutMode } from "@tagtag/ui";

defineProps<{ modelValue: PortalLayoutMode }>();

const emit = defineEmits<{ "update:modelValue": [value: PortalLayoutMode] }>();

const OPTIONS: { value: PortalLayoutMode; label: string; icon: string; hint: string }[] = [
  {
    value: "split",
    label: "侧栏",
    icon: "i-lucide-columns-2",
    hint: "侧边导航：待办与申请并排，首屏信息密度更高",
  },
  {
    value: "stack",
    label: "顶栏",
    icon: "i-lucide-rows-3",
    hint: "顶部导航：无侧栏，概览、应用与队列纵向铺开",
  },
];
</script>

<template>
  <div
    role="group"
    aria-label="切换门户布局"
    class="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-default bg-elevated/60 p-0.5"
  >
    <UTooltip
      v-for="option in OPTIONS"
      :key="option.value"
      :text="option.hint"
      :content="{ side: 'bottom' }"
    >
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        :class="
          modelValue === option.value
            ? 'bg-default text-highlighted shadow-sm'
            : 'text-muted hover:text-default'
        "
        :aria-pressed="modelValue === option.value"
        @click="emit('update:modelValue', option.value)"
      >
        <UIcon :name="option.icon" class="size-3.5" />
        <span class="hidden sm:inline">{{ option.label }}</span>
      </button>
    </UTooltip>
  </div>
</template>
