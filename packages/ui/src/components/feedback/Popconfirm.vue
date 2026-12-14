<script setup lang="ts">
/**
 * 气泡确认：轻量二次确认，替代到处 `UModal`。
 *
 * <p>默认插槽是触发元素（单节点），气泡内展示说明与确认/取消。
 * `v-model:open` 受控；`closeOnConfirm=false` 时由宿主在异步成功后自行关闭。
 */
import { computed } from "vue";
import type { ClassValue, DialogTone, UIProp } from "../../ui";
import { uiConfig } from "../../config";
import { dialogTone } from "./dialog-shared";

const open = defineModel<boolean>("open", { default: false });

const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: DialogTone;
    danger?: boolean;
    loading?: boolean;
    /** 气泡相对触发元素的位置。 */
    placement?: "top" | "right" | "bottom" | "left";
    /** 点击确定后自动关闭；异步确认设为 false。 */
    closeOnConfirm?: boolean;
    /** 逐槽位覆写 `UPopover`。 */
    ui?: UIProp;
    /** 合并到触发元素（`UPopover` 的 `class` 语义落在 trigger）。 */
    class?: ClassValue;
  }>(),
  {
    title: "",
    description: "",
    confirmLabel: undefined,
    cancelLabel: undefined,
    tone: "primary",
    danger: false,
    loading: false,
    placement: "top",
    closeOnConfirm: true,
    ui: undefined,
  },
);

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

const resolvedTone = computed<DialogTone>(() => dialogTone(props.danger, props.tone));
const confirmText = computed(() => props.confirmLabel ?? uiConfig.common.confirm);
const cancelText = computed(() => props.cancelLabel ?? uiConfig.common.cancel);

/** `UPopover` 没有 root 槽位：`ui.root` 与 `class` 一起落到触发元素。 */
const popoverUi = computed(() => {
  const { root: _root, ...rest } = props.ui ?? {};
  return rest;
});
const triggerClass = computed(() => [props.class, props.ui?.root]);

function handleConfirm(): void {
  if (props.loading) return;
  emit("confirm");
  if (props.closeOnConfirm) open.value = false;
}

function handleCancel(): void {
  emit("cancel");
  open.value = false;
}
</script>

<template>
  <UPopover
    v-model:open="open"
    mode="click"
    :content="{ side: placement }"
    :ui="popoverUi"
    :class="triggerClass"
  >
    <slot />
    <template #content>
      <div
        data-slot="content"
        role="dialog"
        :aria-label="title || uiConfig.common.confirm"
        class="w-64 space-y-3 p-3"
      >
        <div class="space-y-1">
          <p v-if="title || $slots.title" class="text-sm font-medium text-highlighted">
            <slot name="title">{{ title }}</slot>
          </p>
          <p v-if="description || $slots.description" class="text-sm leading-relaxed text-muted">
            <slot name="description">{{ description }}</slot>
          </p>
        </div>

        <slot name="actions">
          <div class="flex items-center justify-end gap-2">
            <UButton
              type="button"
              size="xs"
              color="neutral"
              variant="ghost"
              :disabled="loading"
              @click="handleCancel"
            >
              {{ cancelText }}
            </UButton>
            <UButton
              type="button"
              size="xs"
              :color="resolvedTone"
              :loading="loading"
              @click="handleConfirm"
            >
              <slot name="confirm">{{ confirmText }}</slot>
            </UButton>
          </div>
        </slot>
      </div>
    </template>
  </UPopover>
</template>
