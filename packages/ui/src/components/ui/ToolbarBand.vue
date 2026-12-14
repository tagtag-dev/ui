<script setup lang="ts">
/**
 * 工具横带：列表页顶部唯一的筛选容器（左筛选、右动作 + 刷新）。
 *
 * <p>纯布局组合，不引入额外样式表；容器观感与 `UCard` 一致，并通过 `ui`
 * 暴露 root / filters / actions 三个槽位。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { uiConfig } from "../../config";

const props = withDefaults(
  defineProps<{
    loading?: boolean;
    refresh?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  { loading: false, refresh: true },
);

const emit = defineEmits<{ refresh: [] }>();

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "flex flex-wrap items-center gap-3 rounded-lg border border-default bg-default px-3 py-2",
      filters: "flex min-w-0 flex-[1_1_20rem] flex-wrap items-center gap-2",
      actions: "ms-auto flex shrink-0 items-center gap-2",
    },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <div v-if="$slots.filters" data-slot="filters" :class="resolvedUi.filters">
      <slot name="filters" />
    </div>
    <div data-slot="actions" :class="resolvedUi.actions">
      <slot name="actions" />
      <UTooltip v-if="refresh" :text="uiConfig.common.refresh">
        <UButton
          icon="i-lucide-refresh-cw"
          color="neutral"
          variant="ghost"
          size="sm"
          square
          :aria-label="uiConfig.common.refreshList"
          :loading="loading"
          @click="emit('refresh')"
        />
      </UTooltip>
    </div>
  </div>
</template>
