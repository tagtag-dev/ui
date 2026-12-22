<script setup lang="ts">
/**
 * 面包屑：`UBreadcrumb` 的薄封装。
 *
 * <p>在外壳、详情页、设计器里复用同一套层级导航，不再各写一段 `nav + RouterLink`。
 * 只负责三件事：可选的「首页」前置节点、紧凑尺寸档位、以及 `ui` / `class` 覆写；
 * 结构与交互（当前页高亮、分隔符、路由跳转）仍由 `UBreadcrumb` 原语承担。
 */
import { computed } from "vue";
import type { BreadcrumbItem, ClassValue, UIProp } from "../../ui";
import { resolveUi } from "../../ui";
import { uiConfig } from "../../config";

type BreadcrumbColor =
  | "primary"
  | "secondary"
  | "success"
  | "info"
  | "warning"
  | "error"
  | "neutral";

const props = withDefaults(
  defineProps<{
    items: BreadcrumbItem[];
    /** 分隔符图标，默认由 Nuxt UI 按语言方向提供。 */
    separatorIcon?: string;
    /** 当前页的高亮色。 */
    color?: BreadcrumbColor;
    /** 尺寸档位：sm 更紧凑，适合外壳顶栏。 */
    size?: "sm" | "md" | "lg";
    /** 是否在最前面插入「首页」；传对象可自定义文案/图标/地址。 */
    home?: boolean | { label?: string; to?: string; icon?: string };
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    separatorIcon: undefined,
    color: "neutral",
    size: "sm",
    home: false,
    ui: undefined,
  },
);

const resolvedItems = computed<BreadcrumbItem[]>(() => {
  if (!props.home) return props.items;
  const home = props.home === true ? {} : props.home;
  return [
    {
      label: home.label ?? uiConfig.breadcrumb.home,
      to: home.to ?? "/",
      icon: home.icon ?? "i-lucide-house",
    },
    ...props.items,
  ];
});

const SIZE_UI: Record<"sm" | "md" | "lg", Record<string, ClassValue>> = {
  sm: {
    root: "text-xs",
    list: "gap-1.5",
    link: "text-xs gap-1",
    linkLeadingIcon: "size-3.5",
    separatorIcon: "size-3.5",
  },
  md: {
    list: "gap-1.5",
    link: "text-sm gap-1.5",
    linkLeadingIcon: "size-4",
    separatorIcon: "size-4",
  },
  lg: {
    list: "gap-2",
    link: "text-sm gap-2",
    linkLeadingIcon: "size-5",
    separatorIcon: "size-5",
  },
};

const BASE_UI: Record<string, ClassValue> = {
  root: "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  list: "w-fit",
  item: "shrink-0",
  link: "shrink-0 py-1",
};

const resolvedUi = computed(() => {
  const size = SIZE_UI[props.size];
  return resolveUi(
    {
      ...size,
      root: [BASE_UI.root, size.root],
      list: [BASE_UI.list, size.list],
      item: BASE_UI.item,
      link: [BASE_UI.link, size.link],
    },
    props.ui,
    props.class,
  );
});
</script>

<template>
  <UBreadcrumb
    :items="resolvedItems"
    :separator-icon="separatorIcon"
    :color="color"
    :ui="resolvedUi"
  >
    <template v-if="$slots.item" #item="slotProps">
      <slot name="item" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-label']" #item-label="slotProps">
      <slot name="item-label" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-leading']" #item-leading="slotProps">
      <slot name="item-leading" v-bind="slotProps" />
    </template>
    <template v-if="$slots['item-trailing']" #item-trailing="slotProps">
      <slot name="item-trailing" v-bind="slotProps" />
    </template>
    <template v-if="$slots.separator" #separator="slotProps">
      <slot name="separator" v-bind="slotProps" />
    </template>
  </UBreadcrumb>
</template>
