<script setup lang="ts">
/**
 * 通用对话框：标题 / 说明 / 图标 / 尺寸 / 异步确认 / 关闭守卫。
 *
 * <p>只负责「弹层 + 操作」，不预设业务。表单场景用 `FormDialog` 组合，
 * 轻量二次确认用 `ConfirmDialog`。所有文案均可覆盖，默认按钮可关闭。
 */
import { computed } from "vue";
import {
  resolveUi,
  type ClassValue,
  type DialogSize,
  type DialogTone,
  type UIProp,
} from "../../ui";
import { uiConfig } from "../../config";
import { useOverlayDialog } from "./dialog-shared";

const open = defineModel<boolean>("open", { default: false });

// 注意：此处刻意保留 withDefaults 与 props 对象——整体转发给组合式函数的
// props 必须保持响应式对象引用；若改为解构再打包成对象字面量传参，
// 字面量会在 setup 执行时求值一次，丢失响应性（事件处理器内读到过期快照）。
const props = withDefaults(
  defineProps<{
    title?: string;
    /** 标题下方的副标题，留在 header；正文说明请用 `description`。 */
    subtitle?: string;
    description?: string;
    /** 标题左侧图标（可选）。 */
    icon?: string;
    /** 语义色：影响图标底色与主按钮。 */
    tone?: DialogTone;
    /** danger 等价于 tone="error"。 */
    danger?: boolean;
    size?: DialogSize;
    loading?: boolean;
    confirmLabel?: string;
    cancelLabel?: string;
    showConfirm?: boolean;
    showCancel?: boolean;
    showFooter?: boolean;
    /** 点击确定后自动关闭；异步提交场景设为 false。 */
    closeOnConfirm?: boolean;
    /** 加载中是否禁止关闭（点遮罩 / Esc / 取消）。 */
    lockWhileLoading?: boolean;
    /** 关闭前守卫：返回 false 或抛错则取消关闭。 */
    beforeClose?: () => boolean | Promise<boolean>;
    /** 逐槽位覆写 `UModal`。 */
    ui?: UIProp;
    /** 合并到弹层 `content` 槽位，后写优先。 */
    class?: ClassValue;
  }>(),
  {
    subtitle: "",
    description: "",
    icon: undefined,
    tone: "primary",
    danger: false,
    size: "md",
    loading: false,
    confirmLabel: undefined,
    cancelLabel: undefined,
    showConfirm: true,
    showCancel: true,
    showFooter: true,
    closeOnConfirm: true,
    lockWhileLoading: true,
    beforeClose: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

defineSlots<{
  /** 正文内容。 */
  default?: () => unknown;
  /** 标题下方副标题，替代 `subtitle` 文案。 */
  subtitle?: () => unknown;
  /** 标题栏右侧操作区。 */
  "header-actions"?: () => unknown;
  /** 完全自定义页脚，替代默认按钮。 */
  footer?: () => unknown;
  /** 默认页脚中、按钮左侧的附加操作。 */
  actions?: () => unknown;
  /** 确定按钮文案。 */
  confirm?: () => unknown;
}>();

const SIZE_CLASS: Record<DialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-[min(96vw,72rem)]",
};

const confirmText = computed(() => props.confirmLabel ?? uiConfig.common.confirm);
const cancelText = computed(() => props.cancelLabel ?? uiConfig.common.cancel);

const contentClass = computed(() => SIZE_CLASS[props.size]);
const resolvedUi = computed(() => {
  const slots = resolveUi({ content: contentClass.value }, props.ui);
  // UModal 无 `ui.root`，`class` 直接并入 content 槽位。
  if (props.class !== undefined) slots.content = [slots.content, props.class];
  return slots;
});

const { iconClass, resolvedTone, handleConfirm, handleCancel, handleOpenChange } = useOverlayDialog(
  props,
  open,
  (event) => {
    if (event === "confirm") emit("confirm");
    else emit("cancel");
  },
);
</script>

<template>
  <UModal :open="open" :title="title" :ui="resolvedUi" @update:open="handleOpenChange">
    <template v-if="title" #title>
      <span class="flex items-center gap-2.5">
        <span
          v-if="icon"
          class="flex size-7 shrink-0 items-center justify-center rounded-lg"
          :class="iconClass"
        >
          <UIcon :name="icon" class="size-4" />
        </span>
        <span class="truncate">{{ title }}</span>
      </span>
    </template>

    <template v-if="subtitle || $slots.subtitle" #description>
      <slot name="subtitle">{{ subtitle }}</slot>
    </template>

    <template v-if="$slots['header-actions']" #actions>
      <slot name="header-actions" />
    </template>

    <template v-if="description || $slots.default" #body>
      <div class="flex flex-col gap-3">
        <p v-if="description" class="text-sm leading-relaxed text-muted">{{ description }}</p>
        <slot />
      </div>
    </template>

    <template v-if="showFooter || $slots.footer" #footer>
      <slot name="footer">
        <div class="flex w-full flex-wrap items-center justify-end gap-2">
          <slot name="actions" />
          <UButton
            v-if="showCancel"
            type="button"
            color="neutral"
            variant="ghost"
            :disabled="loading && lockWhileLoading"
            @click="handleCancel"
          >
            {{ cancelText }}
          </UButton>
          <UButton
            v-if="showConfirm"
            type="button"
            :color="resolvedTone"
            :loading="loading"
            @click="handleConfirm"
          >
            <slot name="confirm">{{ confirmText }}</slot>
          </UButton>
        </div>
      </slot>
    </template>
  </UModal>
</template>
