<script setup lang="ts">
/**
 * 分段控制：一组互斥按钮，对外双向绑定当前值。
 *
 * <p>适合视图切换、状态筛选等少量选项场景；支持图标、禁用项与等宽铺满。
 */
import { computed } from "vue";
import {
  resolveUi,
  type ClassValue,
  type ControlSize,
  type SegmentedItem,
  type UIProp,
} from "../../ui";

const model = defineModel<string | number>();

const props = withDefaults(
  defineProps<{
    items: SegmentedItem[];
    size?: ControlSize;
    /** 撑满容器宽度，各段等分。 */
    block?: boolean;
    disabled?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    size: "md",
    block: false,
    disabled: false,
    ui: undefined,
  },
);

const emit = defineEmits<{
  change: [value: string | number];
}>();

const sizeClass = computed(() => {
  if (props.size === "sm") return "h-7 px-2 text-xs";
  if (props.size === "lg") return "h-10 px-3.5 text-sm";
  return "h-8 px-3 text-sm";
});

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        "inline-flex items-center gap-0.5 rounded-lg bg-elevated p-0.5",
        props.block ? "flex w-full" : undefined,
      ],
      item: [
        "inline-flex items-center justify-center gap-1.5 rounded-md font-medium text-muted transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50",
        props.block ? "flex-1" : undefined,
      ],
      active: "bg-default text-highlighted shadow-sm",
    },
    props.ui,
    props.class,
  ),
);

function select(item: SegmentedItem): void {
  if (props.disabled || item.disabled) return;
  if (model.value === item.value) return;
  model.value = item.value;
  emit("change", item.value);
}
</script>

<template>
  <div
    data-slot="root"
    role="radiogroup"
    :aria-disabled="disabled || undefined"
    :class="resolvedUi.root"
  >
    <button
      v-for="item in items"
      :key="String(item.value)"
      type="button"
      role="radio"
      data-slot="item"
      :aria-checked="model === item.value"
      :disabled="disabled || item.disabled"
      :class="[resolvedUi.item, sizeClass, model === item.value ? resolvedUi.active : undefined]"
      @click="select(item)"
    >
      <UIcon v-if="item.icon" :name="item.icon" class="size-4 shrink-0" aria-hidden="true" />
      <span class="truncate">{{ item.label }}</span>
    </button>
  </div>
</template>
