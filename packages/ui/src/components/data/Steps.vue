<script setup lang="ts">
/**
 * 步骤条：`UStepper` 的薄封装。
 *
 * <p>保留原语的值模型、线性推进与上下步事件；补充 `ui` / `class` 收敛
 * 以及 indicator / wrapper / title / description / content 插槽转发。
 */
import { computed, nextTick, onMounted, ref, watch } from "vue";
import {
  resolveUi,
  type ClassValue,
  type ControlColor,
  type ControlSize,
  type StepItem,
  type UIProp,
} from "../../ui";

const model = defineModel<string | number>();

const props = withDefaults(
  defineProps<{
    items: StepItem[];
    size?: ControlSize;
    color?: ControlColor;
    orientation?: "horizontal" | "vertical";
    valueKey?: string;
    /** 是否必须按顺序推进，默认开启。 */
    linear?: boolean;
    disabled?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    size: "md",
    color: "primary",
    orientation: "horizontal",
    valueKey: "value",
    linear: true,
    disabled: false,
    ui: undefined,
  },
);

const emit = defineEmits<{
  next: [item: StepItem];
  prev: [item: StepItem];
}>();

const resolvedUi = computed(() => resolveUi({}, props.ui, props.class));

const root = ref<{ $el?: unknown } | null>(null);

/**
 * 上游 Stepper 的触发器只用 `aria-labelledby` 指向标题，可见描述不在可访问名
 * 里，触发 WCAG 2.5.3。这里把标题 + 描述合成为 `aria-label`，并移除原来的
 * `aria-labelledby`（它优先级更高，会覆盖 aria-label）。
 */
function syncTriggerLabels(): void {
  const host = root.value?.$el;
  if (!(host instanceof HTMLElement)) return;
  host.querySelectorAll<HTMLElement>('[data-slot="trigger"]').forEach((trigger, index) => {
    const item = props.items[index];
    if (!item) return;
    const label = [String(index + 1), item.title, item.description].filter(Boolean).join(" ");
    if (!label) return;
    trigger.removeAttribute("aria-labelledby");
    trigger.setAttribute("aria-label", label);
  });
}

function scheduleSync(): void {
  void nextTick(syncTriggerLabels);
}

onMounted(scheduleSync);
watch(() => props.items, scheduleSync, { deep: true });
</script>

<template>
  <UStepper
    ref="root"
    v-model="model"
    :items="items"
    :size="size"
    :color="color"
    :orientation="orientation"
    :value-key="valueKey"
    :linear="linear"
    :disabled="disabled"
    :ui="resolvedUi"
    @next="emit('next', $event)"
    @prev="emit('prev', $event)"
  >
    <template v-if="$slots.indicator" #indicator="slotProps">
      <slot name="indicator" v-bind="slotProps" />
    </template>
    <template v-if="$slots.wrapper" #wrapper="slotProps">
      <slot name="wrapper" v-bind="slotProps" />
    </template>
    <template v-if="$slots.title" #title="slotProps">
      <slot name="title" v-bind="slotProps" />
    </template>
    <template v-if="$slots.description" #description="slotProps">
      <slot name="description" v-bind="slotProps" />
    </template>
    <template v-if="$slots.content" #content="slotProps">
      <slot name="content" v-bind="slotProps" />
    </template>
  </UStepper>
</template>
