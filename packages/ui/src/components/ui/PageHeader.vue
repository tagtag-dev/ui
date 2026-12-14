<script setup lang="ts">
/**
 * 页面标题行：`UPageHeader` 的二次封装，默认渲染全站唯一的一层大标题（h1）。
 *
 * <p>只放三样东西：标题、一句话说明、右侧动作。通过 `ui` 把 `UPageHeader`
 * 的营销样式（大字号 / 底部分隔线）收敛为紧凑的页面标题。`level` 可在嵌套
 * 预览中把标题降为 h2 / h3，避免出现多个 h1。
 */
import { computed } from "vue";
import { uiConfig } from "../../config";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    back?: boolean;
    size?: "md" | "sm";
    /** 标题渲染的语义标签，页面级默认 h1；嵌套预览时降为 h2 / h3。 */
    level?: "h1" | "h2" | "h3";
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  { size: "md", back: false, level: "h1" },
);

const emit = defineEmits<{ back: [] }>();

defineSlots<{
  /** 标题下方的说明，替代 `description` 文案。 */
  description?: () => unknown;
  /** 标题与说明下方的附加信息。 */
  meta?: () => unknown;
  /** 标题行右侧操作区。 */
  actions?: () => unknown;
}>();

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "border-b-0 py-0",
      wrapper: "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between lg:items-start",
      title: [
        "truncate font-semibold tracking-tight",
        props.size === "sm" ? "text-lg sm:text-lg" : "text-xl sm:text-xl",
      ],
      description: "mt-1 text-sm leading-snug",
      links: "flex shrink-0 flex-wrap items-center gap-2",
    },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <UPageHeader :as="{ title: level }" :ui="resolvedUi">
    <template #title>
      <span data-slot="title-content" class="flex min-w-0 items-start gap-1.5">
        <UButton
          v-if="back"
          color="neutral"
          variant="ghost"
          size="sm"
          square
          icon="i-lucide-arrow-left"
          :aria-label="uiConfig.pageHeader.back"
          class="-ml-1.5 mt-0.5"
          @click="emit('back')"
        />
        <span class="min-w-0 truncate">{{ title }}</span>
      </span>
    </template>

    <template v-if="description || $slots.description" #description>
      <slot name="description">{{ description }}</slot>
    </template>

    <slot name="meta" />

    <template v-if="$slots.actions" #links>
      <slot name="actions" />
    </template>
  </UPageHeader>
</template>
