<script setup lang="ts">
/**
 * 内联提示条：统一语义色与图标，可关闭。
 *
 * <p>基于 Nuxt UI `UAlert`，补齐一致的 `tone` 命名、默认图标与关闭行为；
 * 标题 / 描述 / 操作 / 前置图标均可用插槽覆盖。
 */
import { computed, ref, watch } from "vue";
import { resolveUi, type ClassValue, type DialogTone, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    tone?: DialogTone;
    variant?: "solid" | "outline" | "soft" | "subtle";
    /** 覆盖默认图标。 */
    icon?: string;
    /** 是否显示图标（默认显示）。 */
    showIcon?: boolean;
    /** 显示关闭按钮。 */
    closable?: boolean;
    orientation?: "vertical" | "horizontal";
    /** 逐槽位覆写 `UAlert`。 */
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    title: "",
    description: "",
    tone: "info",
    variant: "soft",
    icon: undefined,
    showIcon: true,
    closable: false,
    orientation: "vertical",
    ui: undefined,
  },
);

const emit = defineEmits<{ close: [] }>();

const TONE_ICON: Record<DialogTone, string> = {
  primary: "i-lucide-sparkles",
  success: "i-lucide-circle-check",
  info: "i-lucide-info",
  warning: "i-lucide-triangle-alert",
  error: "i-lucide-circle-x",
  neutral: "i-lucide-info",
};

const dismissed = ref(false);
const resolvedIcon = computed(() =>
  props.showIcon ? (props.icon ?? TONE_ICON[props.tone] ?? TONE_ICON.info) : undefined,
);
const resolvedUi = computed(() =>
  resolveUi(
    {
      description: "opacity-100",
      close: "relative after:absolute after:-inset-1 after:content-['']",
    },
    props.ui,
    props.class,
  ),
);

watch(
  () => [props.title, props.description],
  () => {
    dismissed.value = false;
  },
);

function handleUpdate(value: boolean): void {
  if (value === false) {
    dismissed.value = true;
    emit("close");
  }
}
</script>

<template>
  <UAlert
    v-if="!dismissed"
    :color="tone"
    :variant="variant"
    :icon="resolvedIcon"
    :orientation="orientation"
    :close="closable"
    :ui="resolvedUi"
    @update:open="handleUpdate"
  >
    <template v-if="$slots.leading" #leading><slot name="leading" /></template>
    <template v-if="title || $slots.title" #title>
      <slot name="title">{{ title }}</slot>
    </template>
    <template v-if="description || $slots.description" #description>
      <slot name="description">{{ description }}</slot>
    </template>
    <template v-if="$slots.actions" #actions><slot name="actions" /></template>
    <template v-if="$slots.close" #close><slot name="close" /></template>
  </UAlert>
</template>
