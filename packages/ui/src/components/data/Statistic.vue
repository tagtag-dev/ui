<script setup lang="ts">
/**
 * 指标卡：标签 + 数值（可滚动动画）+ 可选趋势/提示。
 *
 * <p>无对应原语，用 Tailwind 组合；数值复用 `CountTo`，语义色走 Nuxt UI 令牌，
 * 不绑定任何业务含义。
 */
import { computed } from "vue";
import {
  resolveUi,
  type ClassValue,
  type StatisticTone,
  type StatisticTrend,
  type UIProp,
} from "../../ui";
import CountTo from "./CountTo.vue";

const props = withDefaults(
  defineProps<{
    label?: string;
    value: number | string;
    prefix?: string;
    suffix?: string;
    precision?: number;
    separator?: string;
    hint?: string;
    icon?: string;
    tone?: StatisticTone;
    trend?: StatisticTrend;
    animated?: boolean;
    duration?: number;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    label: undefined,
    prefix: undefined,
    suffix: undefined,
    precision: 0,
    separator: ",",
    hint: undefined,
    icon: undefined,
    tone: "default",
    trend: undefined,
    animated: true,
    duration: 1200,
    ui: undefined,
  },
);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "flex flex-col gap-1",
      header: "flex items-center gap-2 text-sm text-muted",
      label: "min-w-0 truncate",
      icon: "size-4 shrink-0",
      value: "flex items-baseline gap-1 text-2xl font-semibold tracking-tight",
      number: "tabular-nums",
      hint: "text-xs text-dimmed",
      trend: "inline-flex items-center gap-0.5 text-xs",
    },
    props.ui,
    props.class,
  ),
);

const toneClass = computed(() => {
  switch (props.tone) {
    case "primary":
      return "text-primary";
    case "success":
      return "text-success";
    case "warning":
      return "text-warning";
    case "error":
      return "text-error";
    default:
      return "text-highlighted";
  }
});

const trendIcon = computed(() => {
  if (props.trend === "up") return "i-lucide-trending-up";
  if (props.trend === "down") return "i-lucide-trending-down";
  return "i-lucide-minus";
});

const trendClass = computed(() => {
  if (props.trend === "up") return "text-success";
  if (props.trend === "down") return "text-error";
  return "text-muted";
});
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <div v-if="label || icon || $slots.header" data-slot="header" :class="resolvedUi.header">
      <UIcon v-if="icon" :name="icon" data-slot="icon" :class="resolvedUi.icon" />
      <slot name="header">
        <span data-slot="label" :class="resolvedUi.label">{{ label }}</span>
      </slot>
    </div>

    <div data-slot="value" :class="[resolvedUi.value, toneClass]">
      <slot name="value">
        <span v-if="prefix" data-slot="prefix">{{ prefix }}</span>
        <CountTo
          v-if="typeof value === 'number'"
          data-slot="number"
          :class="resolvedUi.number"
          :value="value"
          :precision="precision"
          :separator="separator"
          :animated="animated"
          :duration="duration"
        />
        <span v-else data-slot="number" :class="resolvedUi.number">{{ value }}</span>
        <span v-if="suffix" data-slot="suffix">{{ suffix }}</span>
      </slot>
    </div>

    <div v-if="hint || trend || $slots.footer" data-slot="footer" class="flex items-center gap-2">
      <span v-if="trend" data-slot="trend" :class="[resolvedUi.trend, trendClass]">
        <UIcon :name="trendIcon" class="size-3.5" />
        <slot name="trend" />
      </span>
      <span v-if="hint" data-slot="hint" :class="resolvedUi.hint">{{ hint }}</span>
      <slot name="footer" />
    </div>
  </div>
</template>
