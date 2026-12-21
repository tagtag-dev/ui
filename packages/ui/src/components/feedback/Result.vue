<script setup lang="ts">
/**
 * 结果页 / 结果块：成功、失败、无权限、404 等统一状态展示。
 *
 * <p>无对应 Nuxt UI 原语，属纯布局组合：只写 Tailwind，`ui` 暴露
 * `root / iconWrap / icon / title / description / extra`，`class` 合并到根节点。
 * 与 `EmptyState`（列表无数据的轻量占位）区分：`Result` 面向「操作结果或异常页」。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { uiConfig } from "../../config";

type ResultStatus = "success" | "error" | "warning" | "info" | "403" | "404" | "500" | "empty";

const props = withDefaults(
  defineProps<{
    status?: ResultStatus;
    title?: string;
    description?: string;
    /** 覆盖默认图标。 */
    icon?: string;
    /** 是否带边框底色（默认不带，适合整页居中）。 */
    bordered?: boolean;
    /** 标题的语义层级，块级结果默认 h3；整页 404 可提升为 h1。 */
    level?: "h1" | "h2" | "h3";
    /** 逐槽位覆写。 */
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    status: "info",
    title: "",
    description: "",
    icon: undefined,
    bordered: false,
    level: "h3",
    ui: undefined,
  },
);

const META: Record<
  ResultStatus,
  { icon: string; titleKey: keyof typeof uiConfig.result; tile: string }
> = {
  success: {
    icon: "i-lucide-circle-check",
    titleKey: "success",
    tile: "bg-success/10 text-success",
  },
  error: { icon: "i-lucide-circle-x", titleKey: "error", tile: "bg-error/10 text-error" },
  warning: {
    icon: "i-lucide-triangle-alert",
    titleKey: "warning",
    tile: "bg-warning/10 text-warning",
  },
  info: { icon: "i-lucide-info", titleKey: "info", tile: "bg-info/10 text-info" },
  "403": { icon: "i-lucide-shield-x", titleKey: "forbidden", tile: "bg-warning/10 text-warning" },
  "404": {
    icon: "i-lucide-file-question",
    titleKey: "notFound",
    tile: "bg-elevated text-muted",
  },
  "500": { icon: "i-lucide-server-crash", titleKey: "serverError", tile: "bg-error/10 text-error" },
  empty: { icon: "i-lucide-inbox", titleKey: "empty", tile: "bg-elevated text-muted" },
};

const meta = computed(() => {
  const entry =
    (META as Record<string, (typeof META)["info"] | undefined>)[props.status] ?? META.info;
  return { ...entry, title: uiConfig.result[entry.titleKey] };
});
const resolvedIcon = computed(() => props.icon ?? meta.value.icon);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        "flex flex-col items-center justify-center px-6 py-12 text-center",
        props.bordered ? "rounded-xl border border-default bg-elevated/30" : "",
      ],
      iconWrap: ["grid size-14 place-items-center rounded-2xl", meta.value.tile],
      icon: "size-7",
      title: "mt-4 text-lg font-semibold tracking-tight text-highlighted",
      description: "mt-1.5 max-w-md text-sm leading-relaxed text-muted",
      extra: "mt-5 flex flex-wrap items-center justify-center gap-2",
    },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <slot name="icon">
      <span data-slot="icon-wrap" :class="resolvedUi.iconWrap">
        <UIcon :name="resolvedIcon" data-slot="icon" :class="resolvedUi.icon" />
      </span>
    </slot>

    <component
      :is="level"
      v-if="title || $slots.title || meta.title"
      data-slot="title"
      :class="resolvedUi.title"
    >
      <slot name="title">{{ title || meta.title }}</slot>
    </component>

    <p
      v-if="description || $slots.description"
      data-slot="description"
      :class="resolvedUi.description"
    >
      <slot name="description">{{ description }}</slot>
    </p>

    <div v-if="$slots.extra" data-slot="extra" :class="resolvedUi.extra">
      <slot name="extra" />
    </div>

    <slot />
  </div>
</template>
