<script setup lang="ts">
/**
 * 进度条：`UProgress` 的薄封装。
 *
 * <p>保留原语的值模型、方向、尺寸与语义色；补充可选的标题文案、
 * 统一百分比格式与 `#status` 插槽转发，方便列表与卡片里直接使用。
 */
import { computed } from "vue";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type UIProp,
} from "../../ui";

const model = defineModel<number | null>({ default: 0 });

const props = withDefaults(
  defineProps<{
    /** 最大值，默认 100。 */
    max?: number;
    /** 尺寸，与 Nuxt UI 的 `size` 对齐。 */
    size?: ControlSize;
    /** 语义色。 */
    color?: ControlColor;
    orientation?: "horizontal" | "vertical";
    /** 强制显示数值；未传 `label` 时默认显示。 */
    status?: boolean;
    inverted?: boolean;
    animation?: "carousel" | "carousel-inverse" | "swing" | "elastic";
    /** 状态区文案（通常放在进度条末端）。 */
    label?: string;
    /** 是否显示百分比，默认 `true`。 */
    showValue?: boolean;
    /** 自定义百分比文案。 */
    format?: (percent: number) => string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    max: 100,
    size: "md",
    color: "primary",
    orientation: "horizontal",
    status: false,
    inverted: false,
    animation: "carousel",
    label: undefined,
    showValue: true,
    format: undefined,
    ui: undefined,
  },
);

/** 传给 `UProgress` 的值需落在 0..max，否则原语会打印非法 prop 警告。 */
const resolvedMax = computed(() => {
  const max = props.max;
  return Number.isFinite(max) && max > 0 ? max : 100;
});

const safeValue = computed(() => {
  const value = model.value;
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
});

const valuePercent = computed(() =>
  Math.min(100, Math.max(0, (safeValue.value / resolvedMax.value) * 100)),
);

const progressValue = computed(() => Math.min(resolvedMax.value, Math.max(0, safeValue.value)));

const valueText = computed(() =>
  props.format ? props.format(valuePercent.value) : `${Math.round(valuePercent.value)}%`,
);

const showStatus = computed(() => props.status || props.showValue || Boolean(props.label));

const resolvedUi = computed(() => resolveUi({ root: "gap-1.5" }, props.ui, props.class));

function updateValue(value: number): void {
  model.value = value;
}
</script>

<template>
  <UProgress
    :model-value="progressValue"
    :max="resolvedMax"
    :size="size"
    :color="color"
    :orientation="orientation"
    :inverted="inverted"
    :animation="animation"
    :status="showStatus"
    :ui="resolvedUi"
    @update:model-value="updateValue"
  >
    <template v-if="showStatus" #status="{ percent }">
      <slot name="status" :percent="percent ?? valuePercent">
        <span v-if="label" class="truncate text-xs text-muted">{{ label }}</span>
        <span v-if="showValue" class="ms-1 shrink-0 tabular-nums text-xs text-dimmed">
          {{ valueText }}
        </span>
      </slot>
    </template>
  </UProgress>
</template>
