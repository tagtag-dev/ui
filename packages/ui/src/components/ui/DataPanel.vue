<script setup lang="ts">
/**
 * 内容面板：`UCard` 的二次封装，表格 / 列表 / 时间线共用的唯一卡片材质。
 *
 * <p>不覆盖 `UCard` 已提供的 `bg-default / ring-default / divide-y` 结构，
 * 只收敛间距与字号；默认圆角沿用 `UCard` 的 `rounded-lg`。
 * `ui` 逐槽位覆写，`class` 合并到根节点，冲突交给原语的 tailwind-merge。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    padding?: "none" | "sm" | "md";
    /** 标题的语义层级，面板默认 h2；嵌套在页面标题下时按需降级。 */
    level?: "h1" | "h2" | "h3";
    /** 逐槽位覆写 `UCard`，写法与 Nuxt UI 一致。 */
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  { padding: "none", level: "h2" },
);

const BODY_PADDING = {
  none: "p-0 sm:p-0",
  sm: "p-3 sm:p-3",
  md: "p-4 sm:p-4",
} as const;

const resolvedUi = computed(() =>
  resolveUi(
    {
      header: "px-4 py-2.5 sm:px-4",
      title: "truncate text-sm font-medium",
      description: "mt-0.5 truncate text-xs",
      body: BODY_PADDING[props.padding],
      footer: "px-4 py-2 sm:px-4",
    },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <UCard as="section" :ui="resolvedUi">
    <template v-if="title || description || $slots.actions" #header>
      <div
        data-slot="header-content"
        class="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1.5"
      >
        <div class="min-w-0">
          <component :is="level" v-if="title" data-slot="title" :class="resolvedUi.title">
            {{ title }}
          </component>
          <p v-if="description" data-slot="description" :class="resolvedUi.description">
            {{ description }}
          </p>
        </div>
        <div data-slot="actions" class="flex max-w-full flex-wrap items-center justify-end gap-1.5">
          <slot name="actions" />
        </div>
      </div>
    </template>

    <slot />

    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </UCard>
</template>
